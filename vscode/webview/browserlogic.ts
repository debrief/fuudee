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
import type { BrowserCatalogue, BrowserPlot, BrowserSortEnum, BrowserState, BrowserView, PlotInStore } from "@debrief/schemas";
import { count, describePeriod } from "../src/format.js";

/** A plot's key, its store and item: unique across the catalogues shown. */
export const plotKey = (plot: PlotInStore): string => `${plot.store}/${plot.item}`;

/** A name as platforms are matched, ignoring case and runs of spaces, as collation's proposals do (BRW-12). */
export const platformKey = (name: string): string => name.replace(/\s+/g, " ").trim().toLowerCase();

/** A tag as tags are matched: ignoring case (BRW-19). */
export const tagKey = (tag: string): string => tag.replace(/\s+/g, " ").trim().toLowerCase();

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

/** The plots matching the filters, sorted as the analyst chose (BRW-06): by period, newest first, until they choose. */
export function shown(view: BrowserView, state: BrowserState): BrowserPlot[] {
  const titles = new Map(view.catalogues.map((c) => [c.store, c.title]));
  const sort: BrowserSortEnum = state.sort ?? "period";
  const descending = state.descending ?? sort === "period";
  const value = (plot: BrowserPlot): string | number => {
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
    }
  };
  const compare = (a: BrowserPlot, b: BrowserPlot): number => {
    const x = value(a);
    const y = value(b);
    const by = typeof x === "number" && typeof y === "number" ? x - y : collator.compare(String(x), String(y));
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
  const period = describeFilterPeriod(state.period);
  if (period) out.push({ key: "period", label: `Period: ${period}`, without: { ...state, period: undefined } });
  return out;
}

/** The state with every filter cleared, keeping the sort and layout (Clear filters). */
export function cleared(state: BrowserState): BrowserState {
  return { sort: state.sort, descending: state.descending, filters_folded: state.filters_folded };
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
