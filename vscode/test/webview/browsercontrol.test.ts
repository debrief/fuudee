// The Plot browser's control in jsdom (docs/plot-browser-srd.md): what it shows, and what it asks
// the host for, from its search, filters, list and details.
import type { BrowserView, ShowPlotsMessage } from "@debrief/schemas";
import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PlotBrowserControl, ROW_HEIGHT, type PlotBrowserHost } from "../../webview/browsercontrol.js";

const repo = path.resolve(__dirname, "../../..");
const fixture = JSON.parse(readFileSync(path.join(repo, "schemas/fixtures/webview_message/valid/show-plots.json"), "utf8")) as ShowPlotsMessage;

const many = (n: number): BrowserView => ({
  catalogues: [{ store: "sim", catalogue: "sim", title: "Simulation" }],
  plots: Array.from({ length: n }, (_, i) => ({ store: "sim", item: `run-${i}`, title: `Run ${String(i).padStart(4, "0")}`, start: "2026-11-03T09:00:00.000Z", end: "2026-11-03T10:00:00.000Z", tags: i % 2 ? ["Odd"] : [] })),
});

let element: HTMLElement;
let host: { [K in keyof PlotBrowserHost]: ReturnType<typeof vi.fn> };
let control: PlotBrowserControl;
const q = <T extends HTMLElement>(selector: string) => element.querySelector<T>(selector)!;
const all = (selector: string) => Array.from(element.querySelectorAll<HTMLElement>(selector));
const view = fixture.browser!;

beforeEach(() => {
  element = document.createElement("div");
  document.body.append(element);
  host = { open: vi.fn(), tags: vi.fn(), favourite: vi.fn(), stateChanged: vi.fn(), sketch: vi.fn() };
  control = new PlotBrowserControl(element, host);
});

