// The playground's sample catalogue read without Python (play/samplecatalogue.ts): what the
// Catalogues tree and the Plot browser list when WebAssembly is turned off.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readSampleCatalogue, readSamplePlot } from "../../play/samplecatalogue.js";

const repo = path.resolve(__dirname, "../../..");
const item = (id: string, over: Record<string, unknown> = {}) => ({
  ...JSON.parse(readFileSync(path.join(repo, "schemas/fixtures/stac_item/valid/item-with-tags.json"), "utf8")),
  id,
  ...over,
});

function files(map: Record<string, unknown>) {
  const asked: string[] = [];
  const fetchJson = async (p: string) => {
    asked.push(p);
    if (!(p in map)) throw new Error(`${p}: 404`);
    return map[p];
  };
  return { asked, fetchJson };
}

const catalog = {
  type: "Catalog",
  id: "debrief-sample",
  title: "Debrief sample exercise",
  links: [
    { rel: "root", href: "./catalog.json" },
    { rel: "child", href: "./serial-1/serial-1.json" },
    { rel: "child", href: "./serial-2/serial-2.json" },
    { rel: "child", href: "./gone/gone.json" },
  ],
};

describe("the sample catalogue without Python", () => {
  it("lists the items the catalogue's child links name, summarised as VS Code's reader summarises them", async () => {
    const { asked, fetchJson } = files({
      "sample/catalog.json": catalog,
      "sample/serial-1/serial-1.json": item("serial-1"),
      "sample/serial-2/serial-2.json": item("serial-2", { properties: { ...item("x").properties, title: "Serial 2", "debrief:tags": [] } }),
    });
    const read = await readSampleCatalogue(fetchJson);
    expect(read.id).toBe("debrief-sample");
    expect(read.title).toBe("Debrief sample exercise");
    expect(read.plots.map((p) => p.id)).toEqual(["serial-1", "serial-2"]);
    expect(read.plots[0]).toMatchObject({ tags: ["Trial K", "run 3"], platforms: ["NELSON"] });
    expect(read.plots[1].title).toBe("Serial 2");
    expect(read.unread).toBe(1);
    expect(asked).toContain("sample/serial-1/serial-1.json"); // hrefs resolved from the catalogue's folder
  });

  it("refuses a link that leads outside the sample, and fails when the catalogue itself cannot be read", async () => {
    const { fetchJson } = files({ "sample/catalog.json": { id: "x", links: [{ rel: "child", href: "../../secret.json" }] } });
    await expect(readSampleCatalogue(fetchJson)).rejects.toThrow("leads outside the sample");
    await expect(readSampleCatalogue(files({}).fetchJson)).rejects.toThrow("sample/catalog.json: 404");
  });

  it("reads a plot from its item's plot asset", async () => {
    const stac = item("serial-1", { assets: { plot: { href: "./plot.geojson", roles: ["data"] } } });
    const { fetchJson } = files({ "sample/serial-1/serial-1.json": stac, "sample/serial-1/plot.geojson": { type: "FeatureCollection", features: [{ id: "a" }] } });
    const read = await readSamplePlot(fetchJson, "serial-1");
    expect(read.item.id).toBe("serial-1");
    expect(read.plot.features).toHaveLength(1);
    const bare = files({ "sample/serial-9/serial-9.json": item("serial-9", { assets: {} }) });
    await expect(readSamplePlot(bare.fetchJson, "serial-9")).rejects.toThrow("serial-9 has no plot");
  });
});
