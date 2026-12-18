/**
 * The Plot browser (docs/plot-browser-srd.md; design note docs/notes/plot-browser.md): every plot
 * of the analyst's catalogues as one set, to find, favourite, tag and open them.
 *
 * One component for every host (BRW-01): VS Code shows it as an editor tab (webview/browser.ts),
 * the playground and web demo as a panel. The host reads the catalogues and sends what they hold
 * (a BrowserView); this draws it, filters it as the analyst asks, and says what the analyst chose.
 * Tags and favourites are written by the host (debrief/set_tags; the analyst's settings), which
 * then sends the plots again. What it decides is in browserlogic.ts, tested in Node.
 *
 * - **Toolbar** (BRW-14): search (titles, platforms, tags), the active filters as removable chips,
 *   "N of M plots", and Clear filters.
 * - **Filter panel** (BRW-16): catalogues (read-only ones marked in words), tags with counts,
 *   Favourites only, and each run variable's values with counts (BRW-44). Open by default; its button
 *   folds it to a strip that counts the filters on.
 * - **List** (BRW-06): one row a plot, virtualised: favourite star, title with its catalogue and
 *   period beneath, platforms, its first tag and "+N", and the timeline column (BRW-08), a bar on
 *   one time axis for the plots shown, whose heading's days set the period filter. Before the
 *   timeline, a column for each run variable the plots shown hold (BRW-43). Each heading sorts;
 *   again, the other way. The open plot is marked with an icon and the word Open (BRW-09).
 * - **Map** (BRW-05, BRW-07, BRW-13; browsermap.ts): the outlines of the plots the list shows, the
 *   one under the pointer or selected also as a sketch of its tracks, asked of the host and kept
 *   (BRW-30). Filter to map view makes its view the area filter, edging it in the accent colour.
 *   Beside the list when wide, the details beneath it; below the list when narrow, folding away.
 * - **Details** (BRW-40, BRW-41): the plot under the pointer, or else the one selected, whole: title,
 *   catalogue, period, platforms and tags, each tag with a remove button, + Add tag (Enter adds,
 *   Escape closes, the tags already used offered as one-press choices), Favourite and Open plot.
 * - **Sets** (BRW-25, BRW-28): click selects a plot, Ctrl-click (Cmd on macOS) adds or takes one
 *   away, Shift-click selects a range; **Select all N** takes every plot the list shows. With more
 *   than one selected the details are the set's: its tags, each removable from all of them, and
 *   **Save set as tag**, which tags every plot so the set can be gathered again; plots in
 *   read-only catalogues are left out, and said (BRW-21). **Run tool on set…** runs a tool on every
 *   plot of the set, on tracks named once for all of them (BRW-26); the toolbar shows how far it has
 *   got, "Track summary: 12 of 40 plots…", with Cancel (BRW-27).
 * - **Renaming a tag** (BRW-22): each tag in the filter panel can be renamed, or removed, across
 *   every writable catalogue shown, the panel first saying how many plots it changes.
 * - **Focus** (VS Code only, BRW-37): the browser takes the window; pressed again, the Side Bar and
 *   Panel come back.
 * - Keyboard (BRW-31): Tab reaches the search, the filters, the list and the details; in the list
 *   the arrow keys, Home and End move the selection, Shift with them extends it, Ctrl+A selects
 *   every plot shown, Escape keeps only the current one, Enter opens the plot and F toggles favourite.
 * - Marks never rely on colour alone: the star is a filled or hollow star and says so; read-only and
 *   open are words.
 */
import type { BrowserCatalogue, BrowserPlot, BrowserSortEnum, BrowserState, BrowserView, PlotInStore, PlotSketch, SetRunProgress } from "@debrief/schemas";
import { BrowserMap } from "./browsermap.js";
import {
  axisOf,
  barOf,
  catalogueFacets,
  chips,
  cleared,
  describeCount,
  describeNothing,
  describePlotPeriod,
  describeTagsChanged,
  describeSet,
  describeUnmapped,
  plotKey,
  rangeOf,
  renameReach,
  shown,
  tagFacets,
  tagKey,
  tagSuggestions,
  taggable,
  describeValue,
  describeVariables,
  variableColumns,
  variableFacets,
  variableKey,
  variableOf,
  type Axis,
} from "./browserlogic.js";

export interface PlotBrowserHost {
  /** Open the plot in the plot editor, beside the browser (BRW-09, BRW-36). */
  open(plot: PlotInStore): void;
  /** Add and remove tags on these plots (BRW-19): the host answers with the plots again, or why not. */
  tags(plots: PlotInStore[], add: string[], remove: string[]): void;
  /** Mark the plot as a favourite, or not, in the analyst's settings (BRW-23). */
  favourite(plot: PlotInStore, favourite: boolean): void;
  /** The analyst's view changed: kept by the host for the workspace (BRW-16). */
  stateChanged(state: BrowserState): void;
  /** Sketch this plot's tracks for the map (BRW-07): the host answers with sketched(). */
  sketch(plot: PlotInStore): void;
  /** Rename a tag, or remove it when `to` is left out, across the writable catalogues (BRW-22). */
  renameTag(tag: string, to: string | undefined): void;
  /** Focus on or off (VS Code, BRW-37): the host answers with focused(). */
  focus(): void;
  /** Run a tool across these plots (BRW-26): the host asks which tracks and tool, then answers with running(). */
  runOnSet(plots: PlotInStore[]): void;
  /** Cancel the run across a set: the plots not yet run are not reached (BRW-27). */
  cancelRun(): void;
}

/** What a host gives the browser beyond its messages. */
export interface PlotBrowserOptions {
  /** The land, as the plot map draws it: a GeoJSON file's URL. */
  land?: string;
  /** The host can give the browser the whole window: a Focus button is offered (VS Code, BRW-37). */
  focus?: boolean;
}

/** How long the pointer rests on a plot before its tracks are asked for: moving on abandons the ask (BRW-30). */
export const SKETCH_DELAY = 150;

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Each row's height, pixels: the list draws only the rows in sight (BRW-06, BRW-29). */
export const ROW_HEIGHT = 44;
/** Rows drawn beyond those in sight, each side, so scrolling never shows a gap. */
const OVERSCAN = 8;
const DAY = 86_400_000;

const COLUMNS: { sort: BrowserSortEnum; label: string; className: string }[] = [
  { sort: "favourite", label: "Favourite", className: "brw-c-fav" },
  { sort: "title", label: "Plot", className: "brw-c-title" },
  { sort: "catalogue", label: "Catalogue", className: "brw-c-cat" },
  { sort: "platforms", label: "Platforms", className: "brw-c-plat" },
  { sort: "tags", label: "Tags", className: "brw-c-tags" },
];

