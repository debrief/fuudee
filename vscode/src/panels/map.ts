/**
 * The plot's map, in a webview beside the editor (SUB-30, SUB-03). It shows all
 * three pieces of shared state and sets selection and viewport (SUB-26,
 * SUB-27). Current time and the time window are set in the time controller,
 * at the top of Debrief's side bar (panels/timeview.ts); the map draws the window.
 */
import * as vscode from "vscode";
import type { Session } from "../session.js";
import { checkMessage } from "../messages.js";
import { receiveMap } from "../../webview/dispatch.js";
import { WebviewHost } from "./webviewhost.js";
import { startup } from "../startup.js";
import { displayed, hiddenIds } from "../hidden.js";
import type { ContextTracksEnum, ImageRequest, LineStringGeometry, MessageKind, MessageOf, RenderedImage, RevisionShown, SetSelectionMessage, TimelineEntry, TmaRequest, ToteView } from "@debrief/schemas";
import { NarrativeOnMap, narrativeOnMapOf, timelineEntries } from "../timeline.js";
import { toteOf } from "../../webview/totelogic.js";

export class MapPanel {
  private readonly host: WebviewHost<vscode.WebviewPanel>;
  /** The plot the map last drew, once it is ready. */
  showing?: string;
  /** How many hidden features the map last said there were. */
  hiddenCount?: number;
  /** How the map was last told to draw tracks outside the window, for tests and agents. */
  context?: ContextTracksEnum;
  /** The Tote's choice the map was last told of, for its lines from the primary (CAP-06), for tests and agents. */
  tote?: ToteView;
  /** The fixes the map last ringed for the analyst to check, and any change previewed, for tests and agents. */
  fixesShown?: { feature_id: string; fix_times?: string[]; preview?: LineStringGeometry; message?: string };
  /** The narrative entry the map shows beside its track at current time, for tests and agents (CAP-20). */
  narrative?: TimelineEntry;
  /** The earlier revision the map was last told it shows read-only, for tests and agents (SUB-25). */
  revisionShown?: RevisionShown;
  private narrativeOnMap = new NarrativeOnMap([]);

  constructor(
    extension: vscode.Uri,
    private readonly session: Session,
    private readonly log: (line: string) => void,
  ) {
    this.host = new WebviewHost(extension, {
      bundle: "map",
      marks: "map",
      receive: (raw) => void this.receive(raw),
      disposed: () => (this.showing = undefined),
    });
    session.onPlot((opened) => {
      this.narrativeOnMap = new NarrativeOnMap(opened ? timelineEntries(opened.plot) : []);
      this.showPlot();
    });
    session.onSelection((ids, origin) => {
      if (origin !== "map") this.post({ kind: "set_selection", selection: this.selectionMessage(ids) });
    });
    session.onState((change, origin) => {
      if (origin === "map" || origin === "plot") return; // the map set it, or show_plot carries it
      if (change.time) this.post({ kind: "set_time", time: change.time });
      if (change.time) this.showNarrative();
      if (change.viewport) this.post({ kind: "set_viewport", viewport: change.viewport });
    });
    // How tracks outside the window are drawn: the plot's choice, the analyst's setting applied (CAP-29).
    session.onView(() => {
      if (!this.session.current || !this.host.ready) return;
      this.context = this.session.contextShown();
      this.post({ kind: "set_context", context_tracks: this.context });
      // The Tote's tracks and whether the map draws its lines: island state too (decision, 14 Oct 2026).
      this.tote = toteOf(this.session.current.plot);
      this.post({ kind: "set_tote", tote_view: this.tote });
      // The narrative box, island state too: turned off or on in the Timeline.
      this.showNarrative();
    });
  }

  /** A leg of a solution picked by a click on it: the extension chooses its row in the Outline (CAP-21). */
  legPicked: (solution: string, leg: number) => void = () => undefined;

  /** The Outline's row the map was last told of, for tests and agents. */
  outlineRow?: Pick<SetSelectionMessage, "outline_row" | "leg">;

