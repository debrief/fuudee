/**
 * Importing a folder of simulation runs (EXT-01), written once for both front ends (PAR-09): a
 * simulation of one scenario, its variables permuted, writes a REP file for each run, and each
 * becomes a plot of its own, titled by the file's `;;TITLE:` line or else its name. How the tracks
 * are plotted, over the ground or by dead reckoning, is asked once for every run (or the analyst's
 * remembered choice is used). A run already in the catalogue, the same contents under any name, is
 * not imported again, so importing the folder again brings in only new runs, and carries on after a
 * stop. The runs are imported one at a time through the same import as a single file, with
 * progress and Stop; a run that cannot be imported is listed and the rest go on. Nothing is dropped
 * silently: the summary offers what was not imported. The command line does the same
 * (`python -m debrief_io import-runs`, debrief_io.runs).
 */
import { count } from "../../../src/format.js";
import { modeChoices, REMEMBER_LABEL, type PlottingMode } from "../../../src/importmode.js";
import type { PickedFile } from "./host.js";
import { NO_SERVICE, NOTHING_IMPORTED, type ImportHost, type ImportOptions } from "./importplot.js";
import type { CataloguesNode } from "../catalogues.js";
import { registerCommands, type Host } from "./register.js";

/** One run's file, and the item already holding its contents, if any: it is not imported again. */
export interface RunFile {
  file: PickedFile;
  item?: string;
}
/** The runs chosen, and where from, in words (a folder's path, or "the files chosen"). */
export interface PickedRuns {
  from: string;
  runs: RunFile[];
}

export interface RunsHost extends ImportHost {
  /**
   * The runs to import into a catalogue: VS Code, the REP files in a folder chosen (or given), as
   * the tool service lists them (debrief/folder_runs); the playground, the REP files uploaded. Each
   * with the item already holding it. Undefined if the analyst cancelled.
   */
  pickRuns(store: string, folder?: string): Promise<PickedRuns | { problem: string } | undefined>;
  /**
   * Long work shown as it goes, with a way to stop it (VS Code's progress notification and its
   * Cancel; the playground's note and its Stop): report says what is being done now; stopped,
   * whether the analyst asked to stop.
   */
  progress<T>(title: string, work: (report: (text: string) => void, stopped: () => boolean) => Promise<T>): Promise<T>;
}

export const NO_RUNS = "There are no REP files there to import.";
export const SHOW_DETAILS = "Show what was not imported";
export const RUNS_COMMANDS = { importRuns: "debrief.importRuns" } as const;

/** The question asked once for every run's tracks. */
export const runsQuestion = (runs: number): string => `How are the tracks in ${runs === 1 ? "this run" : `these ${runs} runs`} plotted?`;

/** What an import of runs did, in the words the command line says too (debrief_io.runs.runs_summary). */
export function runsSummary(imported: number, already: number, failed: number, notReached: number): string {
  const parts = [`Imported ${count(imported, "run")}.`];
  if (already) parts.push(`${count(already, "run was", "runs were")} already in the catalogue.`);
  if (failed) parts.push(`${count(failed, "file")} could not be imported.`);
  if (notReached) parts.push(`Stopped before ${count(notReached, "run")}.`);
  return parts.join(" ");
}

/** What an agent or a test gives: the catalogue, the folder (VS Code), and how tracks are plotted. quiet: told without buttons. */
export interface RunsGiven {
  store?: string;
  folder?: string;
  mode?: PlottingMode;
  quiet?: boolean;
}
/** What happened, run by run: the plots made, the runs already there, those that failed (with why) and those not reached. */
export interface RunsDone {
  imported: { name: string; item: string }[];
  already: { name: string; item: string }[];
  failed: { name: string; problem: string }[];
  notReached: string[];
  summary: string;
}

