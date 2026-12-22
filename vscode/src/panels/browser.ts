/**
 * The Plot browser in VS Code (docs/plot-browser-srd.md): one editor tab (BRW-35), drawing the
 * same component as the playground's (webview/browsercontrol.ts, BRW-01). It opens from the
 * Catalogues view's title bar, the Command Palette and a catalogue's menu (BRW-34), and by itself
 * as Debrief's home page when VS Code starts in a workspace with catalogues and no plot open,
 * unless the analyst turned that off (BRW-33). Plots open beside it (BRW-36).
 *
 * The extension reads the catalogues (src/catalogue.ts, the items alone, BRW-15) and the analyst's
 * favourites, and builds what the browser shows with the shared flow (flows/browser.ts); what the
 * analyst asks is made there too. The analyst's view (filters, sort, layout) is kept in the
 * workspace's state, never in a catalogue, and given back when the tab opens again (BRW-16).
 */
import * as vscode from "vscode";
import type { BrowserState, BrowserView, MessageOf, PlotInStore, PlotSketch, SetRunProgress } from "@debrief/schemas";
import { checkMessage } from "../messages.js";
import { receiveBrowser } from "../../webview/dispatch.js";
import { SHOW_ANALYSIS } from "../analysisbar.js";
import { startup } from "../startup.js";
import { WebviewHost } from "./webviewhost.js";

export const PLOT_BROWSER = "debrief.plotBrowser";
export const BROWSER_TITLE = "Plot browser";
/** Where the analyst's view of the browser is kept: the workspace's state. */
export const BROWSER_STATE_KEY = "debrief.plotBrowser.state";
/** The setting that opens the browser as Debrief's home page (BRW-33). */
export const OPEN_AT_START = "plotBrowser.openAtStart";

/** What the browser asks of the extension: each made through the shared flow (flows/browser.ts). */
export interface BrowserActions {
  open(plot: PlotInStore): unknown;
  tags(plots: PlotInStore[], add: string[], remove: string[]): Promise<string | undefined>;
  /** Rename a tag, or remove it, across the writable catalogues (BRW-22). */
  renameTag(tag: string, to: string | undefined): Promise<string>;
  favourite(plot: PlotInStore, on: boolean): Promise<string | undefined>;
  /** The browser's page is showing: it wants the plots. */
  wanted(): void;
  /** A plot's tracks, simplified, read from its plot file, for the map (BRW-07). */
  sketch(plot: PlotInStore): Promise<PlotSketch>;
  /** Run a tool across these plots (BRW-26, flows/crossplot.ts): what to say when it is over. */
  runOnSet(plots: PlotInStore[]): Promise<string | undefined>;
  /** Cancel the run across a set (BRW-27). */
  cancelRun(): void;
}

/**
 * Focus (BRW-37): the browser's editor group maximised and the Side Bars hidden, then the Panel
 * closed; pressed again, the groups evened out and Debrief's Side Bars and the Panel shown. Only
 * commands are run, so no setting changes and the Activity Bar stays. VS Code does not tell an
 * extension whether the Side Bars or Panel were showing, so leaving Focus shows them all.
 */
export const FOCUS_ON = ["workbench.action.maximizeEditorHideSidebar", "workbench.action.closePanel"] as const;
export const FOCUS_OFF = ["workbench.action.evenEditorWidths", SHOW_ANALYSIS, "workbench.view.extension.debrief", "workbench.action.togglePanel"] as const;

export class PlotBrowserPanel {
  private readonly host: WebviewHost<vscode.WebviewPanel>;
  private focusOn = false;
  private view?: BrowserView;
  /** The view to give the page when it is ready: the one kept, or one asked for (Browse this catalogue). */
  private pending?: BrowserState;

  constructor(
    extension: vscode.Uri,
    private readonly memento: vscode.Memento,
    private readonly actions: BrowserActions,
    private readonly log: (line: string) => void,
  ) {
    this.host = new WebviewHost(extension, { bundle: "browser", marks: PLOT_BROWSER, receive: (raw) => this.receive(raw) });
  }

  /** Whether the tab is open, for the home page and for where plots open. */
  get isOpen(): boolean {
    return !!this.host.target;
  }