describe("the Plot browser", () => {
  it("restores the view the analyst left it in, and says how many plots that shows", () => {
    control.show(view, fixture.browser_state!);
    expect(q<HTMLInputElement>(".brw-search").value).toBe("red");
    expect(all(".brw-chip").map((c) => c.textContent?.replace(" ×", ""))).toEqual(["Search: red", "Catalogue: Trial K", "Tag: trial k", "Period: from 3 Nov 2026", "In map view"]);
    expect(q(".brw-count").textContent).toBe("1 plot");
    expect(q<HTMLInputElement>(".brw-map-filter").checked).toBe(true);
    expect(q(".brw-map-box").classList.contains("brw-map-filtering")).toBe(true);
  });
  it("names a catalogue that cannot be read, and the favourites left out (BRW-04, BRW-24)", () => {
    control.show(view);
    expect(q(".brw-notes").textContent).toContain("Old study cannot be read: No catalogue found at /data/old");
    expect(q(".brw-notes").textContent).toContain("1 favourite can no longer be found");
    expect(q(".brw-filters").textContent).toContain("CASTLE 26 0, read-only");
  });
  it("filters by search, chips remove a filter, and the host is told each change to keep (BRW-14, BRW-16)", () => {
    control.show(many(10));
    const search = q<HTMLInputElement>(".brw-search");
    search.value = "0009";
    search.dispatchEvent(new Event("input"));
    expect(control.shownPlots.map((p) => p.item)).toEqual(["run-9"]);
    expect(host.stateChanged).toHaveBeenLastCalledWith(expect.objectContaining({ text: "0009" }));
    q(".brw-chip").click();
    expect(control.shownPlots).toHaveLength(10);
    q<HTMLInputElement>("[data-tag='Odd']").click();
    expect(control.shownPlots).toHaveLength(5);
    expect(q(".brw-count").textContent).toBe("5 of 10 plots");
    q(".brw-clear").click();
    expect(control.shownPlots).toHaveLength(10);
  });
  it("says which filters match nothing", () => {
    control.show(many(3), { tags: ["Missing"] });
    expect(q(".brw-empty").hidden).toBe(false);
    expect(q(".brw-empty").textContent).toBe("No plot matches these filters: Tag: Missing.");
  });
  it("draws only the rows in sight of a long list (BRW-06, BRW-29)", () => {
    control.show(many(1000));
    expect(q(".brw-spacer").style.height).toBe(`${1000 * ROW_HEIGHT}px`);
    expect(all(".brw-row").length).toBeLessThan(40);
  });
  it("sorts by a heading, and the same heading again the other way", () => {
    control.show(many(3));
    q<HTMLButtonElement>("[data-sort='title']").click();
    expect(control.shownPlots.map((p) => p.item)).toEqual(["run-0", "run-1", "run-2"]);
    q<HTMLButtonElement>("[data-sort='title']").click();
    expect(control.shownPlots.map((p) => p.item)).toEqual(["run-2", "run-1", "run-0"]);
    expect(q("[aria-sort]").getAttribute("aria-sort")).toBe("descending");
  });
  it("sets the period filter from a day in the timeline's heading (BRW-08)", () => {
    control.show(view);
    q<HTMLButtonElement>(".brw-day").click();
    expect(control.viewState.period).toEqual({ start: "2026-11-03T00:00:00.000Z", end: "2026-11-03T23:59:59.999Z" });
  });
  it("marks the open plot in words, and favourites with a filled star, never colour alone (BRW-09, BRW-31)", () => {
    control.show(view);
    expect(q(".brw-open-mark").textContent).toContain("Open");
    expect(q(".brw-star").textContent).toBe("★");
    expect(q(".brw-star").getAttribute("aria-pressed")).toBe("true");
    q(".brw-star").click();
    expect(host.favourite).toHaveBeenCalledWith({ store: "trial-k", item: "run-3" }, false);
  });
  it("selects with the keyboard, opens with Enter, and toggles a favourite with F", () => {
    control.show(many(3), { sort: "title" });
    const body = q(".brw-body");
    body.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    body.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    expect(control.selection?.item).toBe("run-1");
    body.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(host.open).toHaveBeenCalledWith({ store: "sim", item: "run-1" });
    body.dispatchEvent(new KeyboardEvent("keydown", { key: "f" }));
    expect(host.favourite).toHaveBeenCalledWith({ store: "sim", item: "run-1" }, true);
  });
  it("opens a plot on a double click", () => {
    control.show(many(2), { sort: "title" });
    all(".brw-row")[1].querySelector<HTMLElement>(".brw-c-title")!.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    expect(host.open).toHaveBeenCalledWith({ store: "sim", item: "run-1" });
  });
});

