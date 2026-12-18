/**
 * The Plot browser's logic (docs/plot-browser-srd.md, BRW-05 to BRW-16): which plots match the
 * analyst's filters, in what order, the chips and counts that say so, the filter panel's facets, the
 * tags offered while typing, and the timeline column's axis. Pure: no DOM, no host, so both hosts'
 * pages share it and it is tested in Node (test/unit/browser.test.ts).
 *
 * Everything here reads the plots' STAC items as the host summarised them (BrowserPlot), never a
 * plot file (BRW-15).
 */
import { DEFAULT_SETTINGS, formatTime } from "@debrief/kernel";
import type { BrowserArea, BrowserCatalogue, BrowserPlot, BrowserSortEnum, BrowserState, BrowserView, PlotInStore, PlotSketch, RunVariable, SketchTrack } from "@debrief/schemas";
import { count, describePeriod } from "../src/format.js";

/** A plot's key, its store and item: unique across the catalogues shown. */
export const plotKey = (plot: PlotInStore): string => `${plot.store}/${plot.item}`;

/** A name as platforms are matched, ignoring case and runs of spaces, as collation's proposals do (BRW-12). */
export const platformKey = (name: string): string => name.replace(/\s+/g, " ").trim().toLowerCase();

/** A tag as tags are matched: ignoring case (BRW-19). */
export const tagKey = (tag: string): string => tag.replace(/\s+/g, " ").trim().toLowerCase();

/** A run variable's name as names are matched: ignoring case, as importing does (CAP-39). */
export const variableKey = (name: string): string => name.trim().toLowerCase();

/** A run variable's value as the list shows it and the filter keeps it: a number in figures, or its text. */
export function describeValue(variable: RunVariable): string {
  return typeof variable.number === "number" ? String(variable.number) : (variable.text ?? "");
}

/** A value as values are matched: text ignoring case. */
const valueKey = (value: string): string => value.trim().toLowerCase();

/** The plot's value of this run variable, if it holds it. */
export function variableOf(plot: BrowserPlot, name: string): RunVariable | undefined {
  const key = variableKey(name);
  return (plot.variables ?? []).find((v) => variableKey(v.name) === key);
}

const ms = (time?: string | null): number | undefined => (time ? Date.parse(time) : undefined);

/** The plot's period, in milliseconds; an instant has the same start and end. */
export function periodOf(plot: BrowserPlot): { start: number; end: number } | undefined {
  const start = ms(plot.start) ?? ms(plot.end);
  const end = ms(plot.end) ?? start;
  return start === undefined || end === undefined ? undefined : { start, end };
}

/** Whether the plot matches every filter (BRW-10, BRW-11): kinds combine with AND, values of a kind with OR. */
export function matches(plot: BrowserPlot, state: BrowserState): boolean {
  const words = (state.text ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length) {
    const said = [plot.title, ...(plot.platforms ?? []), ...(plot.tags ?? [])].join("\n").toLowerCase();
    if (!words.every((word) => said.includes(word))) return false;
  }
  if (state.stores?.length && !state.stores.includes(plot.store)) return false;
  if (state.tags?.length) {
    const wanted = new Set(state.tags.map(tagKey));
    if (!(plot.tags ?? []).some((t) => wanted.has(tagKey(t)))) return false;
  }
  if (state.platforms?.length) {
    const wanted = new Set(state.platforms.map(platformKey));
    if (!(plot.platforms ?? []).some((p) => wanted.has(platformKey(p)))) return false;
  }
  if (state.favourites_only && !plot.favourite) return false;
  if (state.kinds?.length && !state.kinds.includes(plot.result ? "result" : "plot")) return false;
  if (state.area && !meets(plot.bbox ?? undefined, state.area)) return false;
  for (const filter of state.variables ?? []) {
    if (!filter.values.length) continue;
    const held = variableOf(plot, filter.name);
    if (!held) return false;
    const value = valueKey(describeValue(held));
    if (!filter.values.some((v) => valueKey(v) === value)) return false;
  }
  const filter = state.period;
  if (filter && (filter.start || filter.end)) {
    const period = periodOf(plot);
    if (!period) return false;
    if (filter.start && period.end < Date.parse(filter.start)) return false;
    if (filter.end && period.start > Date.parse(filter.end)) return false;
  }
  return true;
}

const collator = new Intl.Collator("en-GB", { numeric: true, sensitivity: "base" });

