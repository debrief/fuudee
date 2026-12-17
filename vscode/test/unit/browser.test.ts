import type { BrowserPlot, BrowserView } from "@debrief/schemas";
import { describe, expect, it } from "vitest";
import { axisOf, barOf, chips, cleared, describeCount, describeNothing, describeSet, describeUnmapped, matches, meets, rangeOf, renameReach, shown, sketchOf, SKETCH_POINTS, tagFacets, tagSuggestions } from "../../webview/browserlogic.js";

const plot = (item: string, over: Partial<BrowserPlot> = {}): BrowserPlot => ({
  store: "study",
  item,
  title: item,
  start: "2026-11-03T09:00:00.000Z",
  end: "2026-11-03T11:00:00.000Z",
  platforms: [],
  tags: [],
  ...over,
});

const view: BrowserView = {
  catalogues: [
    { store: "study", catalogue: "study", title: "Study" },
    { store: "castle", catalogue: "castle-26", title: "CASTLE 26", read_only: true },
  ],
  plots: [
    plot("run-1", { title: "Trial K run 1", platforms: ["NELSON", "RED  ONE"], tags: ["Trial K"], favourite: true }),
    plot("run-2", { title: "Trial K run 2", platforms: ["NELSON"], tags: ["trial k", "Hot"], start: "2026-11-04T09:00:00.000Z", end: "2026-11-04T10:00:00.000Z" }),
    plot("serial-1", { store: "castle", title: "Serial 1", platforms: ["BLUE"], start: "2026-10-01T09:00:00.000Z", end: "2026-10-01T12:00:00.000Z" }),
    plot("empty", { title: "Empty", start: undefined, end: undefined }),
  ],
};
const items = (state: Parameters<typeof shown>[1]) => shown(view, state).map((p) => p.item);

describe("the Plot browser's filters (BRW-10, BRW-11, BRW-12)", () => {
  it("searches titles, platforms and tags, every word", () => {
    expect(items({ text: "trial 2" })).toEqual(["run-2"]);
    expect(items({ text: "blue" })).toEqual(["serial-1"]);
    expect(items({ text: "hot" })).toEqual(["run-2"]);
  });
  it("combines kinds with AND and values of a kind with OR", () => {
    expect(items({ stores: ["study"], tags: ["HOT", "nothing"] })).toEqual(["run-2"]);
    expect(items({ stores: ["study", "castle"], platforms: ["blue", "nelson"] })).toEqual(["run-2", "run-1", "serial-1"]);
  });
  it("matches tags ignoring case, and platforms ignoring case and runs of spaces", () => {
    expect(items({ tags: ["TRIAL K"] })).toEqual(["run-2", "run-1"]);
    expect(items({ platforms: ["red one"] })).toEqual(["run-1"]);
  });
  it("keeps favourites, and plots overlapping the period; a plot with no period is left out by a period", () => {
    expect(items({ favourites_only: true })).toEqual(["run-1"]);
    expect(items({ period: { start: "2026-11-04T00:00:00.000Z" } })).toEqual(["run-2"]);
    expect(items({ period: { end: "2026-11-01T00:00:00.000Z" } })).toEqual(["serial-1"]);
    expect(matches(view.plots[3], {})).toBe(true);
  });
});

describe("filtering by kind (CAP-26)", () => {
  it("keeps plots or saved results, and says which in a chip", () => {
    const withResult: BrowserView = { ...view, plots: [...view.plots, plot("summary", { result: true, parents: 2 })] };
    expect(shown(withResult, { kinds: ["result"] }).map((p) => p.item)).toEqual(["summary"]);
    expect(shown(withResult, { kinds: ["plot"] })).toHaveLength(4);
    expect(shown(withResult, { kinds: ["plot", "result"] })).toHaveLength(5);
    expect(chips({ kinds: ["plot"] }, view.catalogues).map((c) => c.label)).toEqual(["Plots only"]);
    expect(chips({ kinds: ["plot", "result"] }, view.catalogues)).toEqual([]);
  });
});

describe("the Plot browser's list (BRW-06)", () => {
  it("is newest first until the analyst sorts, then by the column chosen, either way", () => {
    expect(items({})).toEqual(["run-2", "run-1", "serial-1", "empty"]);
    expect(items({ sort: "title" })).toEqual(["empty", "serial-1", "run-1", "run-2"]);
    expect(items({ sort: "catalogue", descending: true }).at(-1)).toBe("serial-1");
    expect(items({ sort: "favourite", descending: true })[0]).toBe("run-1");
  });
});

describe("what the Plot browser says of its filters (BRW-14)", () => {
  it("shows each active filter as a chip that removes it", () => {
    const state = { text: "k", stores: ["castle"], tags: ["Hot"], favourites_only: true, period: { start: "2026-11-03T00:00:00.000Z", end: "2026-11-04T00:00:00.000Z" } };
    const active = chips(state, view.catalogues);
    expect(active.map((c) => c.label)).toEqual(["Search: k", "Catalogue: CASTLE 26", "Tag: Hot", "Favourites only", "Period: 3 Nov 2026 to 4 Nov 2026"]);
    expect(active[1].without.stores).toEqual([]);
    expect(cleared({ ...state, sort: "title", filters_folded: true })).toEqual({ sort: "title", filters_folded: true, descending: undefined });
  });
  it("counts the plots shown, and says which filters match nothing", () => {
    expect(describeCount(2, 4)).toBe("2 of 4 plots");
    expect(describeCount(1, 1)).toBe("1 plot");
    expect(describeNothing(chips({ tags: ["Cold"] }, view.catalogues), 4)).toBe("No plot matches these filters: Tag: Cold.");
  });
});