describe("the Plot browser's details (BRW-40, BRW-41)", () => {
  beforeEach(() => {
    control.show(view);
    all(".brw-row")[0].querySelector<HTMLElement>(".brw-c-title")!.click();
  });
  it("shows the plot selected whole, with who last changed its tags", () => {
    const details = q(".brw-details").textContent!;
    expect(details).toContain("Trial K, run 3");
    expect(details).toContain("NELSON, RED ONE");
    expect(details).toContain("Tags last changed by Ian Mayo");
  });
  it("removes a tag with its button, and adds one typed, Enter adding and Escape closing", () => {
    q<HTMLButtonElement>("[data-untag='Trial K']").click();
    expect(host.tags).toHaveBeenLastCalledWith([{ store: "trial-k", item: "run-3" }], [], ["Trial K"]);
    q<HTMLButtonElement>(".brw-add").click();
    const input = q<HTMLInputElement>(".brw-tag-input");
    expect(q(".brw-adder").textContent).toContain("Not a change to the plot.");
    input.value = "  Hot  run ";
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(host.tags).toHaveBeenLastCalledWith([{ store: "trial-k", item: "run-3" }], ["Hot run"], []);
    q<HTMLButtonElement>(".brw-add").click();
    q<HTMLInputElement>(".brw-tag-input").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(element.querySelector(".brw-tag-input")).toBeNull();
  });
  it("refuses a tag too long before asking the host", () => {
    q<HTMLButtonElement>(".brw-add").click();
    const input = q<HTMLInputElement>(".brw-tag-input");
    input.value = "x".repeat(41);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(host.tags).not.toHaveBeenCalled();
    expect(q(".brw-status").textContent).toBe("A tag is at most 40 characters.");
  });
  it("says a read-only catalogue's plot cannot be tagged (BRW-21)", () => {
    control.show({ ...view, catalogues: view.catalogues.map((c) => ({ ...c, read_only: true })) });
    expect(element.querySelector(".brw-add")).toBeNull();
    expect(q(".brw-details").textContent).toContain("Tags cannot be changed here: Trial K is read-only.");
  });
  it("opens the plot from Open plot", () => {
    q<HTMLButtonElement>(".brw-open-plot").click();
    expect(host.open).toHaveBeenCalledWith({ store: "trial-k", item: "run-3" });
  });

  describe("its map (BRW-05, BRW-07, BRW-13)", () => {
    const mapped: BrowserView = {
      catalogues: [{ store: "sim", catalogue: "sim", title: "Simulation" }],
      plots: [
        { store: "sim", item: "west", title: "West", bbox: [-10, 50, -8, 52], tags: [] },
        { store: "sim", item: "east", title: "East", bbox: [8, 50, 10, 52], tags: ["Odd"] },
        { store: "sim", item: "nowhere", title: "Nowhere", tags: [] },
      ],
    };

    it("outlines the plots the list shows, and says how many have no area", () => {
      control.show(mapped);
      expect(control.outlined.sort()).toEqual(["sim/east", "sim/west"]);
      expect(all(".brw-map path.brw-outline")).toHaveLength(2);
      expect(q(".brw-map-note").textContent).toBe("1 plot with no area is not drawn.");
      control.change({ tags: ["Odd"] });
      expect(control.outlined).toEqual(["sim/east"]);
    });

    it("asks for the tracks of the plot under the pointer once it rests there, and draws them when they come (BRW-30)", () => {
      vi.useFakeTimers();
      try {
        control.show(mapped);
        const row = (item: string) => element.querySelector<HTMLElement>(`.brw-row[data-plot="sim/${item}"]`)!;
        row("west").dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
        row("east").dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
        vi.advanceTimersByTime(200);
        // Moved on before it rested: only the second asked for.
        expect(host.sketch.mock.calls).toEqual([[{ store: "sim", item: "east" }]]);
        control.sketched({ store: "sim", item: "east", tracks: [{ name: "NELSON", points: [8.5, 50.5, 9, 51, 9.5, 51.5] }] });
        expect(all(".brw-map path.brw-sketch")).toHaveLength(1);
        // Kept: pointing at it again draws it without asking.
        row("west").dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
        row("east").dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
        vi.advanceTimersByTime(200);
        expect(host.sketch.mock.calls.filter(([p]) => p.item === "east")).toHaveLength(1);
        expect(all(".brw-map path.brw-sketch")).toHaveLength(1);
      } finally {
        vi.useRealTimers();
      }
    });

    it("makes the map's view the area filter while Filter to map view is on, and the chip turns it off", () => {
      control.show(mapped);
      const box = q<HTMLInputElement>(".brw-map-filter");
      box.checked = true;
      box.dispatchEvent(new Event("change", { bubbles: true }));
      const state = host.stateChanged.mock.lastCall![0];
      expect(state.map_filter).toBe(true);
      expect(state.area).toEqual(expect.objectContaining({ west: expect.any(Number), north: expect.any(Number) }));
      // An area holding only the eastern plot, as panning there would set.
      control.change({ ...state, area: { west: 5, south: 45, east: 15, north: 55 } });
      expect(control.shownPlots.map((p) => p.item)).toEqual(["east"]);
      expect(q(".brw-map-box").classList.contains("brw-map-filtering")).toBe(true);
      q<HTMLButtonElement>('.brw-chip[data-chip="area"]').click();
      expect(control.viewState.area).toBeUndefined();
      expect(control.viewState.map_filter).toBeUndefined();
      expect(control.shownPlots).toHaveLength(3);
    });

    it("folds away, remembered with the view", () => {
      control.show(mapped);
      q<HTMLButtonElement>(".brw-map-fold").click();
      expect(host.stateChanged.mock.lastCall![0].map_folded).toBe(true);
      expect(q(".brw-map-box").hidden).toBe(true);
    });
  });
});
