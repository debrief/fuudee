/**
 * A tool run across a set of plots from the Plot browser (BRW-26, BRW-27; CAP-26, CAP-27, CAP-30),
 * written once for both front ends (PAR-09). The analyst names the tracks once for the whole set,
 * from those the plots share (decision, product owner, 16 Dec 2026), then picks a tool that fits
 * them, the others shown with why they do not; a tool with parameters opens its form. Each plot
 * is then run read-only, one after another, the browser showing "12 of 40 plots" with Cancel; the
 * runs are gathered into one result, a Plot column first, shown in the results panel. Nothing is
 * written to any plot ([design note](../../../../docs/notes/cross-plot-runs.md)).
 *
 * From the results panel the result can be saved as a catalogue item of its own, its parents the
 * plots that contributed (CAP-26); a saved result opens from the Catalogues tree or the Plot
 * browser into the results panel again.
 */
import type { CrossPlotResult, CrossPlotRun, ParameterValue, PlotInStore, SetRunProgress, ToolDeclaration } from "@debrief/schemas";
import { count } from "../../../src/format.js";
import type { BrowserHost } from "./browser.js";
import type { Choice } from "./host.js";

export interface CrossPlotHost extends BrowserHost {
  /** Every tool the libraries declare. */
  tools(): readonly ToolDeclaration[];
  /** The tools, by name, that can run across a set on tracks of these kinds (debrief/tools_for_selection with set_of_plots). */
  toolsForSet(kinds: string[]): Promise<string[]>;
  /** The tool's parameters from its form (TL-07), opened for the set; undefined if the analyst cancelled. */
  askParameters(tool: ToolDeclaration, actingOn: string): Promise<ParameterValue[] | undefined>;
  /** Run the tool read-only on one plot (debrief/run_on_plot): what became of it. */
  runOnPlot(tool: string, plot: PlotInStore, trackNames: string[], parameters: ParameterValue[]): Promise<CrossPlotRun>;
  /** Gather the runs into one result (debrief/gather_runs). */
  gatherRuns(tool: string, trackNames: string[], parameters: ParameterValue[], runs: CrossPlotRun[], started: string): Promise<CrossPlotResult>;
  /** Show the browser how far the run has got. */
  setRunProgress(progress: SetRunProgress): void;
  /** Show the gathered result in the results panel, bringing it into view (BRW-38): where it is saved, if it is, and what to say. */
  showCrossPlot(result: CrossPlotResult, saved?: PlotInStore, message?: string): void;
  /** Save it as a catalogue item in this store (debrief/save_result): the item and its title. */
  saveResult(store: string, title: string, result: CrossPlotResult): Promise<{ store: string; item: string; title: string }>;
  /** A saved result, read from its catalogue. */
  readResult(plot: PlotInStore): Promise<CrossPlotResult>;
}

/** The run going in each host, which Cancel stops between plots. */
const running = new WeakMap<CrossPlotHost, { cancelled: boolean }>();

/** Cancel the run going, if any: the plot running finishes, the rest are not reached (CAP-27). */
export function cancelSetRun(host: CrossPlotHost): void {
  const run = running.get(host);
  if (run) run.cancelled = true;
}

const fold = (name: string) => name.toLocaleLowerCase();

/** The track names every one of these plots holds, ignoring case, spelt as the first plot spells them, in order. */
export function sharedTracks(host: BrowserHost, plots: readonly PlotInStore[]): string[] {
  const found = new Map(host.catalogues().catalogues.flatMap((c) => c.plots.map((p) => [`${c.store}/${p.id}`, p.platforms ?? []] as const)));
  const each = plots.map((p) => found.get(`${p.store}/${p.item}`) ?? []);
  if (!each.length) return [];
  const rest = each.slice(1).map((names) => new Set(names.map(fold)));
  const shared = each[0].filter((name, i, all) => all.findIndex((n) => fold(n) === fold(name)) === i && rest.every((names) => names.has(fold(name))));
  return shared.sort((a, b) => a.localeCompare(b));
}

/** Whether a tool can run across a set: it returns figures and changes no feature (across.runs_on_sets). */
export const runsOnSets = (tool: ToolDeclaration): boolean =>
  tool.outputs.includes("non_spatial") && tool.outputs.every((o) => o === "non_spatial" || o === "state_change");