export class PlotBrowserControl {
  private view: BrowserView = { catalogues: [], plots: [] };
  private state: BrowserState = {};
  private rows: BrowserPlot[] = [];
  private axis?: Axis;
  /** The run variables given a column, for the plots shown (BRW-43). */
  private variables: string[] = [];
  /** The current plot: the last chosen, the one the keyboard moves from and the details show. */
  private selected?: string;
  /** Every plot selected, the current one among them (BRW-25). */
  private readonly picked = new Set<string>();
  /** Where a Shift-click or Shift+arrow range starts. */
  private anchor?: string;
  private hovered?: string;
  /** The tag being renamed in the filter panel, and the name typed (BRW-22). */
  private renaming?: { tag: string; to: string };
  private focusOn = false;
  /** The details' tag field is open. */
  private adding = false;
  private readonly filters: HTMLElement;
  private readonly search: HTMLInputElement;
  private readonly chipsBox: HTMLElement;
  private readonly countBox: HTMLElement;
  private readonly clear: HTMLButtonElement;
  private readonly setBar: HTMLElement;
  private readonly focusButton: HTMLButtonElement;
  private readonly notes: HTMLElement;
  private readonly head: HTMLElement;
  private readonly body: HTMLElement;
  private readonly spacer: HTMLElement;
  private readonly empty: HTMLElement;
  private readonly details: HTMLElement;
  private readonly status: HTMLElement;
  /** How far a run across a set has got, with Cancel (BRW-27). */
  private readonly run: HTMLElement;
  private readonly mapBox: HTMLElement;
  private readonly mapHead: HTMLElement;
  private readonly mapNote: HTMLElement;
  private readonly map: BrowserMap;
  /** Sketches the host has sent, by plot key (BRW-30). */
  private readonly sketches = new Map<string, PlotSketch>();
  private sketchTimer?: ReturnType<typeof setTimeout>;
  /** The view was fitted to the area kept from before, once. */
  private placed = false;

  constructor(
    private readonly element: HTMLElement,
    private readonly host: PlotBrowserHost,
    options: PlotBrowserOptions = {},
  ) {
    element.classList.add("brw");
    element.setAttribute("role", "group");
    element.setAttribute("aria-label", "Plot browser");
    element.innerHTML = `<div class="brw-grid">
<aside class="brw-filters" aria-label="Filters"></aside>
<section class="brw-main">
  <div class="brw-toolbar">
    <input class="brw-search" type="search" placeholder="Search titles, platforms and tags" aria-label="Search titles, platforms and tags">
    <div class="brw-chips" aria-label="Active filters"></div>
    <span class="brw-count" aria-live="polite"></span>
    <button type="button" class="brw-clear">Clear filters</button>
    <span class="brw-setbar"></span>
    <span class="brw-run" hidden><span class="brw-run-text" role="status"></span> <button type="button" class="brw-run-cancel">Cancel</button></span>
    <button type="button" class="brw-focus" aria-pressed="false" title="Give the browser the whole window" hidden>Focus</button>
  </div>
  <div class="brw-notes"></div>
  <div class="brw-list" role="grid" aria-label="Plots" aria-readonly="true" aria-multiselectable="true">
    <div class="brw-head" role="row"></div>
    <div class="brw-body" tabindex="0" role="rowgroup"><div class="brw-spacer"></div></div>
    <p class="brw-empty" hidden></p>
  </div>
</section>
<section class="brw-side">
  <div class="brw-map-head"></div>
  <div class="brw-map-box"><div class="brw-map" role="img" aria-label="Map of the plots' areas: the list is the keyboard route to them"></div><p class="brw-map-note brw-quiet"></p></div>
  <aside class="brw-details" aria-label="Plot details"></aside>
</section>
<p class="brw-status" aria-live="polite"></p>
</div>`;
    this.filters = element.querySelector(".brw-filters")!;
    this.search = element.querySelector(".brw-search")!;
    this.chipsBox = element.querySelector(".brw-chips")!;
    this.countBox = element.querySelector(".brw-count")!;
    this.clear = element.querySelector(".brw-clear")!;
    this.setBar = element.querySelector(".brw-setbar")!;
    this.focusButton = element.querySelector(".brw-focus")!;
    this.focusButton.hidden = !options.focus;
    this.focusButton.addEventListener("click", () => this.host.focus());
    this.setBar.addEventListener("click", (event) => {
      const target = event.target as HTMLElement;
      if (target.closest(".brw-select-all")) this.selectAll();
      else if (target.closest(".brw-select-none")) this.select(undefined);
    });
    this.run = element.querySelector(".brw-run")!;
    this.run.querySelector(".brw-run-cancel")!.addEventListener("click", () => {
      this.run.querySelector<HTMLElement>(".brw-run-text")!.textContent = "Cancelling…";
      this.host.cancelRun();
    });
    this.notes = element.querySelector(".brw-notes")!;
    this.head = element.querySelector(".brw-head")!;
    this.body = element.querySelector(".brw-body")!;
    this.spacer = element.querySelector(".brw-spacer")!;
    this.empty = element.querySelector(".brw-empty")!;
    this.details = element.querySelector(".brw-details")!;
    this.status = element.querySelector(".brw-status")!;
    this.mapBox = element.querySelector(".brw-map-box")!;
    this.mapHead = element.querySelector(".brw-map-head")!;
    this.mapNote = element.querySelector(".brw-map-note")!;
    this.map = new BrowserMap(element.querySelector(".brw-map")!, options.land, {
      select: (key) => {
        const plot = this.find(key);
        if (!plot) return;
        this.select(plot);
        this.scrollTo(this.rows.indexOf(plot));
      },
      hover: (key) => this.hover(key),
      moved: (area) => {
        if (this.state.map_filter) this.change({ ...this.state, area });
      },
    });
    this.mapHead.addEventListener("click", (event) => {
      if ((event.target as HTMLElement).closest(".brw-map-fold")) this.change({ ...this.state, map_folded: !this.state.map_folded });
    });
    this.mapHead.addEventListener("change", (event) => {
      const on = (event.target as HTMLInputElement).checked;
      this.change(on ? { ...this.state, map_filter: true, area: this.map.area } : { ...this.state, map_filter: undefined, area: undefined });
    });

    this.search.addEventListener("input", () => this.change({ ...this.state, text: this.search.value || undefined }));
    this.clear.addEventListener("click", () => this.change(cleared(this.state)));
    this.chipsBox.addEventListener("click", (event) => {
      const key = (event.target as HTMLElement).closest<HTMLElement>("[data-chip]")?.dataset.chip;
      const chip = key && chips(this.state, this.view.catalogues).find((c) => c.key === key);
      if (chip) this.change(chip.without);
    });
    this.filters.addEventListener("change", (event) => this.filterChanged(event.target as HTMLInputElement));
    this.filters.addEventListener("click", (event) => this.filtersClicked(event.target as HTMLElement));
    this.filters.addEventListener("input", (event) => {
      const input = event.target as HTMLInputElement;
      if (input.classList.contains("brw-rename-input") && this.renaming) {
        this.renaming.to = input.value;
        this.drawRenameButtons();
      }
    });
    this.filters.addEventListener("keydown", (event) => {
      if (!(event.target as HTMLElement).classList.contains("brw-rename-input")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        this.stopRenaming();
      } else if (event.key === "Enter") {
        event.preventDefault();
        this.rename(false);
      }
    });
    this.head.addEventListener("click", (event) => this.headClicked(event.target as HTMLElement));
    this.body.addEventListener("scroll", () => this.drawRows());
    this.body.addEventListener("click", (event) => this.rowClicked(event as MouseEvent));
    this.body.addEventListener("dblclick", (event) => {
      const key = (event.target as HTMLElement).closest<HTMLElement>("[data-plot]")?.dataset.plot;
      if (key && !(event.target as HTMLElement).closest("button")) this.openPlot(key);
    });
    this.body.addEventListener("keydown", (event) => this.keyed(event));
    this.body.addEventListener("pointerover", (event) => this.hover((event.target as HTMLElement).closest<HTMLElement>("[data-plot]")?.dataset.plot));
    this.body.addEventListener("pointerleave", () => this.hover(undefined));
    this.details.addEventListener("click", (event) => this.detailsClicked(event.target as HTMLElement));
    this.details.addEventListener("keydown", (event) => this.detailsKeyed(event));
    this.details.addEventListener("input", (event) => {
      if ((event.target as HTMLElement).classList.contains("brw-tag-input")) this.drawSuggestions();
    });
  }

