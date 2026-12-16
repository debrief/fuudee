/**
 * A tool run across a set of plots from the Plot browser (BRW-26, BRW-27; CAP-26, CAP-27, CAP-30),
 * written once for both front ends (PAR-09). The analyst names the tracks once for the whole set,
 * from those the plots share (decision, product owner, 16 Dec 2026), then picks a tool that fits
 * them, the others shown with why they do not; a tool with parameters opens its form. Each plot
 * is then run read-only, one after another, the browser showing "12 of 40 plots" with Cancel; the
 * runs are gathered into one result, a Plot column first, shown in the results panel. Nothing is
 * written to any plot ([design note](../../../../docs/notes/cross-plot-runs.md)).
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
  /** Show the gathered result in the results panel, bringing it into view (BRW-38). */
  showCrossPlot(result: CrossPlotResult): void;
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
export async function runOnSet(host: CrossPlotHost, plots: readonly PlotInStore[]): Promise<string | undefined> {
  if (!plots.length) return "Select the plots to run a tool on.";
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
  const chosen = await host.ask({ kind: "pick", title: "Tool", sequence: { name, step: 2, of: 2 }, text: `The tool to run on ${tracks.join(", ")}`, choices });
  const tool = tools.find((t) => t.name === chosen);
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