  /** Rows chosen in the Outline: the map drags what was chosen of a TMA solution, the leg or all of it (CAP-21). */
  followOutline(row: Pick<SetSelectionMessage, "outline_row" | "leg">): void {
    this.outlineRow = row;
    if (row.outline_row) this.post({ kind: "set_selection", selection: this.selectionMessage(this.session.selection), ...row });
  }

  private selectionMessage(ids: string[]) {
    return { plot: this.session.current?.item.id ?? "", feature_ids: ids };
  }

  reveal(): void {
    const opened = this.session.current;
    if (!opened) return;
    const title = opened.item.properties.title ?? opened.item.id;
    const panel = this.host.target;
    if (panel) {
      panel.title = title;
      panel.reveal(undefined, true);
      return;
    }
    this.host.open("debrief.map", title, this.column());
  }

  /** Where the map opens when it is not open: the first column, or beside the Plot browser when that is open (BRW-36). */
  column: () => vscode.ViewColumn = () => vscode.ViewColumn.One;

  /** A message from the map webview; tests may pass one as if the map had sent it. Resolves once it is acted on. */
  async receive(raw: unknown): Promise<void> {
    await this.receiver(raw);
  }
  /** The shared receiver (webview/dispatch.ts, PAR-13): each message checked, then handled here. */
  private readonly receiver = receiveMap(
    {
      ready: () => {
        this.host.readied();
        this.showPlot();
      },
      selected: (ids) => this.session.select(ids, "map"),
      legPicked: (solution, leg) => this.legPicked(solution, leg),
      timeChanged: (time) => this.session.setTime(time, "map"),
      viewportChanged: (viewport) => this.session.setViewport(viewport, "map"),
      showHidden: () => void vscode.commands.executeCommand("debrief.showAllHidden"),
      // Dragged or nudged on the map: changed so, as one step. Refused, the map shows it as it is.
      annotationMoved: async (id, annotation) => {
        const done = await vscode.commands.executeCommand<{ problem?: string } | undefined>("debrief.editAnnotation", id, annotation);
        if (done?.problem) this.refresh();
      },
      // Double-clicked on the map: its properties form (CAP-03).
      annotationChosen: (id) => void vscode.commands.executeCommand("debrief.editAnnotation", id),
      // A track's move or rotate handle let go of, or nudged: changed so, as one step. Refused, the map shows it as it is.
      trackEdited: async (id, edit) => {
        const done = await vscode.commands.executeCommand<{ problem?: string } | undefined>("debrief.editTrack", id, edit);
        if (done?.problem) this.refresh();
      },
      // Right-clicked on the map: colour, label or comment on that fix (EXT-14).
      fixChosen: (id, at) => vscode.commands.executeCommand("debrief.markFix", id, at),
      // One of an ambiguous cut's two lines clicked: that bearing kept, as one step (CAP-22).
      resolve: (cut, keep) => vscode.commands.executeCommand("debrief.resolveAmbiguity", { keep, cut_ids: [cut] }),
      // Right-clicked, or pressed and held, on a cut: its menu.
      cutChosen: (cut) => vscode.commands.executeCommand("debrief.cutMenu", cut),
      // Drawn on the map: the form, to name it and add it as one step.
      annotationDrawn: (annotation) => vscode.commands.executeCommand("debrief.addDrawnAnnotation", annotation),
      imageRendered: (drawn) => this.rendered?.("image" in drawn ? { image: drawn.image } : { problem: drawn.problem }),
      // An earlier revision shown read-only: the analyst asked for the plot as it is now.
      latestAsked: () => vscode.commands.executeCommand("debrief.openLatestRevision"),
      // A TMA solution dragged (CAP-21): passed on to the bearing view, for its residuals. Two
      // points at least, as the schema checked on receipt.
      tmaPreview: (id, preview) => this.previewed?.(id, preview as LineStringGeometry | undefined),
      // Two clicks made for a first guess, or cancelled (no request).
      tmaGuessed: async (request) => {
        this.guessing = undefined;
        await this.guessed?.(request);
      },
    },
    checkMessage,
    // Never the message: it can quote plot content (NFR-14).
    (panel) => this.log(`webview_message_refused panel=${panel}`),
  );

