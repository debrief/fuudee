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
 * - **Filter panel** (BRW-16): catalogues (read-only ones marked in words), tags with counts and
 *   Favourites only. Open by default; its button folds it to a strip that counts the filters on.
 * - **List** (BRW-06): one row a plot, virtualised: favourite star, title with its catalogue and
 *   period beneath, platforms, its first tag and "+N", and the timeline column (BRW-08), a bar on
 *   one time axis for the plots shown, whose heading's days set the period filter. Each heading
 *   sorts; again, the other way. The open plot is marked with an icon and the word Open (BRW-09).
 * - **Map** (BRW-05, BRW-07, BRW-13; browsermap.ts): the outlines of the plots the list shows, the
 *   one under the pointer or selected also as a sketch of its tracks, asked of the host and kept
 *   (BRW-30). Filter to map view makes its view the area filter, edging it in the accent colour.
 *   Beside the list when wide, the details beneath it; below the list when narrow, folding away.
 * - **Details** (BRW-40, BRW-41): the plot under the pointer, or else the one selected, whole: title,
 *   catalogue, period, platforms and tags, each tag with a remove button, + Add tag (Enter adds,
 *   Escape closes, the tags already used offered as one-press choices), Favourite and Open plot.
 * - Keyboard (BRW-31): Tab reaches the search, the filters, the list and the details; in the list
 *   the arrow keys, Home and End move the selection, Enter opens the plot and F toggles favourite.
 * - Marks never rely on colour alone: the star is a filled or hollow star and says so; read-only and
 *   open are words.
 */
import type { BrowserCatalogue, BrowserPlot, BrowserSortEnum, BrowserState, BrowserView, PlotInStore, PlotSketch } from "@debrief/schemas";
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
  describeUnmapped,
  plotKey,
  shown,
  tagFacets,
  tagKey,
  tagSuggestions,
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
}

