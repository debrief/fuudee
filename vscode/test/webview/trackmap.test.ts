// What the map's handles change, as the Outline's rows are chosen (CAP-21), in jsdom: a leg of a
// TMA solution, that leg alone; the solution, all of it; a choice made on the map otherwise kept.
import L from "leaflet";
import { beforeEach, describe, expect, it } from "vitest";
import { TrackEditor, type TrackHost } from "../../webview/trackmap.js";

const START = Date.parse("2026-10-11T09:00:00.000Z");
const times = Array.from({ length: 8 }, (_, i) => new Date(START + i * 60_000).toISOString());
const solution = (legStarts: string[]) => ({
  type: "Feature",
  id: "solution",
  geometry: { type: "LineString", coordinates: times.map((_, i) => [0.1 + i * 0.001, 0.1]) },
  properties: {
    kind: "track",
    name: "Contact 1 solution",
    times,
    plotting_mode: "dr",
    courses: { unit: "deg", values: times.map(() => 90) },
    speeds: { unit: "[kn_i]", values: times.map(() => 3.6) },
    tma: { contact: "Contact 1", sensor_ids: ["s"], cut_ids: ["c"], period: { start: times[0], end: times[7] }, leg_starts: legStarts },
  },
});

let element: HTMLElement;
let editor: TrackEditor;
let track: ReturnType<typeof solution>;
const pressed = () => element.querySelector<HTMLElement>('.track-extents [aria-pressed="true"]')!.textContent;
const moves = () => element.querySelector('.track-handle[data-role="move"]')!.getAttribute("aria-label")!.split(": move")[0];
const press = (extent: string) => element.querySelector<HTMLElement>(`[data-extent="${extent}"]`)!.click();

beforeEach(() => {
  element = document.createElement("div");
  document.body.append(element);
  const map = L.map(element, { zoomAnimation: false, fadeAnimation: false }).setView([0.1, 0.1], 12);
  track = solution([times[4]]);
  const host = {
    map,
    element,
    post: () => undefined,
    track: () => ({ feature: track, times: times.map((t) => Date.parse(t)), colour: "#e8710a" }),
    time: () => ({ current: START, window: { start: START, end: START + 420_000 }, range: { start: times[0], end: times[7] } }),
    setShown: () => undefined,
    say: () => undefined,
    noting: () => undefined,
    drawing: () => false,
  } as unknown as TrackHost;
  editor = new TrackEditor(host);
  editor.setSelection(["solution"]);
});

describe("What changes, as the Outline's rows are chosen", () => {
  it("starts on the whole track; a leg chosen is the one dragged, then the other; the solution, all of it", () => {
    expect([pressed(), moves()]).toEqual(["Whole track", "Contact 1 solution"]);
    editor.followOutline("leg", 2);
    expect([pressed(), moves()]).toEqual(["This leg", "Contact 1 solution, leg 2 of 2"]);
    editor.followOutline("leg", 1);
    expect(moves()).toBe("Contact 1 solution, leg 1 of 2");
    editor.followOutline("solution", undefined);
    expect([pressed(), moves()]).toEqual(["Whole track", "Contact 1 solution"]);
  });
  it("a position leaves the whole track alone, and with This leg chosen is the leg it is in", () => {
    editor.followOutline("position", 2);
    expect(pressed()).toBe("Whole track");
    editor.followOutline("leg", 1);
    editor.followOutline("position", 2);
    expect([pressed(), moves()]).toEqual(["This leg", "Contact 1 solution, leg 2 of 2"]);
  });
  it("keeps the leg as the plot is drawn again after a drag, and a choice made on the map since", () => {
    editor.followOutline("leg", 2);
    editor.plotDrawn(["solution"]);
    expect(moves()).toBe("Contact 1 solution, leg 2 of 2");
    press("whole");
    editor.plotDrawn(["solution"]);
    editor.followOutline(undefined, undefined);
    expect(pressed()).toBe("Whole track");
  });
  it("a click on a leg picks it with This leg chosen, and says which; otherwise it is the solution's", () => {
    const at = (i: number) => L.latLng(0.1, 0.1 + i * 0.001);
    expect(editor.pickLeg("solution", at(6))).toBeUndefined();
    press("leg");
    expect(editor.pickLeg("solution", at(6))).toBe(2);
    expect(moves()).toBe("Contact 1 solution, leg 2 of 2");
    expect(editor.pickLeg("solution", at(1))).toBe(1);
    expect(moves()).toBe("Contact 1 solution, leg 1 of 2");
    expect(editor.pickLeg("another", at(6))).toBeUndefined();
  });
  it("leaves the time window chosen when the solution is, and a solution of one leg whole", () => {
    press("window");
    editor.followOutline("solution", undefined);
    expect(pressed()).toBe("Time window");
    press("whole");
    track = solution([]);
    editor.plotDrawn(["solution"]);
    editor.followOutline("leg", 1);
    expect([pressed(), moves()]).toEqual(["Whole track", "Contact 1 solution"]);
  });
});