  /** Where a TMA solution dragged on the map goes: the bearing view. */
  previewed?: (featureId: string, preview?: LineStringGeometry) => void;
  /** What two clicks for a first guess make: a solution, as one step. */
  guessed?: (request?: TmaRequest) => Promise<void>;
  /** The cuts two clicks are asked for, while the map waits for them; for tests and agents. */
  guessing?: TmaRequest;

  /** Ask the analyst for two clicks on the map, on the first cut's line and the last's (CAP-21); none to stop asking. */
  guess(request?: TmaRequest): void {
    this.reveal();
    this.guessing = request;
    const send = () => this.post(request ? { kind: "tma_guess", tma_request: request } : { kind: "tma_guess" });
    // The map just opened: sent once its page is ready, as long as ten seconds after.
    if (this.host.ready) send();
    else this.host.whenReady(10000).then(send, () => undefined);
  }

  private rendered?: (answer: { image: RenderedImage } | { problem: string }) => void;

  /**
   * The map drawn as an image (SUB-25): as the analyst sees it, at the size, in the colours
   * and with the footer asked for. The map is shown first if it is hidden: it draws itself.
   */
  renderImage(request: ImageRequest): Promise<RenderedImage> {
    this.reveal();
    return new Promise((resolve, reject) => {
      const send = () => {
        const timer = setTimeout(() => {
          this.rendered = undefined;
          reject(new Error("The map did not draw the image in time."));
        }, 60000);
        this.rendered = (answer) => {
          clearTimeout(timer);
          this.rendered = undefined;
          if ("image" in answer) resolve(answer.image);
          else reject(new Error(answer.problem));
        };
        this.post({ kind: "export_image", image_request: request });
      };
      if (this.host.ready) send();
      else this.host.whenReady(30000).then(send, () => reject(new Error("The map did not open in time.")));
    });
  }

  /** Ring fixes of a track for the analyst to check, with any change previewed and a note; nothing takes them away. */
  showFixes(shown?: MapPanel["fixesShown"]): void {
    this.fixesShown = shown;
    this.post(shown ? { kind: "show_fixes", ...shown } : { kind: "show_fixes" });
  }

  /** Draw the plot again as it is: after a change on the map was refused, or a drawing's form closed unsaved. */
  refresh(): void {
    if (this.host.ready) this.showPlot();
  }

  private showPlot(): void {
    const opened = this.session.current;
    const panel = this.host.target;
    if (!opened || !panel) return;
    panel.title = opened.item.properties.title ?? opened.item.id;
    // Hiding is shared, so the map says how many are hidden, with a way to show them (SUB-22).
    const hidden = hiddenIds(opened.plot).length;
    this.post({
      kind: "show_plot",
      plot: displayed(opened.plot), // hidden features left out (SUB-22)
      plot_title: panel.title,
      selection: this.selectionMessage(this.session.selection),
      hidden_count: hidden,
      context_tracks: this.session.contextShown(),
      ...(this.session.time && { time: this.session.time }),
      // An earlier revision, shown read-only: the map says so, with a way to the latest (SUB-25).
      ...(opened.revision && { revision_shown: opened.revision }),
    });
    this.revisionShown = opened.revision;
    this.showNarrative(true);
    if (this.host.ready) {
      startup.shown("map", true);
      this.showing = opened.item.id;
      this.hiddenCount = hidden;
      this.context = this.session.contextShown();
    }
  }

  /** The narrative entry current time is at, beside its track, when it changes (always, after the plot is drawn again). */
  private showNarrative(again = false): void {
    const time = this.session.time;
    const opened = this.session.current;
    const entry = time && opened && narrativeOnMapOf(opened.plot) ? this.narrativeOnMap.at(Date.parse(time.current)) : undefined;
    if (!this.host.ready || (!again && entry?.id === this.narrative?.id)) return;
    this.narrative = entry;
    this.post(entry ? { kind: "set_narrative", timeline_entry: entry } : { kind: "set_narrative" });
  }

  private post<K extends MessageKind>(message: MessageOf<K>): void {
    this.host.post(message);
  }
}
