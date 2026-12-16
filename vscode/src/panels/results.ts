/**
 * Non-spatial results in a temporary panel (TL-13), kept while its tab is hidden (webviewhost.ts);
 * or a tool's results gathered across a set of plots, each row opening its plot (CAP-30).
 */
import * as vscode from "vscode";
import type { CrossPlotResult, PlotInStore, ToolDeclaration, ToolResult } from "@debrief/schemas";
import { checkMessage } from "../messages.js";
import { receiveResults } from "../../webview/dispatch.js";
import { WebviewHost } from "./webviewhost.js";

export class ResultsPanel {
  private readonly host: WebviewHost<vscode.WebviewPanel>;
  private pending?: { tool: ToolDeclaration; result: ToolResult } | { crossPlot: CrossPlotResult; saved?: PlotInStore; message?: string };

  constructor(extension: vscode.Uri, open: (plot: PlotInStore) => unknown, save: (result: CrossPlotResult) => unknown) {
    // The shared receiver (webview/dispatch.ts, PAR-13): a message Debrief's page never sends is ignored.
    const receive = receiveResults(
      {
        ready: () => {
          this.host.readied();
          this.send();
        },
        open,
        save: () => (this.pending && "crossPlot" in this.pending ? save(this.pending.crossPlot) : undefined),
      },
      checkMessage,
      () => undefined,
    );
    this.host = new WebviewHost(extension, { bundle: "results", receive: (raw) => void receive(raw) });
  }

  show(tool: ToolDeclaration, result: ToolResult): void {
    this.pending = { tool, result };
    this.reveal(`Results: ${tool.title}`);
  }

  /** A tool's results gathered across a set of plots (CAP-26): where it is saved, if it is, and what to say. */
  showCrossPlot(result: CrossPlotResult, saved?: PlotInStore, message?: string): void {
    this.pending = { crossPlot: result, ...(saved && { saved }), ...(message && { message }) };
    this.reveal(`Results: ${result.tool_title}, ${result.plots.length} plots`);
  }

  /** What the page shows, for tests and agents. */
  get shown(): CrossPlotResult | ToolResult | undefined {
    return this.pending && ("crossPlot" in this.pending ? this.pending.crossPlot : this.pending.result);
  }

  private reveal(title: string): void {
    const open = this.host.target;
    // The page's own title is "Results"; the tab's names the tool.
    const panel = open ?? this.host.open("debrief.results", "Results", vscode.ViewColumn.Beside);
    if (open) open.reveal(undefined, true);
    panel.title = title;
    this.send();
  }

  private send(): void {
    if (!this.pending) return;
    if ("crossPlot" in this.pending) {
      const { crossPlot, saved, message } = this.pending;
      this.host.post({ kind: "show_cross_plot", cross_plot: crossPlot, ...(saved && { plot_in_store: saved }), ...(message && { message }) });
      return;
    }
    this.host.post({
      kind: "show_results",
      tool: this.pending.tool,
      result_title: this.pending.tool.title,
      result: this.pending.result,
    });
  }
}
