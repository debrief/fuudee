/**
 * The Plot browser's commands and asks (docs/plot-browser-srd.md), written once for both front ends
 * (PAR-09): **Browse plots** (the Catalogues view's title bar, the Command Palette) and **Browse this
 * catalogue** (a catalogue's menu, filtered to it) bring the one browser forward (BRW-34, BRW-35);
 * the browser's tagging and favourites are made here, and what became of them said in the same
 * words in both hosts (BRW-19, BRW-21, BRW-23).
 *
 * What the browser shows (a BrowserView) is built here too, from the catalogues each host reads
 * (VS Code from disk, the playground from Python) and the analyst's favourites, so both show the
 * same plots in the same words.
 */
import type { BrowserState, BrowserView, PlotInStore, TagsReply } from "@debrief/schemas";
import { count } from "../../../src/format.js";
import type { CatalogueEntry, CataloguesNode } from "../catalogues.js";
import type { FlowHost } from "./host.js";
import { registerCommands, type Host } from "./register.js";

export const BROWSER_COMMANDS = {
  browse: "debrief.browsePlots",
  browseCatalogue: "debrief.browseCatalogue",
} as const;

/** A favourite, by catalogue (its catalog.json id) and item id, as the analyst's settings keep it (BRW-23). */
export interface Favourite {
  catalogue: string;
  item: string;
}

export interface BrowserHost extends FlowHost {
  /** The catalogues as the host read them, with why the configuration could not be, and whether they are still being read. */
  catalogues(): { catalogues: readonly CatalogueEntry[]; problem?: string; starting?: boolean };
  /** The analyst's favourites, from their settings. */
  favourites(): readonly Favourite[];
  /** Mark a plot as a favourite, or not, in the analyst's settings. */
  setFavourite(favourite: Favourite, on: boolean): Promise<void>;
  /** Add and remove tags (debrief/set_tags, or Python in the playground): which changed and which were left out. */
  setTags(plots: PlotInStore[], add: string[], remove: string[]): Promise<TagsReply>;
  /** Rename a tag, or remove it when `to` is left out, in every writable catalogue (debrief/rename_tag; Python in the playground). */
  renameTag(tag: string, to: string | undefined): Promise<TagsReply>;
  /** Read the catalogues again and show the browser the plots as they are now. */
  refreshBrowser(): Promise<void>;
  /** Bring the browser forward, opening it if it is not, with these filters set if given (BRW-35). */
  showBrowser(filters?: BrowserState): void;
  /** What the host says of where tags and favourites are kept, if anything (the web demo's, BRW-32). */
  browserNote?(): string | undefined;
}

/** The web demo's words for where tags and favourites go (BRW-32). */
export const DEMO_NOTE = "Tags and favourites you set here last only while this tab is open.";

/**
 * What the browser shows: every plot of every catalogue as one set (BRW-02), each naming its
 * catalogue, the analyst's favourites marked, and the favourites whose plot can no longer be found
 * counted (BRW-24).
 */
export function browserView(
  read: { catalogues: readonly CatalogueEntry[]; problem?: string; starting?: boolean },
  favourites: readonly Favourite[],
  open?: PlotInStore,
  note?: string,
): BrowserView {
  const marked = new Set(favourites.map((f) => `${f.catalogue}/${f.item}`));
  const found = new Set<string>();
  const view: BrowserView = {
    catalogues: read.catalogues.map((c) => ({
      store: c.store,
      ...(c.id && { catalogue: c.id }),
      title: c.title,
      ...(c.readOnly && { read_only: true }),
      ...(c.problem && { problem: c.problem }),
    })),
    plots: read.catalogues.flatMap((c) =>
      c.plots.map((p) => {
        const key = `${c.id ?? ""}/${p.id}`;
        const favourite = !!c.id && marked.has(key);
        if (favourite) found.add(key);
        return {
          store: c.store,
          item: p.id,
          title: p.title,
          ...(p.start && { start: p.start }),
          ...(p.end && { end: p.end }),
          ...(p.bbox && { bbox: [...p.bbox] }),
          platforms: [...(p.platforms ?? [])],
          tags: [...(p.tags ?? [])],
          ...(p.tagsChanged && { tags_changed: p.tagsChanged }),
          ...(favourite && { favourite: true }),
          ...(p.result && { result: true, parents: p.result.parents }),
          ...(!!p.variables?.length && { variables: p.variables.map((v) => ({ ...v })) }),
        };
      }),
    ),
    ...(open && { open }),
    ...(read.starting && { starting: true }),
    ...(note && { note }),
  };
  // Favourites in a catalogue that could not be read are not counted lost: they may come back.
  const unread = new Set(read.catalogues.filter((c) => c.problem).map((c) => c.id));
  const missing = [...marked].filter((key) => !found.has(key) && !unread.has(key.slice(0, key.lastIndexOf("/")))).length;
  if (missing) view.missing_favourites = missing;
  if (read.problem) view.catalogues.unshift({ store: "", title: "Your Debrief settings", problem: read.problem });
  return view;
}