/**
 * The plots matching the filters, sorted as the analyst chose (BRW-06): by period, newest first, until
 * they choose. Sorted by a run variable (BRW-43), numbers go in numeric order and plots not holding it
 * go last, whichever way.
 */
export function shown(view: BrowserView, state: BrowserState): BrowserPlot[] {
  const titles = new Map(view.catalogues.map((c) => [c.store, c.title]));
  const sort: BrowserSortEnum = state.sort === "variable" && !state.sort_variable ? "title" : (state.sort ?? "period");
  const descending = state.descending ?? sort === "period";
  const value = (plot: BrowserPlot): string | number | undefined => {
    switch (sort) {
      case "title":
        return plot.title;
      case "period":
        return periodOf(plot)?.start ?? -Infinity;
      case "catalogue":
        return titles.get(plot.store) ?? plot.store;
      case "platforms":
        return (plot.platforms ?? []).join(", ");
      case "tags":
        return (plot.tags ?? []).join(", ");
      case "favourite":
        return plot.favourite ? 1 : 0;
      case "variable": {
        const held = variableOf(plot, state.sort_variable!);
        return held && (typeof held.number === "number" ? held.number : (held.text ?? undefined));
      }
    }
  };
  const compare = (a: BrowserPlot, b: BrowserPlot): number => {
    const x = value(a);
    const y = value(b);
    // A plot without the value (a run variable it does not hold) goes last, whichever way.
    const missing = Number(x === undefined) - Number(y === undefined);
    if (missing) return missing;
    const by = x === undefined || y === undefined ? 0 : typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y));
    // Ties keep a fixed order, by title, so the list does not jump about.
    return (descending ? -by : by) || collator.compare(a.title, b.title) || plotKey(a).localeCompare(plotKey(b));
  };
  return view.plots.filter((p) => matches(p, state)).sort(compare);
}

/** An active filter, as a removable chip says it (BRW-14). */
export interface Chip {
  key: string;
  label: string;
  /** The state with this filter removed. */
  without: BrowserState;
}

const dayOf = (time: string): string => formatTime(Date.parse(time), { ...DEFAULT_SETTINGS, time_style: "date_time" }).replace(/ \S+$/, "");

/** The period filter in words: "from 3 Nov 2026", "to 4 Nov 2026", or both. */
export function describeFilterPeriod(period: BrowserState["period"]): string | undefined {
  if (!period || (!period.start && !period.end)) return undefined;
  if (period.start && period.end) return `${dayOf(period.start)} to ${dayOf(period.end)}`;
  return period.start ? `from ${dayOf(period.start)}` : `to ${dayOf(period.end!)}`;
}

/** The active filters as chips, each removable (BRW-14). */
export function chips(state: BrowserState, catalogues: readonly BrowserCatalogue[]): Chip[] {
  const out: Chip[] = [];
  const titles = new Map(catalogues.map((c) => [c.store, c.title]));
  if (state.text?.trim()) out.push({ key: "text", label: `Search: ${state.text.trim()}`, without: { ...state, text: undefined } });
  for (const store of state.stores ?? []) {
    out.push({ key: `store:${store}`, label: `Catalogue: ${titles.get(store) ?? store}`, without: { ...state, stores: state.stores!.filter((s) => s !== store) } });
  }
  for (const tag of state.tags ?? []) {
    out.push({ key: `tag:${tagKey(tag)}`, label: `Tag: ${tag}`, without: { ...state, tags: state.tags!.filter((t) => t !== tag) } });
  }
  for (const platform of state.platforms ?? []) {
    out.push({ key: `platform:${platformKey(platform)}`, label: `Platform: ${platform}`, without: { ...state, platforms: state.platforms!.filter((p) => p !== platform) } });
  }
  if (state.favourites_only) out.push({ key: "favourites", label: "Favourites only", without: { ...state, favourites_only: false } });
  if (state.kinds?.length === 1) out.push({ key: "kinds", label: state.kinds[0] === "result" ? "Results only" : "Plots only", without: { ...state, kinds: undefined } });
  for (const filter of state.variables ?? []) {
    for (const value of filter.values) {
      const values = filter.values.filter((v) => v !== value);
      const variables = (state.variables ?? []).flatMap((f) => (f === filter ? (values.length ? [{ ...f, values }] : []) : [f]));
      out.push({ key: `variable:${variableKey(filter.name)}=${valueKey(value)}`, label: `${filter.name}: ${value}`, without: { ...state, variables } });
    }
  }
  const period = describeFilterPeriod(state.period);
  if (period) out.push({ key: "period", label: `Period: ${period}`, without: { ...state, period: undefined } });
  if (state.area) out.push({ key: "area", label: "In map view", without: { ...state, area: undefined, map_filter: undefined } });
  return out;
}

