/**
 * Importing a folder of simulation runs (EXT-01, webview/panels/flows/importruns.ts), run against a
 * recording fake host as the other shared flows are (flows.test.ts): asked once how every run's
 * tracks are plotted, runs already in the catalogue left alone, one at a time with progress and
 * Stop, a run that fails listed while the rest go on, and the same summary as the command line's.
 */
import { describe, expect, it } from "vitest";
import { importRuns, NO_RUNS, runsQuestion, runsSummary, SHOW_DETAILS, type RunFile, type RunsHost } from "../../webview/panels/flows/importruns.js";
import type { RememberQuestion, Severity } from "../../webview/panels/flows/host.js";

interface Options {
  runs?: RunFile[];
  mode?: "ask" | "otg" | "dr";
  /** Runs that fail, by file name, with why. */
  fail?: Record<string, string>;
  omitted?: Record<string, string[]>;
  /** Stop asked for once this many runs have been imported. */
  stopAfter?: number;
}

const RUNS: RunFile[] = [{ file: { name: "run-01.rep" } }, { file: { name: "run-02.rep" }, item: "run-02" }, { file: { name: "run-03.rep" } }, { file: { name: "run-04.rep" } }];

function host(options: Options = {}) {
  const log = {
    asked: [] as RememberQuestion[],
    answers: [] as ({ choice: string; remember: boolean } | undefined)[],
    imported: [] as [string, unknown][],
    progress: [] as string[],
    messages: [] as [Severity, string, readonly string[]][],
    buttons: [] as (string | undefined)[],
    shown: [] as [string, readonly string[]][],
    remembered: [] as string[],
    refreshed: 0,
  };
  let mode = options.mode ?? "ask";
  const runs: RunsHost = {
    ask: async () => undefined,
    askMany: async () => undefined,
    askRemembering: async (q) => (log.asked.push(q), log.answers.shift()),
    askText: async () => undefined,
    pickFile: async () => undefined,
    chooseSave: async () => undefined,
    writeFile: async () => undefined,
    openPanel: () => undefined,
    oneAtATime: (work) => work(),
    message: async (severity, text, buttons = []) => (log.messages.push([severity, text, buttons]), buttons.length ? log.buttons.shift() : undefined),
    plot: () => undefined,
    serviceReady: () => true,
    reloadPlot: async () => undefined,
    chooseCatalogue: async (_purpose, given) => given ?? "trial",
    previewDocument: async () => undefined,
    repTracks: async () => [],
    importMode: async () => mode,
    setImportMode: async (m) => void (log.remembered.push(m), (mode = m)),
    rememberedNote: "To change it, see Settings.",
    importFile: async (_store, file, opts) => {
      if (options.fail?.[file.name]) throw new Error(options.fail[file.name]);
      log.imported.push([file.name, opts]);
      return { item: file.name.replace(/\.rep$/, ""), tracks: ["NELSON"], fixes: 2, omitted: options.omitted?.[file.name] ?? [], notes: [] };
    },
    addPlotFile: async () => ({ item: "x", title: "x", steps: 1 }),
    refreshCatalogues: async () => void log.refreshed++,
    showNotImported: async (file, lines) => void log.shown.push([file.name, lines]),
    openPlotIn: async () => undefined,
    pickRuns: async (_store, folder) => ({ from: folder ?? "/runs", runs: options.runs ?? RUNS }),
    progress: async (title, work) => {
      log.progress.push(title);
      return work(
        (text) => void log.progress.push(text),
        () => options.stopAfter !== undefined && log.imported.length >= options.stopAfter,
      );
    },
  };
  return { runs, log };
}

