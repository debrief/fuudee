/**
 * Debrief for VS Code: catalogues, map, outline and tools (Phase 1 tracer).
 *
 * Everything that changes data goes through the Python tool service, where
 * domain logic lives (PRN-03); the extension reads catalogues to display them.
 */
import { userInfo } from "node:os";
import * as vscode from "vscode";
import type { AmbiguityResolution, BrowserView, StacItem, AnnotationSpec, ContextTracksEnum, LineStringGeometry, CoverageReport, KnownStore, FigureSource, RevisionShown, NarrativeSpec, ReviewFlag, ReviewFlagListed, TimelineEntry, ParameterValue, PlotView, SharedState, SharedStateChange, TimeRange, TmaRequest, TmaView, ToolDeclaration, ToteResult, ToteView as ToteChoice, TrackEdit } from "@debrief/schemas";
import { formatBearing, formatPosition, formatQuantity, formatTime, parsePosition, POSITION_EXAMPLE, UNIT_LABELS } from "@debrief/kernel";
import { defaultPivotIndex, describeDistance, describeSpeed, describeTurn, FIX_PROMPT, FIX_PROMPT_DR, fixIndexAt, fixMeans, fixToEdit, jumpSpeed, legNow, mergedName, mergePlan, periodIndices, readArrayOffset, arrayOffsetTitle, readBearing, readDistance, readSpeed, readTurn } from "../webview/trackedit.js";
import { reckoningOf, type Anchor } from "@debrief/kernel";
import { MODE_LABELS, REMEMBERED_IN_VSCODE, type PlottingMode } from "./importmode.js";
import { addStore, DEFAULT_TMA_ERROR_CUT_OFF, favourites, loadConfig, narrativeAnswers, removeStore, sameLocation, tmaErrorCutOff, trackImportMode, updateConfig, withNarrativeAnswers, withTmaErrorCutOff, withFavourite, withTrackImportMode, type TrackImportMode } from "@debrief/config";
import { changedSince, historyOnDisk, knownStores, openPlot, plotFile, readSavedResult, type OpenedPlot } from "./catalogue.js";
import { existsSync, statSync, unwatchFile, watchFile } from "node:fs";
import { mkdir, readFile, realpath, rename, rm, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { count, describeTimes, settings as displaySettings } from "./format.js";
import type { NarrativeChoices } from "./narrativeimport.js";
import { placeToolTime } from "../webview/timelogic.js";
import { cutChoices, cutNow, cutTitle, describeCut, featureName, KEEP_CHOICES, placeOfCut, resolutionFor, type ArrayMode, scopeChoices, sensorsOf, type CutScope, type Keep, type ResolveContext } from "@debrief/kernel";
import { AnnotationPanel } from "./panels/annotation.js";
import { FormPanel } from "./panels/form.js";
import { MapPanel } from "./panels/map.js";
import { OPEN_AT_START, PlotBrowserPanel } from "./panels/browser.js";
import { browserView, favouritePlot, registerBrowser, renameTag, tagPlots } from "../webview/panels/flows/browser.js";
import { cancelSetRun, isSavedResult, openResult, runOnSet, saveResult as saveResultFlow, type CrossPlotHost } from "../webview/panels/flows/crossplot.js";
import { sketchOf } from "../webview/browserlogic.js";
import { ResultsPanel } from "./panels/results.js";
import { TIME_VIEW, TimeView } from "./panels/timeview.js";
import { TOTE_VIEW, ToteView } from "./panels/toteview.js";
import { BEARINGS_VIEW, BearingsView, type BearingsPosted, type BearingsWhere } from "./panels/bearingsview.js";
import { BEARINGS_WINDOW, BearingsHost, type PoppedOut } from "./panels/bearingshost.js";
import { TIMELINE_VIEW, TimelineView } from "./panels/timelineview.js";
import { COVERAGE_VIEW, CoverageView } from "./panels/coverageview.js";
import { registerView } from "./panels/webviewhost.js";
import { showSideBars } from "./sidebars.js";
import { startup, type StartupSnapshot } from "./startup.js";
import { toteMenu, withMapLines, withPrimary, withSecondaries } from "../webview/totelogic.js";
import { CONFLICT, NEEDS_CONFIRMATION, NEWER_SCHEMA, ServiceError, ToolService, type Agent, type AnnotationChange, type NarrativeChange, type ExportedImage, type HostRequest, type OpenedView, type ToolListing, type TracedImage, type TrackChange } from "./service.js";
import type { CleanChange } from "./service.js";
import { ALL_PROBLEM, AT_EVERY_FIX, changesOf, choiceFromValue, choicesFor, describeInterval, FIELD_NAMES, FIELDS, formState, readInterval, type Field, type FieldState } from "@debrief/kernel";
import { describeJump, describeMark, describeWindow, fixRows, isDeadReckoned, jumpsFound, markAt, readThreshold, readWindow, smoothingNote, trackLabel } from "../webview/fixes.js";
import { HistoryProvider } from "./views/history.js";
import { insideFolders, NOT_FOUND, OUTSIDE_FOLDERS, revisionOf, type ExportChoice } from "./figures.js";
import { DiagnosticLog, hashed, logKey, serviceLine, toolRunLine } from "./diagnostics.js";
import { hiddenIds, hiddenNotice, isFeature, setViewOf, timeWindowOf, viewOf, type PlotFeature } from "./hidden.js";
import { specOfFeature } from "../webview/annotationlook.js";
import { FIX_COLOURS, TRACK_COLOURS } from "../webview/palette.js";
import { Session, timeProblem } from "./session.js";
import { CataloguesProvider, type CollationMarks } from "./views/catalogues.js";
import { featureIdsOf, keysOf, OutlineProvider, type Node as OutlineNode } from "./views/outline.js";
import { ToolsProvider } from "./views/tools.js";
import { colourGiven, hexColour, selectionChildren, selectionColour, selectionVisibility, type Visibility } from "../webview/outlinetoolbar.js";
import { featureIdsOfPicks, fixKey, formLegOf, legKey, mapRowOf, outlineChoice, outlineOperations, pickOf, type Operation, type OperationContext, type OperationId, type OutlineFocus, type OutlinePick } from "../webview/outlinemodel.js";
import { answerOf, choiceOf, labelOf, Refusal, titleOf, type Choice, type FlowHost, type ManyQuestion, type OpenSpec, type Panel, type PickedFile, type PlotRef, type Question, type RememberQuestion, type SaveSpec, type SaveTarget, type Severity, type TextQuestion } from "../webview/panels/flows/host.js";
import { confirmNewerSchema as askNewerSchema, runTool as runToolFlow, type Ran } from "../webview/panels/flows/runtool.js";
import { move as moveFlow, registerHistory, type How } from "../webview/panels/flows/move.js";
import { registerTrackEdits } from "../webview/panels/flows/tracks.js";
import { trackEditCommands } from "./features/trackedits.js";
import { sensorCommands } from "./features/sensors.js";
import { annotationCommands } from "./features/annotations.js";
import { timeCommands } from "./features/time.js";
import { assistantAccess } from "./features/assistant.js";
import { walkthroughCommands } from "./features/walkthroughs.js";
import { registerPresentation } from "../webview/panels/flows/presentation.js";
import { registerAnnotations } from "../webview/panels/flows/annotations.js";
import { registerTote } from "../webview/panels/flows/tote.js";
import { registerCuts } from "../webview/panels/flows/cuts.js";
import { registerArrayOffset } from "../webview/panels/flows/arrayoffset.js";
import { collate as collateFlow, registerCollation, sayReviewFlags, type CollationHost, type CoverageAsk } from "../webview/panels/flows/collation.js";
import type { CataloguesNode } from "../webview/panels/catalogues.js";
import { registerTime } from "../webview/panels/flows/time.js";
import { addPlotFile as addPlotFileFlow, registerImportPlot, type ImportHost } from "../webview/panels/flows/importplot.js";
import { registerImportRuns } from "../webview/panels/flows/importruns.js";
import { registerNarrativeImport } from "../webview/panels/flows/narrative.js";
import { registerSensorImport } from "../webview/panels/flows/sensor.js";
import { exportImage as exportFlow, registerExport, type ExportHost } from "../webview/panels/flows/exportimage.js";
import { registerBearings } from "../webview/panels/flows/bearings.js";
import type { Host } from "../webview/panels/flows/register.js";
import { operationContext as contextOf, registerOperations, runOperation as runOperationFlow, type OperationHost, type OperationState } from "../webview/panels/flows/operation.js";
import { AFTER_OPEN, BESIDE, BY_HAND, LOG_FILE, openedEvent, openOnFirstRun, prepare, serviceEvent, toteCompares, TOURS, tourOfEvent, WalkthroughProgress } from "./walkthroughs.js";
import { doneLabel, nextLabel, NO_SOLUTION, withSolution } from "../walkthroughs/contribute.mjs";
import { bakedStamp, buildDetails, buildInfo, buildStatus, describeBuild } from "./build.js";

/** What the integration tests and agents can inspect. */
/** The Outline toolbar's context keys (product owner, 28 Oct 2026). */
export interface OutlineToolbarKeys {
  visibility: Visibility;
  colourable: boolean;
  hasChildren: boolean;
  selected: boolean;
}

export interface DebriefApi {
  session: Session;
  /**
   * Shared state for other extensions (SUB-27): current time, selection and
   * viewport of the open plot, or undefined with none open.
   */
  getState: () => SharedState | undefined;
  /**
   * Set some or all of shared state. Returns why it was refused, if it was.
   * who names the caller (an extension id, say), which listeners are told.
   */
  setState: (change: SharedStateChange, who?: string) => string | undefined;
  /** Called with each change to shared state and the view, extension or tool that made it. */
  onDidChangeState: (listener: (change: SharedStateChange, origin: string) => void) => vscode.Disposable;
  ready: Promise<void>;
  tools: () => ToolListing | undefined;
  /** Whether the map has drawn the current plot, for tests and agents. */
  mapShowing: () => string | undefined;
  /** The catalogues open to an assistant now, by id (CAP-46), for tests and agents. */
  assistantReads: () => readonly string[];
  /** The tools offered for the current selection. */
  offered: () => string[];
  /** Why tools are not available, if they are not. */
  toolsProblem: () => string | undefined;
  /** How many features the map says are hidden, for tests and agents. */
  hiddenOnMap: () => number | undefined;
  /** Whether the time controller in the side bar has loaded, for tests and agents. */
  timeControllerShowing: () => boolean;
  /** How the map was last told to draw tracks outside the window, for tests and agents. */
  mapContext: () => string | undefined;
  /** The Tote's choice the map was last told of, for its lines from the primary to each secondary, for tests and agents. */
  mapTote: () => ToteChoice | undefined;
  /** The Outline's row the map was last told of (a TMA solution's leg, position or itself), for tests and agents. */
  mapOutlineRow: () => MapPanel["outlineRow"];
  /** How many times the plot's view has been read again after a change on disk, for tests. */
  viewChecks: () => number;
  /** Whether the Tote view in the right side bar has loaded, for tests and agents. */
  toteShowing: () => boolean;
  /** Whether the Timeline view in the panel has loaded, for tests and agents. */
  timelineShowing: () => boolean;
  /**
   * The Outline's rows under a row's, by its key (a track's sensors, CAP-22; a sensor's cuts, a
   * solution's legs and a leg's positions, 27 Oct 2026): their labels, descriptions, keys and menus, for tests and agents.
   */
  outlineChildren: (id: string) => { label: string; description: string; key?: string; context?: string }[];
  /** The Outline's rows chosen, by key (a leg's or a position's is its solution's with #leg2 or #fix14), for tests and agents. */
  outlineKeys: () => string[];
  /** The Outline toolbar's context keys as last set (product owner, 28 Oct 2026), for tests. */
  outlineToolbar: () => OutlineToolbarKeys;
  /** A feature's own row in the Outline, as it reads: for tests. */
  outlineItem: (id: string) => { label: string; description: string } | undefined;
  /** A message to the extension as the Timeline's page sends it (Ctrl+Z there posts undo_asked), for tests. */
  timelineMessage: (message: unknown) => void;
  /** Whether the Coverage view has loaded, for tests and agents. */
  coverageShowing: () => boolean;
  /** The open plot's coverage last shown (CAP-08 to CAP-12), for tests and agents. */
  coverage: () => CoverageReport | undefined;
  /** A message to the extension as the Coverage page sends it, for tests. */
  coverageMessage: (message: unknown) => void;
  /** Whether the Plot browser's page has loaded, and what it shows, for tests and agents. */
  browserShown: () => { showing: boolean; open: boolean; focused: boolean; view?: BrowserView };
  /** A message to the extension as if the Plot browser's page had sent it, for tests. */
  browserMessage: (message: unknown) => Promise<void>;
  /** A message to the extension as if the Bearings view had sent it (tests); from, as if from the page in the panel or popped out, which is refused unless live. */
  bearingsMessage: (message: unknown, from?: BearingsWhere) => Promise<void>;
  /** What the Catalogues tree marks: new data and review flags (CAP-10, CAP-12), for tests and agents. */
  catalogueMarks: () => CollationMarks;
  /** The narrative entry the map shows beside its track at current time, for tests and agents (CAP-20). */
  mapNarrative: () => TimelineEntry | undefined;
  /** The earlier revision the map shows read-only, if it does (an image traced to its plot, SUB-25), for tests and agents. */
  mapRevision: () => RevisionShown | undefined;
  /** What the last export said: its file, its ID and whether the plot's export log has it, for tests and agents. */
  lastExport: () => ExportedImage | undefined;
  /** The Tote's values last shown, and how long answers took to show (CAP-06, NFR-04), for tests and agents. */
  tote: () => ToteResult | undefined;
  toteLatency: () => { count: number; p50: number; p95: number; max: number };
  /** What the bearing view was last sent: the sensors, cuts, solutions and residuals (CAP-21), for tests and agents. */
  bearings: () => TmaView | undefined;
  bearingsShowing: () => boolean;
  /** Whether Bearings is in sight now, in the panel below the editor unless moved (for tests). */
  bearingsVisible: () => boolean;
  /** The Bearings plot as last drawn, CSS pixels: its height and each pane's width (tma_plot_drawn), for tests. */
  bearingsPlot: () => { height: number; panes: number[] } | undefined;
  /** Where Bearings is live (the panel, or popped out), whether the panel shows its placeholder, and how the last pop out ended, for tests. */
  bearingsPlace: () => {
    where?: BearingsWhere;
    placeholder: boolean;
    popped?: PoppedOut;
    moveAsked: number;
    panel?: { viewType: string; title: string; visible: boolean };
  };
  /** The last message of a kind posted to Bearings' page, and to which surface, whether it took it, for tests. */
  bearingsPosted: (kind: string) => BearingsPosted | undefined;
  /** As VS Code restoring a popped-out Bearings after a reload does, for tests. */
  restoreBearingsWindow: (panel: vscode.WebviewPanel) => Promise<void>;
  /** The cuts the map is waiting for two clicks on, for a first guess. */
  mapGuessing: () => TmaRequest | undefined;
  /** When the extension activated and each webview loaded and was first shown something (docs/notes/webview-startup.md). */
  startupTimings: () => StartupSnapshot;
  /** The walkthrough steps the analyst has done, by their events (CAP-25), for tests and agents. */
  walkthroughEvents: () => string[];
  /**
   * For tests only: act on a message as if the map had sent it (drawing or dragging an
   * annotation, say). Present only when the extension runs under test, so no other
   * extension can pose as the map.
   */
  fromMap?: (message: unknown) => Promise<void>;
  /** For tests only: a request to the tool service as an agent sends it (an agent's export, drawn by the map). */
  asAgent?: (method: string, params: Record<string, unknown>) => Promise<unknown>;
  /** For tests only: the walkthroughs as if nothing were done yet, every step unticked. */
  forgetWalkthroughs?: () => void;
  /** Whether this activation opened the first walkthrough on the Get Started page (the first after install), once it has decided. */
  walkthroughOnActivation: () => Promise<boolean>;
  /** For tests only: activation's first-run check again, on the same global state, as the next start would make it. */
  walkthroughOnNextStart?: () => Promise<boolean>;
}

export function activate(context: vscode.ExtensionContext): DebriefApi {
  startup.mark("extension", "activate_start");
  const output = vscode.window.createOutputChannel("Debrief");
  // Everything logged is redacted, on screen and in the file (NFR-14).
  const diagnostics = new DiagnosticLog(context.logUri.fsPath, (line) => output.appendLine(line));
  const log = (line: string) => diagnostics.write("info", line);
  const configFile = process.env.DEBRIEF_CONFIG || undefined;
  const session = new Session();
  // Walkthroughs (CAP-25): each step ticks when the analyst does it, by its context key.
  // A walkthrough's last step done: the next offered there and then, as the playground's button below the steps offers it (§6, open issue 4).
  const offerNext = async (id: string) => {
    const at = TOURS.findIndex((t) => t.id === id);
    const tour = TOURS[at];
    const after = TOURS[at + 1];
    log(`walkthrough_finished tour=${id}`);
    if (!after) return void vscode.window.showInformationMessage(`${doneLabel(tour, after)} Every step of the last walkthrough is ticked.`);
    const go = nextLabel(after);
    if ((await vscode.window.showInformationMessage(`${doneLabel(tour, after)} Every step is ticked.`, go)) === go) await vscode.commands.executeCommand("debrief.walkthroughs", after.id);
  };
  const walkthroughs = new WalkthroughProgress((command, ...args) => vscode.commands.executeCommand(command, ...args), context.extension.id, (line) => log(line), (id) => void offerNext(id));
  /** Where a walkthrough's copy is kept: this extension's own storage, a folder for each walkthrough, never the analyst's catalogues. */
  function walkthroughFolder(tour: string): string {
    return path.join(context.globalStorageUri.fsPath, "walkthroughs", tour);
  }
  function walkthroughStore(tour: string): KnownStore | undefined {
    return knownStores(configFile).stores.find((s) => sameLocation(s.location, path.join(walkthroughFolder(tour), "catalogue")));
  }
  /**
   * Something done to a plot ticks its walkthrough's step only on that walkthrough's copy, and
   * Coverage only once the log is imported (panel review, 17 Oct 2026): the same change to the
   * analyst's own plot, or to another walkthrough's copy, ticks nothing.
   */
  function tick(event: string | undefined, store: string | undefined, item: string | undefined): void {
    const tour = event && tourOfEvent(event);
    if (!event || !tour || !store || !item) return;
    if (walkthroughStore(tour)?.id !== store || item !== `serial-1-${tour}`) return;
    if (event === "coverageShown" && !walkthroughs.seen().includes("imported")) return;
    walkthroughs.said(event);
  }
  const tickHere = (event: string) => tick(event, session.current?.store.id, session.current?.item.id);
  // A time or a selection the analyst made (not one a plot opening, a tool or a command set):
  // the step asks for two tracks, so a selection of fewer is not it.
  session.onState((change, origin) => {
    if (!BY_HAND.has(origin)) return;
    if (change.time) tickHere("timeMoved");
    const tracks = session.current?.plot.features.filter((f) => f.properties.kind === "track").map((f) => f.id) ?? [];
    if ((change.selection?.feature_ids.filter((id) => tracks.includes(id)).length ?? 0) >= 2) tickHere("selected");
  });
  const agent: Agent = { kind: "person", name: accountName() };

  const catalogues = new CataloguesProvider(configFile);
  const outline = new OutlineProvider(session);
  const tools = new ToolsProvider(session, () => outlineOperationsNow());
  const history = new HistoryProvider((name) => listing?.tools.find((t) => t.name === name)?.title);
  const outlineView = vscode.window.createTreeView("debrief.outline", { treeDataProvider: outline, canSelectMany: true });
  /** The Outline's rows chosen, by key: features, cuts, legs and positions (product owner, 27 Oct 2026). */
  let outlineKeys: string[] = [];
  /** The rows a selection about to be made elsewhere stands for (a position clicked in Bearings, a walkthrough's step). */
  let nextKeys: string[] | undefined;
  /** The row to bring into sight for the next selection made elsewhere: undefined for the last chosen, null for none (Select all). */
  let revealNext: string | null | undefined;
  /** The Outline toolbar's context keys as set (product owner, 28 Oct 2026): what its title bar's buttons show and whether they act. */
  let toolbarKeys: OutlineToolbarKeys = { visibility: "none", colourable: false, hasChildren: false, selected: false };
  let toolbarKeysSet = false;
  /** What the Outline's rows stand for. */
  const outlinePicks = (keys: readonly string[] = outlineKeys): OutlinePick[] => {
    const index = outline.index;
    return index ? keys.map((k) => pickOf(index, k)).filter((p): p is OutlinePick => !!p) : [];
  };
  /** What the Tools' entries act on, as things stand: the Outline's rows chosen, what Bearings shows, the time window. */
  const operationState = (): OperationState => ({
    index: session.current ? outline.index : undefined,
    keys: outlineKeys,
    shownSolution: bearingsView.solutionShown,
    window: session.time?.range,
    readOnly: !!session.current?.revision,
  });
  /** What they act on for the rows given (a menu's), else the Outline's rows chosen: the shared flow's (PAR-09). */
  const operationContext = (keys?: readonly string[]): OperationContext | undefined => contextOf(operationState(), keys);
  function outlineOperationsNow(): Operation[] {
    const context = operationContext();
    return context ? outlineOperations(context) : [];
  }
  /** The Outline's rows chosen changed: Bearings follows them, the Tools offer what can be done to them. */
  function outlineChanged(chosen = false): void {
    // Rows chosen, not the same ones kept as the plot changed: a drag never undoes What changes on the map.
    if (chosen && outline.index) map.followOutline(mapRowOf(outline.index, outlinePicks()));
    bearingsView.follow(outlinePicks());
    tools.refresh();
    outline.markKeys(outlineKeys);
    updateToolbarKeys();
  }
  /**
   * The Outline toolbar's context keys (product owner, 28 Oct 2026), for the view title bar's when
   * and enablement clauses: debrief.selectionVisibility (visible, hidden, mixed or none: which eye
   * shows, and whether it acts), debrief.selectionColourable, debrief.selectionHasChildren and
   * debrief.selectionNotEmpty. Set only when they change.
   */
  function updateToolbarKeys(): void {
    const c = operationContext();
    const next: OutlineToolbarKeys = c
      ? {
          visibility: selectionVisibility(c.index, c.picks, c.readOnly).state,
          colourable: selectionColour(c.index, c.picks, c.readOnly).enabled,
          hasChildren: !selectionChildren(c.index, c.picks).reason,
          selected: c.picks.length > 0,
        }
      : { visibility: "none", colourable: false, hasChildren: false, selected: false };
    const names: Record<keyof OutlineToolbarKeys, string> = { visibility: "debrief.selectionVisibility", colourable: "debrief.selectionColourable", hasChildren: "debrief.selectionHasChildren", selected: "debrief.selectionNotEmpty" };
    for (const key of Object.keys(names) as (keyof OutlineToolbarKeys)[]) {
      if (toolbarKeys[key] !== next[key] || !toolbarKeysSet) void vscode.commands.executeCommand("setContext", names[key], next[key]);
    }
    toolbarKeys = next;
    toolbarKeysSet = true;
  }
  /** Current time to a position chosen in the Outline, the window widened to take it in if need be, shown not saved. */
  function outlineTimeTo(at: string): void {
    const range = session.time?.range;
    if (!range) return;
    const within = at >= range.start && at <= range.end;
    session.setTime({ current: at, range: within ? range : { start: at < range.start ? at : range.start, end: at > range.end ? at : range.end } }, "outline");
  }
  // What the menus need to know of the open plot: whether there is one, and whether it has a north arrow.
  session.onPlot((opened) => {
    void vscode.commands.executeCommand("setContext", "debrief.plotOpen", !!opened);
    const arrow = !!opened?.plot.features.some((f) => f.properties.kind === "annotation" && f.properties.furniture === "north_arrow");
    void vscode.commands.executeCommand("setContext", "debrief.northArrow", arrow);
  });
  context.subscriptions.push(
    output,
    vscode.window.registerTreeDataProvider("debrief.catalogues", catalogues),
    outlineView,
    vscode.window.registerTreeDataProvider("debrief.tools", tools),
    vscode.window.registerTreeDataProvider("debrief.history", history),
  );

  const map = new MapPanel(context.extensionUri, session, log);
  // The time controller, at the top of Debrief's side bar; it saves the window when the analyst lets go.
  const timeView = new TimeView(
    context.extensionUri,
    session,
    // Not saved: show the time controller what is saved again, so it never claims otherwise.
    (window) => void saveWindow(window).then(resync).then(report),
    log,
    (playing) => timeline.setPlaying(playing),
  );
  // The Tote, below it: values from the tool service at each current time; the choice of tracks saved in the island.
  const toteView = new ToteView(
    context.extensionUri,
    session,
    async (plot, time, tote) => {
      const opened = session.current;
      if (!service || opened?.item.id !== plot) return undefined;
      // An earlier revision shown read-only: the Tote of the plot as it was then, so the
      // traced view matches the image (decision, product owner, 16 Oct 2026).
      return service.tote(opened.store.id, plot, time, tote, opened.revision?.revision);
    },
    (tote) => saveTote(tote).then(resync),
    log,
  );
  // The Timeline: narrative, notes and periods in time order; choosing one moves current time to it.
  const timeline = new TimelineView(
    context.extensionUri,
    session,
    (id) => void vscode.commands.executeCommand("debrief.goToTime", id),
    async (spec, id) => {
      const done = await narrate(id ? { kind: "edit", feature: id, entry: spec } : { kind: "add", entry: spec });
      return { problem: done.problem, feature: done.feature ?? id };
    },
    async (id) => (await narrate({ kind: "delete", features: [id] })).problem,
    log,
    (on) => saveNarrativeOnMap(on).then(resync),
    // Ctrl+Z in the Timeline outside a text box (product owner, 15 Oct 2026). The page
    // decides as the key is pressed, against what has focus then, rather than a context
    // key a keybinding reads: that would reach here and back after focus moved, so a
    // Ctrl+Z typed straight after clicking into the search box could undo the plot.
    // Like the keybindings, it does nothing when there is nothing to undo or redo.
    (how) => {
      if (how === "undo" ? history.canUndo() : history.canRedo()) void vscode.commands.executeCommand(`debrief.${how}`);
    },
  );
  // The bearing view: a sensor's cuts, TMA solutions made from them, and their residuals (CAP-21).
  /** The cuts two clicks on the map are asked for, until they are made or cancelled. */
  let pendingGuess: TmaRequest | undefined;
  const bearingsView = new BearingsView(
    session,
    {
      cuts: async (sensorId) => {
        const opened = session.current;
        if (!service || !opened) return undefined;
        const answer = await service.sensorCuts(opened.store.id, opened.item.id, sensorId);
        return answer.sensors[0]?.cut_list ?? undefined;
      },
      residuals: async (solutionId) => {
        const opened = session.current;
        if (!service || !opened) return undefined;
        return (await service.tmaResiduals(opened.store.id, opened.item.id, solutionId)).residuals;
      },
      // Suggest on the first guess's form (CAP-21 as amended): reading only, refused while cuts are ambiguous.
      suggest: async (request) => {
        const opened = session.current;
        if (!service || !opened) return { problem: "Open a plot first." };
        try {
          return { suggestion: (await service.tmaSuggest(opened.store.id, opened.item.id, request)).suggestion };
        } catch (error) {
          return { problem: error instanceof Error ? error.message : String(error) };
        }
      },
    },
    {
      create: async (request) => {
        const done = await vscode.commands.executeCommand<{ problem?: string; feature?: string } | undefined>("debrief.tmaCreate", request);
        return done ?? { problem: "The solution was not made." };
      },
      guess: (request) => {
        pendingGuess = request;
        map.guess(request);
      },
      exclude: async (solutionId, cutIds, excluded) => (await vscode.commands.executeCommand<{ problem?: string } | undefined>("debrief.tmaExclude", solutionId, cutIds, excluded))?.problem,
      split: async (solutionId, at) => (await vscode.commands.executeCommand<{ problem?: string } | undefined>("debrief.tmaSplitLeg", solutionId, { at }))?.problem,
      resolve: async (cutId, keep) => (await vscode.commands.executeCommand<{ problem?: string } | undefined>("debrief.resolveAmbiguity", { keep, cut_ids: [cutId] }))?.problem,
      // A box drawn with Select bearings on (product owner, 28 Oct 2026): the same command, the same step.
      resolveCuts: async (resolution) => (await vscode.commands.executeCommand<{ problem?: string } | undefined>("debrief.resolveAmbiguity", resolution))?.problem,
      // A dot clicked: its cut, or the solution's position there, selected in the Outline (product owner, 27 Oct 2026).
      select: (id, fix) => {
        if (fix === undefined) session.select([id], "bearings");
        else chooseKeys([fixKey(id, fix)], undefined, "bearings");
      },
      // A dot right-clicked: the Outline's menu for its cut, or the solution's position there (product owner, 29 Oct 2026).
      menu: (id, fix, choose) => void vscode.commands.executeCommand("debrief.bearingsMenu", fix === undefined ? id : fixKey(id, fix), choose),
      // The error cut-off: kept in the analyst's configuration (debrief-config), shown in Settings as debrief.tma.errorCutOff.
      cutOff: (degrees) => void rememberCutOff(degrees),
      get errorCutOff() {
        return rememberedCutOff();
      },
    },
    log,
  );
  // The Bearings view's error cut-off (product owner, 25 Oct 2026): the analyst's, in their
  // Debrief configuration as the import mode is, and shown in Settings; never in a plot.
  const rememberedCutOff = (): number => {
    try {
      return tmaErrorCutOff(loadConfig(configFile));
    } catch {
      return DEFAULT_TMA_ERROR_CUT_OFF;
    }
  };
  const rememberCutOff = async (degrees: number) => {
    try {
      updateConfig((c) => withTmaErrorCutOff(c, degrees), configFile);
    } catch (error) {
      void vscode.window.showWarningMessage(`The error cut-off was not kept: ${(error as Error).message}`);
      return;
    }
    const setting = vscode.workspace.getConfiguration("debrief");
    if (setting.get<number>("tma.errorCutOff") !== degrees) await setting.update("tma.errorCutOff", degrees, vscode.ConfigurationTarget.Global);
    void bearingsView.refresh();
  };
  void (async () => {
    const setting = vscode.workspace.getConfiguration("debrief");
    const held = rememberedCutOff();
    if (setting.get<number>("tma.errorCutOff", DEFAULT_TMA_ERROR_CUT_OFF) !== held) await setting.update("tma.errorCutOff", held, vscode.ConfigurationTarget.Global);
  })();
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!event.affectsConfiguration("debrief.tma.errorCutOff")) return;
      const degrees = vscode.workspace.getConfiguration("debrief").get<number>("tma.errorCutOff", DEFAULT_TMA_ERROR_CUT_OFF);
      if (degrees >= 0.01 && degrees <= 180 && degrees !== rememberedCutOff()) {
        try {
          updateConfig((c) => withTmaErrorCutOff(c, degrees), configFile);
        } catch {
          return;
        }
        void bearingsView.refresh();
      }
    }),
  );
  // Where Bearings shows: the panel, or popped out into a window of its own (product owner, 28 Oct 2026).
  const bearingsHost = new BearingsHost(context.extensionUri, bearingsView, log);
  map.previewed = (featureId, preview) => bearingsView.preview(featureId, preview);
  map.guessed = async (request) => {
    const asked = pendingGuess;
    pendingGuess = undefined;
    if (!request || !asked) return void report("No solution made: the two clicks were cancelled.");
    await vscode.commands.executeCommand("debrief.tmaCreate", { ...asked, ...request });
  };
  // Coverage, below Catalogues: collation with coverage visible (CAP-08 to CAP-12).
  const coverageView = new CoverageView(context.extensionUri, session, (ask) => collate(ask), log);
  coverageView.shown = () => tickHere("coverageShown");
  context.subscriptions.push(
    registerView(COVERAGE_VIEW, coverageView),
    registerView(TIMELINE_VIEW, timeline),
    registerView(TIME_VIEW, timeView),
    registerView(TOTE_VIEW, toteView),
    registerView(BEARINGS_VIEW, bearingsHost),
    vscode.window.registerWebviewPanelSerializer(BEARINGS_WINDOW, bearingsHost),
  );
  // A row of a cross-plot result opens its plot (CAP-30), as the Plot browser does.
  // Save to catalogue… goes to the shared flow, through the browser's host (flows/crossplot.ts).
  const results = new ResultsPanel(
    context.extensionUri,
    (plot) => vscode.commands.executeCommand("debrief.openPlot", plot.store, plot.item),
    (result) => saveResultFlow(browserHost, result),
  );

  // --- The tool service -----------------------------------------------------------
  let service: ToolService | undefined;
  let listing: ToolListing | undefined;
  let starting: Promise<void> | undefined;
  let assistant: ReturnType<typeof assistantAccess> | undefined; // below: a start can finish first
  const settings = () => vscode.workspace.getConfiguration("debrief");
  // An analyst who needs it can have faint context tracks drawn visible on every plot (CAP-29).
  const readContrastSetting = () => (session.minimumContextContrast = settings().get<boolean>("map.minimumContextContrast") === true);
  readContrastSetting();
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!event.affectsConfiguration("debrief.map.minimumContextContrast")) return;
      readContrastSetting();
      session.viewChanged();
    }),
  );
  const python = () =>
    process.env.DEBRIEF_PYTHON || settings().get<string>("python") || (process.platform === "win32" ? "python" : "python3");

  function startService(): Promise<void> {
    // One start at a time: a second request waits for the first.
    starting ??= (async () => {
      const old = service;
      service = undefined;
      listing = undefined;
      old?.stop();
      tools.update(undefined, []);
      try {
        const started = await ToolService.start({
          python: python(),
          timeoutSeconds: settings().get<number>("toolTimeout") ?? 120,
          // What the service prints is free text unless it is one of its own log lines (NFR-14).
          log: (line) => {
            const safe = serviceLine(line);
            if (safe) log(safe);
          },
          // The same key, so the service's hashes and ours match.
          env: { DEBRIEF_LOG_KEY: logKey().toString("hex") },
        });
        await started.initialise();
        listing = await started.listTools();
        started.onExit(() => {
          if (service !== started) return;
          service = undefined;
          tools.update(undefined, [], "The tool service stopped. Run 'Debrief: Restart tool service'.");
        });
        // A change the analyst made through the service ticks the walkthrough step that asks for it (CAP-25).
        // Only to the walkthrough's copy: the plot the request names, or for the log's import, the log beside its catalogue.
        started.done = (method, params, result) => {
          const legsOf = (id: string) => { const f = (session.current?.plot.features ?? []).find((x) => x.id === id && x.properties.kind === "track"); const tma = f && (f.properties as { tma?: { leg_starts?: string[] | null } }).tma; return tma ? 1 + (tma.leg_starts?.length ?? 0) : undefined; };
          const event = serviceEvent(method, params, legsOf, result);
          if (!event) return;
          const log = path.join(walkthroughFolder("collate"), LOG_FILE);
          const item = method === "debrief/import" ? (sameLocation(String(params.path ?? ""), log) && session.current?.item.id === "serial-1-collate" ? "serial-1-collate" : undefined) : (params.item as string | undefined);
          tick(event, params.store as string | undefined, item);
        };
        // Nothing is changed while an earlier revision is shown read-only (SUB-25): refused here, in one place.
        started.shownReadOnly = () => (session.current?.revision ? { store: session.current.store.id, item: session.current.item.id } : undefined);
        service = started;
        void answerTheService(started); // an agent's export, drawn by the open map
        void assistant?.refresh(); // which catalogues an assistant may read (CAP-46)
        await refreshTools();
        // A plot opened before the service started: open it again, finishing any interrupted change.
        if (session.current) await serially(() => reloadPlot(true));
        else void refreshCollation(); // the catalogues' review flags (CAP-12)
      } catch (error) {
        log(`service_start_failed message=${hashed((error as Error).message)}`);
        tools.update(undefined, [], (error as Error).message);
      } finally {
        starting = undefined;
      }
    })();
    return starting;
  }

  // Replies can arrive out of order; only the latest request's answer counts.
  let toolsRequest = 0;
  async function refreshTools(): Promise<void> {
    const request = ++toolsRequest;
    if (!service || !listing) return;
    const kinds = session.selectedFeatures().map((f) => f.properties.kind);
    try {
      const offered = await service.toolsForSelection(kinds);
      if (request === toolsRequest) tools.update(listing, offered);
    } catch (error) {
      if (request === toolsRequest) tools.update(listing, [], (error as Error).message);
    }
  }

  const needService = (): ToolService | undefined => {
    if (!service) {
      void vscode.window.showErrorMessage(
        "Debrief's tool service is not running. Run 'Debrief: Restart tool service', and see the Debrief output if it fails.",
      );
    }
    return service;
  };

  const ready = startService();
  context.subscriptions.push({ dispose: () => service?.stop() });
  session.onSelection(() => void refreshTools());
  session.onPlot(() => void refreshTools());

  // Selection in the outline selects everywhere (SUB-26); selection made elsewhere
  // is revealed in the outline. Revealing changes the tree's own selection, which
  // must not echo back as a new selection.
  // The Outline's rows chosen, by key (product owner, 27 Oct 2026): features, cuts, and a
  // solution's legs and positions, which stand for the solution everywhere else. Bearings
  // follows them, and the Tools offer what can be done to them.
  let revealing: string | undefined;
  // Which branches are open, so Select all takes the rows listed, as Ctrl+A in the tree does.
  outlineView.onDidExpandElement((event) => outline.setExpanded(event.element, true));
  outlineView.onDidCollapseElement((event) => outline.setExpanded(event.element, false));
  outlineView.onDidChangeSelection((event) => {
    const keys = keysOf(event.selection);
    // While a row is being revealed, the tree's own selection events (the row revealed, or, in
    // VS Code 1.95, the row selected before as the view takes focus) are not the analyst's.
    if (revealing !== undefined) return;
    if (!keys.length) return; // clicking a heading, or a page of cuts, leaves the selection alone
    outlineKeys = keys;
    // A position chosen: current time to it.
    const index = outline.index;
    const fix = index ? [...keys].reverse().map((k) => pickOf(index, k)).find((p) => p?.kind === "fix") : undefined;
    if (fix && fix.kind === "fix") outlineTimeTo(new Date(index!.solutions.get(fix.solution)!.times[fix.index]).toISOString());
    session.select(featureIdsOf(event.selection), "outline");
    outlineChanged(true);
  });
  session.onSelection((ids, origin) => {
    if (origin === "outline") return;
    const chosen = !!nextKeys && origin !== "map"; // what the map chose, it has already
    outlineKeys = nextKeys ?? ids;
    nextKeys = undefined;
    const reveal = revealNext;
    revealNext = undefined;
    if (origin !== "plot" && reveal !== null) revealKeys(reveal);
    outlineChanged(chosen);
  });
  session.onPlot((opened) => {
    const index = outline.index;
    outlineKeys = opened && index ? outlineKeys.filter((k) => !!pickOf(index, k)) : [];
    outlineChanged();
  });
  /** The Outline's last key chosen elsewhere (or the one named) brought into sight there, its branches opened. */
  function revealKeys(key?: string): void {
    const last = key ?? outlineKeys[outlineKeys.length - 1];
    if (!last || !outlineView.visible) return;
    const node = outline.nodeOf(last);
    if (!node) return;
    const mine = (revealing = last);
    const done = () => setTimeout(() => revealing === mine && (revealing = undefined), 150);
    // A leg stays as it was: its many positions are not opened for choosing it.
    void outlineView.reveal(node, { select: true, focus: false, expand: node.kind !== "leg" }).then(done, done);
  }

  // --- Changes happen one at a time ---------------------------------------------------
  // Every change and reload waits for the one before, so each starts from the base
  // the last one left, and a reload can never put back a plot the analyst has left.
  let queue: Promise<unknown> = Promise.resolve();
  function serially<T>(work: () => Promise<T>): Promise<T> {
    const next = queue.then(work, work);
    queue = next.catch(() => undefined);
    return next;
  }
  /** Changes of our own under way, reload included, so the watcher never reports them as someone else's. */
  let writing = 0;
  async function ourChange<T>(work: () => Promise<T>): Promise<T> {
    writing++;
    try {
      return await work();
    } finally {
      seePlotFile(); // as we left it: not a change of someone else's to check
      writing--;
    }
  }

  // --- The shared flows' host (PAR-09): VS Code's questions, messages, files and the plot open ------
  type Picked = vscode.QuickPickItem & { answer?: string; toggle?: true };
  const quickItemOf = (c: string | Choice): Picked => {
    const choice = choiceOf(c);
    return { label: choice.icon ? `$(${choice.icon}) ${choice.label}` : choice.label, ...(choice.description && { description: choice.description }), ...(choice.detail && { detail: choice.detail }), answer: answerOf(c) };
  };
  /** A pick as a QuickPick, in the flow's order, its default the active item, so Enter takes it. */
  function quickPick(q: Question): Promise<string | undefined> {
    const quick = vscode.window.createQuickPick<Picked>();
    const items = q.choices.map(quickItemOf);
    quick.items = items;
    quick.title = titleOf(q);
    quick.placeholder = q.text;
    const active = items.find((_, i) => labelOf(q.choices[i]) === q.default);
    if (active) quick.activeItems = [active];
    return new Promise((resolve) => {
      quick.onDidAccept(() => {
        resolve((quick.selectedItems[0] ?? quick.activeItems[0])?.answer);
        quick.hide();
      });
      quick.onDidHide(() => {
        resolve(undefined);
        quick.dispose();
      });
      quick.show();
    });
  }
  /**
   * A pick with a box to remember the choice, as legacy Debrief asked it: a Quick Pick has no check
   * box, so the box is the list's last line: choosing it ticks or clears it and the list stays open;
   * choosing a choice answers. So one list, used the same by keyboard, mouse or screen reader (which
   * reads on or off), and one question, not two.
   */
  function rememberingPick(q: RememberQuestion): Promise<{ choice: string; remember: boolean } | undefined> {
    const quick = vscode.window.createQuickPick<Picked>();
    let remember = false;
    const options = q.choices.map(quickItemOf);
    const box = (): Picked => ({ label: `${remember ? "$(pass-filled)" : "$(circle-large-outline)"} ${q.remember}`, description: remember ? "on: Debrief will not ask again" : "off: choose it to turn on", toggle: true, alwaysShow: true });
    const show = (active?: Picked) => {
      const toggle = box();
      quick.items = [...options, { label: "", kind: vscode.QuickPickItemKind.Separator }, toggle];
      quick.activeItems = [active ?? toggle];
    };
    quick.title = q.title;
    quick.placeholder = q.text;
    quick.ignoreFocusOut = true;
    show(options[0]);
    return new Promise((resolve) => {
      quick.onDidAccept(() => {
        const item = quick.selectedItems[0] ?? quick.activeItems[0];
        if (item?.toggle) {
          remember = !remember;
          show();
        } else if (item?.answer !== undefined) {
          resolve({ choice: item.answer, remember });
          quick.hide();
        }
      });
      quick.onDidHide(() => {
        resolve(undefined);
        quick.dispose();
      });
      quick.show();
    });
  }
  const filtersOf = (filters: readonly { name: string; extensions: readonly string[] }[]) => Object.fromEntries(filters.map((f) => [f.name, [...f.extensions]]));
  const EXPORT_KEY = "debrief.export";
  const PANELS: Record<Panel, string> = { catalogues: "debrief.catalogues.focus", coverage: `${COVERAGE_VIEW}.focus`, outline: "debrief.outline.focus", timeline: `${TIMELINE_VIEW}.focus` };
  const flowHost: FlowHost = {
    // A confirmation as a modal warning, its choices as buttons; a pick as a QuickPick.
    ask: async (q: Question) => {
      if (q.kind === "pick") return quickPick(q);
      const chosen = await vscode.window.showWarningMessage(q.text, { modal: true }, ...q.choices.map(labelOf));
      const at = q.choices.findIndex((c) => labelOf(c) === chosen);
      return at < 0 ? undefined : answerOf(q.choices[at]);
    },
    askMany: async (q: ManyQuestion) =>
      (await vscode.window.showQuickPick(q.choices.map((c) => ({ ...quickItemOf(c), picked: q.picked.includes(c.label) })), { canPickMany: true, title: titleOf(q), ...(q.text && { placeHolder: q.text }) }))?.map((p) => p.answer!),
    askRemembering: rememberingPick,
    askText: (q: TextQuestion) => Promise.resolve(vscode.window.showInputBox({ title: q.title, prompt: q.prompt, ...(q.value !== undefined && { value: q.value }), ...(q.placeholder && { placeHolder: q.placeholder }), ...(q.validate && { validateInput: q.validate }) })),
    pickFile: async (spec: OpenSpec) => {
      const picked = (await vscode.window.showOpenDialog({ title: spec.title, canSelectMany: false, openLabel: spec.openLabel, filters: filtersOf(spec.filters) }))?.[0];
      return picked && { name: path.basename(picked.fsPath), path: picked.fsPath };
    },
    // Where to save it: the folder saved into last time, else the workspace's.
    chooseSave: async (spec: SaveSpec) => {
      const folder = context.globalState.get<string>(`${EXPORT_KEY}.folder`);
      const workspace = vscode.workspace.workspaceFolders?.[0];
      const target = await vscode.window.showSaveDialog({
        title: spec.title,
        defaultUri: folder ? vscode.Uri.joinPath(vscode.Uri.file(folder), spec.name) : workspace ? vscode.Uri.joinPath(workspace.uri, spec.name) : undefined,
        filters: filtersOf(spec.filters),
        saveLabel: spec.saveLabel,
      });
      if (!target) return undefined;
      void context.globalState.update(`${EXPORT_KEY}.folder`, path.dirname(target.fsPath));
      return { name: path.basename(target.fsPath), path: target.fsPath };
    },
    writeFile: (target: SaveTarget, data: Uint8Array) => writeWhole(target.path!, Buffer.from(data)),
    openPanel: (panel: Panel) => void vscode.commands.executeCommand(PANELS[panel]),
    oneAtATime: <T>(work: () => Promise<T>) => serially(() => ourChange(work)),
    message: async (severity: Severity, text: string, buttons: readonly string[] = []) =>
      severity === "error"
        ? vscode.window.showErrorMessage(text, ...buttons)
        : severity === "warning"
          ? vscode.window.showWarningMessage(text, ...buttons)
          : vscode.window.showInformationMessage(text, ...buttons),
    plot: (): PlotRef | undefined => {
      const opened = session.current;
      return opened && { store: opened.store.id, item: opened.item.id, base: opened.base, properties: opened.item.properties, ...(opened.revision && { readOnly: true }) };
    },
    serviceReady: () => !!service,
    reloadPlot: () => reloadPlot(true),
  };
  /** The service's refusals the flows answer, as they name them. */
  const refusing = (error: unknown): never => {
    const code = (error as ServiceError).code;
    if (code === CONFLICT) throw new Refusal("conflict", (error as Error).message);
    if (code === NEWER_SCHEMA) throw new Refusal("newer_schema", (error as Error).message);
    throw error;
  };

  // --- Running a tool ---------------------------------------------------------------
  /** byHand: the analyst ran it from its form, not an agent or a command (CAP-28: only then may it save the window). */
  const runTool = (tool: ToolDeclaration, parameters: ParameterValue[], byHand = false): Promise<string | undefined> =>
    serially(() =>
      ourChange(async () => {
        const started = Date.now();
        const selected = session.selection.length;
        const { problem, outcome } = await runToolNow(tool, parameters, byHand);
        const supplied = Object.fromEntries(parameters.map((p) => [p.name, true]));
        // The outcome code only: the problem is free text, for the analyst, never the log (NFR-14).
        diagnostics.write(problem ? "warning" : "info", toolRunLine(tool, supplied, selected, outcome, Date.now() - started));
        return problem;
      }),
    );
  // The flow is the shared one (webview/panels/flows/runtool.ts, PAR-09); this says how VS Code calls the service.
  const runToolNow = (tool: ToolDeclaration, parameters: ParameterValue[], byHand: boolean): Promise<Ran> =>
    runToolFlow(
      {
        ...flowHost,
        callTool: (t, plot, values, options) =>
          service!.callTool(t.name, {
            store: plot.store,
            item: plot.item,
            selection: session.selection,
            parameters: values,
            agent,
            state: session.state(), // tools read current time, selection and viewport (TL-10)
            base: plot.base, // the plot the analyst is looking at (SUB-28)
            ...options,
          }),
        openPlot: async (plot, item) => {
          const store = storeById(plot.store);
          if (store) await serially(() => loadPlot(store, item, true));
        },
        applyToolState: (change, t, ranOn) =>
          applyToolState(change, `tool:${t.name}`, byHand && session.current?.item.id === ranOn.item && session.current.store.id === ranOn.store),
        showResults: (t, result) => results.show(t, result),
      },
      tool,
      parameters,
    );
  /**
   * Shared state a tool returned. Current time outside the saved window is
   * shown in a window widened or moved to take it in, never saved (CAP-28):
   * the time controller says so until the analyst keeps or reverts it. A tool
   * whose purpose is to set the window has it saved, through the normal path,
   * only when the analyst ran it by hand on this plot. True if current time
   * is outside the saved window.
   */
  function applyToolState(change: SharedStateChange, origin: string, byHandHere: boolean): boolean {
    const { save_window: saveWindowAsked, ...state } = change;
    const shown = session.time?.range;
    const saved = session.savedWindow ?? shown;
    if (!state.time || !shown || !saved) {
      session.apply(state, origin);
      return false;
    }
    const span = (r: TimeRange) => ({ start: Date.parse(r.start), end: Date.parse(r.end) });
    const range = (s: { start: number; end: number }) => ({ start: new Date(s.start).toISOString(), end: new Date(s.end).toISOString() });
    const period = session.period();
    const placed = placeToolTime(Date.parse(state.time.current), span(state.time.range), {
      saved: span(saved),
      shown: span(shown),
      period: period && span(period),
      saveWindow: saveWindowAsked === true,
      byHand: byHandHere,
      samePlot: byHandHere,
    });
    const window = range(placed.window);
    session.apply({ ...state, time: { current: state.time.current, range: window } }, origin);
    if (placed.save) void saveWindow(window).then(report);
    return placed.outside;
  }
  // From the form: the analyst ran it by hand.
  const form = new FormPanel(context.extensionUri, (tool, values) => runTool(tool, values, true), log);

  /** Warn before writing a newer schema into a shared catalogue (SUB-35). */
  function confirmNewerSchema(message: string): Promise<boolean> {
    return askNewerSchema(flowHost, message);
  }

  // --- Colour and hiding: content, recorded in the plot's history (SUB-22) ----------
  /**
   * Colour tracks, or hide or show features: a step in the plot's history like
   * any change, named by its note ("Colour of BLUE ONE set to red"), and undone
   * by Ctrl+Z like any other (decision 12 Oct). A change made elsewhere since
   * the plot was opened is never overwritten (SUB-28).
   */
  const restyle = (ids: string[], change: { colour: string; colour_name?: string } | { hidden: boolean } | { frequencies: Record<string, unknown> }) =>
    serially(() =>
      ourChange(async () => {
        const opened = session.current;
        if (!opened) return "Open a plot first.";
        if (!service || !opened.base) return "Changing colours and hiding needs Debrief's tool service. Run 'Debrief: Restart tool service'.";
        const save = (allow = false) =>
          "frequencies" in change
            ? service!.setFrequencies(opened.store.id, opened.item.id, opened.base!, agent, ids, change.frequencies, allow)
            : service!.restyle(opened.store.id, opened.item.id, opened.base!, agent, ids, change, allow);
        try {
          try {
            await save();
          } catch (error) {
            if ((error as ServiceError).code !== NEWER_SCHEMA) throw error;
            if (!(await confirmNewerSchema((error as Error).message))) return "Nothing was changed.";
            await save(true);
          }
        } catch (error) {
          if ((error as ServiceError).code === CONFLICT) {
            await reloadPlot(true);
            return "The plot was changed elsewhere, so nothing was changed. Debrief is showing the latest; try again if you still want to.";
          }
          return (error as Error).message;
        }
        return reloadPlot(true);
      }),
    );

  // --- Annotations: made, changed and deleted by hand (CAP-03 to CAP-05) ---------------
  /**
   * Add, change or delete annotations, or show or remove the north arrow: one step in
   * the plot's history each, named by its note ("Circle 'Exclusion zone' added"), and
   * undone by Ctrl+Z like any other. A change made elsewhere since the plot was opened
   * is never overwritten (SUB-28). Returns the problem, if any, and the feature added.
   */
  const annotate = (change: AnnotationChange) =>
    serially(() =>
      ourChange(async (): Promise<{ problem?: string; feature?: string }> => {
        const opened = session.current;
        if (!opened) return { problem: "Open a plot first." };
        if (!service || !opened.base) return { problem: "Changing annotations needs Debrief's tool service. Run 'Debrief: Restart tool service'." };
        const save = (allow = false) => service!.annotate(opened.store.id, opened.item.id, opened.base!, agent, change, allow);
        let answer;
        try {
          try {
            answer = await save();
          } catch (error) {
            if ((error as ServiceError).code !== NEWER_SCHEMA) throw error;
            if (!(await confirmNewerSchema((error as Error).message))) return { problem: "Nothing was changed." };
            answer = await save(true);
          }
        } catch (error) {
          if ((error as ServiceError).code === CONFLICT) {
            await reloadPlot(true);
            return { problem: "The plot was changed elsewhere, so nothing was changed. Debrief is showing the latest; try again if you still want to." };
          }
          return { problem: (error as Error).message };
        }
        const problem = await reloadPlot(true);
        return { problem, feature: answer.feature ?? undefined };
      }),
    );

  // --- Narrative: entries added, changed and deleted by hand, or read in (CAP-20) -------
  /**
   * Add, change or delete narrative entries, or read a REP file's narrative into the
   * open plot: one step in the plot's history each, named by its note ("Narrative entry
   * by BLUE ONE at 08:40:00Z added"), undone by Ctrl+Z like any other. A change made
   * elsewhere since the plot was opened is never overwritten (SUB-28).
   */
  const narrate = (change: NarrativeChange) =>
    serially(() =>
      ourChange(async (): Promise<{ problem?: string; feature?: string; entries?: number; omitted?: string[] }> => {
        const opened = session.current;
        if (!opened) return { problem: "Open a plot first." };
        if (!service || !opened.base) return { problem: "Changing the narrative needs Debrief's tool service. Run 'Debrief: Restart tool service'." };
        const save = (allow = false) => service!.narrate(opened.store.id, opened.item.id, opened.base!, agent, change, allow);
        let answer;
        try {
          try {
            answer = await save();
          } catch (error) {
            if ((error as ServiceError).code !== NEWER_SCHEMA) throw error;
            if (!(await confirmNewerSchema((error as Error).message))) return { problem: "Nothing was changed." };
            answer = await save(true);
          }
        } catch (error) {
          if ((error as ServiceError).code === CONFLICT) {
            await reloadPlot(true);
            return { problem: "The plot was changed elsewhere, so nothing was changed. Debrief is showing the latest; try again if you still want to." };
          }
          return { problem: (error as Error).message };
        }
        const problem = await reloadPlot(true);
        return { problem, feature: answer.feature ?? undefined, entries: answer.entries, omitted: answer.omitted };
      }),
    );

  // --- Tracks: moved, rotated, split and merged by hand (CAP-01, CAP-02) ----------------
  /**
   * Move, rotate, split or merge tracks: one step in the plot's history each, named by
   * its note ("BLUE ONE moved 1.20 nmi 045.0°T"), and undone by Ctrl+Z like any other.
   * A change made elsewhere since the plot was opened is never overwritten (SUB-28).
   * Returns the problem, if any, and the tracks the change made.
   */
  const changeTrack = (change: TrackChange, confirm?: (message: string) => Promise<boolean>) =>
    serially(() =>
      ourChange(async (): Promise<{ problem?: string; feature?: string; features?: string[]; notes?: string[] }> => {
        const opened = session.current;
        if (!opened) return { problem: "Open a plot first." };
        if (!service || !opened.base) return { problem: "Changing tracks needs Debrief's tool service. Run 'Debrief: Restart tool service'." };
        let sent = change;
        const save = (allow = false) => service!.changeTrack(opened.store.id, opened.item.id, opened.base!, agent, sent, allow);
        let answer;
        try {
          try {
            try {
              answer = await save();
            } catch (error) {
              // A change that would lose what the analyst made: with confirm, asked, and sent again confirming; without, refused, saying why.
              if ((error as ServiceError).code !== NEEDS_CONFIRMATION || !confirm || sent.kind !== "edit") throw error;
              const said = (error as Error).message.replace(/\s*Nothing was changed\. To go ahead[^]*$/, "");
              if (!(await confirm(said))) return { problem: "Nothing was changed." };
              sent = { ...sent, edit: { ...sent.edit, discard_dr_changes: true } };
              answer = await save();
            }
          } catch (error) {
            if ((error as ServiceError).code !== NEWER_SCHEMA) throw error;
            if (!(await confirmNewerSchema((error as Error).message))) return { problem: "Nothing was changed." };
            answer = await save(true);
          }
        } catch (error) {
          if ((error as ServiceError).code === CONFLICT) {
            await reloadPlot(true);
            return { problem: "The plot was changed elsewhere, so nothing was changed. Debrief is showing the latest; try again if you still want to." };
          }
          return { problem: (error as Error).message };
        }
        const problem = await reloadPlot(true);
        return { problem, feature: answer.feature ?? undefined, features: answer.features ?? undefined, ...(answer.notes?.length && { notes: answer.notes }) };
      }),
    );

  // --- Sensors: ambiguity resolved, sensor data read in (CAP-22) -------------------------
  /**
   * Keep a side of ambiguous cuts, or read a file's sensor lines in: one step in the plot's
   * history each, named by its note ("Port kept: 10 Towed array cuts 09:10:00Z–09:19:00Z"),
   * undone by Ctrl+Z like any other. A change made elsewhere since the
   * plot was opened is never overwritten (SUB-28).
   */
  const sense = <T extends { notes?: string[] | null }>(save: (opened: OpenedPlot, allow: boolean) => Promise<T>) =>
    serially(() =>
      ourChange(async (): Promise<{ problem?: string; answer?: T }> => {
        const opened = session.current;
        if (!opened) return { problem: "Open a plot first." };
        if (!service || !opened.base) return { problem: "Changing sensor cuts needs Debrief's tool service. Run 'Debrief: Restart tool service'." };
        let answer: T;
        try {
          try {
            answer = await save(opened, false);
          } catch (error) {
            if ((error as ServiceError).code !== NEWER_SCHEMA) throw error;
            if (!(await confirmNewerSchema((error as Error).message))) return { problem: "Nothing was changed." };
            answer = await save(opened, true);
          }
        } catch (error) {
          if ((error as ServiceError).code === CONFLICT) {
            await reloadPlot(true);
            return { problem: "The plot was changed elsewhere, so nothing was changed. Debrief is showing the latest; try again if you still want to." };
          }
          return { problem: (error as Error).message };
        }
        const problem = await reloadPlot(true);
        return { problem, answer };
      }),
    );

  // --- Cleaning tracks: jumps, smoothing and marked fixes (CAP-01, EXT-14) ---------------
  /**
   * Remove jumps the analyst confirmed, smooth a track, or colour, label or comment on a
   * fix: one step in the plot's history each ("BLUE ONE: 3 jumps removed"), undone by
   * Ctrl+Z like any other, and never made over a change made elsewhere (SUB-28).
   */
  const cleanTrack = (change: CleanChange) =>
    serially(() =>
      ourChange(async (): Promise<{ problem?: string; summary?: string }> => {
        const opened = session.current;
        if (!opened) return { problem: "Open a plot first." };
        if (!service || !opened.base) return { problem: "Changing tracks needs Debrief's tool service. Run 'Debrief: Restart tool service'." };
        const save = (allow = false) => service!.cleanTrack(opened.store.id, opened.item.id, opened.base!, agent, change, allow);
        let answer;
        try {
          try {
            answer = await save();
          } catch (error) {
            if ((error as ServiceError).code !== NEWER_SCHEMA) throw error;
            if (!(await confirmNewerSchema((error as Error).message))) return { problem: "Nothing was changed." };
            answer = await save(true);
          }
        } catch (error) {
          if ((error as ServiceError).code === CONFLICT) {
            await reloadPlot(true);
            return { problem: "The plot was changed elsewhere, so nothing was changed. Debrief is showing the latest; try again if you still want to." };
          }
          return { problem: (error as Error).message };
        }
        const problem = await reloadPlot(true);
        return { problem, ...(answer.summary && { summary: answer.summary }) };
      }),
    );

  const annotationForm = new AnnotationPanel(
    context.extensionUri,
    {
      save: async (spec, featureId) => {
        const done = await annotate(featureId ? { kind: "edit", feature: featureId, annotation: spec } : { kind: "add", annotation: spec });
        if (!done.problem && done.feature && !featureId) session.select([done.feature], "command");
        return done.problem;
      },
      remove: async (featureId) => (await annotate({ kind: "delete", features: [featureId] })).problem,
      // Closed unsaved: what was drawn on the map for it goes.
      closed: (saved) => saved || map.refresh(),
    },
    log,
  );

  type Annotation = Extract<PlotFeature, { properties: { kind: "annotation" } }>;
  const annotationById = (id: string | undefined) => {
    const feature = id ? session.current?.plot.features.find((f) => f.id === id) : undefined;
    return feature && feature.properties.kind === "annotation" && !feature.properties.furniture ? (feature as Annotation) : undefined;
  };
  /** The middle of the map, where a new annotation starts. */
  const mapCentre = (): [number, number] | undefined => {
    const bbox = session.viewport?.bbox ?? session.current?.item.bbox;
    if (!bbox || bbox.length !== 4) return undefined;
    const [west, south, east, north] = bbox as number[];
    const lon = east >= west ? (west + east) / 2 : ((west + east + 360) / 2 + 180) % 360 - 180;
    return [lon, (south + north) / 2];
  };

  // --- The time window: view state, in the plot file outside its history (SUB-22) -----
  /**
   * Save the time window in the plot's island: never a step in its history,
   * never undone, never in provenance. Called when the analyst lets go of the
   * window, not as it moves. A window changed elsewhere since the plot was
   * read is never overwritten (SUB-28): Debrief shows that one and says so.
   */
  const saveWindow = (window: TimeRange): Promise<string | undefined> => {
    const problem = timeProblem({ current: window.start, range: window });
    if (problem) return Promise.resolve(problem);
    return saveView({ time_window: window }, {
      needsService: "Saving the time window needs Debrief's tool service. Run 'Debrief: Restart tool service'.",
      notSaved: "The time window was not saved.",
      conflict: "Someone else changed the time window, so yours was not saved. Debrief is showing theirs; set it again if you still want yours.",
    });
  };

  /** How tracks outside the window are drawn, for everyone who opens the plot: view state, saved as the window is (CAP-29). */
  const saveContext = (contextTracks: ContextTracksEnum): Promise<string | undefined> =>
    saveView({ context_tracks: contextTracks }, {
      needsService: "Saving how context tracks are drawn needs Debrief's tool service. Run 'Debrief: Restart tool service'.",
      notSaved: "How context tracks are drawn was not saved.",
      conflict: "Someone else changed this plot's view, so your choice was not saved. Debrief is showing theirs; choose again if you still want yours.",
    });

  /**
   * Which tracks the Tote compares, for everyone who opens the plot: view state, saved
   * as the window is (decision, 14 Oct 2026). Never a step in the history: choosing what
   * to look at is not an edit, so Ctrl+Z never changes it.
   */
  const saveTote = (tote: ToteChoice): Promise<string | undefined> =>
    saveView({ tote }, {
      needsService: "Saving the Tote's tracks needs Debrief's tool service. Run 'Debrief: Restart tool service'.",
      notSaved: "The Tote's tracks were not saved.",
      conflict: "Someone else changed this plot's view, so your choice of Tote tracks was not saved. Debrief is showing theirs; choose again if you still want yours.",
    }).then((problem) => {
      if (!problem && toteCompares(tote)) tickHere("toteChosen");
      return problem;
    });

  /**
   * Whether the map shows the narrative entry current time is at beside its track, for
   * everyone who opens the plot: view state, saved as the Tote's lines are (decision,
   * product owner, 15 Oct 2026). Left out of the island when on, as it means.
   */
  const saveNarrativeOnMap = (on: boolean): Promise<string | undefined> =>
    saveView({ narrative_on_map: on ? undefined : false }, {
      needsService: "Saving whether the map shows the narrative needs Debrief's tool service. Run 'Debrief: Restart tool service'.",
      notSaved: "Whether the map shows the narrative was not saved.",
      conflict: "Someone else changed this plot's view, so your choice was not saved. Debrief is showing theirs; choose again if you still want yours.",
    });

  /** Change part of the plot's island, never overwriting a change made elsewhere since it was read (SUB-28). */
  const saveView = (change: Partial<PlotView>, say: { needsService: string; notSaved: string; conflict: string }): Promise<string | undefined> =>
    serially(() =>
      ourChange(async () => {
        const opened = session.current;
        if (!opened) return "Open a plot first.";
        if (!service || opened.viewHash === undefined) return say.needsService;
        const view = { ...(viewOf(opened.plot) ?? {}), ...change };
        const save = (allow = false) => service!.setView(opened.store.id, opened.item.id, view, opened.viewHash!, agent, allow);
        let answer: OpenedView;
        try {
          try {
            answer = await save();
          } catch (error) {
            if ((error as ServiceError).code !== NEWER_SCHEMA) throw error;
            if (!(await confirmNewerSchema((error as Error).message))) return say.notSaved;
            answer = await save(true);
          }
        } catch (error) {
          if ((error as ServiceError).code === CONFLICT) {
            await refreshView();
            return say.conflict;
          }
          return (error as Error).message;
        }
        // A plot made before plots had details of their own gets them first, as a step in its history.
        if (answer.base.current !== opened.base?.current || answer.base.plot_hash !== opened.base?.plot_hash) {
          const reloaded = await reloadPlot(true);
          await refreshHistory();
          return reloaded;
        }
        showView(opened, answer, true);
        return undefined;
      }),
    );

  // --- Collation (CAP-08 to CAP-12): coverage, sources, new data, review flags --------
  let collationAsked = 0;
  /** Review flags the analyst has been told of this session, so each is said once. */
  const flagsSaid = new Set<string>();
  /**
   * Ask the tool service what collation says of the open plot and the catalogues: its
   * coverage, the items with new data for it, and every plot that may need review. The
   * Catalogues tree and the Coverage view show it; a newly revised item is said once.
   */
  async function refreshCollation(): Promise<void> {
    const asked = ++collationAsked;
    const opened = session.current;
    if (!service) {
      catalogues.setMarks({ flags: [] });
      coverageView.show(undefined);
      return;
    }
    let coverage: CoverageReport | undefined;
    let flags: ReviewFlagListed[] = [];
    try {
      [coverage, flags] = await Promise.all([
        opened ? service.coverage(opened.store.id, opened.item.id).then((r) => r.coverage) : Promise.resolve(undefined),
        service.reviewFlags().then((r) => r.flags),
      ]);
    } catch (error) {
      log(`coverage_failed code=${(error as ServiceError).code ?? "-"}`);
    }
    if (asked !== collationAsked) return; // a later refresh has the newer answer
    catalogues.setMarks({ open: opened && { store: opened.store.id, item: opened.item.id }, coverage, flags });
    coverageView.show(coverage);
    void vscode.commands.executeCommand("setContext", "debrief.reviewFlags", flags.length > 0);
    // The analyst is told when an item is revised (CAP-12): once a revision, in one notice (the shared flow's).
    sayReviewFlags(flowHost, flags, flagsSaid);
  }
  session.onPlot(() => void refreshCollation());
  catalogues.onDidRefresh(() => void refreshCollation());

  /** The shared collation flows' host (webview/panels/flows/collation.ts, PAR-09): how VS Code asks the service. */
  const collationHost: CollationHost = {
    ...flowHost,
    coverage: () => coverageView.report,
    plotTracks: () => (session.current?.plot.features ?? []).filter((f) => f.properties.kind === "track").map((f) => ({ id: f.id, name: (f.properties as { name: string }).name })),
    collate: (plot, change, allow) => service!.collate(plot.store, plot.item, plot.base!, agent, change, allow).catch(refusing),
    collationView: async (where, change) => {
      const answer = await service!.collationView(where.store, where.item, agent, change);
      const opened = session.current;
      if (opened && opened.store.id === where.store && opened.item.id === where.item) showView(opened, answer, true);
    },
    refreshCollation,
    refreshHistory,
  };
  /** What Coverage, the Catalogues tree or an agent asked of collation: the shared flow. The problem, if it was not done. */
  const collate = (ask: CoverageAsk, target?: { store: string; item: string }): Promise<string | undefined> => collateFlow(collationHost, ask, target);

  /**
   * Show a view the service read: the plot's content is as it was, so it isn't
   * read again. Our own window is on screen already, from when it moved; showing
   * it again as its save finishes could put back a window since moved on from.
   */
  function showView(opened: OpenedPlot, answer: OpenedView, ours = false): void {
    opened.viewHash = answer.view_hash;
    setViewOf(opened.plot, answer.view ?? null);
    if (ours) session.savedWindow = timeWindowOf(opened.plot) ?? session.period();
    else session.windowChanged(timeWindowOf(opened.plot), "plot-view");
    // The saved window and how context tracks are drawn: the time controller and the map follow.
    session.viewChanged();
  }

  let viewChecks = 0;
  /**
   * Read the plot's view again, after a change to the plot file that left its
   * history alone: a colleague's new window, say. True if it had changed.
   */
  async function refreshView(): Promise<boolean> {
    const opened = session.current;
    if (!opened || !service || opened.revision) return false;
    viewChecks++;
    let answer: OpenedView;
    try {
      answer = await service.open(opened.store.id, opened.item.id, agent);
    } catch {
      return false;
    }
    if (session.current !== opened) return false; // another plot was opened meanwhile
    if (
      answer.base.current !== opened.base?.current ||
      answer.base.plot_hash !== opened.base?.plot_hash ||
      (answer.latest !== undefined && answer.latest !== opened.latest)
    ) {
      await reloadPlot(true);
      return true;
    }
    if (answer.view_hash === opened.viewHash) return false;
    showView(opened, answer);
    return true;
  }

  // --- Opening, reloading, and noticing changes made elsewhere ---------------------
  let watched: string[] = [];
  let checking = false;

  /**
   * Open a plot: the service finishes any change a crash interrupted first
   * (NFR-10) and says where its history stands. Without the service the plot
   * is read as it is, and can't be changed.
   */
  async function loadPlot(store: OpenedPlot["store"], itemId: string, keep = false): Promise<void> {
    let base: OpenedPlot["base"];
    let latest: number | undefined;
    let recovered: string[] = [];
    let viewHash: string | undefined;
    let shown: OpenedPlot["plot"] | undefined;
    if (service) {
      try {
        const answer = await service.open(store.id, itemId, agent);
        ({ base, latest } = answer);
        // false, not a list, only when opened read-only (rpc.yaml's OpenReply), which this is not.
        recovered = Array.isArray(answer.recovered) ? answer.recovered : [];
        viewHash = answer.view_hash;
        shown = answer.plot ?? undefined; // a retired presentation.json applied in memory (a read-only store)
      } catch (error) {
        // The plot's id only as a hash, and no message: both can name things (NFR-14).
        log(`open_failed item=${hashed(itemId)} code=${(error as ServiceError).code ?? "-"}`);
      }
    }
    const read = openPlot(store, itemId);
    const opened = { ...read, plot: shown ?? read.plot, base, latest, viewHash };
    const first = !session.current;
    session.setPlot(opened, keep);
    watch(opened);
    catalogues.refresh();
    await refreshHistory();
    // Debrief's side bars in sight, the plot perhaps opened from the Explorer; the map takes the keyboard back.
    if (!keep) await showSideBars(first, context.workspaceState, (id) => vscode.commands.executeCommand(id), log);
    if (recovered.length) {
      void vscode.window.showWarningMessage(`${opened.item.properties.title ?? itemId}: ${recovered.join(" ")}`);
    }
  }

  /** Read the plot again after a change. Returns a problem to show, if it can't be read. */
  async function reloadPlot(keep: boolean): Promise<string | undefined> {
    const opened = session.current;
    if (!opened) return undefined;
    if (opened.revision) return undefined; // an earlier revision, read-only: it never changes
    try {
      await loadPlot(opened.store, opened.item.id, keep);
      return undefined;
    } catch (error) {
      return `The plot was changed, but Debrief could not read it back: ${(error as Error).message}`;
    }
  }

  /**
   * Notice a change made elsewhere: another window, another analyst on a shared
   * folder, an agent (SUB-28). Polled, because change events are unreliable on
   * network shares. One file holds the plot's content, its view and its whole
   * history (decision 13 Oct), so it is the only file watched. Nothing is ever
   * overwritten: Debrief shows the latest.
   */
  function watch(opened: OpenedPlot): void {
    const plot = plotFile(opened.store, opened.item);
    const files = plot ? [plot] : [];
    if (watched.join() === files.join()) return seePlotFile();
    watched.forEach((file) => unwatchFile(file));
    watched = files;
    seePlotFile();
    for (const file of files) {
      watchFile(file, { interval: 1000 }, (now) => {
        // The plot file as Debrief last wrote or read it: nothing to check. Checking
        // its view means opening the plot through the service, a second or so for a big one.
        if (fileVersion(now) === plotFileSeen) return;
        plotFileSeen = fileVersion(now);
        noticeChange(file);
      });
    }
  }
  /**
   * Which version of the plot file it is. Its modification time alone can miss a save
   * made in the same second where times are kept coarsely (some network shares, FAT);
   * every save replaces the file with a new one, so its inode tells them apart too.
   */
  function fileVersion(stats: { mtimeMs: number; size: number; ino: number }): string {
    return `${stats.mtimeMs}/${stats.size}/${stats.ino}`;
  }
  /** The plot file as Debrief last wrote or read it. */
  let plotFileSeen: string | undefined;
  function seePlotFile(): void {
    try {
      plotFileSeen = watched[0] ? fileVersion(statSync(watched[0])) : undefined;
    } catch {
      plotFileSeen = undefined;
    }
  }
  function noticeChange(file: string): void {
    if (writing) return; // ours
    if (checking) return; // a check already waiting
    checking = true;
    // Checked in turn with our own changes, so one of ours finishing is never mistaken for another's.
    void serially(async () => {
      checking = false;
      const current = session.current;
      if (writing || !current || plotFile(current.store, current.item) !== file) return;
      if (current.revision) return; // an earlier revision, read-only: the latest is one Go to latest away
      // A step made, undone or redone elsewhere moves the history's current step, its
      // length or the content's hash; a new time window moves none of them.
      const plotChanged = changedSince(historyOnDisk(file), current);
      const title = current.item.properties.title ?? current.item.id;
      if (!plotChanged) {
        // Perhaps only its time window: show that, without reading the plot's content again.
        if (await refreshView()) {
          void vscode.window.showInformationMessage(`The time window of ${title} was changed elsewhere. Debrief is showing the latest.`);
        }
        return;
      }
      const problem = await reloadPlot(true);
      void vscode.window.showInformationMessage(
        problem ?? `${title} was changed elsewhere. Debrief is showing the latest.`,
      );
    });
  }
  context.subscriptions.push({ dispose: () => watched.forEach((file) => unwatchFile(file)) });

  let historyRequest = 0;
  async function refreshHistory(): Promise<void> {
    const request = ++historyRequest;
    const opened = session.current;
    if (!opened || !service) {
      history.update([], 0, !!opened, opened ? "History needs the tool service." : undefined);
    } else {
      try {
        const listed = await service.history(opened.store.id, opened.item.id);
        if (request !== historyRequest) return; // a later refresh has the newer answer
        history.update(listed.steps, listed.base.current, true, undefined, opened.revision?.step);
      } catch (error) {
        if (request !== historyRequest) return;
        history.update([], 0, true, (error as Error).message);
      }
    }
    void vscode.commands.executeCommand("setContext", "debrief.canUndo", history.canUndo());
    void vscode.commands.executeCommand("setContext", "debrief.canRedo", history.canRedo());
  }

  /** Undo, redo, or go to a step (SUB-21): the shared flow (webview/panels/flows/move.ts, PAR-09), the problem said. */
  const move = (how: How, step?: number): Promise<string | undefined> =>
    serially(() =>
      ourChange(() =>
        moveFlow(
          {
            ...flowHost,
            // From the history as it now is, not as last drawn.
            history: async () => {
              await refreshHistory();
              return { canUndo: history.canUndo(), canRedo: history.canRedo() };
            },
            move: async (moving, base, at, allow) => {
              const opened = session.current!;
              await service!.move(moving, opened.store.id, opened.item.id, base, at, allow).catch(refusing);
            },
            refreshHistory,
          },
          how,
          step,
        ),
      ),
    );

  const storeById = (id: string) => knownStores(configFile).stores.find((s) => s.id === id);

  // --- Commands ---------------------------------------------------------------------
  const command = (name: string, handler: (...args: never[]) => unknown) =>
    context.subscriptions.push(vscode.commands.registerCommand(name, handler));
  /** What the shared features register their commands with (webview/panels/flows/register.ts): VS Code's commands. */
  const host: Host = { command };

  // Which build this is: About, and on a review copy the status bar, name the pull request and commit.
  const build = buildInfo(String(context.extension.packageJSON.version ?? ""), bakedStamp(), process.env);
  command("debrief.about", async () => {
    const copy = "Copy details";
    if ((await vscode.window.showInformationMessage(describeBuild(build), copy)) === copy) await vscode.env.clipboard.writeText(buildDetails(build));
  });
  const status = buildStatus(build);
  if (status) {
    const item = vscode.window.createStatusBarItem("debrief.build", vscode.StatusBarAlignment.Left, -100);
    item.name = "Debrief build";
    item.text = status;
    item.tooltip = describeBuild(build);
    item.command = "debrief.about";
    item.show();
    context.subscriptions.push(item);
  }

  command("debrief.openPlot", async (storeId: string, itemId: string) => {
    const store = storeById(storeId);
    if (!store) return;
    // A saved result opens in the results panel, not the plot editor (CAP-26).
    if (isSavedResult(browserHost, { store: storeId, item: itemId })) {
      const problem = await openResult(browserHost, { store: storeId, item: itemId });
      if (problem) void vscode.window.showErrorMessage(problem);
      return;
    }
    try {
      await serially(() => loadPlot(store, itemId));
      map.reveal();
      // Hiding is shared: say so, so nothing on the plot goes unseen (SUB-22).
      const opened = session.current;
      const notice = opened && hiddenNotice(hiddenIds(opened.plot).length);
      if (notice) {
        void vscode.window
          .showInformationMessage(notice, "Show all")
          .then((choice) => choice && vscode.commands.executeCommand("debrief.showAllHidden"));
      }
    } catch (error) {
      void vscode.window.showErrorMessage(`The plot could not be opened: ${(error as Error).message}`);
    }
  });

  // History (SUB-21). Each returns the problem, if any, for agents and tests.
  const resync = (problem: string | undefined) => {
    if (problem) session.viewChanged();
    return problem;
  };
  const report = (problem: string | undefined) => {
    if (problem) void vscode.window.showWarningMessage(problem);
    return problem;
  };
  // Ctrl+Z is the plot's history: colour and hiding are steps in it like any change.
  // Undo, redo, go to a step and the latest revision: the shared registration (flows/move.ts).
  registerHistory(host, {
    move: (how, step) => move(how, step),
    openLatestRevision: async () => {
      const opened = session.current;
      if (!opened?.revision) return undefined;
      await serially(() => loadPlot(opened.store, opened.item.id));
      return undefined;
    },
  });

  // --- Exported images (SUB-25, EXT-05, OUT-04) -------------------------------------
  /** What an export is asked with, by an agent, a test or the tool service for an agent: the choices and the file, nothing asked of the analyst. */
  type ExportAsk = Partial<ExportChoice> & { file?: string; overwrite?: boolean; agent?: Agent; store?: string; item?: string };
  /**
   * Export the map as the analyst sees it, as an image carrying an ID that traces it to the plot at
   * the revision shown: the shared flow (webview/panels/flows/exportimage.ts), which asks the size,
   * what it shows and where to save it. The map draws it; the tool service puts its ID into its
   * metadata and records the export in the plot's export log (its island, never a step); the
   * extension writes the file. Agents and tests pass the choices and the file and are asked
   * nothing, but may write only into the workspace's folders or the exports folder set, and never
   * over a file without the analyst's say. Returns what was exported, or why not.
   */
  // Registered with finding an image's source, below: the shared registration (flows/exportimage.ts).

  async function exportMap(given?: ExportAsk, say = false): Promise<ExportedImage | string | undefined> {
    const refuse = (problem: string) => (say && void vscode.window.showWarningMessage(`The image was not exported: ${problem}`), problem);
    const opened = session.current;
    if (opened && ((given?.store && given.store !== opened.store.id) || (given?.item && given.item !== opened.item.id))) {
      return refuse("Debrief's map shows another plot. Open the plot to export first.");
    }
    const { file, overwrite, agent: by, store: _store, item: _item, ...choice } = given ?? {};
    let target: SaveTarget | undefined;
    if (file) {
      if (!/\.(png|svg)$/i.test(file)) return refuse("the file's name must end .png or .svg.");
      const problem = await mayWrite(file, overwrite === true, by);
      if (problem) return refuse(problem);
      target = { name: path.basename(file), path: file };
    }
    const done = await exportFlow(exportHost(by ?? agent), { choice, ...(target && { target }) });
    if (done && typeof done === "object") lastExport = done;
    return done;
  }
  /** The export flow's host: VS Code's map draws it, the tool service stamps and records it, inside a progress notification. */
  const exportHost = (by: Agent): ExportHost => ({
    ...flowHost,
    rememberedExport: () => context.globalState.get(EXPORT_KEY),
    rememberExport: (remembered) => void context.globalState.update(EXPORT_KEY, remembered),
    // The ID names the revision the map shows: the plot as the session has it, whatever is on disk by now.
    figureId: (plot) => {
      const opened = session.current!;
      return service!.figureId(plot.store, plot.item, opened.revision?.revision ?? opened.base?.plot_hash);
    },
    drawAndStamp: (plot, choice, figure, target) => {
      const opened = session.current!;
      // Ours: the export log is written to the plot file, which is no change made elsewhere to say.
      return serially(() =>
        ourChange(
          async () =>
            await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: "Exporting image…" }, async () => {
              if (session.current !== opened) throw new Error("another plot, or a later revision of this one, is shown now. Export it again.");
              const image = await map.renderImage({ format: choice.format, preset: choice.preset, theme: choice.theme, ...(choice.footer && { footer_text: figure.short }) });
              // Drawn as the session had it: if the plot was read again meanwhile (changed elsewhere), the image is not of the revision its ID names.
              if (session.current !== opened) throw new Error("the plot changed while the image was being drawn. Export it again.");
              const tote = toteView.choice();
              const stamped = await service!.exportImage(plot.store, plot.item, by, {
                id: figure.id,
                image: image.data,
                file: target.path ?? target.name,
                format: choice.format,
                footer: choice.footer,
                preset: choice.preset,
                theme: choice.theme,
                width: image.width,
                height: image.height,
                viewport: image.viewport ?? undefined,
                time: session.time,
                ...(tote.primary && { tote }),
              });
              // The plot's island has the export log now: read it, so what the plot shows is what it holds.
              if (!opened.revision && session.current === opened && stamped.logged === "plot") {
                const view = await service!.open(opened.store.id, opened.item.id, agent).catch(() => undefined);
                if (view && session.current === opened) showView(opened, view, true);
              }
              const answer: ExportedImage = { file: target.path ?? target.name, id: stamped.id, short: stamped.short, revision: stamped.revision, recorded: stamped.recorded, ...(stamped.note && { note: stamped.note }) };
              const data = choice.format === "png" ? Buffer.from(stamped.image, "base64") : Buffer.from(stamped.image, "utf8");
              return { data: new Uint8Array(data), answer, notes: image.notes ?? [] };
            }),
        ),
      );
    },
    copy: async (text) => vscode.env.clipboard.writeText(text),
    revealFile: (target) => void vscode.commands.executeCommand("revealFileInOS", vscode.Uri.file(target.path!)),
  });
  let lastExport: ExportedImage | undefined;

  /**
   * Why an export the analyst did not save through the dialog (an agent's, a test's) may
   * not write the file, if it may not: only into the workspace's folders or the folder set
   * in Debrief: Export folder, resolved through any link; over a file only when overwrite
   * was asked and the analyst agrees (expert panel, 16 Oct 2026).
   */
  async function mayWrite(file: string, overwrite: boolean, by?: Agent): Promise<string | undefined> {
    if (!path.isAbsolute(file)) return "the file must be a full path.";
    const real = async (p: string) => await realpath(p).catch(() => undefined);
    const folder = await real(path.dirname(file));
    if (!folder) return `there is no folder ${path.dirname(file)}.`;
    const exportFolder = settings().get<string>("exportFolder")?.trim();
    const allowed = (await Promise.all([...(vscode.workspace.workspaceFolders ?? []).map((f) => f.uri.fsPath), ...(exportFolder ? [exportFolder] : [])].map(real))).filter((f): f is string => !!f);
    if (!insideFolders(path.join(folder, path.basename(file)), allowed, process.platform === "win32")) return OUTSIDE_FOLDERS;
    const there = await stat(file).catch(() => undefined);
    if (!there) return undefined;
    const name = path.basename(file);
    if (!overwrite) return `${name} is there already. Choose another name.`;
    const replace = "Replace";
    const who = by?.name ? `${by.name} wants` : "Debrief was asked";
    const yes = await vscode.window.showWarningMessage(`${who} to replace ${name} with an exported image of the map.`, { modal: true }, replace);
    return yes === replace ? undefined : `${name} is there already, and you chose not to replace it.`;
  }

  /** Written whole or not at all: to a file beside it, then renamed over it. */
  async function writeWhole(file: string, data: Buffer): Promise<void> {
    const temporary = path.join(path.dirname(file), `.debrief-${process.pid}-${Date.now()}${path.extname(file)}`);
    try {
      await writeFile(temporary, data);
      await rename(temporary, file);
    } catch (error) {
      await unlink(temporary).catch(() => undefined);
      throw error;
    }
  }

  /**
   * The tool service's requests of the open map: an agent's export (SUB-25; decision,
   * product owner, 16 Oct 2026). Polled while the service runs, which is what tells the
   * service a map is open; each export runs as the analyst's does, with the agent's
   * choices, its file checked as any agent's is. Drawing briefly resizes the map.
   */
  async function answerTheService(started: ToolService): Promise<void> {
    while (service === started && started.running) {
      let requests: HostRequest[];
      try {
        ({ requests } = await started.hostPoll(20));
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        continue;
      }
      for (const request of requests) {
        void (async () => {
          const { id, kind: _kind, ...ask } = request;
          const done = await exportMap(ask as ExportAsk).catch((error: Error) => error.message);
          const answer = done && typeof done === "object" ? { result: done } : { problem: `The image was not exported: ${done ?? "it was cancelled."}` };
          await started.hostAnswer(id, answer).catch(() => undefined);
        })();
      }
    }
  }

  /**
   * Find the plot an image came from (OUT-04): the shared flow (webview/panels/flows/exportimage.ts),
   * by its file (an image, or a Word or PowerPoint file of them, read for their IDs) or by the ID
   * typed from its footer; then that plot shown as it was when the image was exported, read-only.
   * Agents and tests pass the file or the ID, and, having seen the list, which to choose.
   */
  registerExport(host, {
    exportImage: (given) => exportMap(given as ExportAsk | undefined, true),
    find: {
      ...flowHost,
      findImageSource: (where) => service!.findImageSource("file" in where ? { file: where.file.path! } : where),
      showRevision: (source, image) => serially(() => showRevision(source, image)),
      openLatestRevision: async () => void (await vscode.commands.executeCommand("debrief.openLatestRevision")),
    },
    fileAt: (file) => fileAt(file),
  });

  /** Show a plot as it was when an image was exported: rebuilt by replay, read-only, at the view and time exported. */
  async function showRevision(source: FigureSource, image: TracedImage): Promise<{ title: string } | { problem: string }> {
    const store = source.store ? storeById(source.store) : undefined;
    if (!store || !service) return { problem: NOT_FOUND };
    let shown: Awaited<ReturnType<ToolService["openRevision"]>>;
    let head: OpenedView;
    try {
      shown = await service.openRevision(store.id, source.item, source.revision, image.id.startsWith("DBF1") ? image.id : source.export?.id);
      head = await service.open(store.id, source.item, agent, true);
    } catch (error) {
      return { problem: (error as Error).message };
    }
    const read = openPlot(store, source.item);
    const exported = shown.export ?? source.export ?? undefined;
    // The plot's view as now, with the Tote's tracks as exported, so its lines and values on
    // the map are the image's (decision, product owner, 16 Oct 2026).
    setViewOf(shown.plot, head.view || exported?.tote ? { ...(head.view ?? {}), ...(exported?.tote && { tote: exported.tote }) } : null);
    const opened: OpenedPlot = { ...read, plot: shown.plot, base: head.base, latest: head.latest, viewHash: head.view_hash, revision: revisionOf(source, image.short), exported };
    session.setPlot(opened);
    watch(opened);
    if (exported?.time) {
      // The window exported is the one this revision is shown in: not a window beyond a saved one.
      session.savedWindow = exported.time.range;
      session.setTime(exported.time, "figure");
      session.viewChanged();
    }
    map.reveal();
    if (exported?.viewport) session.setViewport(exported.viewport, "figure");
    await refreshHistory();
    void vscode.commands.executeCommand("setContext", "debrief.revisionShown", true);
    return { title: read.item.properties.title ?? source.item };
  }
  session.onPlot((opened) => void vscode.commands.executeCommand("setContext", "debrief.revisionShown", !!opened?.revision));

  /** Leave an earlier revision shown read-only: the plot as it is now, to change. */

  // Colour and hiding (SUB-22): content, so each is a step in the plot's history.
  // A node from the outline, a list of ids (the map's "Show all"), or else the selection.
  type Target = { feature?: { id: string }; ids?: string[] };
  const targets = (node?: Target) => node?.ids ?? (node?.feature ? [node.feature.id] : session.selection);
  /**
   * The palette in a QuickPick, the colour the selection shares marked, and a custom colour typed
   * as hex (product owner, 28 Oct 2026). Undefined if the analyst chose none.
   */
  async function pickColour(what: string, current?: string): Promise<{ colour: string; name?: string } | undefined> {
    type Item = vscode.QuickPickItem & { colour?: string; name?: string };
    const items: Item[] = [
      ...TRACK_COLOURS.map((c) => ({ label: c.name, description: c.colour === current ? `${c.colour} · as now` : c.colour, colour: c.colour, name: c.name.toLowerCase() })),
      { label: "$(edit) Custom colour…", description: "type #rrggbb", alwaysShow: true },
    ];
    const picked = await vscode.window.showQuickPick(items, { title: `Colour ${what}`, placeHolder: "Choose a colour, or a custom one" });
    if (!picked) return undefined;
    if (picked.colour) return { colour: picked.colour, name: picked.name };
    const typed = await vscode.window.showInputBox({
      title: `Colour ${what}`,
      prompt: "A colour as #rrggbb (hex)",
      value: current ?? "",
      validateInput: (text) => (hexColour(text) ? undefined : "Type a colour as #rrggbb, six hex digits."),
    });
    const hex = typed === undefined ? undefined : hexColour(typed);
    return hex ? { colour: hex } : undefined;
  }
  /** The picks a target names: an Outline row's key, a list of ids, or else the Outline's selection. */
  const picksOf = (node?: Target): OutlinePick[] => {
    const index = outline.index;
    if (!index) return [];
    if (!node?.ids && !node?.feature) return outlinePicks();
    return targets(node).map((id) => pickOf(index, id)).filter((p): p is OutlinePick => !!p);
  };
  // Tracks and solutions, sensors (CAP-22: their cuts are drawn in its colour), cuts and annotations.
  // colourName lets agents and keyboard macros choose without the picker: a palette name or #rrggbb.
  async function colourPicks(picks: OutlinePick[], colourName?: string): Promise<string | undefined> {
    const index = outline.index;
    if (!index || !session.current) return report("Open a plot first.");
    const button = selectionColour(index, picks, !!session.current.revision);
    if (!button.enabled) return report(button.reason);
    const chosen = colourName ? colourGiven(colourName) : await pickColour(button.what!, button.current);
    if (typeof chosen === "string") return report(chosen);
    if (!chosen) return undefined;
    return report(await restyle(button.ids, { colour: chosen.colour, ...(chosen.name && { colour_name: chosen.name }) }));
  }
  // From the Outline's menu with several rows selected, VS Code gives the rows selected second.
  const setColourCommand = (node?: Target, given?: string | OutlineNode[]) => {
    if (Array.isArray(given) && outline.index) return colourPicks(outlinePicks(keysOf(given)));
    return colourPicks(picksOf(node), typeof given === "string" ? given : undefined);
  };
  const features = (ids: string[]) =>
    ids.filter((id) => {
      const feature = session.current?.plot.features.find((f) => f.id === id);
      return !!feature && isFeature(feature);
    });
  const hideRowsCommand = async (node?: Target) => {
    const ids = features(targets(node));
    return report(ids.length ? await restyle(ids, { hidden: true }) : "Select what to hide.");
  };
  const showRowsCommand = async (node?: Target) => {
    const ids = features(targets(node));
    return report(ids.length ? await restyle(ids, { hidden: false }) : "Select what to show.");
  };

  // --- The Outline's toolbar, in its title bar (product owner, 28 Oct 2026) ---------------------
  // Hidden on map in three states, one command each so the title bar's icon shows the state
  // (debrief.selectionVisibility): all shown, the eye, hides them all; all hidden, the closed eye,
  // shows them all; some of each, the mixed icon, shows them all. Rows that cannot be hidden (legs,
  // positions) are left out. One step, through debrief/set_hidden, as the Tools' Hide cuts. Given
  // ids (agents), those instead of the Outline's selection.
  async function hideOrShow(node?: Target): Promise<string | undefined> {
    const index = outline.index;
    if (!index || !session.current) return report("Open a plot first.");
    const v = selectionVisibility(index, picksOf(node), !!session.current.revision);
    if (!v.action) return report(v.title);
    const problem = await restyle(v.ids, { hidden: v.action === "hide" });
    if (!problem) vscode.window.setStatusBarMessage(`${v.done}.`, 5000);
    return report(problem);
  }
  const hideOrShowCommand = (node?: Target) => hideOrShow(node);
  // Colour: the selected that have a colour, from the palette or a custom hex, one step.
  const colourSelectionCommand = (colourName?: string) => colourPicks(outlinePicks(), typeof colourName === "string" ? colourName : undefined);
  /** Rows chosen elsewhere than in the tree (origin, the view they were chosen in): selected everywhere, the one named (or none; left out, the last) brought into sight. */
  function chooseKeys(keys: string[], reveal?: string | null, origin = "command"): void {
    const picks = outlinePicks(keys);
    nextKeys = keys;
    revealNext = reveal;
    session.select(featureIdsOfPicks(picks), origin);
    if (nextKeys) {
      // The features were selected already (a solution's legs for the solution): the rows chosen all the same.
      outlineKeys = nextKeys;
      nextKeys = undefined;
      revealNext = undefined;
      if (reveal !== null) revealKeys(reveal);
      outlineChanged(origin !== "map");
    }
  }
  // A leg picked by clicking it on the map (CAP-21): its row in the Outline, so the forms take it.
  map.legPicked = (solution, leg) => {
    const key = legKey(solution, leg);
    if (outlinePicks([key]).length) chooseKeys([key], undefined, "map");
  };
  // Select all: every row listed (the branches open), as Ctrl+A in the tree.
  const selectAllCommand = () => {
    if (!session.current) return report("Open a plot first.");
    chooseKeys(outline.listedKeys(), null);
    return undefined;
  };
  // Select children: the selection replaced by the direct children of what is selected (a track's
  // sensors, a sensor's cuts, every page of them, a solution's legs, a leg's positions); the first brought into sight.
  const selectChildrenCommand = () => {
    const index = outline.index;
    if (!index || !session.current) return report("Open a plot first.");
    const children = selectionChildren(index, outlinePicks());
    if (children.reason) return report(children.reason);
    chooseKeys(children.keys, children.keys[0]);
    return undefined;
  };
  command("debrief.outlineToolbarState", () => ({ ...toolbarKeys }));
  // Labels, symbols and arrows (CAP-32): how often, for every track selected at once, as one step.
  // From the outline's menu (with the others selected beside it), the Command Palette or the selection.
  // With intervals given (agents, keyboard macros, tests), no questions: each a duration such as
  // {value: 10, unit: "min"} or "10 min", "off", "all" (labels and symbols at every fix), or null
  // for the default; one left out is unchanged.
  const frequenciesCommand = async (target?: string | string[] | Target, given?: unknown) => {
    const others = Array.isArray(given) ? featureIdsOf(given as never) : [];
    const ids = (typeof target === "string" ? [target] : Array.isArray(target) ? target : others.length ? others : targets(target)).filter((id) => trackById(id));
    if (!ids.length) return report("Select one or more tracks to set how often they are labelled, marked and arrowed.");
    const tracks = ids.map(trackById).filter((t): t is TrackFeature => !!t);
    let changes: Record<string, unknown>;
    if (given && typeof given === "object" && !Array.isArray(given)) changes = given as Record<string, unknown>;
    else {
      const chosen = await askFrequencies(tracks);
      if (!chosen) return undefined;
      changes = changesOf(tracks.map((t) => t.properties), chosen);
      if (!Object.keys(changes).length) return undefined; // nothing changed: no step
    }
    return report(await restyle(ids, { frequencies: changes }));
  };
  /**
   * The Frequencies form in VS Code's own lists: Labels, then Symbols, then Arrows, each
   * offering what the tracks have now first (or Mixed, left as they are), the default for
   * arrows, Off and the presets; typing an interval ("90 s", "1h30") offers it. Back
   * returns to the list before, its choice kept (product owner, 16 Oct 2026). Escape
   * stops, changing nothing.
   */
  async function askFrequencies(tracks: TrackFeature[]): Promise<Partial<Record<Field, FieldState>> | undefined> {
    const state = formState(tracks.map((t) => t.properties));
    const who = tracks.length === 1 ? tracks[0].properties.name : `${tracks.length} tracks`;
    const chosen: Partial<Record<Field, FieldState>> = {};
    for (let n = 0; n < FIELDS.length; ) {
      const field = FIELDS[n];
      const now = state[field];
      const items = choicesFor(field, now).map((c) => ({ label: c.label, value: c.value, description: c.value === String(now) ? "as now" : "" }));
      const already = field in chosen ? String(chosen[field]) : String(now);
      const picked = await new Promise<FieldState | "back" | undefined>((resolve) => {
        const pick = vscode.window.createQuickPick<{ label: string; value: string; description?: string; alwaysShow?: boolean }>();
        pick.title = `${FIELD_NAMES[field]} on ${who} (${n + 1} of ${FIELDS.length})`;
        pick.placeholder = "Choose, or type an interval such as 90 s or 1h30";
        pick.items = items;
        pick.activeItems = items.filter((i) => i.value === already);
        if (n > 0) pick.buttons = [vscode.QuickInputButtons.Back];
        pick.onDidChangeValue((text) => {
          const read = text.trim() ? readInterval(text) : undefined;
          // Off and All are in the list already, found by typing them; arrows have no All.
          const problem = typeof read === "object" ? read.problem : read === "all" && !AT_EVERY_FIX.includes(field) ? ALL_PROBLEM : undefined;
          const typed = problem
            ? [{ label: `$(warning) ${problem}`, value: "", alwaysShow: true }]
            : typeof read === "number"
              ? [{ label: `Every ${describeInterval(read)}`, value: String(read), description: "typed", alwaysShow: true }]
              : [];
          pick.items = [...typed, ...items];
        });
        let done = false;
        pick.onDidTriggerButton((button) => {
          if (button !== vscode.QuickInputButtons.Back) return;
          done = true;
          resolve("back");
          pick.hide();
        });
        pick.onDidAccept(() => {
          const item = pick.selectedItems[0];
          if (!item?.value) return; // a problem said, not a choice
          done = true;
          resolve(choiceFromValue(item.value));
          pick.hide();
        });
        pick.onDidHide(() => {
          if (!done) resolve(undefined);
          pick.dispose();
        });
        pick.show();
      });
      if (picked === undefined) return undefined;
      if (picked === "back") {
        n -= 1;
        continue;
      }
      chosen[field] = picked;
      n += 1;
    }
    return chosen;
  }
  // A step's number, a History row (the panel model's), or one of historyRows' (tests, agents).
  command("debrief.historySteps", () => history.steps);
  command("debrief.historyRows", () => history.rows());
  command("debrief.showAllHidden", () => {
    const opened = session.current;
    const ids = opened ? hiddenIds(opened.plot) : [];
    return ids.length ? vscode.commands.executeCommand("debrief.show", { ids }) : undefined;
  });

  // Annotations (CAP-03 to CAP-05). Each command takes what agents and tests give it
  // instead of asking, and returns what happened: { problem } or { feature }.
  const timeRangeOfPlot = () => session.period();
  // Drawn on the map (annotation_drawn): the form, filled in with what was drawn, to name it and
  // add it as one step. Cancel adds nothing. Never changes current time, the window or the selection.
  command("debrief.addDrawnAnnotation", (spec?: AnnotationSpec) => {
    if (!session.current) return { problem: report("Open a plot first.") };
    if (!spec || typeof spec !== "object" || !("shape" in spec)) return { problem: report("Draw an annotation on the map first.") };
    annotationForm.show({ spec: { ...spec, name: "" }, timeRange: timeRangeOfPlot(), currentTime: session.time?.current });
    return {};
  });
  // Annotations: VS Code's own way of asking (src/features/annotations.ts).
  const { addAnnotationCommand, editAnnotationCommand, deleteAnnotationCommand, northArrowCommand } = annotationCommands({ session, annotationForm, report, targets, annotate, annotationById, mapCentre });
  // Annotations: the shared registration (webview/panels/flows/annotations.ts).
  registerAnnotations(host, { add: addAnnotationCommand, edit: editAnnotationCommand, delete: deleteAnnotationCommand, northArrow: northArrowCommand });
  // Tracks (CAP-01, CAP-02): moved, rotated, split and merged, each one step. Each command takes
  // what agents and tests give it instead of asking, and returns what happened: { problem } or
  // { feature } / { features }.
  type TrackFeature = Extract<PlotFeature, { properties: { kind: "track" } }>;
  const trackById = (id?: string) => {
    const feature = id ? session.current?.plot.features.find((f) => f.id === id) : undefined;
    return feature?.properties.kind === "track" ? (feature as TrackFeature) : undefined;
  };
  /** The one track a command acts on: the outline node it was run on, an id given, or the one track selected. */
  const trackTarget = (target?: string | Target) => {
    const found = (typeof target === "string" ? [target] : targets(target ?? undefined)).map(trackById).filter((t): t is TrackFeature => !!t);
    return found.length === 1 ? found[0] : undefined;
  };
  /** The Outline's rows a track edit was run on: an id given, a menu's rows (rowsOf), or none named. */
  const picksRunOn = (target?: string | Target, others?: unknown) => {
    const rows = typeof target === "string" ? [target] : rowsOf(target, others);
    return rows && outlinePicks(rows);
  };
  /** The leg the track forms offer: the one chosen in the Outline, as the map drags it, or the one current time is in. */
  const legOffered = (track: TrackFeature, run?: readonly OutlinePick[]) =>
    outline.index && formLegOf(outline.index, track.id, session.time ? Date.parse(session.time.current) : undefined, run ?? outlinePicks(), outlinePicks());
  // Track edits: VS Code's own way of asking (src/features/trackedits.ts), registered by the shared
  // registration (webview/panels/flows/tracks.ts).
  const trackEdits = trackEditCommands({ session, map, service: () => service, report, changeTrack, cleanTrack, trackTarget, trackById, picksRunOn, legOffered });
  const { trackDone, showFixes, meaning } = trackEdits;
  // From the map: a handle let go of, or a run of arrow keys on one.
  command("debrief.editTrack", async (featureId?: string, edit?: TrackEdit) => {
    if (!trackById(featureId) || !edit) return { problem: report("Select a track to change.") };
    return trackDone(await changeTrack({ kind: "edit", feature: featureId!, edit }));
  });
  registerTrackEdits(host, { ...trackEdits.commands, frequencies: frequenciesCommand });
  // What the map rings or previews, for agents and tests; debrief.showFixes with nothing takes it away.
  command("debrief.fixesOnMap", () => map.fixesShown);
  command("debrief.showFixes", (shown?: Parameters<typeof showFixes>[0]) => showFixes(shown));

  // The plot's Timeline for agents and tests: every entry, and the one current time is at
  // among them all. The reader's filter is their own (decision, product owner, 15 Oct
  // 2026), so it never changes this answer: the row the view marks is the last the reader
  // has listed at or before current time, which is this one unless it is filtered out.
  command("debrief.timelineEntries", () => ({ entries: timeline.entries.map((e) => e.id), current: timeline.currentId }));
  // Time and the narrative: VS Code's own (src/features/time.ts).
  const { goToTimeCommand, setNarrativeOnMapCommand, addNarrativeCommand, editNarrativeCommand, deleteNarrativeCommand } = timeCommands({ session, timeline, report, resync, narrate, saveNarrativeOnMap, applyToolState, tickHere });
  // --- Bearings and TMA solutions (CAP-21): the shared registration (webview/panels/flows/bearings.ts) ---
  // This says how VS Code shows Bearings and how the service makes each change.
  registerBearings(host, {
    message: flowHost.message,
    show: async (id, focus) => {
      await bearingsView.reveal(false);
      if (id) await bearingsView.choose(id, focus);
    },
    popOut: () => bearingsHost.popOut(),
    bringBack: () => bearingsHost.bringBack(),
    focusWindow: () => bearingsHost.focusWindow(),
    idOf: (target) => (typeof target === "string" ? target : targets(target)[0]),
    solutionOf: (target) => {
      const track = trackTarget(target);
      return track?.properties.tma ? track.id : undefined;
    },
    currentTime: () => session.time?.current,
    runOperation: (id) => runOperation(id),
    create: async (request) => {
      const done = await sense((o, allow) => service!.tmaCreate(o.store.id, o.item.id, o.base!, agent, request, allow));
      if (done.problem) return { problem: done.problem };
      const feature = done.answer?.feature;
      if (feature) session.select([feature], "command");
      return { feature, notes: done.answer?.notes ?? undefined, residuals: done.answer?.residuals };
    },
    splitLeg: async (solution, at, join) => {
      const done = await sense((o, allow) => service!.tmaSplitLeg(o.store.id, o.item.id, o.base!, agent, solution, at, join, allow));
      return { problem: done.problem, notes: done.answer?.notes ?? undefined };
    },
    exclude: async (solution, cutIds, excluded) => {
      const done = await sense((o, allow) => service!.tmaExclude(o.store.id, o.item.id, o.base!, agent, solution, cutIds, excluded, allow));
      return { problem: done.problem, changed: done.answer?.changed, notes: done.answer?.notes ?? undefined };
    },
  });
  // --- The Tools' entries for the Outline's selection (product owner, 27 Oct 2026) ------------
  // Split before and after a position of a TMA solution's leg; hide, show and delete cuts; leave
  // them out of a solution or count them in; keep a side; a solution from them. Each a command,
  // in the Tools view and on the Outline's menus; one step each with its provenance, but the
  // solution from cuts, which opens the first guess's form in Bearings.
  /** The rows a command acts on: the keys given (agents, tests), those it was run on from the Outline's menu, or the Outline's selection. */
  const rowsOf = (target?: unknown, nodes?: unknown): string[] | undefined => {
    if (Array.isArray(target) && target.every((k) => typeof k === "string")) return target as string[];
    // A Target's keys, as the playground's menus give them (flows/register.ts).
    const ids = target && typeof target === "object" ? (target as Target).ids : undefined;
    if (Array.isArray(ids)) return ids;
    const node =target && typeof target === "object" && "kind" in target ? (target as OutlineNode) : undefined;
    if (!node) return undefined;
    const all = Array.isArray(nodes) ? (nodes as OutlineNode[]) : [];
    return keysOf(all.includes(node) ? all : [node]);
  };
  /** A change's answer as the shared flows take it. */
  const doneOf = async (doing: Promise<{ problem?: string; answer?: { notes?: string[] | null; changed?: boolean } }>) => {
    const done = await doing;
    return { ...(done.problem && { problem: done.problem }), ...(done.answer?.notes && { notes: done.answer.notes }), ...(done.answer?.changed !== undefined && { changed: done.answer.changed }) };
  };
  /** The shared flow (webview/panels/flows/operation.ts, PAR-09); this says how VS Code makes each change. */
  const operationHost: OperationHost = {
    ...flowHost,
    operationState,
    splitLeg: (solution, at, side) => doneOf(sense((o, allow) => service!.tmaSplitLeg(o.store.id, o.item.id, o.base!, agent, solution, at, false, allow, side))),
    setCutsHidden: (ids, hidden) => doneOf(sense((o, allow) => service!.hideCuts(o.store.id, o.item.id, o.base!, agent, ids, hidden, allow))),
    deleteCuts: (ids) => doneOf(sense((o, allow) => service!.deleteCuts(o.store.id, o.item.id, o.base!, agent, ids, allow))),
    exclude: (solution, ids, excluded) => doneOf(sense((o, allow) => service!.tmaExclude(o.store.id, o.item.id, o.base!, agent, solution, ids, excluded, allow))),
    keepSide: (keep, ids) => doneOf(sense((o, allow) => service!.resolveAmbiguity(o.store.id, o.item.id, o.base!, agent, { keep, cut_ids: ids }, allow))),
    makeSolution: async (sensor, focus) => {
      await bearingsView.reveal(false);
      await bearingsView.choose(sensor, focus);
    },
  };
  const runOperation = (id: OperationId, keys?: string[]) => runOperationFlow(operationHost, id, keys);
  // Their commands, and split before and after a cut: the shared registration (flows/operation.ts).
  registerOperations(host, { ...operationHost, rowsOf });
  // A dot right-clicked in Bearings (product owner, 29 Oct 2026): the same entries as the Outline's
  // menu for that cut, or that position of the solution, each disabled with its reason; and
  // selecting it, as a click does. A cut's splits split the solution shown at its time.
  command("debrief.bearingsMenu", async (key?: string, choose?: () => void) => {
    const context = key ? operationContext([key]) : undefined;
    const pick = context?.picks[0];
    if (!key || !context || !pick) return report("There is no such cut or position in this plot.");
    type Pick = vscode.QuickPickItem & { run: () => unknown };
    const items: Pick[] = outlineOperations(context).map((op) => ({
      label: op.enabled ? op.label : `$(circle-slash) ${op.label}`,
      detail: op.enabled ? op.detail : op.reason,
      run: () => runOperation(op.id, [key]),
    }));
    if (choose) items.push({ label: pick.kind === "cut" ? "Select this cut" : "Select this position", run: choose });
    const solution = pick.kind === "fix" ? context.index.solutions.get(pick.solution) : undefined;
    const fixTime = pick.kind === "fix" && solution ? formatTime(solution.times[pick.index], displaySettings) : undefined;
    const title =
      pick.kind === "cut"
        ? cutTitle(pick.cut, context.index.sensors.get(pick.sensor)?.sensor.properties.name ?? "Sensor", displaySettings)
        : solution && fixTime
          ? `${solution.track.properties.name}, its position at ${fixTime}`
          : undefined;
    const picked = await vscode.window.showQuickPick(items, { title, placeHolder: "What to do here" });
    if (picked) await picked.run();
    return undefined;
  });
  /** The Tools' entries for the Outline's selection, or for the keys given: for tests and agents. */
  command("debrief.outlineOperations", (keys?: string[]) => {
    const context = operationContext(keys);
    return context ? outlineOperations(context) : [];
  });
  /**
   * Rows of the Outline chosen for the analyst (the Bearings and TMA walkthrough's steps, agents):
   * under a sensor, its cut at a time, or its cuts in a period (with make, the first guess's form
   * for them); under a solution, its position at a time, or a cut it is rooted in. Bearings follows,
   * and current time moves to a cut or a position chosen.
   */
  command("debrief.chooseInOutline", async (target?: string, focus?: OutlineFocus) => {
    const index = outline.index;
    if (!index || !target) return report("Open a plot first.");
    const keys = outlineChoice(index, target, focus ?? {});
    if (typeof keys === "string") return report(keys);
    await bearingsView.reveal();
    if (focus?.make) return runOperation("tma-from-cuts", keys);
    const picks = outlinePicks(keys);
    const last = picks[picks.length - 1];
    const at = last?.kind === "cut" ? last.cut.properties.time : last?.kind === "fix" ? new Date(index.solutions.get(last.solution)!.times[last.index]).toISOString() : undefined;
    if (at) outlineTimeTo(at);
    await vscode.commands.executeCommand("debrief.outline.focus");
    chooseKeys(keys);
    return undefined;
  });
  // Sensors: VS Code's own way of asking (src/features/sensors.ts).
  const { resolveAmbiguityCommand, setArrayOffsetCommand, cutMenuCommand, currentCutCommand } = sensorCommands({ session, agent, service: () => service, report, targets, sense, meaning });
  // A towed array's offset: the shared registration (webview/panels/flows/arrayoffset.ts).
  registerArrayOffset(host, { setArrayOffset: setArrayOffsetCommand });
  // Ambiguous cuts, a cut's menu and the cut at current time: the shared registration (webview/panels/flows/cuts.ts).
  registerCuts(host, { resolveAmbiguity: resolveAmbiguityCommand, cutMenu: cutMenuCommand, currentCut: currentCutCommand });
  /** A file named by an agent or a test, as the flows take a file chosen. */
  const fileAt = (file: string): PickedFile => ({ name: path.basename(file), path: file });
  // A .dsf or REP file's sensor lines read into the open plot (CAP-22): the shared flow
  // (webview/panels/flows/sensor.ts). Given a path (agents and tests), it asks nothing:
  // hosts and again, if given, say.
  registerSensorImport(host, {
    ...flowHost,
    fileAt,
    previewSensor: (file, plot) => service!.previewSensor(file.path!, { store: plot.store, item: plot.item }),
    readSensor: (plot, file, hosts, again, allow) => service!.importSensor(plot.store, plot.item, plot.base!, agent, file.path!, hosts, again, allow).catch(refusing),
  });
  // A platform's log read into the open plot: a REP file's ;NARRATIVE: lines, or a Word or
  // PDF document's entries in legacy Debrief's dialects (CAP-19); the shared flow
  // (webview/panels/flows/narrative.ts). Given a path (agents and tests), it asks nothing:
  // choices, if given, say.
  registerNarrativeImport(host, {
    ...flowHost,
    fileAt,
    previewNarrative: (file, plot) => service!.previewNarrative(file.path!, { store: plot.store, item: plot.item }),
    // The answers given last time for a dialect: user state in debrief-config, never in the plot.
    narrativeAnswers: async (dialect) => narrativeAnswers(loadConfig(configFile), dialect),
    rememberNarrativeAnswers: async (dialect, answers) => void updateConfig((c) => withNarrativeAnswers(c, dialect, answers), configFile),
    plotTracks: () => (session.current?.plot.features ?? []).filter((f) => f.properties.kind === "track").map((f) => ({ id: f.id, name: (f.properties as { name: string }).name })),
    readNarrative: (plot, file, chosen, allow) => service!.narrate(plot.store, plot.item, plot.base!, agent, { kind: "import", path: file.path!, ...(chosen && { choices: chosen }) }, allow).catch(refusing),
  });
  command("debrief.annotationFormOpen", () => annotationForm.open);

  // The time window, for agents, keyboard macros and tests: saved as when the analyst lets go of it.
  command("debrief.setTimeWindow", async (window?: TimeRange) => {
    if (!window || !session.current) return report("Open a plot first.");
    const problem = timeProblem({ current: window.start, range: window });
    if (problem) return report(problem);
    const time = session.time;
    const current = time ? Math.min(Date.parse(window.end), Math.max(Date.parse(window.start), Date.parse(time.current))) : Date.parse(window.start);
    session.setTime({ current: new Date(current).toISOString(), range: window }, "command");
    return report(await saveWindow(window));
  });
  // --- The Tote (CAP-06): from the outline's menu, the Command Palette, agents and keyboard macros ---
  /** Tracks named by a command: ids, an outline node (with the others selected beside it), or the selection. */
  const toteTargets = (target?: string | string[] | Target, others?: unknown): string[] => {
    const many = Array.isArray(others) ? featureIdsOf(others as never) : [];
    const ids = typeof target === "string" ? [target] : Array.isArray(target) ? target : many.length ? many : targets(target);
    return ids.filter((id) => trackById(id));
  };
  const chooseTote = async (change: (tote: ToteChoice) => ToteChoice): Promise<string | undefined> => {
    if (!session.current) return report("Open a plot first.");
    const problem = await toteView.choose(change(toteView.choice()));
    updateToteKeys();
    if (!problem) void vscode.commands.executeCommand(`${TOTE_VIEW}.focus`, { preserveFocus: true });
    return report(problem);
  };
  // Which Tote entries a track's menu offers, for the selection (decision, product owner, 29 Oct 2026; totelogic.ts toteMenu).
  function updateToteKeys(): void {
    const menu = toteMenu(toteView.choice(), session.selection.filter((id) => trackById(id)));
    void vscode.commands.executeCommand("setContext", "debrief.toteCanAdd", menu.canAdd);
    void vscode.commands.executeCommand("setContext", "debrief.toteCanRemove", menu.canRemove);
    void vscode.commands.executeCommand("setContext", "debrief.toteCanSetPrimary", !menu.primaryReason);
  }
  session.onSelection(() => updateToteKeys());
  session.onPlot(() => updateToteKeys());
  // Set as primary, add and remove: the shared registration (webview/panels/flows/tote.ts).
  registerTote(host, { message: flowHost.message, tracksOf: toteTargets, change: chooseTote });
  // The whole choice at once, for agents, keyboard macros and tests: saved as from the Tote view.
  command("debrief.setTote", async (tote?: ToteChoice) => {
    if (!tote || typeof tote !== "object") return report("Give the Tote's primary and secondaries.");
    const choice = withMapLines(withSecondaries(withPrimary({ measure_group: tote.measure_group }, tote.primary ?? undefined), tote.secondaries ?? []), tote.map_lines !== false);
    return chooseTote(() => choice);
  });

  // Time and the narrative: the shared registration (webview/panels/flows/time.ts). How tracks
  // outside the window are drawn (agents, keyboard macros, tests, and the Time view's title menu) is
  // saved as from the time controller.
  registerTime(host, {
    message: flowHost.message,
    plotOpen: () => !!session.current,
    saveContextTracks: async (contextTracks) => resync(await saveContext(contextTracks)),
    goToTime: goToTimeCommand,
    setNarrativeOnMap: setNarrativeOnMapCommand,
    addNarrative: addNarrativeCommand,
    editNarrative: editNarrativeCommand,
    deleteNarrative: deleteNarrativeCommand,
  });
  command("debrief.select", (ids: string[]) => session.select(ids ?? [], "command"));
  // Shared state for agents and keyboard users (SUB-27).
  command("debrief.getState", () => session.state());
  command("debrief.setState", (change: SharedStateChange) => session.apply(change ?? {}, "command"));
  const clearSelectionCommand = () => session.select([], "command");
  // Colour, hiding and the Outline toolbar's selection: the shared registration (webview/panels/flows/presentation.ts).
  registerPresentation(host, { setColour: setColourCommand, hide: hideRowsCommand, show: showRowsCommand, selectionHide: hideOrShowCommand, selectionShow: hideOrShowCommand, selectionShowAll: hideOrShowCommand, colourSelection: colourSelectionCommand, selectAll: selectAllCommand, selectChildren: selectChildrenCommand, clearSelection: clearSelectionCommand });
  command("debrief.refresh", async () => {
    catalogues.refresh();
    const problem = await serially(() => reloadPlot(true));
    if (problem) void vscode.window.showErrorMessage(problem);
  });
  command("debrief.restartTools", () => startService());

  // --- Collation from the Catalogues tree and the Command Palette (CAP-08 to CAP-12) -----
  // The shared registration (webview/panels/flows/collation.ts): a tree row names the plot or track; agents and tests may name the item.
  registerCollation(host, collationHost);
  command("debrief.showTimeline", () => vscode.commands.executeCommand(`${TIMELINE_VIEW}.focus`));
  command("debrief.showCoverage", () => vscode.commands.executeCommand(`${COVERAGE_VIEW}.focus`));
  // For agents and tests: anything Coverage can ask, without the page.
  command("debrief.collate", (ask: CoverageAsk) => collate(ask));

  // --- The Plot browser (docs/plot-browser-srd.md) ---------------------------------------
  // One editor tab drawing the shared component; its commands, tagging and favourites are the
  // shared flow's (webview/panels/flows/browser.ts), the same in the playground (BRW-01, PAR-09).
  const readFavourites = () => {
    try {
      return favourites(loadConfig(configFile));
    } catch {
      return [];
    }
  };
  const openNow = () => (session.current ? { store: session.current.store.id, item: session.current.item.id } : undefined);
  // A tool's form for a set of plots (BRW-26): its values go back to the run, which goes on from the browser.
  let setParameters: ((values: ParameterValue[] | undefined) => void) | undefined;
  const setForm = new FormPanel(
    context.extensionUri,
    async (_tool, values) => {
      const resolve = setParameters;
      setParameters = undefined;
      resolve?.(values);
      return undefined;
    },
    log,
  );
  const browserHost: CrossPlotHost = {
    ...flowHost,
    catalogues: () => catalogues.read(),
    favourites: readFavourites,
    setFavourite: async (favourite, on) => void updateConfig((c) => withFavourite(c, favourite.catalogue, favourite.item, on), configFile),
    setTags: (plots, add, remove) => service!.setTags({ plots, add, remove, agent }),
    renameTag: (tag, to) => service!.renameTag({ tag, ...(to !== undefined && { to }), agent }),
    refreshBrowser: async () => {
      if (browser.isOpen) browser.update(browserView(catalogues.read(), readFavourites(), openNow()));
    },
    showBrowser: (filters) => browser.reveal(filters),
    // Running a tool across a set of plots (BRW-26, BRW-27; flows/crossplot.ts).
    tools: () => listing?.tools ?? [],
    toolsForSet: (kinds) => service!.toolsForSelection(kinds, true),
    askParameters: (tool, actingOn) =>
      new Promise((resolve) => {
        setParameters?.(undefined);
        setParameters = resolve;
        setForm.show(tool, [actingOn]);
      }),
    runOnPlot: (tool, plot, trackNames, parameters) => service!.runOnPlot({ ...plot, tool, track_names: trackNames, parameters }),
    gatherRuns: (tool, trackNames, parameters, runs, started) => service!.gatherRuns({ tool, track_names: trackNames, parameters, runs, agent, started }),
    setRunProgress: (progress) => browser.running(progress),
    showCrossPlot: (result, saved, message) => {
      // Focus hid the rest of the window: leave it, so the result can be seen (BRW-38).
      if (browser.focused) void browser.toggleFocus().then(() => results.showCrossPlot(result, saved, message));
      else results.showCrossPlot(result, saved, message);
    },
    saveResult: (store, title, result) => service!.saveResult({ store, title, result, agent }),
    // Read from the catalogue's folder, checked against the schema (CAP-26).
    readResult: async (plot) => {
      const store = storeById(plot.store);
      if (!store) throw new Error("its catalogue is no longer in your settings");
      return readSavedResult(store, plot.item);
    },
  };
  const browser = new PlotBrowserPanel(
    context.extensionUri,
    context.workspaceState,
    {
      open: (plot) => vscode.commands.executeCommand("debrief.openPlot", plot.store, plot.item),
      tags: (plots, add, remove) => tagPlots(browserHost, plots, add, remove),
      renameTag: (tag, to) => renameTag(browserHost, tag, to),
      favourite: (plot, on) => favouritePlot(browserHost, plot, on),
      runOnSet: (plots) => runOnSet(browserHost, plots),
      cancelRun: () => cancelSetRun(browserHost),
      wanted: () => void browserHost.refreshBrowser(),
      // Read straight from the plot file, unchecked: a sketch needs only the tracks' positions (BRW-07).
      sketch: async (plot) => {
        try {
          const store = storeById(plot.store);
          if (!store) throw new Error("its catalogue is no longer in your settings");
          const item = JSON.parse(await readFile(path.join(store.location, plot.item, `${plot.item}.json`), "utf8")) as StacItem;
          const file = plotFile(store, item);
          if (!file) throw new Error("it has no plot file");
          const content = JSON.parse(await readFile(file, "utf8")) as { features?: [] };
          return sketchOf(plot, content.features ?? []);
        } catch (error) {
          return { ...plot, tracks: [], problem: `Its tracks could not be read: ${(error as Error).message}` };
        }
      },
    },
    log,
  );
  // Plots open beside the browser when it is open, so it stays where the analyst left it (BRW-36).
  map.column = () => (browser.isOpen ? vscode.ViewColumn.Beside : vscode.ViewColumn.One);
  registerBrowser(host, browserHost);
  catalogues.onDidRefresh(() => void browserHost.refreshBrowser());
  session.onPlot(() => void browserHost.refreshBrowser());

  const timeRangeOf = () => {
    const extent = session.current?.item.properties;
    const start = extent?.start_datetime ?? extent?.datetime ?? undefined;
    const end = extent?.end_datetime ?? extent?.datetime ?? undefined;
    return start && end ? { start, end } : undefined;
  };
  command("debrief.showToolForm", (name: string) => {
    const tool = listing?.tools.find((t) => t.name === name);
    if (!tool) return;
    form.show(tool, session.selectedFeatures().map((f) => featureName(f, session.current?.plot)), timeRangeOf(), session.time?.current);
  });
  // The form says what the tool will act on, so it follows the selection.
  session.onSelection(() => form.updateSelection(session.selectedFeatures().map((f) => featureName(f, session.current?.plot))));

  // Run without the form, for agents, keyboard users and tests (TL-14).
  command("debrief.runTool", async (name: string, parameters: Record<string, unknown> = {}) => {
    const tool = listing?.tools.find((t) => t.name === name);
    if (!tool) return `There is no tool called ${name}.`;
    const values = Object.entries(parameters).map(([n, value]) => ({ name: n, value }) as ParameterValue);
    const problem = await runTool(tool, values);
    if (problem) void vscode.window.showErrorMessage(problem);
    else if (form.showing === tool.name) form.close();
    return problem;
  });

  command("debrief.addCatalogue", async () => {
    if (!needService()) return;
    const folder = await vscode.window.showOpenDialog({ canSelectFolders: true, canSelectFiles: false, openLabel: "Add catalogue" });
    if (!folder?.length || !service) return;
    const title = await vscode.window.showInputBox({ prompt: "Name for this catalogue", value: folder[0].path.split("/").pop() });
    if (!title) return;
    try {
      await service.createCatalogue(folder[0].fsPath, title);
      catalogues.refresh();
    } catch (error) {
      void vscode.window.showErrorMessage((error as ServiceError).message);
    }
  });
  command("debrief.createCatalogue", () => vscode.commands.executeCommand("debrief.addCatalogue"));

  // The remembered choice of how imported tracks are plotted: kept in the analyst's configuration
  // (debrief-config), shown in Settings as debrief.trackImportMode; never in a catalogue or a plot.
  const rememberedMode = (): TrackImportMode => {
    try {
      return trackImportMode(loadConfig(configFile));
    } catch {
      return "ask";
    }
  };
  const rememberMode = async (mode: TrackImportMode) => {
    updateConfig((c) => withTrackImportMode(c, mode), configFile);
    const setting = vscode.workspace.getConfiguration("debrief");
    if (setting.get<string>("trackImportMode") !== mode) await setting.update("trackImportMode", mode, vscode.ConfigurationTarget.Global);
  };
  // Settings and the configuration agree: what the configuration holds is shown in Settings, and a change in Settings is kept there.
  void (async () => {
    const setting = vscode.workspace.getConfiguration("debrief");
    const held = rememberedMode();
    if (setting.get<string>("trackImportMode", "ask") !== held) await setting.update("trackImportMode", held, vscode.ConfigurationTarget.Global);
  })();
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!event.affectsConfiguration("debrief.trackImportMode")) return;
      const mode = vscode.workspace.getConfiguration("debrief").get<TrackImportMode>("trackImportMode", "ask");
      if (["ask", "otg", "dr"].includes(mode) && mode !== rememberedMode()) updateConfig((c) => withTrackImportMode(c, mode), configFile);
    }),
  );
  command("debrief.trackImportMode", () => rememberedMode());
  /** The import flows' host (webview/panels/flows/importplot.ts): VS Code's catalogues, configuration and tool service. */
  const importHost: ImportHost = {
    ...flowHost,
    // Which catalogue (§5: VS Code only): the one named, the only one that can be written, or the one chosen.
    chooseCatalogue: async (purpose, given) => {
      const writable = knownStores(configFile).stores.filter((s) => !s.read_only);
      if (!writable.length) return { problem: purpose === "import" ? "Add or create a catalogue first; imported plots go into a catalogue." : "Add or create a catalogue first; a plot file is added to a catalogue." };
      if (given) return given;
      if (writable.length === 1) return writable[0].id;
      return (
        await vscode.window.showQuickPick(
          writable.map((s) => ({ label: s.title, description: s.location, id: s.id })),
          { placeHolder: purpose === "import" ? "Import into which catalogue?" : "Add the plot file to which catalogue?" },
        )
      )?.id;
    },
    previewDocument: (file) => service!.previewNarrative(file.path!),
    repTracks: async (file) => {
      const { tracks, mode } = await service!.repTracks(file.path!);
      return { tracks, ...(mode && { mode: mode as PlottingMode }) };
    },
    importMode: async () => rememberedMode(),
    setImportMode: (mode) => rememberMode(mode),
    rememberedNote: REMEMBERED_IN_VSCODE,
    importFile: (store, file, options, allow) => service!.importFile(store, file.path!, agent, allow, options).catch(refusing),
    addPlotFile: (store, file, allow) => service!.addPlotFile(store, file.path!, agent, allow).catch(refusing),
    refreshCatalogues: async () => catalogues.refresh(),
    // Plot content: shown in an untitled document, never written to the output channel or log (NFR-14).
    showNotImported: async (file, omitted) => {
      const content = [`Not imported from ${file.path ?? file.name}:`, ...omitted.map((line) => `  ${line}`)].join("\n");
      const document = await vscode.workspace.openTextDocument({ content, language: "plaintext" });
      await vscode.window.showTextDocument(document, { preview: false });
    },
    openPlotIn: async (store, item) => void (await vscode.commands.executeCommand("debrief.openPlot", store, item)),
  };
  // Import a REP, .dpf, Word or PDF file, or a Debrief plot file, and ask again how imported tracks
  // are plotted: the shared registration (webview/panels/flows/importplot.ts). Given { store, path,
  // modes, track_name } (agents and tests), it asks only what it must.
  registerImportPlot(host, { ...importHost, fileAt });
  // Import a folder of simulation runs, one plot per REP file (EXT-01): the shared flow
  // (webview/panels/flows/importruns.ts). The tool service lists the folder's runs and those
  // already in the catalogue; each is imported as a single file is, inside a progress
  // notification whose Cancel stops before the next run.
  registerImportRuns(host, {
    ...importHost,
    pickRuns: async (store, folder) => {
      const chosen =
        folder ??
        (await vscode.window.showOpenDialog({ canSelectFiles: false, canSelectFolders: true, canSelectMany: false, title: "Import a folder of runs", openLabel: "Import runs" }))?.[0]?.fsPath;
      if (!chosen) return undefined;
      const { runs } = await service!.folderRuns(store, chosen);
      return { from: chosen, runs: runs.map((r) => ({ file: fileAt(r.path), ...(r.item && { item: r.item }) })) };
    },
    progress: (title, work) =>
      Promise.resolve(
        vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title, cancellable: true }, (progress, token) =>
          work(
            (text) => progress.report({ message: text }),
            () => token.isCancellationRequested,
          ),
        ),
      ),
  });

  /**
   * Add a plot file received from a colleague (VS Code only, §5: the playground adds one through
   * Import): the shared flow. For tests and agents, the catalogue and the file may be given.
   */
  command("debrief.addPlotFile", (node?: CataloguesNode, given?: string) =>
    addPlotFileFlow(importHost, { ...(node?.kind === "catalogue" && { store: node.catalogue.store }), ...(given && { file: fileAt(given), quiet: true }) }),
  );

  // Walkthroughs (CAP-25): VS Code's own (src/features/walkthroughs.ts).
  const { openedOnActivation, firstRun } = walkthroughCommands({ context, session, configFile, walkthroughs, catalogues, bearingsView, command, report, log, python, needService, walkthroughFolder, walkthroughStore, tickHere });
  // The way in for an assistant from VS Code's chat (CAP-46): VS Code's own (src/features/assistant.ts).
  assistant = assistantAccess({ context, command, log, stores: () => knownStores(configFile).stores, service: () => service });
  // Debrief's home page: the browser, when the workspace has catalogues and nothing else was opened (BRW-33).
  void openedOnActivation.then((opened) => {
    const home = vscode.workspace.getConfiguration("debrief").get<boolean>(OPEN_AT_START, true);
    if (home && !opened && !session.current && !browser.isOpen && catalogues.read().catalogues.some((c) => !c.problem)) browser.reveal(undefined, true);
  });
  startup.mark("extension", "activate_end");
  return {
    session,
    getState: () => session.state(),
    setState: (change, who) => session.apply(change, who ? `extension:${who}` : "extension"),
    onDidChangeState: (listener) => new vscode.Disposable(session.onState(listener)),
    ready,
    tools: () => listing,
    mapShowing: () => map.showing,
    assistantReads: () => assistant?.open() ?? [],
    offered: () => tools.offered,
    toolsProblem: () => tools.problem,
    hiddenOnMap: () => map.hiddenCount,
    timeControllerShowing: () => timeView.showing,
    toteShowing: () => toteView.showing,
    timelineShowing: () => timeline.showing,
    outlineChildren: (id) => {
      const node = outline.nodeOf(id);
      return node
        ? outline.getChildren(node).map((child) => {
            const item = outline.getTreeItem(child);
            return { label: String(item.label), description: String(item.description ?? ""), ...(keysOf([child])[0] && { key: keysOf([child])[0] }), ...(item.contextValue && { context: item.contextValue }) };
          })
        : [];
    },
    outlineKeys: () => [...outlineKeys],
    outlineToolbar: () => ({ ...toolbarKeys }),
    outlineItem: (id) => {
      const node = outline.nodeOf(id);
      if (!node) return undefined;
      const item = outline.getTreeItem(node);
      return { label: String(item.label), description: String(item.description ?? "") };
    },
    coverageShowing: () => coverageView.showing,
    coverage: () => coverageView.report,
    coverageMessage: (message) => coverageView.receive(message),
    browserShown: () => ({ showing: browser.showing, open: browser.isOpen, focused: browser.focused, ...(browser.shown && { view: browser.shown }) }),
    browserMessage: (message) => browser.receive(message),
    bearingsMessage: (message, from) => bearingsView.receive(message, from && (bearingsView.surfaceAt(from) ?? { where: from, post: async () => false, visible: false, show: () => {} })),
    catalogueMarks: () => catalogues.marks(),
    timelineMessage: (message) => timeline.receive(message),
    mapNarrative: () => map.narrative,
    mapRevision: () => map.revisionShown,
    lastExport: () => lastExport,
    tote: () => toteView.last,
    toteLatency: () => toteView.latency(),
    bearings: () => bearingsView.last,
    bearingsShowing: () => bearingsView.showing,
    bearingsVisible: () => bearingsView.visible,
    bearingsPlot: () => bearingsView.plot,
    bearingsPlace: () => ({
      where: bearingsView.where,
      placeholder: bearingsHost.placeholderShown,
      popped: bearingsHost.popped,
      moveAsked: bearingsHost.moveAsked,
      panel: bearingsHost.poppedOutPanel && { viewType: bearingsHost.poppedOutPanel.viewType, title: bearingsHost.poppedOutPanel.title, visible: bearingsHost.poppedOutPanel.visible },
    }),
    bearingsPosted: (kind) => bearingsView.posted.get(kind),
    restoreBearingsWindow: (panel) => bearingsHost.deserializeWebviewPanel(panel),
    mapGuessing: () => map.guessing,
    startupTimings: () => startup.snapshot(),
    walkthroughEvents: () => walkthroughs.seen(),
    walkthroughOnActivation: () => openedOnActivation,
    mapContext: () => map.context,
    mapTote: () => map.tote,
    mapOutlineRow: () => map.outlineRow,
    viewChecks: () => viewChecks,
    ...(context.extensionMode === vscode.ExtensionMode.Test && {
      fromMap: (message: unknown) => map.receive(message),
      asAgent: (method: string, params: Record<string, unknown>) => (service ? service.raw(method, params) : Promise.reject(new Error("The tool service is not running."))),
      forgetWalkthroughs: () => walkthroughs.forget(),
      walkthroughOnNextStart: firstRun,
    }),
  };
}

export function deactivate(): void {}

/** The analyst's account name, for a plot's history. A container may run as a user with no account entry (the hosted review copy on Heroku), and userInfo() then throws. */
function accountName(): string {
  try {
    return userInfo().username;
  } catch {
    return process.env.USER || process.env.USERNAME || "unknown";
  }
}