/** The state with every filter cleared, keeping the sort and layout (Clear filters). */
export function cleared(state: BrowserState): BrowserState {
  return { sort: state.sort, sort_variable: state.sort_variable, descending: state.descending, filters_folded: state.filters_folded, map_folded: state.map_folded };
}

/** How many of the plots are shown: "42 of 310 plots", or "310 plots" when all are. */
export function describeCount(shownCount: number, total: number): string {
  return shownCount === total ? count(total, "plot") : `${shownCount} of ${count(total, "plot")}`;
}

/** What the browser says when nothing matches: which filters are active (BRW-14). */
export function describeNothing(active: readonly Chip[], total: number): string {
  if (!total) return "No plots in your catalogues yet. Import files from the Catalogues view to add some.";
  return `No plot matches these filters: ${active.map((c) => c.label).join("; ")}.`;
}

/** A value of a facet and how many plots hold it. */
export interface Facet {
  value: string;
  label: string;
  count: number;
}

/** The tags used across the catalogues shown, merged ignoring case (the first spelling met), most used first. */
export function tagFacets(plots: readonly BrowserPlot[]): Facet[] {
  const found = new Map<string, Facet>();
  for (const plot of plots) {
    for (const tag of plot.tags ?? []) {
      const key = tagKey(tag);
      const facet = found.get(key) ?? { value: tag, label: tag, count: 0 };
      facet.count++;
      found.set(key, facet);
    }
  }
  return [...found.values()].sort((a, b) => b.count - a.count || collator.compare(a.label, b.label));
}

/** A run variable as the filter panel offers it (BRW-44): its name, how many plots hold it, and each value with how many. */
export interface VariableFacet {
  name: string;
  count: number;
  values: Facet[];
}

/**
 * The run variables the plots hold (CAP-39), names merged ignoring case (the first spelling met): those
 * most plots hold first, then in the order first met, so a trial's variables keep their files' order.
 * Each one's values: numbers in numeric order, then text.
 */
export function variableFacets(plots: readonly BrowserPlot[]): VariableFacet[] {
  const found = new Map<string, { facet: VariableFacet; values: Map<string, Facet & { number?: number }> }>();
  for (const plot of plots) {
    for (const variable of plot.variables ?? []) {
      const key = variableKey(variable.name);
      let entry = found.get(key);
      if (!entry) found.set(key, (entry = { facet: { name: variable.name, count: 0, values: [] }, values: new Map() }));
      entry.facet.count++;
      const value = describeValue(variable);
      const facet = entry.values.get(valueKey(value)) ?? { value, label: value, count: 0, ...(typeof variable.number === "number" && { number: variable.number }) };
      facet.count++;
      entry.values.set(valueKey(value), facet);
    }
  }
  const order = (a: Facet & { number?: number }, b: Facet & { number?: number }): number =>
    a.number !== undefined && b.number !== undefined ? a.number - b.number : a.number !== undefined ? -1 : b.number !== undefined ? 1 : collator.compare(a.label, b.label);
  const facets = [...found.values()].map(({ facet, values }) => ({ ...facet, values: [...values.values()].sort(order).map(({ value, label, count }) => ({ value, label, count })) }));
  // Array.prototype.sort is stable: equal counts keep the order first met.
  return facets.sort((a, b) => b.count - a.count);
}

/** The most run variables given a column of their own; the rest are in the details and filters (BRW-43). */
export const VARIABLE_COLUMNS = 6;

/** The run variables given a column for these plots, the ones the list shows (BRW-43). */
export function variableColumns(plots: readonly BrowserPlot[]): string[] {
  return variableFacets(plots)
    .slice(0, VARIABLE_COLUMNS)
    .map((f) => f.name);
}

/** The plot's run variables in words, one each, as its details say them: "RED speed: 8". */
export function describeVariables(plot: BrowserPlot): string[] {
  return (plot.variables ?? []).map((v) => `${v.name}: ${describeValue(v)}`);
}