  /** The column the tab is in, if it is open. */
  get column(): vscode.ViewColumn | undefined {
    return this.host.target?.viewColumn;
  }

  /** Whether the page has loaded, for tests and agents. */
  get showing(): boolean {
    return this.host.ready;
  }

  /** What the browser shows now, for tests and agents. */
  get shown(): BrowserView | undefined {
    return this.view;
  }

  /** Whether Focus is on (BRW-37), for tests and agents. */
  get focused(): boolean {
    return this.focusOn;
  }

  /** Focus on, or off again (BRW-37): the browser brought forward first, so its group is the one maximised. */
  async toggleFocus(): Promise<void> {
    const on = !this.focusOn;
    try {
      if (on) this.host.target?.reveal(undefined, false);
      for (const command of on ? FOCUS_ON : FOCUS_OFF) await vscode.commands.executeCommand(command);
      this.focusOn = on;
      if (!on) this.host.target?.reveal(undefined, false);
    } catch (error) {
      this.say(`Focus could not be ${on ? "turned on" : "turned off"}: ${(error as Error).message}`);
    }
    this.post({ kind: "show_plots", browser_focus: this.focusOn });
  }

  /** The analyst's view as kept for the workspace. */
  get state(): BrowserState {
    return this.memento.get<BrowserState>(BROWSER_STATE_KEY) ?? {};
  }

  /**
   * Bring the one browser forward, opening it if it is not (BRW-35), with these filters set if
   * given (Browse this catalogue): the rest of the analyst's view is kept.
   */
  reveal(filters?: BrowserState, preserveFocus = false): void {
    if (filters) {
      const state = { ...this.state, ...filters };
      void this.memento.update(BROWSER_STATE_KEY, state);
      this.pending = state;
    }
    const panel = this.host.target;
    if (panel) {
      panel.reveal(undefined, preserveFocus);
      if (filters && this.view) this.post({ kind: "show_plots", browser: this.view, browser_state: this.pending });
      return;
    }
    this.pending = this.state;
    this.host.open(PLOT_BROWSER, BROWSER_TITLE, vscode.ViewColumn.One);
  }

  /** The plots, as they are now: shown if the tab is open. */
  update(view: BrowserView): void {
    this.view = view;
    this.post({ kind: "show_plots", browser: view });
  }

  /** How far a run across a set has got (BRW-27). */
  running(progress: SetRunProgress): void {
    this.post({ kind: "show_plots", set_run: progress });
  }

  /** Say what became of what the analyst asked, leaving what is shown. */
  say(message: string): void {
    this.post({ kind: "show_plots", message });
  }

  /** A message from the page; tests may pass one as if the page had sent it. The shared receiver (webview/dispatch.ts, PAR-13). */
  receive(raw: unknown): Promise<void> {
    return this.receiver(raw);
  }
  private readonly receiver = receiveBrowser(
    {
      ready: () => {
        this.host.readied();
        this.actions.wanted();
        if (this.view) this.post({ kind: "show_plots", browser: this.view, browser_state: this.pending ?? this.state, browser_focus: this.focusOn });
        this.pending = undefined;
      },
      open: (plot) => this.actions.open(plot),
      tags: async (plots, add, remove) => {
        const said = await this.actions.tags(plots, add, remove);
        if (said) this.say(said);
      },
      favourite: async (plot, on) => {
        const said = await this.actions.favourite(plot, on);
        if (said) this.say(said);
      },
      stateChanged: (state) => void this.memento.update(BROWSER_STATE_KEY, state),
      sketch: async (plot) => this.post({ kind: "show_plots", sketch: await this.actions.sketch(plot) }),
      renameTag: async (tag, to) => this.say(await this.actions.renameTag(tag, to)),
      focus: () => this.toggleFocus(),
      runOnSet: async (plots) => {
        const said = await this.actions.runOnSet(plots);
        if (said) this.say(said);
      },
      cancelRun: () => this.actions.cancelRun(),
    },
    checkMessage,
    (panel) => this.log(`webview_message_refused panel=${panel}`),
  );

  private post(message: MessageOf<"show_plots">): void {
    if (this.host.post(message) && message.browser && message.browser_state) startup.shown(PLOT_BROWSER, message.browser.plots.length > 0);
  }
}