/** What became of the set, in a line (across.describe). */
export function describeSetRun(result: CrossPlotResult): string {
  const counts = new Map<string, number>();
  for (const run of result.plots) counts.set(run.outcome, (counts.get(run.outcome) ?? 0) + 1);
  const said = [`${result.tool_title} ran on ${counts.get("contributed") ?? 0} of ${count(result.plots.length, "plot")}`];
  for (const [outcome, words] of [
    ["skipped", "skipped"],
    ["failed", "failed"],
    ["not_reached", "not reached"],
  ] as const) {
    if (counts.get(outcome)) said.push(`${counts.get(outcome)} ${words}`);
  }
  return `${said.join(", ")}.`;
}

/** The plot's title as the browser lists it. */
function titleOf(host: BrowserHost, plot: PlotInStore): string | undefined {
  return host
    .catalogues()
    .catalogues.find((c) => c.store === plot.store)
    ?.plots.find((p) => p.id === plot.item)?.title;
}

/**
 * Run a tool across these plots, as the browser asked (BRW-26, BRW-27): what to say in the
 * browser when it is over, if anything. The result itself goes to the results panel.
 */
export async function runOnSet(host: CrossPlotHost, chosen: readonly PlotInStore[]): Promise<string | undefined> {
  // A saved result is not a plot: it is left out of the set.
  const results = new Set(host.catalogues().catalogues.flatMap((c) => c.plots.filter((p) => p.result).map((p) => `${c.store}/${p.id}`)));
  const plots = chosen.filter((p) => !results.has(`${p.store}/${p.item}`));
  if (!plots.length) return chosen.length ? "Saved results are not plots: select plots to run a tool on." : "Select the plots to run a tool on.";
  if (!host.serviceReady()) return "Running a tool needs Debrief's tool service. Run 'Debrief: Restart tool service'.";
  if (running.has(host)) return "A tool is already running on a set of plots. Cancel it, or wait for it to finish.";
  const name = `Run a tool on ${count(plots.length, "plot")}`;
  const shared = sharedTracks(host, plots);
  if (!shared.length) return `These ${count(plots.length, "plot")} share no track name, so no tool can be run on the same tracks in each.`;
  const tracks = await host.askMany({
    title: "Tracks",
    sequence: { name, step: 1, of: 2 },
    text: "The tracks the tool works on, found by name in every plot",
    choices: shared.map((label) => ({ label })),
    picked: shared.length === 1 ? shared : [],
  });
  if (!tracks?.length) return undefined;
  const offered = new Set(await host.toolsForSet(tracks.map(() => "track")));
  const tools = host.tools();
  if (!tools.some((t) => offered.has(t.name))) return `No tool can be run across plots on ${count(tracks.length, "track")}.`;
  const why = (tool: ToolDeclaration): string =>
    runsOnSets(tool) ? `Does not apply to ${count(tracks.length, "track")}` : "Changes the plot, so it runs on one plot at a time";
  const choices: Choice[] = [
    ...tools.filter((t) => offered.has(t.name)).map((t) => ({ label: t.title, id: t.name, detail: t.explanation })),
    ...tools.filter((t) => !offered.has(t.name)).map((t) => ({ label: t.title, id: t.name, description: why(t) })),
  ];
  const picked = await host.ask({ kind: "pick", title: "Tool", sequence: { name, step: 2, of: 2 }, text: `The tool to run on ${tracks.join(", ")}`, choices });
  const tool = tools.find((t) => t.name === picked);
  if (!tool) return undefined;
  if (!offered.has(tool.name)) return `${tool.title} cannot be run on this set: ${why(tool).toLocaleLowerCase()}.`;
  const actingOn = `${tracks.join(", ")} in each of ${count(plots.length, "plot")}`;
  const parameters = tool.parameters?.length ? await host.askParameters(tool, actingOn) : [];
  if (!parameters) return undefined;
  if (running.has(host)) return "A tool is already running on a set of plots. Cancel it, or wait for it to finish.";

  const run = { cancelled: false };
  running.set(host, run);
  const started = new Date().toISOString();
  const runs: CrossPlotRun[] = [];
  try {
    for (const [done, plot] of plots.entries()) {
      const title = titleOf(host, plot);
      if (run.cancelled) {
        runs.push({ ...plot, ...(title && { title }), outcome: "not_reached", reason: "The run was cancelled before this plot." });
        continue;
      }
      host.setRunProgress({ tool_title: tool.title, done, of: plots.length });
      try {
        runs.push(await host.runOnPlot(tool.name, plot, tracks, parameters));
      } catch (error) {
        runs.push({ ...plot, ...(title && { title }), outcome: "failed", reason: (error as Error).message });
      }
    }
    const result = await host.gatherRuns(tool.name, tracks, parameters, runs, started);
    host.showCrossPlot(result);
    return describeSetRun(result);
  } catch (error) {
    return `${tool.title} could not be run on the set: ${(error as Error).message}`;
  } finally {
    running.delete(host);
    host.setRunProgress({ tool_title: tool.title, done: runs.length, of: plots.length, finished: true });
  }
}