/** Each catalogue and how many plots it holds, in the analyst's order. */
export function catalogueFacets(view: BrowserView): (Facet & { catalogue: BrowserCatalogue })[] {
  return view.catalogues.map((catalogue) => ({
    value: catalogue.store,
    label: catalogue.title,
    count: view.plots.filter((p) => p.store === catalogue.store).length,
    catalogue,
  }));
}

/** The tags offered while the analyst types one (BRW-19, BRW-41): those already used that start with, then contain, what is typed, less those the plot holds. */
export function tagSuggestions(plots: readonly BrowserPlot[], typed: string, held: readonly string[] = [], most = 8): string[] {
  const want = tagKey(typed);
  const holds = new Set(held.map(tagKey));
  const used = tagFacets(plots).filter((f) => !holds.has(tagKey(f.value)));
  const starting = used.filter((f) => tagKey(f.value).startsWith(want));
  const containing = used.filter((f) => !tagKey(f.value).startsWith(want) && tagKey(f.value).includes(want));
  return [...starting, ...containing].slice(0, most).map((f) => f.value);
}

const DAY = 86_400_000;

/** The timeline column's axis (BRW-08): one time axis for the plots shown, and its days. */
export interface Axis {
  start: number;
  end: number;
  /** Each day the axis crosses, as a heading's button sets the period filter to it; every nth when there are many. */
  days: { start: number; end: number; label: string }[];
}

/** The axis for these plots: their first start to their last end, out to whole days. Undefined when none has a period. */
export function axisOf(plots: readonly BrowserPlot[], mostDays = 14): Axis | undefined {
  let first = Infinity;
  let last = -Infinity;
  for (const plot of plots) {
    const period = periodOf(plot);
    if (!period) continue;
    first = Math.min(first, period.start);
    last = Math.max(last, period.end);
  }
  if (!Number.isFinite(first)) return undefined;
  const start = Math.floor(first / DAY) * DAY;
  const end = Math.max(Math.ceil(last / DAY) * DAY, start + DAY);
  const total = Math.round((end - start) / DAY);
  const every = Math.ceil(total / mostDays);
  const days = [];
  for (let day = 0; day < total; day += every) {
    const from = start + day * DAY;
    days.push({ start: from, end: Math.min(from + every * DAY, end), label: dayOf(new Date(from).toISOString()) });
  }
  return { start, end, days };
}

/** Where a plot's bar sits on the axis, as fractions of its width; an instant still shows. */
export function barOf(plot: BrowserPlot, axis: Axis): { left: number; width: number } | undefined {
  const period = periodOf(plot);
  if (!period) return undefined;
  const span = axis.end - axis.start;
  const left = (period.start - axis.start) / span;
  return { left, width: Math.max((period.end - period.start) / span, 0.004) };
}

/** The plot's period in words, as the list and its details say it. */
export function describePlotPeriod(plot: BrowserPlot): string {
  return describePeriod(plot.start ?? undefined, plot.end ?? undefined) || "No period";
}

/** Who last changed the plot's tags, and when (BRW-42), or nothing. */
export function describeTagsChanged(plot: BrowserPlot): string | undefined {
  const changed = plot.tags_changed;
  return changed ? `Tags last changed by ${changed.by}, ${describePeriod(changed.at)}` : undefined;
}

// --- The map (BRW-07, BRW-13) -------------------------------------------------------------

/** Longitude spans of a box, as one or two ranges where it crosses the antimeridian (west > east). */
function spans(west: number, east: number): [number, number][] {
  return west <= east ? [[west, east]] : [[west, 180], [-180, east]];
}

/**
 * Whether a plot's outline meets the area (the map's view while Filter to map view is on, BRW-13).
 * A plot with no outline is not in any area: it is listed only while the area filter is off.
 */
export function meets(bbox: readonly number[] | undefined, area: BrowserArea): boolean {
  if (!bbox || bbox.length < 4) return false;
  const [west, south, east, north] = bbox.length >= 6 ? [bbox[0], bbox[1], bbox[3], bbox[4]] : bbox;
  if (north < area.south || south > area.north) return false;
  // A view wider than the world meets every longitude.
  if (area.east - area.west >= 360) return true;
  const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
  const view = spans(wrap(area.west), wrap(area.east));
  return spans(west, east).some(([a, b]) => view.some(([c, d]) => a <= d && b >= c));
}

