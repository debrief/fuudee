/**
 * Non-spatial results (TL-13): numbers and tables, each value shown through
 * the formatting service in the analyst's units (SUB-04). Graphs arrive later;
 * until then a graph is shown as its table.
 *
 * A tool run across a set of plots (CAP-26) shows its gathered tables, each row's
 * Plot a link that opens that plot (CAP-30), then every plot of the set and what
 * became of it: contributed, skipped, failed or not reached, and why (CAP-27).
 * **Save to catalogue…** saves it as a catalogue item of its own (CAP-26).
 */
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, formatQuantity, formatTime, kindOf } from "@debrief/kernel";
import type { CrossPlotResult, CrossPlotRun, NonSpatialResult, PlotInStore, ResultColumn, ToolDeclaration, ToolResult } from "@debrief/schemas";
import { describeChanges } from "../src/format.js";
import { describeSetRun } from "./panels/flows/crossplot.js";
import { Action } from "./ui.js";
import { host, onMessage } from "./vscode.js";
import "./results.css";

function cell(column: ResultColumn, row: number): string {
  if (column.strings) {
    const text = column.strings[row];
    // UTC timestamps are shown as the analyst's time format.
    return /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(text) ? formatTime(Date.parse(text), DEFAULT_SETTINGS) : text;
  }
  const value = column.numbers?.[row];
  if (value === undefined) return "";
  if (column.unit && column.quantity_kind) {
    try {
      kindOf(column.unit);
      return formatQuantity({ value, unit: column.unit }, DEFAULT_SETTINGS);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

/** A table as tab-separated text, as shown, for pasting into a report or spreadsheet. */
function asText(table: NonSpatialResult): string {
  const rows = Math.max(...table.columns.map((c) => (c.numbers ?? c.strings ?? []).length));
  const lines = [table.columns.map((c) => c.name).join("\t")];
  for (let r = 0; r < rows; r++) lines.push(table.columns.map((c) => cell(c, r)).join("\t"));
  return lines.join("\n");
}

const rowsOf = (table: NonSpatialResult): number => Math.max(...table.columns.map((c) => (c.numbers ?? c.strings ?? []).length));

/** A table, with Copy; each row's first cell a link to its plot when the rows came from several (CAP-30). */
function Table(props: { table: NonSpatialResult; copied: boolean; onCopied: (ok: boolean) => void; plots?: PlotInStore[] }) {
  const { table, plots } = props;
  const rows = rowsOf(table);
  return (
    <section>
      <div className="heading">
        <h1>{table.title}</h1>
        <Action onClick={() => void navigator.clipboard.writeText(asText(table)).then(() => props.onCopied(true), () => props.onCopied(false))}>
          {props.copied ? "Copied" : "Copy"}
        </Action>
      </div>
      <table>
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th key={c.name} className={c.numbers ? "numeric" : undefined}>
                {c.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r}>
              {table.columns.map((c, i) => (
                <td key={c.name} className={c.numbers ? "numeric" : undefined}>
                  {i === 0 && plots?.[r] ? (
                    <a href="#" className="plot-link" title="Open this plot" onClick={(event) => (event.preventDefault(), openPlot(plots[r]))}>
                      {cell(c, r)}
                    </a>
                  ) : (
                    cell(c, r)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const openPlot = (plot: PlotInStore) => host.postMessage({ kind: "plot_open_asked", plot_in_store: { store: plot.store, item: plot.item } });

const OUTCOMES: Record<CrossPlotRun["outcome"], string> = { contributed: "Ran", skipped: "Skipped", failed: "Failed", not_reached: "Not reached" };

/** A tool's results gathered across a set of plots (CAP-26, CAP-27, CAP-30). */
function CrossPlot(props: { result: CrossPlotResult; saved?: PlotInStore; message?: string; copied?: number; onCopied: (index: number | undefined) => void }) {
  const { result, saved } = props;
  // Each showing of the result is drawn afresh (its key), so Saving… ends with the host's answer.
  const [saving, setSaving] = useState(false);
  return (
    <main>
      <div className="heading">
        <p className="summary">
          {describeSetRun(result)} Tracks: {result.track_names.join(", ")}.
        </p>
        {!saved && (
          <Action
            primary
            disabled={saving}
            onClick={() => {
              setSaving(true);
              host.postMessage({ kind: "result_save_asked" });
            }}
          >
            {saving ? "Saving…" : "Save to catalogue…"}
          </Action>
        )}
      </div>
      {props.message && (
        <p className="said" role="status">
          {props.message}
        </p>
      )}
      {result.tables.map((t, index) => (
        <Table key={index} table={t.table} plots={t.plots} copied={props.copied === index} onCopied={(ok) => props.onCopied(ok ? index : undefined)} />
      ))}
      <section>
        <h1>Plots</h1>
        <table>
          <thead>
            <tr>
              <th>Plot</th>
              <th>Outcome</th>
              <th>Why</th>
            </tr>
          </thead>
          <tbody>
            {result.plots.map((run) => (
              <tr key={`${run.store}/${run.item}`}>
                <td>
                  <a href="#" className="plot-link" title="Open this plot" onClick={(event) => (event.preventDefault(), openPlot(run))}>
                    {run.title ?? run.item}
                  </a>
                </td>
                <td>{OUTCOMES[run.outcome]}</td>
                <td>{run.reason ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="note">
        {saved
          ? "A saved result: each plot is named at the revision it ran at, and the plots themselves are unchanged."
          : "These figures are not saved yet: save them to the catalogue, or copy them, if you need them later."}
      </p>
    </main>
  );
}

function Results() {
  const [state, setState] = useState<{ tool: ToolDeclaration; result: ToolResult } | { crossPlot: CrossPlotResult; saved?: PlotInStore; message?: string; shown: number }>();
  const [copied, setCopied] = useState<number>();
  useEffect(() => {
    onMessage((message) => {
      if (message.kind === "show_results") {
        setState({ tool: message.tool, result: message.result });
        setCopied(undefined);
      } else if (message.kind === "show_cross_plot") {
        setState({ crossPlot: message.cross_plot, saved: message.plot_in_store ?? undefined, message: message.message ?? undefined, shown: Date.now() + Math.random() });
        setCopied(undefined);
      }
    });
    host.postMessage({ kind: "ready" });
  }, []);
  if (!state) return null;
  if ("crossPlot" in state) return <CrossPlot key={state.shown} result={state.crossPlot} saved={state.saved} message={state.message} copied={copied} onCopied={setCopied} />;
  const saved = describeChanges(state.result);
  return (
    <main>
      {state.tool.judgement && <p className="judgement">{state.tool.judgement}</p>}
      {(state.result.non_spatial ?? []).map((table, index) =>
        table.presentation === "number" ? (
          <section key={index}>
            <h1>{table.title}</h1>
            <p className="number">{cell(table.columns[0], 0)}</p>
          </section>
        ) : (
          <Table key={index} table={table} copied={copied === index} onCopied={(ok) => setCopied(ok ? index : undefined)} />
        ),
      )}
      <p className="note">
        {saved ? `${state.tool.title} ${saved} to the plot. ` : ""}
        These figures are not saved with the plot; copy them if you need them later.
      </p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Results />);
