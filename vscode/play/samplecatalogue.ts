// The sample catalogue read from the site's own files, without Python: what the Catalogues tree
// and the Plot browser list when WebAssembly is turned off or Python could not be downloaded.
// Read-only: Python stays the one place a catalogue is written and a tool is run
// (docs/notes/plot-browser.md, "Without Python in the playground").
import type { StacItem } from "@debrief/schemas";
import { summariseItem, type PlotSummary } from "../webview/panels/catalogues.js";

/** The catalogue as the playground lists it. */
export interface SampleCatalogue {
  id: string;
  title: string;
  plots: PlotSummary[];
}

type Fetch = (path: string) => Promise<unknown>;

interface CatalogFile {
  id: string;
  title?: string;
  links?: { rel: string; href: string }[];
}

/** Where a relative href leads, from the folder of the file holding it; one leaving the sample is refused. */
function resolved(from: string, href: string): string {
  const parts = from.split("/").slice(0, -1);
  for (const part of href.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (!parts.length) throw new Error(`${href} leads outside the sample`);
      parts.pop();
    } else parts.push(part);
  }
  return parts.join("/");
}

/**
 * The sample's catalogue and each of its items, by the catalogue's child links, as STAC reads them,
 * each item summarised as VS Code's reader summarises it (summariseItem). An item that cannot be
 * read is left out, and counted.
 */
export async function readSampleCatalogue(fetchJson: Fetch, root = "sample"): Promise<SampleCatalogue & { unread: number }> {
  const catalogFile = `${root}/catalog.json`;
  const catalog = (await fetchJson(catalogFile)) as CatalogFile;
  const children = (catalog.links ?? []).filter((l) => l.rel === "child").map((l) => resolved(catalogFile, l.href));
  const items = await Promise.all(children.map((path) => fetchJson(path).then((item) => item as StacItem, () => undefined)));
  const read = items.filter((item): item is StacItem => !!item?.id && !!item.properties);
  return { id: catalog.id, title: catalog.title ?? catalog.id, plots: read.map(summariseItem), unread: items.length - read.length };
}

/** A sample item's plot file, from its plot asset, for its sketch or to show it read-only. */
export async function readSamplePlot(fetchJson: Fetch, item: string, root = "sample"): Promise<{ item: StacItem; plot: { features: unknown[]; history?: unknown } }> {
  const itemFile = `${root}/${item}/${item}.json`;
  const stac = (await fetchJson(itemFile)) as StacItem;
  const asset = stac.assets?.plot;
  if (!asset) throw new Error(`${item} has no plot`);
  const plot = (await fetchJson(resolved(itemFile, asset.href))) as { features: unknown[]; history?: unknown };
  return { item: stac, plot };
}

/** fetch, as JSON, saying the file and the answer when it fails. */
export const fetchJson: Fetch = async (path) => {
  const answer = await fetch(path);
  if (!answer.ok) throw new Error(`${path}: ${answer.status}`);
  return answer.json();
};