  /** Every plot of the analyst's catalogues, and, the first time, the view they left the browser in (BRW-16). */
  show(view: BrowserView, state?: BrowserState): void {
    this.view = view;
    if (state) this.state = { ...state };
    const there = new Set(view.plots.map(plotKey));
    for (const key of [...this.picked]) if (!there.has(key)) this.picked.delete(key);
    if (this.selected && !there.has(this.selected)) this.selected = [...this.picked].at(-1);
    if (this.anchor && !there.has(this.anchor)) this.anchor = this.selected;
    // The open plot may have been saved since its sketch was made.
    if (view.open) this.sketches.delete(plotKey(view.open));
    this.status.textContent = "";
    if (!this.placed && this.state.area && this.state.map_filter) {
      this.placed = true;
      this.map.fitQuietly(this.state.area);
    }
    this.draw();
  }

  /** A plot's tracks, as the host read them: kept, and drawn if that plot is still the one wanted (BRW-30). */
  sketched(sketch: PlotSketch): void {
    const key = plotKey(sketch);
    this.sketches.set(key, sketch);
    if (key !== this.sketchWanted) return;
    this.map.sketch(sketch);
    if (sketch.problem) this.say(sketch.problem);
  }

  /** The plots outlined on the map, by key, for tests and agents. */
  get outlined(): string[] {
    return this.map.outlined;
  }

  /** What became of what the analyst asked: tags left out and why (BRW-21), say. */
  say(message: string): void {
    this.status.textContent = message;
  }

  /** How far a run across a set has got (BRW-27): "Track summary: 12 of 40 plots…" with Cancel, until it finishes. */
  running(progress: SetRunProgress): void {
    this.run.hidden = !!progress.finished;
    if (progress.finished) return;
    this.run.querySelector<HTMLElement>(".brw-run-text")!.textContent = `${progress.tool_title}: ${progress.done} of ${plural(progress.of, "plot")}…`;
  }

  /** Whether a run across a set is showing, for tests and agents. */
  get runShowing(): string | undefined {
    return this.run.hidden ? undefined : (this.run.querySelector(".brw-run-text")?.textContent ?? "");
  }

  /** Whether Focus is on, as the host says (BRW-37). */
  focused(on: boolean): void {
    this.focusOn = on;
    this.focusButton.setAttribute("aria-pressed", String(on));
    this.focusButton.textContent = on ? "Leave focus" : "Focus";
    this.focusButton.title = on ? "Bring back the Side Bar and Panel" : "Give the browser the whole window";
  }

  /** The analyst's view now: filters, sort and layout. */
  get viewState(): BrowserState {
    return { ...this.state };
  }

  /** The plots the list shows, in order, for tests and agents. */
  get shownPlots(): readonly BrowserPlot[] {
    return this.rows;
  }

  /** The current plot, if any: the last chosen. */
  get selection(): BrowserPlot | undefined {
    return this.find(this.selected);
  }

  /** Every plot selected, in the list's order (BRW-25). */
  get selectedPlots(): BrowserPlot[] {
    return this.view.plots.filter((p) => this.picked.has(plotKey(p))).sort((a, b) => this.rows.indexOf(a) - this.rows.indexOf(b));
  }

  /**
   * Select a plot, as a click on its row does: alone, or added to (or taken from) the selection
   * as a Ctrl-click does, or every plot from the last chosen to it as a Shift-click does (BRW-25).
   */
  select(plot: PlotInStore | undefined, how: "only" | "toggle" | "range" = "only"): void {
    const key = plot && plotKey(plot);
    if (key === undefined) {
      this.picked.clear();
      this.selected = this.anchor = undefined;
    } else if (how === "toggle") {
      if (this.picked.has(key)) this.picked.delete(key);
      else this.picked.add(key);
      this.selected = this.picked.has(key) ? key : [...this.picked].at(-1);
      this.anchor = key;
    } else if (how === "range") {
      this.picked.clear();
      for (const k of rangeOf(this.rows, this.anchor ?? this.selected, key)) this.picked.add(k);
      this.selected = key;
    } else {
      this.picked.clear();
      this.picked.add(key);
      this.selected = this.anchor = key;
    }
    this.adding = false;
    this.drawRows();
    this.drawSetBar();
    this.drawDetails();
    this.markMap();
  }

  /** Select every plot the list shows (Select all N, Ctrl+A; BRW-25). */
  selectAll(): void {
    if (!this.rows.length) return;
    for (const plot of this.rows) this.picked.add(plotKey(plot));
    if (!this.selected || !this.picked.has(this.selected)) this.selected = plotKey(this.rows[0]);
    this.anchor ??= this.selected;
    this.adding = false;
    this.drawRows();
    this.drawSetBar();
    this.drawDetails();
    this.markMap();
  }