/** What a host gives the browser beyond its messages. */
export interface PlotBrowserOptions {
  /** The land, as the plot map draws it: a GeoJSON file's URL. */
  land?: string;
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
  private selected?: string;
  private hovered?: string;
  /** The details' tag field is open. */
  private adding = false;
  private readonly filters: HTMLElement;
  private readonly search: HTMLInputElement;
  private readonly chipsBox: HTMLElement;
  private readonly countBox: HTMLElement;
  private readonly clear: HTMLButtonElement;
  private readonly notes: HTMLElement;
  private readonly head: HTMLElement;
  private readonly body: HTMLElement;
  private readonly spacer: HTMLElement;
  private readonly empty: HTMLElement;
  private readonly details: HTMLElement;
  private readonly status: HTMLElement;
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
  </div>
  <div class="brw-notes"></div>
  <div class="brw-list" role="grid" aria-label="Plots" aria-readonly="true">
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
    this.filters.addEventListener("click", (event) => {
      if ((event.target as HTMLElement).closest(".brw-fold")) this.change({ ...this.state, filters_folded: !this.state.filters_folded });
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
    if (this.selected && !view.plots.some((p) => plotKey(p) === this.selected)) this.selected = undefined;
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

  /** The analyst's view now: filters, sort and layout. */
  get viewState(): BrowserState {
    return { ...this.state };
  }

  /** The plots the list shows, in order, for tests and agents. */
  get shownPlots(): readonly BrowserPlot[] {
    return this.rows;
  }

  /** The plot selected, if any. */
  get selection(): BrowserPlot | undefined {
    return this.find(this.selected);
  }

  /** Select a plot, as a click on its row does. */
  select(plot: PlotInStore | undefined): void {
    this.selected = plot && plotKey(plot);
    this.adding = false;
    this.drawRows();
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
    this.drawDetails();
    this.drawMap();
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
      if (plot && key === this.sketchWanted && !this.sketches.has(key)) this.host.sketch({ store: plot.store, item: plot.item });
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
    const tagList = tagFacets(this.view.plots)
      .map((f) => `<li><label><input type="checkbox" data-tag="${escape(f.value)}"${tags.has(tagKey(f.value)) ? " checked" : ""}> <span class="brw-facet">${escape(f.label)}</span> <span class="brw-quiet">${f.count}</span></label></li>`)
      .join("");
    this.filters.innerHTML = `${fold}
<h3>Catalogues</h3><ul>${catalogues || `<li class="brw-quiet">None</li>`}</ul>
<h3>Tags</h3><ul>${tagList || `<li class="brw-quiet">No plot is tagged yet</li>`}</ul>
<h3>Favourites</h3><ul><li><label><input type="checkbox" data-favourites${this.state.favourites_only ? " checked" : ""}> Favourites only</label></li></ul>`;
  }

  private filterChanged(input: HTMLInputElement): void {
    const { store, tag } = input.dataset;
    if (store !== undefined) {
      const stores = (this.state.stores ?? []).filter((s) => s !== store);
      this.change({ ...this.state, stores: input.checked ? [...stores, store] : stores });
    } else if (tag !== undefined) {
      const tags = (this.state.tags ?? []).filter((t) => tagKey(t) !== tagKey(tag));
      this.change({ ...this.state, tags: input.checked ? [...tags, tag] : tags });
    } else if ("favourites" in input.dataset) {
      this.change({ ...this.state, favourites_only: input.checked });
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
    const axis = this.axis;
    const days = axis
      ? axis.days
          .map((d) => `<button type="button" class="brw-day" data-day="${d.start}" data-day-end="${d.end}" style="left:${((d.start - axis.start) / (axis.end - axis.start)) * 100}%;width:${((d.end - d.start) / (axis.end - axis.start)) * 100}%" title="Only plots on ${escape(d.label)}">${escape(d.label.replace(/ \d{4}$/, ""))}</button>`)
          .join("")
      : "";
    this.head.innerHTML = `${cells}<div role="columnheader" class="brw-cell brw-c-time"${sorted("period")}><button type="button" data-sort="period" class="brw-time-sort">Period${arrow("period")}</button><div class="brw-days">${days}</div></div>`;
  }

  private headClicked(target: HTMLElement): void {
    const day = target.closest<HTMLElement>("[data-day]");
    if (day) {
      const start = new Date(Number(day.dataset.day)).toISOString();
      const end = new Date(Number(day.dataset.dayEnd ?? Number(day.dataset.day) + DAY) - 1).toISOString();
      return this.change({ ...this.state, period: { start, end } });
    }
    const sort = target.closest<HTMLElement>("[data-sort]")?.dataset.sort as BrowserSortEnum | undefined;
    if (!sort) return;
    const now = this.state.sort ?? "period";
    const descending = now === sort ? !(this.state.descending ?? now === "period") : sort === "period" || sort === "favourite";
    this.change({ ...this.state, sort, descending });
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
    const classes = ["brw-row", key === this.selected ? "brw-selected" : "", isOpen ? "brw-open" : "", key === this.hovered ? "brw-hovered" : ""].filter(Boolean).join(" ");
    return `<div role="row" id="brw-row-${row}" class="${classes}" data-plot="${escape(key)}" aria-selected="${key === this.selected}" style="top:${row * ROW_HEIGHT}px">
<div role="gridcell" class="brw-cell brw-c-fav"><button type="button" class="brw-star" data-favourite aria-pressed="${!!plot.favourite}" aria-label="${plot.favourite ? "Favourite: press to remove" : "Not a favourite: press to add"}" title="${plot.favourite ? "Remove from favourites" : "Add to favourites"}">${plot.favourite ? "★" : "☆"}</button></div>
<div role="gridcell" class="brw-cell brw-c-title" title="${escape(`${plot.title}\n${catalogue?.title ?? plot.store} · ${period}`)}"><span class="brw-title">${isOpen ? `<span class="brw-open-mark"><span aria-hidden="true">◉</span> Open</span> ` : ""}${escape(plot.title)}</span><span class="brw-sub">${escape(catalogue?.title ?? plot.store)} · ${escape(period)}</span></div>
<div role="gridcell" class="brw-cell brw-c-cat" title="${escape(catalogue?.title ?? plot.store)}">${escape(catalogue?.title ?? plot.store)}</div>
<div role="gridcell" class="brw-cell brw-c-plat" title="${escape(platforms)}">${escape(platforms) || `<span class="brw-quiet">None</span>`}</div>
<div role="gridcell" class="brw-cell brw-c-tags" title="${escape(tags.join(", "))}">${tags.length ? `<span class="brw-tag">${escape(tags[0])}</span>${tags.length > 1 ? ` <span class="brw-quiet">+${tags.length - 1}</span>` : ""}` : ""}</div>
<div role="gridcell" class="brw-cell brw-c-time" title="${escape(period)}">${bar ? `<span class="brw-bar" style="left:${bar.left * 100}%;width:${bar.width * 100}%"></span>` : `<span class="brw-quiet">No period</span>`}</div>
</div>`;
  }

  private rowClicked(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const key = target.closest<HTMLElement>("[data-plot]")?.dataset.plot;
    const plot = this.find(key);
    if (!plot) return;
    if (target.closest("[data-favourite]")) return this.host.favourite({ store: plot.store, item: plot.item }, !plot.favourite);
    this.select(plot);
  }

  private keyed(event: KeyboardEvent): void {
    if (!this.rows.length) return;
    const at = this.rows.findIndex((p) => plotKey(p) === this.selected);
    const page = Math.max(1, Math.floor((this.body.clientHeight || 600) / ROW_HEIGHT) - 1);
    const moves: Record<string, number> = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: this.rows.length - 1, PageDown: at + page, PageUp: at - page };
    if (event.key in moves) {
      event.preventDefault();
      const next = Math.min(this.rows.length - 1, Math.max(0, at < 0 ? 0 : moves[event.key]));
      this.select(this.rows[next]);
      this.scrollTo(next);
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
    const plot = this.detailed;
    return plot ? plotKey(plot) : "";
  }

  /** The plot the details show: under the pointer, or else the one selected. */
  private get detailed(): BrowserPlot | undefined {
    return (!this.adding && this.find(this.hovered)) || this.find(this.selected);
  }

  private drawDetails(): void {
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
    const adder = !writable
      ? `<p class="brw-quiet">Tags cannot be changed here: ${escape(catalogue?.title ?? plot.store)} is read-only.</p>`
      : this.adding
        ? `<div class="brw-adder"><input class="brw-tag-input" type="text" maxlength="40" aria-label="New tag" placeholder="Tag"><div class="brw-suggest" aria-label="Tags already used"></div><p class="brw-quiet">Shared with everyone using ${escape(catalogue!.title)}. Not a change to the plot.</p></div>`
        : `<button type="button" class="brw-add">+ Add tag</button>`;
    this.details.innerHTML = `<h2 class="brw-d-title">${escape(plot.title)}</h2>
<dl>
<dt>Catalogue</dt><dd>${escape(catalogue?.title ?? plot.store)}${catalogue?.read_only ? ", read-only" : ""}</dd>
<dt>Period</dt><dd>${escape(describePlotPeriod(plot))}</dd>
<dt>Platforms</dt><dd>${escape((plot.platforms ?? []).join(", ")) || `<span class="brw-quiet">None</span>`}</dd>
<dt>Tags</dt><dd><ul class="brw-tags">${tagItems || `<li class="brw-quiet">None</li>`}</ul>${adder}${changed ? `<p class="brw-quiet">${escape(changed)}</p>` : ""}</dd>
</dl>
<div class="brw-actions">
<button type="button" class="brw-open-plot">${isOpen ? "Show plot" : "Open plot"}</button>
<button type="button" class="brw-fav-toggle" aria-pressed="${!!plot.favourite}">${plot.favourite ? "★ Favourite" : "☆ Add to favourites"}</button>
</div>`;
    if (this.adding) {
      const input = this.details.querySelector<HTMLInputElement>(".brw-tag-input")!;
      this.drawSuggestions();
      input.focus();
    }
  }

  private drawSuggestions(): void {
    const plot = this.detailed;
    const box = this.details.querySelector<HTMLElement>(".brw-suggest");
    const input = this.details.querySelector<HTMLInputElement>(".brw-tag-input");
    if (!plot || !box || !input) return;
    const offered = tagSuggestions(this.view.plots, input.value, plot.tags ?? []);
    box.innerHTML = offered.map((t) => `<button type="button" class="brw-suggestion" data-suggest="${escape(t)}">${escape(t)}</button>`).join("");
  }

  private detailsClicked(target: HTMLElement): void {
    const plot = this.detailed;
    if (!plot) return;
    const where = { store: plot.store, item: plot.item };
    const untag = target.closest<HTMLElement>("[data-untag]")?.dataset.untag;
    const suggestion = target.closest<HTMLElement>("[data-suggest]")?.dataset.suggest;
    if (untag !== undefined) this.host.tags([where], [], [untag]);
    else if (suggestion !== undefined) this.addTag(suggestion);
    else if (target.closest(".brw-add")) {
      this.adding = true;
      this.selected = plotKey(plot);
      this.drawRows();
      this.drawDetails();
    } else if (target.closest(".brw-open-plot")) this.host.open(where);
    else if (target.closest(".brw-fav-toggle")) this.host.favourite(where, !plot.favourite);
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

  private addTag(text: string): void {
    const tag = text.replace(/\s+/g, " ").trim();
    const plot = this.find(this.selected);
    if (!plot) return;
    if (!tag) return this.say("A tag needs at least one letter or number.");
    if (tag.length > 40) return this.say("A tag is at most 40 characters.");
    this.adding = false;
    this.host.tags([{ store: plot.store, item: plot.item }], [tag], []);
    this.say(`Adding tag ${tag}…`);
    this.drawDetails();
  }
}
