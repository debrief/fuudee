/** Debrief's side bars: what each holds, and when opening a plot shows them (src/sidebars.ts). */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SHOW_ANALYSIS, SHOW_DEBRIEF, showSideBars, type Shown } from "../../src/sidebars.js";

function memento(): Shown {
  const kept = new Map<string, unknown>();
  return { get: <T>(key: string) => kept.get(key) as T | undefined, update: async (key, value) => void kept.set(key, value) };
}

describe("opening a plot", () => {
  it("brings Debrief's left side bar forward with none open before, and shows the right one once in a workspace", async () => {
    const state = memento();
    const run = async () => {};
    expect(await showSideBars(true, state, run, () => {})).toEqual([SHOW_DEBRIEF, SHOW_ANALYSIS]);
    // Another plot, one open already: the Explorer stays, to open more from.
    expect(await showSideBars(false, state, run, () => {})).toEqual([]);
    // A new window on the same workspace: an analyst who closed the right one is not overruled.
    expect(await showSideBars(true, state, run, () => {})).toEqual([SHOW_DEBRIEF]);
  });

  it("tries the right side bar again with the next plot when VS Code refused", async () => {
    const state = memento();
    const logged: string[] = [];
    expect(await showSideBars(true, state, () => Promise.reject(new Error("no")), (line) => logged.push(line))).toEqual([]);
    expect(logged).toEqual(["side_bar_not_shown", "analysis_bar_not_shown"]);
    expect(await showSideBars(false, state, async () => {}, () => {})).toEqual([SHOW_ANALYSIS]);
  });
});

describe("package.json's side bars (product owner, 22 Dec 2026)", () => {
  const { contributes, engines } = JSON.parse(readFileSync(path.resolve(__dirname, "../../package.json"), "utf8"));
  const names = (container: string) => contributes.views[container].map((v: { name: string }) => v.name);

  it("have Time, Outline and Tools on the left; Tote, Coverage and History on the right; Catalogues in the Explorer", () => {
    const [left] = contributes.viewsContainers.activitybar;
    const [right] = contributes.viewsContainers.secondarySidebar;
    expect(SHOW_DEBRIEF).toBe(`workbench.view.extension.${left.id}`);
    expect(SHOW_ANALYSIS).toBe(`workbench.view.extension.${right.id}`);
    expect(names(left.id)).toEqual(["Time", "Outline", "Tools"]);
    expect(names(right.id)).toEqual(["Tote", "Coverage", "History"]);
    expect(names("explorer")).toEqual(["Catalogues"]);
  });

  it("need the first VS Code that takes an extension's views in the right one, 1.106", () => {
    expect(Number(engines.vscode.match(/^\^1\.(\d+)\./)[1])).toBeGreaterThanOrEqual(106);
  });
});