/** Import a folder of runs, one plot each, into a catalogue. */
export async function importRuns(host: RunsHost, given: RunsGiven = {}): Promise<RunsDone | { problem: string } | undefined> {
  const fail = (severity: "warning" | "error", problem: string) => (void host.message(severity, problem), { problem });
  if (!host.serviceReady()) return fail("error", NO_SERVICE);
  const store = await host.chooseCatalogue("import", given.store);
  if (typeof store === "object") return fail("warning", store.problem);
  if (!store) return undefined;
  let picked: Awaited<ReturnType<RunsHost["pickRuns"]>>;
  try {
    picked = await host.pickRuns(store, given.folder);
  } catch (error) {
    return fail("error", (error as Error).message);
  }
  if (!picked) return undefined;
  if ("problem" in picked) return fail("warning", picked.problem);
  if (!picked.runs.length) return fail("warning", NO_RUNS);
  const already = picked.runs.filter((r) => r.item).map((r) => ({ name: r.file.name, item: r.item! }));
  const todo = picked.runs.filter((r) => !r.item);
  const done: RunsDone = { imported: [], already, failed: [], notReached: [], summary: "" };
  if (!todo.length) {
    done.summary = runsSummary(0, already.length, 0, 0);
    void host.message("info", done.summary);
    return done;
  }

  // How every run's tracks are plotted (CAP-01): asked once, or the analyst's remembered choice.
  let options: ImportOptions;
  const remembered = given.mode ? "ask" : await host.importMode();
  if (given.mode) options = { modes: given.mode };
  else if (remembered !== "ask") options = { modes: remembered, remembered: host.rememberedNote };
  else {
    const answer = await host.askRemembering({
      title: runsQuestion(todo.length),
      text: "Every track in every run is plotted the same way: over the ground, as logged, or dead reckoned from course and speed",
      choices: modeChoices().map((c) => ({ label: c.label, description: c.description, id: c.mode })),
      remember: REMEMBER_LABEL,
    });
    if (!answer) {
      void host.message("info", NOTHING_IMPORTED);
      return undefined;
    }
    if (answer.remember) await host.setImportMode(answer.choice as PlottingMode);
    options = { modes: answer.choice };
  }

  // One run at a time, through the same import as a single file: each whole or not at all.
  const omitted: string[] = [];
  await host.progress(`Importing ${count(todo.length, "run")}`, async (report, stopped) => {
    for (const [n, run] of todo.entries()) {
      if (stopped()) {
        done.notReached = todo.slice(n).map((r) => r.file.name);
        return;
      }
      report(`${n + 1} of ${todo.length}: ${run.file.name}`);
      try {
        const imported = await host.importFile(store, run.file, options, false);
        done.imported.push({ name: run.file.name, item: imported.item });
        omitted.push(...imported.omitted.map((line) => `${run.file.name}: ${line}`));
      } catch (error) {
        done.failed.push({ name: run.file.name, problem: (error as Error).message });
      }
    }
  });
  if (done.imported.length) await host.refreshCatalogues();
  done.summary = runsSummary(done.imported.length, already.length, done.failed.length, done.notReached.length);
  // The service's refusal names the file already; a failure that does not is named here.
  const details = [...done.failed.map((f) => (f.problem.startsWith(f.name) ? f.problem : `${f.name} could not be imported: ${f.problem}`)), ...omitted];
  if (given.quiet) {
    void host.message("info", done.summary);
    return done;
  }
  const severity = done.failed.length ? "warning" : "info";
  const extra = !done.failed.length && omitted.length ? " Some content was not imported." : "";
  const choice = await host.message(severity, `${done.summary}${extra}`, details.length ? [SHOW_DETAILS] : []);
  if (choice === SHOW_DETAILS) await host.showNotImported({ name: picked.from, path: picked.from }, details);
  return done;
}

/**
 * Importing a folder of runs, registered once for both hosts: into the catalogue of the row it was
 * run on (or the one given); given a folder and a mode (agents and tests), nothing is asked.
 */
export function registerImportRuns(host: Host, runs: RunsHost): void {
  registerCommands(host, RUNS_COMMANDS, {
    importRuns: (node?: CataloguesNode, given?: RunsGiven) => {
      const store = given?.store ?? (node?.kind === "catalogue" ? node.catalogue.store : undefined);
      return importRuns(runs, {
        ...(store && { store }),
        ...(given?.folder && { folder: given.folder, quiet: true }),
        ...(given?.mode && { mode: given.mode }),
      });
    },
  });
}