/** How many of the plots shown have no outline to draw, in words, or nothing when all have (BRW-07). */
export function describeUnmapped(plots: readonly BrowserPlot[]): string | undefined {
  const missing = plots.filter((p) => !p.bbox || p.bbox.length < 4).length;
  return missing ? `${count(missing, "plot")} with no area ${missing === 1 ? "is" : "are"} not drawn.` : undefined;
}

/** The most tracks a sketch draws, and the most points each keeps (BRW-30). */
export const SKETCH_TRACKS = 300;
export const SKETCH_POINTS = 200;

interface SketchFeature {
  geometry?: { type: string; coordinates?: unknown } | null;
  properties?: { kind?: string; name?: string | null } | null;
}

/** Positions kept evenly, the first and last always, at most `most` of them. */
function thinned(points: readonly (readonly number[])[], most: number): number[] {
  const out: number[] = [];
  if (!points.length) return out;
  const step = Math.max(1, (points.length - 1) / Math.max(1, most - 1));
  for (let at = 0; at < points.length - 1; at += step) {
    const p = points[Math.round(at)];
    out.push(p[0], p[1]);
  }
  const last = points[points.length - 1];
  out.push(last[0], last[1]);
  return out;
}

/**
 * A plot's tracks, simplified for the browser's map (BRW-07, BRW-30): each track's positions thinned
 * to SKETCH_POINTS at most, and SKETCH_TRACKS tracks at most. Read from the plot file by either host.
 */
export function sketchOf(plot: PlotInStore, features: readonly SketchFeature[]): PlotSketch {
  const tracks: SketchTrack[] = [];
  for (const feature of features) {
    if (tracks.length >= SKETCH_TRACKS) break;
    if (feature.properties?.kind !== "track" || !feature.geometry) continue;
    const { type, coordinates } = feature.geometry;
    const lines = (type === "LineString" || type === "MultiPoint" ? [coordinates] : type === "MultiLineString" ? (coordinates as unknown[]) : []) as (readonly number[])[][];
    const points = lines.flat().filter((p) => Array.isArray(p) && p.length >= 2);
    if (points.length) tracks.push({ name: feature.properties.name ?? "Track", points: thinned(points, SKETCH_POINTS) });
  }
  return { store: plot.store, item: plot.item, tracks };
}

// --- Sets of plots (BRW-25, BRW-28) and renaming a tag (BRW-22) -----------------------------------

/** The plots' keys from one row to another, inclusive, in the list's order (Shift-click, Shift+arrow). */
export function rangeOf(rows: readonly BrowserPlot[], from: string | undefined, to: string): string[] {
  const keys = rows.map(plotKey);
  const end = keys.indexOf(to);
  if (end < 0) return [];
  const start = from === undefined ? -1 : keys.indexOf(from);
  if (start < 0) return [to];
  return keys.slice(Math.min(start, end), Math.max(start, end) + 1);
}

/** Whether tags can be written to the plot's catalogue (BRW-21). */
export function taggable(plot: PlotInStore, catalogues: readonly BrowserCatalogue[]): boolean {
  const catalogue = catalogues.find((c) => c.store === plot.store);
  return !!catalogue && !catalogue.read_only && !catalogue.problem;
}

/** What a set of plots is, in words: how many, and how many tagging would leave out (BRW-21, BRW-28). */
export function describeSet(plots: readonly BrowserPlot[], catalogues: readonly BrowserCatalogue[]): { title: string; leftOut?: string } {
  const fixed = plots.filter((p) => !taggable(p, catalogues)).length;
  return {
    title: `${count(plots.length, "plot")} selected`,
    ...(fixed && { leftOut: fixed === plots.length ? "Their catalogues are read-only: their tags cannot be changed here." : `${count(fixed, "plot")} in read-only catalogues will be left out of tagging.` }),
  };
}

/** How many plots renaming or removing a tag would change, and how many hold it but are read-only (BRW-22). */
export function renameReach(view: BrowserView, tag: string): { changes: number; fixed: number } {
  const key = tagKey(tag);
  const holding = view.plots.filter((p) => (p.tags ?? []).some((t) => tagKey(t) === key));
  const changes = holding.filter((p) => taggable(p, view.catalogues)).length;
  return { changes, fixed: holding.length - changes };
}
