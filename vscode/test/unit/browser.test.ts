import type { BrowserPlot, BrowserView } from "@debrief/schemas";
import { describe, expect, it } from "vitest";
import { axisOf, barOf, chips, cleared, describeCount, describeNothing, matches, shown, tagFacets, tagSuggestions } from "../../webview/browserlogic.js";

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