  /** Set the analyst's view, as a filter changed by hand does: told to the host to keep. */
  change(state: BrowserState): void {
    // Members cleared are left out, not sent as undefined: the state is checked against the schema.
    this.state = Object.fromEntries(Object.entries(state).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length))) as BrowserState;
    this.host.stateChanged({ ...this.state });
    this.draw();
  }

  private find(key: string | undefined): BrowserPlot | undefined {
    return key === undefined ? undefined : this.view.plots.find((p) => plotKey(p) === key);
  }

  private catalogueOf(plot: PlotInStore): BrowserCatalogue | undefined {
    return this.view.catalogues.find((c) => c.store === plot.store);
  }

  private draw(): void {
    this.rows = shown(this.view, this.state);
    this.axis = axisOf(this.rows);
    this.variables = variableColumns(this.rows);
    // The list's grid gains a column for each run variable, before the timeline (browser.css).
    this.element.classList.toggle("brw-has-vars", this.variables.length > 0);
    if (this.variables.length) this.element.style.setProperty("--brw-vars", String(this.variables.length));
    else this.element.style.removeProperty("--brw-vars");
    if (this.search.value !== (this.state.text ?? "")) this.search.value = this.state.text ?? "";
    const active = chips(this.state, this.view.catalogues);
    this.chipsBox.innerHTML = active
      .map((c) => `<button type="button" class="brw-chip" data-chip="${escape(c.key)}" aria-label="Remove filter ${escape(c.label)}">${escape(c.label)} <span aria-hidden="true">×</span></button>`)
      .join("");
    this.countBox.textContent = this.view.starting ? "Reading catalogues…" : describeCount(this.rows.length, this.view.plots.length);
    this.clear.hidden = !active.length;
    this.drawNotes();
    this.drawFilters(active.length);
    this.drawHead();
    this.empty.hidden = this.rows.length > 0 || !!this.view.starting;
    this.empty.textContent = this.rows.length ? "" : describeNothing(active, this.view.plots.length);
    this.spacer.style.height = `${this.rows.length * ROW_HEIGHT}px`;
    this.drawRows();
    this.drawSetBar();
    this.drawDetails();
    this.drawMap();
  }

  /** Select all N, and how many are selected with Clear selection (BRW-25). */
  private drawSetBar(): void {
    const picked = this.picked.size;
    const all = this.rows.length > 1 && this.rows.some((p) => !this.picked.has(plotKey(p)));
    this.setBar.innerHTML = [
      picked > 1 ? `<span class="brw-picked">${picked} selected</span> <button type="button" class="brw-select-none">Clear selection</button>` : "",
      all ? `<button type="button" class="brw-select-all">Select all ${this.rows.length}</button>` : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  /** The map's heading (the switch, the fold), its outlines and what it cannot draw. */
  private drawMap(): void {
    const folded = !!this.state.map_folded;
    const filtering = !!this.state.map_filter;
    this.element.classList.toggle("brw-map-folded", folded);
    this.mapHead.innerHTML = `<button type="button" class="brw-map-fold" aria-expanded="${!folded}">${folded ? "Show map" : "Map"}</button>
<label class="brw-switch"><input type="checkbox" role="switch" class="brw-map-filter"${filtering ? " checked" : ""}> Filter to map view</label>`;
    this.mapBox.classList.toggle("brw-map-filtering", filtering);
    this.mapBox.hidden = folded;
    const open = this.view.open ? plotKey(this.view.open) : undefined;
    this.map.show(this.rows, this.selected, this.hovered, open);
    this.mapNote.textContent = describeUnmapped(this.rows) ?? "";
    if (!folded) this.map.resized();
    this.askSketch();
  }

  /** The plot whose tracks the map sketches: under the pointer, or else the one selected. */
  private get sketchWanted(): string | undefined {
    return this.find(this.hovered) ? this.hovered : this.find(this.selected) ? this.selected : undefined;
  }

  /** Outlines marked and the sketch shown for the plots now hovered and selected. */
  private markMap(): void {
    this.map.mark(this.selected, this.hovered, this.view.open ? plotKey(this.view.open) : undefined);
    this.askSketch();
  }

  /** Draw the wanted plot's sketch if kept; else ask for it once the pointer rests, abandoned if it moves on (BRW-30). */
  private askSketch(): void {
    clearTimeout(this.sketchTimer);
    const key = this.sketchWanted;
    const kept = key && this.sketches.get(key);
    this.map.sketch(kept || undefined);
    if (!key || kept || this.state.map_folded) return;
    this.sketchTimer = setTimeout(() => {
      const plot = this.find(key);
      // A saved result has no tracks to sketch (CAP-26).
      if (plot && !plot.result && key === this.sketchWanted && !this.sketches.has(key)) this.host.sketch({ store: plot.store, item: plot.item });
    }, SKETCH_DELAY);
  }

  private drawNotes(): void {
    const notes: string[] = [];
    for (const c of this.view.catalogues) if (c.problem) notes.push(`<p class="brw-problem" role="status"><span aria-hidden="true">⚠</span> ${escape(c.title)} cannot be read: ${escape(c.problem)}</p>`);
    const missing = this.view.missing_favourites ?? 0;
    if (missing) notes.push(`<p class="brw-quiet">${plural(missing, "favourite")} can no longer be found, and ${missing === 1 ? "is" : "are"} left out.</p>`);
    if (this.view.note) notes.push(`<p class="brw-quiet">${escape(this.view.note)}</p>`);
    this.notes.innerHTML = notes.join("");
  }

  private drawFilters(active: number): void {
    const folded = !!this.state.filters_folded;
    this.element.classList.toggle("brw-folded", folded);
    const fold = `<button type="button" class="brw-fold" aria-expanded="${!folded}" aria-label="${folded ? "Show filters" : "Hide filters"}">${folded ? "Filters" : "Hide filters"}${active ? ` <span class="brw-badge" aria-label="${plural(active, "filter")} on">${active}</span>` : ""}</button>`;
    if (folded) {
      this.filters.innerHTML = fold;
      return;
    }
    const stores = new Set(this.state.stores ?? []);
    const tags = new Set((this.state.tags ?? []).map(tagKey));
    const catalogues = catalogueFacets(this.view)
      .map(
        (f) =>
          `<li><label><input type="checkbox" data-store="${escape(f.value)}"${stores.has(f.value) ? " checked" : ""}> <span class="brw-facet">${escape(f.label)}</span> <span class="brw-quiet">${f.count}${f.catalogue.read_only ? ", read-only" : ""}${f.catalogue.problem ? ", cannot be read" : ""}</span></label></li>`,
      )
      .join("");
    const renaming = this.renaming;
    const tagList = tagFacets(this.view.plots)
      .map((f) =>
        renaming && tagKey(renaming.tag) === tagKey(f.value)
          ? `<li class="brw-renaming"><input class="brw-rename-input" type="text" maxlength="40" value="${escape(renaming.to)}" aria-label="New name for tag ${escape(f.label)}"><div class="brw-rename-buttons"></div><p class="brw-quiet">Changes the tag in every catalogue that can be changed. Not a change to the plots.</p></li>`
          : `<li><label><input type="checkbox" data-tag="${escape(f.value)}"${tags.has(tagKey(f.value)) ? " checked" : ""}> <span class="brw-facet">${escape(f.label)}</span> <span class="brw-quiet">${f.count}</span></label><button type="button" class="brw-rename" data-rename="${escape(f.value)}" aria-label="Rename or remove tag ${escape(f.label)}" title="Rename or remove this tag">✎</button></li>`,
      )
      .join("");
    this.filters.innerHTML = `${fold}
<h3>Catalogues</h3><ul>${catalogues || `<li class="brw-quiet">None</li>`}</ul>
<h3>Tags</h3><ul>${tagList || `<li class="brw-quiet">No plot is tagged yet</li>`}</ul>
<h3>Favourites</h3><ul><li><label><input type="checkbox" data-favourites${this.state.favourites_only ? " checked" : ""}> Favourites only</label></li></ul>${this.kindFilter()}${this.variableFilter()}`;
    this.drawRenameButtons();
  }

  /** Plots or saved results (CAP-26): offered once a catalogue holds a result. */
  private kindFilter(): string {
    const results = this.view.plots.filter((p) => p.result).length;
    if (!results) return "";
    const kinds = new Set(this.state.kinds ?? []);
    const box = (kind: "plot" | "result", label: string, n: number) =>
      `<li><label><input type="checkbox" data-kind="${kind}"${kinds.has(kind) ? " checked" : ""}> <span class="brw-facet">${label}</span> <span class="brw-quiet">${n}</span></label></li>`;
    return `<h3>Kind</h3><ul>${box("plot", "Plots", this.view.plots.length - results)}${box("result", "Saved results", results)}</ul>`;
  }

  /**
   * Each run variable the plots hold, with its values and how many plots hold each (BRW-44): offered
   * once a plot holds one. Values of one variable combine with OR, variables with AND (BRW-11).
   */
  private variableFilter(): string {
    const facets = variableFacets(this.view.plots);
    if (!facets.length) return "";
    const chosen = new Map((this.state.variables ?? []).map((f) => [variableKey(f.name), new Set(f.values.map((v) => v.toLowerCase()))]));
    const groups = facets
      .map((facet) => {
        const picked = chosen.get(variableKey(facet.name));
        const values = facet.values
          .map(
            (v) =>
              `<li><label><input type="checkbox" data-variable="${escape(facet.name)}" data-value="${escape(v.value)}"${picked?.has(v.value.toLowerCase()) ? " checked" : ""}> <span class="brw-facet">${escape(v.label)}</span> <span class="brw-quiet">${v.count}</span></label></li>`,
          )
          .join("");
        return `<h4>${escape(facet.name)}</h4><ul>${values}</ul>`;
      })
      .join("");
    return `<h3>Run variables</h3><div class="brw-variables">${groups}</div>`;
  }

  private filterChanged(input: HTMLInputElement): void {
    const { store, tag } = input.dataset;
    if (input.dataset.variable !== undefined && input.dataset.value !== undefined) {
      const name = input.dataset.variable;
      const value = input.dataset.value;
      const key = variableKey(name);
      const others = (this.state.variables ?? []).filter((f) => variableKey(f.name) !== key);
      const before = (this.state.variables ?? []).find((f) => variableKey(f.name) === key);
      const values = (before?.values ?? []).filter((v) => v.toLowerCase() !== value.toLowerCase());
      if (input.checked) values.push(value);
      this.change({ ...this.state, variables: values.length ? [...others, { name: before?.name ?? name, values }] : others });
    } else if (store !== undefined) {
      const stores = (this.state.stores ?? []).filter((s) => s !== store);
      this.change({ ...this.state, stores: input.checked ? [...stores, store] : stores });
    } else if (tag !== undefined) {
      const tags = (this.state.tags ?? []).filter((t) => tagKey(t) !== tagKey(tag));
      this.change({ ...this.state, tags: input.checked ? [...tags, tag] : tags });
    } else if ("favourites" in input.dataset) {
      this.change({ ...this.state, favourites_only: input.checked });
    } else if (input.dataset.kind === "plot" || input.dataset.kind === "result") {
      const kind: "plot" | "result" = input.dataset.kind;
      const kinds = (this.state.kinds ?? []).filter((k) => k !== kind);
      const next = input.checked ? [...kinds, kind] : kinds;
      this.change({ ...this.state, kinds: next.length ? next : undefined });
    }
  }

  private drawHead(): void {
    const sort = this.state.sort ?? "period";
    const descending = this.state.descending ?? sort === "period";
    const sorted = (s: BrowserSortEnum) => (sort === s ? ` aria-sort="${descending ? "descending" : "ascending"}"` : "");
    const arrow = (s: BrowserSortEnum) => (sort === s ? `<span aria-hidden="true">${descending ? " ▾" : " ▴"}</span>` : "");
    const cells = COLUMNS.map(
      (c) =>
        `<div role="columnheader" class="brw-cell ${c.className}"${sorted(c.sort)}><button type="button" data-sort="${c.sort}" title="Sort by ${c.label.toLowerCase()}">${c.sort === "favourite" ? `<span aria-hidden="true">★</span><span class="brw-sr">${c.label}</span>` : c.label}${arrow(c.sort)}</button></div>`,
    ).join("");
    // A column for each run variable (BRW-43), sorted by as the others are.
    const by = sort === "variable" && this.state.sort_variable ? variableKey(this.state.sort_variable) : undefined;
    const variableCells = this.variables
      .map((name) => {
        const on = by === variableKey(name);
        return `<div role="columnheader" class="brw-cell brw-c-var"${on ? ` aria-sort="${descending ? "descending" : "ascending"}"` : ""}><button type="button" data-sort="variable" data-variable="${escape(name)}" title="Sort by ${escape(name)}">${escape(name)}${on ? `<span aria-hidden="true">${descending ? " ▾" : " ▴"}</span>` : ""}</button></div>`;
      })
      .join("");
    const axis = this.axis;
    const days = axis
      ? axis.days
          .map((d) => `<button type="button" class="brw-day" data-day="${d.start}" data-day-end="${d.end}" style="left:${((d.start - axis.start) / (axis.end - axis.start)) * 100}%;width:${((d.end - d.start) / (axis.end - axis.start)) * 100}%" title="Only plots on ${escape(d.label)}">${escape(d.label.replace(/ \d{4}$/, ""))}</button>`)
          .join("")
      : "";
    this.head.innerHTML = `${cells}${variableCells}<div role="columnheader" class="brw-cell brw-c-time"${sorted("period")}><button type="button" data-sort="period" class="brw-time-sort">Period${arrow("period")}</button><div class="brw-days">${days}</div></div>`;
  }

  private headClicked(target: HTMLElement): void {
    const day = target.closest<HTMLElement>("[data-day]");
    if (day) {
      const start = new Date(Number(day.dataset.day)).toISOString();
      const end = new Date(Number(day.dataset.dayEnd ?? Number(day.dataset.day) + DAY) - 1).toISOString();
      return this.change({ ...this.state, period: { start, end } });
    }
    const button = target.closest<HTMLElement>("[data-sort]");
    const sort = button?.dataset.sort as BrowserSortEnum | undefined;
    if (!sort) return;
    const variable = sort === "variable" ? button?.dataset.variable : undefined;
    const now = this.state.sort ?? "period";
    const same = now === sort && (sort !== "variable" || variableKey(this.state.sort_variable ?? "") === variableKey(variable ?? ""));
    const descending = same ? !(this.state.descending ?? now === "period") : sort === "period" || sort === "favourite";
    this.change({ ...this.state, sort, sort_variable: variable, descending });
  }

  /** Draw the rows in sight, and a few each side. */
  private drawRows(): void {
    const height = this.body.clientHeight || 600;
    const first = Math.max(0, Math.floor(this.body.scrollTop / ROW_HEIGHT) - OVERSCAN);
    const last = Math.min(this.rows.length, Math.ceil((this.body.scrollTop + height) / ROW_HEIGHT) + OVERSCAN);
    const open = this.view.open ? plotKey(this.view.open) : undefined;
    const html: string[] = [];
    for (let index = first; index < last; index++) html.push(this.rowHtml(this.rows[index], index, open));
    this.spacer.innerHTML = html.join("");
    const selected = this.rows.findIndex((p) => plotKey(p) === this.selected);
    this.body.setAttribute("aria-activedescendant", selected >= 0 ? `brw-row-${selected}` : "");
  }

  private rowHtml(plot: BrowserPlot, row: number, open: string | undefined): string {
    const key = plotKey(plot);
    const catalogue = this.catalogueOf(plot);
    const isOpen = key === open;
    const tags = plot.tags ?? [];
    const platforms = (plot.platforms ?? []).join(", ");
    const bar = this.axis && barOf(plot, this.axis);
    const period = describePlotPeriod(plot);
    const picked = this.picked.has(key);
    const classes = ["brw-row", picked ? "brw-selected" : "", key === this.selected ? "brw-current" : "", isOpen ? "brw-open" : "", key === this.hovered ? "brw-hovered" : ""].filter(Boolean).join(" ");
    return `<div role="row" id="brw-row-${row}" class="${classes}" data-plot="${escape(key)}" aria-selected="${picked}" style="top:${row * ROW_HEIGHT}px">
<div role="gridcell" class="brw-cell brw-c-fav"><button type="button" class="brw-star" data-favourite aria-pressed="${!!plot.favourite}" aria-label="${plot.favourite ? "Favourite: press to remove" : "Not a favourite: press to add"}" title="${plot.favourite ? "Remove from favourites" : "Add to favourites"}">${plot.favourite ? "★" : "☆"}</button></div>
<div role="gridcell" class="brw-cell brw-c-title" title="${escape(`${plot.title}\n${catalogue?.title ?? plot.store} · ${period}`)}"><span class="brw-title">${isOpen ? `<span class="brw-open-mark"><span aria-hidden="true">◉</span> Open</span> ` : ""}${plot.result ? `<span class="brw-result-mark"><span aria-hidden="true">▦</span> Result</span> ` : ""}${escape(plot.title)}</span><span class="brw-sub">${escape(catalogue?.title ?? plot.store)} · ${escape(period)}</span></div>
<div role="gridcell" class="brw-cell brw-c-cat" title="${escape(catalogue?.title ?? plot.store)}">${escape(catalogue?.title ?? plot.store)}</div>
<div role="gridcell" class="brw-cell brw-c-plat" title="${escape(platforms)}">${escape(platforms) || `<span class="brw-quiet">None</span>`}</div>
<div role="gridcell" class="brw-cell brw-c-tags" title="${escape(tags.join(", "))}">${tags.length ? `<span class="brw-tag">${escape(tags[0])}</span>${tags.length > 1 ? ` <span class="brw-quiet">+${tags.length - 1}</span>` : ""}` : ""}</div>
${this.variables
  .map((name) => {
    const held = variableOf(plot, name);
    const value = held ? describeValue(held) : "";
    return `<div role="gridcell" class="brw-cell brw-c-var${held && typeof held.number === "number" ? " brw-number" : ""}" title="${escape(held ? `${held.name}: ${value}` : `No ${name}`)}">${escape(value)}</div>`;
  })
  .join("")}
<div role="gridcell" class="brw-cell brw-c-time" title="${escape(period)}">${bar ? `<span class="brw-bar" style="left:${bar.left * 100}%;width:${bar.width * 100}%"></span>` : `<span class="brw-quiet">No period</span>`}</div>
</div>`;
  }

  private rowClicked(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const key = target.closest<HTMLElement>("[data-plot]")?.dataset.plot;
    const plot = this.find(key);
    if (!plot) return;
    if (target.closest("[data-favourite]")) return this.host.favourite({ store: plot.store, item: plot.item }, !plot.favourite);
    this.select(plot, event.shiftKey ? "range" : event.ctrlKey || event.metaKey ? "toggle" : "only");
  }

  private keyed(event: KeyboardEvent): void {
    if (!this.rows.length) return;
    const at = this.rows.findIndex((p) => plotKey(p) === this.selected);
    const page = Math.max(1, Math.floor((this.body.clientHeight || 600) / ROW_HEIGHT) - 1);
    const moves: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: this.rows.length - 1, PageDown: at + page, PageUp: at - page };
    if (event.key in moves) {
      event.preventDefault();
      const next = Math.min(this.rows.length - 1, Math.max(0, at < 0 ? 0 : moves[event.key]));
      this.select(this.rows[next], event.shiftKey ? "range" : "only");
      this.scrollTo(next);
    } else if ((event.key === "a" || event.key === "A") && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.selectAll();
    } else if (event.key === "Escape" && this.picked.size > 1) {
      event.preventDefault();
      this.select(this.selection);
    } else if (event.key === "Enter" && this.selected) {
      event.preventDefault();
      this.openPlot(this.selected);
    } else if ((event.key === "f" || event.key === "F") && !event.ctrlKey && !event.metaKey && this.selection) {
      event.preventDefault();
      const plot = this.selection;
      this.host.favourite({ store: plot.store, item: plot.item }, !plot.favourite);
    }
  }

  private scrollTo(index: number): void {
    const height = this.body.clientHeight || 600;
    const top = index * ROW_HEIGHT;
    if (top < this.body.scrollTop) this.body.scrollTop = top;
    else if (top + ROW_HEIGHT > this.body.scrollTop + height) this.body.scrollTop = top + ROW_HEIGHT - height;
  }

  private openPlot(key: string): void {
    const plot = this.find(key);
    if (plot) this.host.open({ store: plot.store, item: plot.item });
  }

  private hover(key: string | undefined): void {
    if (key === this.hovered) return;
    const before = this.detailsShown;
    this.hovered = key;
    for (const row of Array.from(this.spacer.querySelectorAll<HTMLElement>(".brw-row"))) row.classList.toggle("brw-hovered", row.dataset.plot === key);
    // The details follow the pointer unless the analyst is typing a tag there; drawn again only when
    // they would show another plot, so the pointer leaving a row does not move what is under it.
    if (!this.adding && this.detailsShown !== before) this.drawDetails();
    this.markMap();
  }

  /** What the details show, as a key: drawn again only when it changes. */
  private get detailsShown(): string {
    if (this.detailedSet) return "set";
    const plot = this.detailed;
    return plot ? plotKey(plot) : "";
  }

  /** The plot the details show: under the pointer, or else the one selected. */
  private get detailed(): BrowserPlot | undefined {
    return (!this.adding && this.find(this.hovered)) || this.find(this.selected);
  }

  /** The set the details show, when more than one plot is selected and the pointer is not on another (BRW-28). */
  private get detailedSet(): BrowserPlot[] | undefined {
    if (this.picked.size < 2) return undefined;
    if (!this.adding && this.hovered && !this.picked.has(this.hovered) && this.find(this.hovered)) return undefined;
    return this.selectedPlots;
  }

  /** The details of a set: how many, its tags (each removable from all), Save set as tag, and who is left out (BRW-21, BRW-28). */
  private drawSetDetails(plots: BrowserPlot[]): void {
    const { title, leftOut } = describeSet(plots, this.view.catalogues);
    const writable = plots.some((p) => this.writable(p));
    const tagItems = tagFacets(plots)
      .map(
        (f) =>
          `<li><span class="brw-tag">${escape(f.label)}</span> <span class="brw-quiet">${f.count} of ${plots.length}</span>${writable ? ` <button type="button" class="brw-untag" data-untag="${escape(f.value)}" aria-label="Remove tag ${escape(f.label)} from the ${plots.length} plots" title="Remove from every plot selected">×</button>` : ""}</li>`,
      )
      .join("");
    const adder = !writable
      ? ""
      : this.adding
        ? `<div class="brw-adder"><input class="brw-tag-input" type="text" maxlength="40" aria-label="Tag for the ${plots.length} plots" placeholder="Tag"><div class="brw-suggest" aria-label="Tags already used"></div><p class="brw-quiet">Every plot selected gets this tag, so the set can be gathered again by choosing it. Shared through each catalogue; not a change to the plots.</p></div>`
        : `<button type="button" class="brw-add">Save set as tag</button>`;
    this.details.innerHTML = `<h2 class="brw-d-title">${escape(title)}</h2>
<dl>
<dt>Tags</dt><dd><ul class="brw-tags">${tagItems || `<li class="brw-quiet">None</li>`}</ul>${adder}${leftOut ? `<p class="brw-quiet">${escape(leftOut)}</p>` : ""}</dd>
</dl>
<div class="brw-actions"><button type="button" class="brw-run-set">Run tool on set…</button><button type="button" class="brw-select-none">Clear selection</button></div>`;
    if (this.adding) {
      this.drawSuggestions();
      this.details.querySelector<HTMLInputElement>(".brw-tag-input")!.focus();
    }
  }

  private writable(plot: PlotInStore): boolean {
    return taggable(plot, this.view.catalogues);
  }

  private drawDetails(): void {
    const set = this.detailedSet;
    if (set) return this.drawSetDetails(set);
    const plot = this.detailed;
    if (!plot) {
      this.details.innerHTML = `<p class="brw-quiet">Select a plot to see its details, tag it or open it.</p>`;
      return;
    }
    const catalogue = this.catalogueOf(plot);
    const writable = !!catalogue && !catalogue.read_only && !catalogue.problem;
    const tags = plot.tags ?? [];
    const isOpen = this.view.open && plotKey(this.view.open) === plotKey(plot);
    const tagItems = tags
      .map((t) => `<li><span class="brw-tag">${escape(t)}</span>${writable ? ` <button type="button" class="brw-untag" data-untag="${escape(t)}" aria-label="Remove tag ${escape(t)}" title="Remove tag">×</button>` : ""}</li>`)
      .join("");
    const changed = describeTagsChanged(plot);
    const variables = describeVariables(plot);
    const adder = !writable
      ? `<p class="brw-quiet">Tags cannot be changed here: ${escape(catalogue?.title ?? plot.store)} is read-only.</p>`
      : this.adding
        ? `<div class="brw-adder"><input class="brw-tag-input" type="text" maxlength="40" aria-label="New tag" placeholder="Tag"><div class="brw-suggest" aria-label="Tags already used"></div><p class="brw-quiet">Shared with everyone using ${escape(catalogue!.title)}. Not a change to the plot.</p></div>`
        : `<button type="button" class="brw-add">+ Add tag</button>`;
    this.details.innerHTML = `<h2 class="brw-d-title">${escape(plot.title)}</h2>
<dl>
<dt>Catalogue</dt><dd>${escape(catalogue?.title ?? plot.store)}${catalogue?.read_only ? ", read-only" : ""}</dd>
<dt>Period</dt><dd>${escape(describePlotPeriod(plot))}</dd>
${plot.result ? `<dt>Saved result</dt><dd>Gathered from ${plural(plot.parents ?? 0, "plot")}</dd>` : `<dt>Platforms</dt><dd>${escape((plot.platforms ?? []).join(", ")) || `<span class="brw-quiet">None</span>`}</dd>`}
${variables.length ? `<dt>Run variables</dt><dd><ul class="brw-vars">${variables.map((v) => `<li>${escape(v)}</li>`).join("")}</ul></dd>` : ""}
<dt>Tags</dt><dd><ul class="brw-tags">${tagItems || `<li class="brw-quiet">None</li>`}</ul>${adder}${changed ? `<p class="brw-quiet">${escape(changed)}</p>` : ""}</dd>
</dl>
<div class="brw-actions">
<button type="button" class="brw-open-plot">${plot.result ? "Open result" : isOpen ? "Show plot" : "Open plot"}</button>
<button type="button" class="brw-fav-toggle" aria-pressed="${!!plot.favourite}">${plot.favourite ? "★ Favourite" : "☆ Add to favourites"}</button>
</div>`;
    if (this.adding) {
      const input = this.details.querySelector<HTMLInputElement>(".brw-tag-input")!;
      this.drawSuggestions();
      input.focus();
    }
  }

  private drawSuggestions(): void {
    const set = this.detailedSet;
    const plot = this.detailed;
    const box = this.details.querySelector<HTMLElement>(".brw-suggest");
    const input = this.details.querySelector<HTMLInputElement>(".brw-tag-input");
    if (!plot || !box || !input) return;
    // A set is offered every tag used: one some of its plots hold already is still worth giving the rest.
    const offered = tagSuggestions(this.view.plots, input.value, set ? [] : (plot.tags ?? []));
    box.innerHTML = offered.map((t) => `<button type="button" class="brw-suggestion" data-suggest="${escape(t)}">${escape(t)}</button>`).join("");
  }

  private detailsClicked(target: HTMLElement): void {
    const set = this.detailedSet;
    if (set) return this.setClicked(target, set);
    const plot = this.detailed;
    if (!plot) return;
    const where = { store: plot.store, item: plot.item };
    const untag = target.closest<HTMLElement>("[data-untag]")?.dataset.untag;
    const suggestion = target.closest<HTMLElement>("[data-suggest]")?.dataset.suggest;
    if (untag !== undefined) this.host.tags([where], [], [untag]);
    else if (suggestion !== undefined) this.addTag(suggestion);
    else if (target.closest(".brw-add")) {
      this.adding = true;
      this.selected = this.anchor = plotKey(plot);
      this.picked.clear();
      this.picked.add(this.selected);
      this.drawRows();
      this.drawSetBar();
      this.drawDetails();
    } else if (target.closest(".brw-open-plot")) this.host.open(where);
    else if (target.closest(".brw-fav-toggle")) this.host.favourite(where, !plot.favourite);
  }

  private setClicked(target: HTMLElement, plots: BrowserPlot[]): void {
    const where = plots.map((p) => ({ store: p.store, item: p.item }));
    const untag = target.closest<HTMLElement>("[data-untag]")?.dataset.untag;
    const suggestion = target.closest<HTMLElement>("[data-suggest]")?.dataset.suggest;
    if (untag !== undefined) {
      this.host.tags(where, [], [untag]);
      this.say(`Removing tag ${untag} from ${plural(plots.length, "plot")}…`);
    } else if (suggestion !== undefined) this.addTag(suggestion);
    else if (target.closest(".brw-add")) {
      this.adding = true;
      this.drawDetails();
    } else if (target.closest(".brw-run-set")) this.host.runOnSet(where);
    else if (target.closest(".brw-select-none")) this.select(undefined);
  }

  private detailsKeyed(event: KeyboardEvent): void {
    if (!(event.target as HTMLElement).classList.contains("brw-tag-input")) return;
    const input = event.target as HTMLInputElement;
    if (event.key === "Enter") {
      event.preventDefault();
      this.addTag(input.value);
    } else if (event.key === "Escape") {
      event.preventDefault();
      this.adding = false;
      this.drawDetails();
      this.details.querySelector<HTMLElement>(".brw-add")?.focus();
    }
  }

  /** Tag the plot selected, or every plot of the set (Save set as tag, BRW-28): the host says who was left out. */
  private addTag(text: string): void {
    const tag = text.replace(/\s+/g, " ").trim();
    const plots = this.picked.size > 1 ? this.selectedPlots : [this.find(this.selected)].filter((p): p is BrowserPlot => !!p);
    if (!plots.length) return;
    if (!tag) return this.say("A tag needs at least one letter or number.");
    if (tag.length > 40) return this.say("A tag is at most 40 characters.");
    this.adding = false;
    this.host.tags(
      plots.map((p) => ({ store: p.store, item: p.item })),
      [tag],
      [],
    );
    this.say(plots.length > 1 ? `Tagging ${plots.length} plots ${tag}…` : `Adding tag ${tag}…`);
    this.drawDetails();
  }

  // --- Renaming a tag (BRW-22) ------------------------------------------------------------------

  private filtersClicked(target: HTMLElement): void {
    if (target.closest(".brw-fold")) return this.change({ ...this.state, filters_folded: !this.state.filters_folded });
    const tag = target.closest<HTMLElement>("[data-rename]")?.dataset.rename;
    if (tag !== undefined) {
      this.renaming = { tag, to: tag };
      this.drawFilters(chips(this.state, this.view.catalogues).length);
      const input = this.filters.querySelector<HTMLInputElement>(".brw-rename-input");
      input?.focus();
      input?.select();
      return;
    }
    if (target.closest(".brw-rename-do")) this.rename(false);
    else if (target.closest(".brw-rename-remove")) this.rename(true);
    else if (target.closest(".brw-rename-cancel")) this.stopRenaming();
  }

  /** The rename field's buttons, saying how many plots each would change. */
  private drawRenameButtons(): void {
    const box = this.filters.querySelector<HTMLElement>(".brw-rename-buttons");
    if (!box || !this.renaming) return;
    const { tag, to } = this.renaming;
    const { changes, fixed } = renameReach(this.view, tag);
    const name = to.replace(/\s+/g, " ").trim();
    const same = name === tag.replace(/\s+/g, " ").trim();
    box.innerHTML = `<button type="button" class="brw-rename-do"${!name || same || !changes ? " disabled" : ""}>Rename on ${plural(changes, "plot")}</button>
<button type="button" class="brw-rename-remove"${changes ? "" : " disabled"}>Remove from ${plural(changes, "plot")}</button>
<button type="button" class="brw-rename-cancel">Cancel</button>
${fixed ? `<p class="brw-quiet">${plural(fixed, "plot")} in read-only catalogues will keep it.</p>` : ""}`;
  }

  private rename(remove: boolean): void {
    if (!this.renaming) return;
    const { tag, to } = this.renaming;
    const name = to.replace(/\s+/g, " ").trim();
    if (!remove && !name) return this.say("A tag needs at least one letter or number.");
    if (!remove && name.length > 40) return this.say("A tag is at most 40 characters.");
    if (!remove && name === tag) return this.stopRenaming();
    if (!renameReach(this.view, tag).changes) return this.say(`No plot that can be changed holds ${tag}.`);
    this.host.renameTag(tag, remove ? undefined : name);
    this.say(remove ? `Removing tag ${tag}…` : `Renaming tag ${tag} to ${name}…`);
    // A filter on the old name follows it to the new one, or goes with it.
    const filtered = (this.state.tags ?? []).some((t) => tagKey(t) === tagKey(tag));
    this.renaming = undefined;
    if (filtered) {
      const kept = (this.state.tags ?? []).filter((t) => tagKey(t) !== tagKey(tag));
      this.change({ ...this.state, tags: remove ? kept : [...kept, name] });
    } else this.drawFilters(chips(this.state, this.view.catalogues).length);
  }

  private stopRenaming(): void {
    const tag = this.renaming?.tag;
    this.renaming = undefined;
    this.drawFilters(chips(this.state, this.view.catalogues).length);
    if (tag !== undefined) Array.from(this.filters.querySelectorAll<HTMLElement>("[data-rename]")).find((b) => b.dataset.rename === tag)?.focus();
  }
}
