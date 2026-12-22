/** The right side bar shown with the first plot of a workspace, and never again unasked (src/analysisbar.ts). */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SHOW_ANALYSIS, showAnalysisOnce, type Shown } from "../../src/analysisbar.js";

function memento(): Shown {
  const kept = new Map<string, unknown>();
  return { get: <T>(key: string) => kept.get(key) as T | undefined, update: async (key, value) => void kept.set(key, value) };
}

describe("the right side bar", () => {
  it("is shown with the first plot, and not again: an analyst who closes it is not overruled", async () => {
    const state = memento();
    const ran: string[] = [];
    const run = async (command: string) => void ran.push(command);
    expect(await showAnalysisOnce(state, run, () => {})).toBe(true);
    expect(await showAnalysisOnce(state, run, () => {})).toBe(false);
    expect(ran).toEqual([SHOW_ANALYSIS]);
  });

  it("is tried again with the next plot when VS Code refused, the plot opening all the same", async () => {
    const state = memento();
    const logged: string[] = [];
    expect(await showAnalysisOnce(state, () => Promise.reject(new Error("no")), (line) => logged.push(line))).toBe(false);
    expect(logged).toEqual(["analysis_bar_not_shown"]);
    expect(await showAnalysisOnce(state, async () => {}, () => {})).toBe(true);
  });

  it("is the container package.json puts in the right side bar, holding Time, the Tote and Tools", () => {
    const { contributes, engines } = JSON.parse(readFileSync(path.resolve(__dirname, "../../package.json"), "utf8"));
    const [container] = contributes.viewsContainers.secondarySidebar;
    expect(SHOW_ANALYSIS).toBe(`workbench.view.extension.${container.id}`);
    expect(contributes.views[container.id].map((v: { name: string }) => v.name)).toEqual(["Time", "Tote", "Tools"]);
    // The right side bar takes an extension's views from VS Code 1.106.
    expect(Number(engines.vscode.match(/^\^1\.(\d+)\./)[1])).toBeGreaterThanOrEqual(106);
  });
});