/** What tagging did, in words: the plots changed, and those left out, grouped by why (BRW-21). Nothing when all changed. */
export function describeTagging(reply: TagsReply, asked: number): string | undefined {
  const left = reply.left_out;
  if (!left.length) return asked > 1 ? `Tags changed on ${count(reply.changed.length, "plot")}.` : undefined;
  const reasons = new Map<string, number>();
  for (const l of left) reasons.set(l.reason, (reasons.get(l.reason) ?? 0) + 1);
  const why = [...reasons].map(([reason, n]) => (reasons.size > 1 ? `${reason} (${n})` : reason)).join("; ");
  const changed = reply.changed.length ? `Tags changed on ${count(reply.changed.length, "plot")}. ` : "";
  return `${changed}${count(left.length, "plot")} left out: ${why}`;
}

/** Tags added and removed, as the browser asked (BRW-19): the plots shown again, and what to say, if anything. */
export async function tagPlots(host: BrowserHost, plots: PlotInStore[], add: string[], remove: string[]): Promise<string | undefined> {
  if (!host.serviceReady()) return "Tagging needs Debrief's tool service. Run 'Debrief: Restart tool service'.";
  let said: string | undefined;
  try {
    said = describeTagging(await host.setTags(plots, add, remove), plots.length);
  } catch (error) {
    said = (error as Error).message;
  }
  await host.refreshBrowser();
  return said;
}

/** What renaming or removing a tag did, in words (BRW-22): the plots changed and those left out, and why. */
export function describeRenaming(reply: TagsReply, tag: string, to: string | undefined): string {
  const done = to === undefined ? `Tag ${tag} removed from ${count(reply.changed.length, "plot")}.` : `Tag ${tag} renamed ${to} on ${count(reply.changed.length, "plot")}.`;
  const left = describeTagging({ changed: [], left_out: reply.left_out }, 0);
  return left ? `${done} ${left}` : done;
}

/** A tag renamed, or removed, across the writable catalogues, as the browser asked once the analyst agreed (BRW-22): the plots shown again, and what to say. */
export async function renameTag(host: BrowserHost, tag: string, to: string | undefined): Promise<string> {
  if (!host.serviceReady()) return "Renaming a tag needs Debrief's tool service. Run 'Debrief: Restart tool service'.";
  let said: string;
  try {
    said = describeRenaming(await host.renameTag(tag, to), tag, to);
  } catch (error) {
    said = (error as Error).message;
  }
  await host.refreshBrowser();
  return said;
}

/** A plot marked as a favourite, or not, by its store and item (BRW-23): what to say if it could not be. */
export async function favouritePlot(host: BrowserHost, plot: PlotInStore, on: boolean): Promise<string | undefined> {
  const catalogue = host.catalogues().catalogues.find((c) => c.store === plot.store);
  if (!catalogue?.id) return `${catalogue?.title ?? "That catalogue"} cannot be read, so its plots cannot be favourites.`;
  try {
    await host.setFavourite({ catalogue: catalogue.id, item: plot.item }, on);
  } catch (error) {
    return (error as Error).message;
  }
  await host.refreshBrowser();
  return undefined;
}

/** The store a command was run on: a catalogue's row in the tree, or a store's id given by an agent or a test. */
function storeOf(target: CataloguesNode | { store: string } | string | undefined): string | undefined {
  if (typeof target === "string") return target;
  if (target && "kind" in target && target.kind === "catalogue") return target.catalogue.store;
  if (target && "store" in target) return target.store;
  return undefined;
}

/** The browser's commands, registered by both hosts (BRW-34). */
export function registerBrowser(host: Host, browser: BrowserHost): void {
  registerCommands(host, BROWSER_COMMANDS, {
    browse: () => browser.showBrowser(),
    browseCatalogue: (target?: CataloguesNode | { store: string } | string) => {
      const store = storeOf(target);
      browser.showBrowser(store ? { stores: [store] } : undefined);
    },
  });
}