describe("tags offered (BRW-19, BRW-41)", () => {
  it("are merged ignoring case and counted", () => {
    expect(tagFacets(view.plots)).toEqual([
      { value: "Trial K", label: "Trial K", count: 2 },
      { value: "Hot", label: "Hot", count: 1 },
    ]);
  });
  it("start with what is typed, then contain it, less the plot's own", () => {
    expect(tagSuggestions(view.plots, "t", ["hot"])).toEqual(["Trial K"]);
    expect(tagSuggestions(view.plots, "o")).toEqual(["Hot"]);
  });
});

describe("the timeline column (BRW-08)", () => {
  it("spans the plots shown, out to whole days, each day a heading", () => {
    const axis = axisOf(view.plots)!;
    expect(new Date(axis.start).toISOString()).toBe("2026-10-01T00:00:00.000Z");
    expect(new Date(axis.end).toISOString()).toBe("2026-11-05T00:00:00.000Z");
    expect(axis.days.length).toBeLessThanOrEqual(14);
    expect(axis.days[0].label).toBe("1 Oct 2026");
    const bar = barOf(view.plots[0], axis)!;
    expect(bar.left).toBeGreaterThan(0.9);
    expect(barOf(view.plots[3], axis)).toBeUndefined();
    expect(axisOf([view.plots[3]])).toBeUndefined();
  });
});

describe("the Plot browser's map (BRW-07, BRW-13, BRW-30)", () => {
  const area = { west: -10, south: 48, east: 0, north: 55 };
  it("finds a plot's outline in an area, across the antimeridian too; a plot with no outline in none", () => {
    expect(meets([-5, 50, -4, 51], area)).toBe(true);
    expect(meets([5, 50, 6, 51], area)).toBe(false);
    expect(meets([-5, 56, -4, 57], area)).toBe(false);
    expect(meets(undefined, area)).toBe(false);
    expect(meets([170, -20, -170, -10], { west: 175, south: -30, east: 185, north: 0 })).toBe(true);
    expect(meets([179, 0, 179.5, 1], { west: -200, south: -10, east: -170, north: 10 })).toBe(true);
    expect(meets([10, 0, 11, 1], { west: -200, south: -10, east: 200, north: 10 })).toBe(true);
  });
  it("says how many plots shown have no outline", () => {
    expect(describeUnmapped([{ store: "s", item: "a", title: "A", bbox: [0, 0, 1, 1] }])).toBeUndefined();
    expect(describeUnmapped([{ store: "s", item: "a", title: "A" }, { store: "s", item: "b", title: "B" }])).toBe("2 plots with no area are not drawn.");
  });
  it("sketches a plot's tracks, thinned, ignoring everything else", () => {
    const line = Array.from({ length: 1000 }, (_, i) => [i / 100, 50 + i / 1000]);
    const sketch = sketchOf({ store: "s", item: "p" }, [
      { geometry: { type: "LineString", coordinates: line }, properties: { kind: "track", name: "NELSON" } },
      { geometry: { type: "Point", coordinates: [0, 0] }, properties: { kind: "annotation" } },
      { geometry: null, properties: { kind: "track", name: "EMPTY" } },
    ]);
    expect(sketch.tracks.map((t) => t.name)).toEqual(["NELSON"]);
    const points = sketch.tracks[0].points;
    expect(points.length / 2).toBeLessThanOrEqual(SKETCH_POINTS + 1);
    expect(points.slice(0, 2)).toEqual([0, 50]);
    expect(points.slice(-2)).toEqual([9.99, 50.999]);
  });
});

describe("sets and renaming (BRW-21, BRW-22, BRW-25)", () => {
  const rows = ["a", "b", "c", "d"].map((i) => plot(i));
  const key = (i: string) => `study/${i}`;
  it("takes the rows between two, either way, and the one alone with no start", () => {
    expect(rangeOf(rows, key("b"), key("d"))).toEqual([key("b"), key("c"), key("d")]);
    expect(rangeOf(rows, key("c"), key("a"))).toEqual([key("a"), key("b"), key("c")]);
    expect(rangeOf(rows, undefined, key("c"))).toEqual([key("c")]);
    expect(rangeOf(rows, key("gone"), key("c"))).toEqual([key("c")]);
    expect(rangeOf(rows, key("a"), key("gone"))).toEqual([]);
  });
  it("counts the set, and those tagging leaves out", () => {
    const catalogues = [
      { store: "study", title: "Trial K" },
      { store: "castle", title: "CASTLE 26", read_only: true },
    ];
    expect(describeSet(rows, catalogues)).toEqual({ title: "4 plots selected" });
    expect(describeSet([...rows, plot("c-1", { store: "castle" })], catalogues).leftOut).toBe("1 plot in read-only catalogues will be left out of tagging.");
    expect(describeSet([plot("c-1", { store: "castle" })], catalogues).leftOut).toMatch(/read-only: their tags cannot/);
  });
  it("counts the plots a rename changes, ignoring case, and those that keep the tag", () => {
    const v: BrowserView = {
      catalogues: [
        { store: "study", title: "Trial K" },
        { store: "castle", title: "CASTLE 26", read_only: true },
      ],
      plots: [plot("a", { tags: ["CPA"] }), plot("b", { tags: ["cpa ", "x"] }), plot("c"), plot("c-1", { store: "castle", tags: ["Cpa"] })],
    };
    expect(renameReach(v, "cpa")).toEqual({ changes: 2, fixed: 1 });
    expect(renameReach(v, "none")).toEqual({ changes: 0, fixed: 0 });
  });
});