/** Whether this item is a saved result, as its catalogue lists it. */
export function isSavedResult(host: BrowserHost, plot: PlotInStore): boolean {
  return !!host
    .catalogues()
    .catalogues.find((c) => c.store === plot.store)
    ?.plots.find((p) => p.id === plot.item)?.result;
}

/** A saved result opened from the Catalogues tree or the Plot browser: shown in the results panel (CAP-26). */
export async function openResult(host: CrossPlotHost, plot: PlotInStore): Promise<string | undefined> {
  try {
    host.showCrossPlot(await host.readResult(plot), plot);
    return undefined;
  } catch (error) {
    return `The result could not be read: ${(error as Error).message}`;
  }
}

/**
 * The result shown saved as a catalogue item of its own (CAP-26): the catalogue asked (the
 * writable one holding most of its plots offered first), then its title. Its parents are the
 * plots that contributed; the result shown again, saying where it is.
 */
export async function saveResult(host: CrossPlotHost, result: CrossPlotResult): Promise<void> {
  if (!host.serviceReady()) return host.showCrossPlot(result, undefined, "Saving needs Debrief's tool service. Run 'Debrief: Restart tool service'.");
  const writable = host.catalogues().catalogues.filter((c) => !c.readOnly && !c.problem);
  if (!writable.length) return host.showCrossPlot(result, undefined, "No catalogue can be changed here, so the result cannot be saved.");
  const held = (store: string) => result.plots.filter((p) => p.store === store && p.outcome === "contributed").length;
  const ranked = [...writable].sort((a, b) => held(b.store) - held(a.store));
  const name = "Save result";
  let store = ranked[0].store;
  if (ranked.length > 1) {
    const picked = await host.ask({
      kind: "pick",
      title: "Catalogue",
      sequence: { name, step: 1, of: 2 },
      text: "The catalogue to save the result in",
      choices: ranked.map((c) => ({ label: c.title, id: c.store, description: held(c.store) ? `holds ${count(held(c.store), "of its plots", "of its plots")}` : undefined })),
      default: ranked[0].title,
    });
    if (!picked) return host.showCrossPlot(result);
    store = picked;
  }
  const ran = result.plots.filter((p) => p.outcome === "contributed").length;
  const title = await host.askText({
    title: ranked.length > 1 ? `${name} (2 of 2): title` : name,
    prompt: "The result's title, as the catalogue lists it",
    value: `${result.tool_title}, ${ran} of ${count(result.plots.length, "plot")}`,
    validate: (text) => (text.trim() ? undefined : "A title needs at least one letter or number."),
  });
  if (title === undefined) return host.showCrossPlot(result);
  try {
    const saved = await host.saveResult(store, title.trim(), result);
    await host.refreshBrowser();
    const where = host.catalogues().catalogues.find((c) => c.store === saved.store)?.title ?? saved.store;
    host.showCrossPlot(result, { store: saved.store, item: saved.item }, `Saved in ${where} as ${saved.title}.`);
  } catch (error) {
    host.showCrossPlot(result, undefined, `The result was not saved: ${(error as Error).message}`);
  }
}