describe("import a folder of runs (shared flow)", () => {
  it("asks once how every run's tracks are plotted, leaves runs already there, and imports the rest one at a time", async () => {
    const { runs, log } = host();
    log.answers = [{ choice: "dr", remember: false }];
    const done = await importRuns(runs);
    expect(log.asked).toEqual([
      {
        title: "How are the tracks in these 3 runs plotted?",
        text: "Every track in every run is plotted the same way: over the ground, as logged, or dead reckoned from course and speed",
        choices: [
          { label: "Over the ground (OTG)", description: "each fix where it was logged", id: "otg" },
          { label: "Dead reckoning (DR)", description: "from the first fix, by each fix's course and speed", id: "dr" },
        ],
        remember: "Use this choice for future track imports",
      },
    ]);
    expect(log.imported).toEqual([
      ["run-01.rep", { modes: "dr" }],
      ["run-03.rep", { modes: "dr" }],
      ["run-04.rep", { modes: "dr" }],
    ]);
    expect(log.progress).toEqual(["Importing 3 runs", "1 of 3: run-01.rep", "2 of 3: run-03.rep", "3 of 3: run-04.rep"]);
    expect(log.refreshed).toBe(1);
    expect(log.messages).toEqual([["info", "Imported 3 runs. 1 run was already in the catalogue.", []]]);
    expect(done).toMatchObject({ imported: [{ name: "run-01.rep", item: "run-01" }, { name: "run-03.rep", item: "run-03" }, { name: "run-04.rep", item: "run-04" }], already: [{ name: "run-02.rep", item: "run-02" }], failed: [], notReached: [] });
  });

  it("uses a remembered choice without asking, and saying so; a choice to remember is remembered", async () => {
    const remembered = host({ mode: "otg" });
    await importRuns(remembered.runs);
    expect(remembered.log.asked).toEqual([]);
    expect(remembered.log.imported[0]).toEqual(["run-01.rep", { modes: "otg", remembered: "To change it, see Settings." }]);
    const choosing = host();
    choosing.log.answers = [{ choice: "dr", remember: true }];
    await importRuns(choosing.runs);
    expect(choosing.log.remembered).toEqual(["dr"]);
  });

  it("lists a run that cannot be imported and goes on; what was not imported is shown when asked", async () => {
    const { runs, log } = host({ mode: "otg", fail: { "run-03.rep": "run-03.rep could not be imported: no tracks could be read from it." }, omitted: { "run-04.rep": ["1 ;CIRCLE: line not imported (not yet supported)."] } });
    log.buttons = [SHOW_DETAILS];
    const done = await importRuns(runs);
    expect(log.imported.map(([name]) => name)).toEqual(["run-01.rep", "run-04.rep"]);
    expect(log.messages).toEqual([["warning", "Imported 2 runs. 1 run was already in the catalogue. 1 file could not be imported.", [SHOW_DETAILS]]]);
    expect(log.shown).toEqual([
      ["/runs", ["run-03.rep could not be imported: no tracks could be read from it.", "run-04.rep: 1 ;CIRCLE: line not imported (not yet supported)."]],
    ]);
    expect(done).toMatchObject({ failed: [{ name: "run-03.rep" }] });
  });

  it("stops before the next run when asked, and lists those not reached", async () => {
    const { runs, log } = host({ mode: "otg", stopAfter: 1 });
    const done = await importRuns(runs);
    expect(log.imported.map(([name]) => name)).toEqual(["run-01.rep"]);
    expect(done).toMatchObject({ notReached: ["run-03.rep", "run-04.rep"] });
    expect(log.messages[0][1]).toBe("Imported 1 run. 1 run was already in the catalogue. Stopped before 2 runs.");
  });

  it("says when every run is already there, or there are none, and imports nothing", async () => {
    const all = host({ runs: [{ file: { name: "run-01.rep" }, item: "run-01" }] });
    await importRuns(all.runs);
    expect(all.log.asked).toEqual([]);
    expect(all.log.messages).toEqual([["info", "Imported 0 runs. 1 run was already in the catalogue.", []]]);
    const none = host({ runs: [] });
    expect(await importRuns(none.runs)).toEqual({ problem: NO_RUNS });
    expect(none.log.messages).toEqual([["warning", NO_RUNS, []]]);
  });

  it("imports nothing when the question is put away", async () => {
    const { runs, log } = host();
    log.answers = [undefined];
    expect(await importRuns(runs)).toBeUndefined();
    expect(log.imported).toEqual([]);
    expect(log.messages).toEqual([["info", "Nothing was imported.", []]]);
  });

  it("asks nothing of an agent that gives the folder and the mode, and says the summary without buttons", async () => {
    const { runs, log } = host();
    await importRuns(runs, { store: "trial", folder: "/sims/trial", mode: "dr", quiet: true });
    expect(log.asked).toEqual([]);
    expect(log.messages).toEqual([["info", "Imported 3 runs. 1 run was already in the catalogue.", []]]);
  });

  it("says its summary in the command line's words (debrief_io.runs.runs_summary)", () => {
    expect(runsSummary(0, 3, 0, 0)).toBe("Imported 0 runs. 3 runs were already in the catalogue.");
    expect(runsSummary(1, 1, 1, 1)).toBe("Imported 1 run. 1 run was already in the catalogue. 1 file could not be imported. Stopped before 1 run.");
    expect(runsQuestion(1)).toBe("How are the tracks in this run plotted?");
  });
});
