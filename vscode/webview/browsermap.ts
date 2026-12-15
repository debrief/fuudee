/**
 * The Plot browser's map (docs/plot-browser-srd.md, BRW-05, BRW-07, BRW-13): each plot shown in the
 * list drawn as the outline of its STAC bounding box, never from its plot file (BRW-15); the plot
 * under the pointer or selected also as a sketch of its tracks, read from its plot file by the host
 * and kept (BRW-30). It pans and zooms; with Filter to map view on, its view is the area filter.
 *
 * Host-neutral, as the rest of the browser: the land is the same reference map as the plot map's,
 * from the URL each host gives. Colours from the theme, through CSS classes (CON-06).
 */
import L from "leaflet";
import type { BrowserArea, BrowserPlot, PlotSketch } from "@debrief/schemas";
import { DATA_COLOURS } from "./palette.js";
import { plotKey } from "./browserlogic.js";

export interface BrowserMapHost {
  /** A plot's outline was chosen: select it, as its row would be. */
  select(key: string): void;
  /** The pointer is over a plot's outline, or none. */
  hover(key: string | undefined): void;
  /** The map's view moved, by the analyst or Show every plot. */
  moved(area: BrowserArea): void;
}

/** An outline's corners, with one crossing the antimeridian (west > east) carried on east of 180°. */
function boundsOf(bbox: readonly number[]): L.LatLngBoundsExpression | undefined {
  if (bbox.length < 4) return undefined;
  const [west, south, east, north] = bbox.length >= 6 ? [bbox[0], bbox[1], bbox[3], bbox[4]] : bbox;
  return [
    [south, west],
    [north, east < west ? east + 360 : east],
  ];
}

/** The map's view as the area filter: degrees, the longitudes as Leaflet gives them (they may pass ±180). */
export function areaOf(bounds: L.LatLngBounds): BrowserArea {
  return { west: bounds.getWest(), south: Math.max(-90, bounds.getSouth()), east: bounds.getEast(), north: Math.min(90, bounds.getNorth()) };
}

export class BrowserMap {
  private readonly map: L.Map;
  private readonly outlines = L.layerGroup();
  private readonly sketchLayer = L.layerGroup();
  private readonly drawn = new Map<string, L.Rectangle>();
  private plots: readonly BrowserPlot[] = [];
  private fitted = false;
  /** Moves the code made (fitting the view), told apart from the analyst's. */
  private quiet = false;

  constructor(
    private readonly element: HTMLElement,
    land: string | undefined,
    private readonly host: BrowserMapHost,
  ) {
    this.map = L.map(element, { zoomControl: true, attributionControl: false, worldCopyJump: true, zoomSnap: 0.25, zoomDelta: 0.5, minZoom: 1 });
    this.map.setView([30, 0], 1);
    this.outlines.addTo(this.map);
    this.sketchLayer.addTo(this.map);
    // Show every plot, under + and − (BRW-13).
    const Every = L.Control.extend({
      onAdd: () => {
        const bar = L.DomUtil.create("div", "leaflet-bar brw-every");
        const link = L.DomUtil.create("a", "", bar);
        link.href = "#";
        link.setAttribute("role", "button");
        link.title = "Show every plot";
        link.setAttribute("aria-label", "Show every plot");
        link.textContent = "⤢";
        L.DomEvent.disableClickPropagation(bar);
        L.DomEvent.on(link, "click", (event) => {
          L.DomEvent.preventDefault(event);
          this.showEvery();
        });
        return bar;
      },
    });
    new Every({ position: "topleft" }).addTo(this.map);
    this.map.on("moveend", () => {
      if (!this.quiet) this.host.moved(this.area);
    });
    if (land) {
      fetch(land)
        .then((response) => response.json())
        .then((geojson) => {
          L.geoJSON(geojson, { interactive: false, style: { color: DATA_COLOURS.land, weight: 0.6, fillColor: DATA_COLOURS.land, fillOpacity: 0.35 } }).addTo(this.map).bringToBack();
        })
        .catch(() => undefined); // the outlines stand without the land
    }
    // The map's size follows its place in the layout (a folded filter panel, a narrower pane).
    new ResizeObserver(() => this.map.invalidateSize()).observe(element);
  }

  /** The view now, as the area filter. */
  get area(): BrowserArea {
    return areaOf(this.map.getBounds());
  }

  /** Outlined on the map now, by plot key: for tests. */
  get outlined(): string[] {
    return [...this.drawn.keys()];
  }

  /** The plots the list shows: their outlines, the larger beneath so a small one can be pointed at (BRW-05). */
  show(plots: readonly BrowserPlot[], selected: string | undefined, hovered: string | undefined, open: string | undefined): void {
    this.plots = plots;
    this.outlines.clearLayers();
    this.drawn.clear();
    const size = (p: BrowserPlot) => (p.bbox && p.bbox.length >= 4 ? Math.abs((p.bbox[2] - p.bbox[0]) * (p.bbox[3] - p.bbox[1])) : 0);
    for (const plot of [...plots].sort((a, b) => size(b) - size(a))) {
      const bounds = plot.bbox && boundsOf(plot.bbox);
      if (!bounds) continue;
      const key = plotKey(plot);
      const outline = L.rectangle(bounds, { className: "brw-outline", weight: 1.5, fill: true, fillOpacity: 0.06 });
      outline.bindTooltip(plot.title, { sticky: true, className: "brw-map-tip" });
      outline.on("click", () => this.host.select(key));
      outline.on("mouseover", () => this.host.hover(key));
      outline.on("mouseout", () => this.host.hover(undefined));
      outline.addTo(this.outlines);
      this.drawn.set(key, outline);
    }
    this.mark(selected, hovered, open);
    if (!this.fitted && this.drawn.size) {
      this.fitted = true;
      this.showEvery();
    }
  }

  /** The selected, hovered and open plots' outlines marked, by class (a heavier line; never colour alone). */
  mark(selected: string | undefined, hovered: string | undefined, open: string | undefined): void {
    for (const [key, outline] of this.drawn) {
      const path = outline.getElement();
      if (!path) continue;
      path.classList.toggle("brw-outline-selected", key === selected);
      path.classList.toggle("brw-outline-hovered", key === hovered);
      path.classList.toggle("brw-outline-open", key === open);
      if (key === selected || key === hovered) outline.bringToFront();
    }
  }

  /** A plot's tracks, simplified, or none. */
  sketch(sketch: PlotSketch | undefined): void {
    this.sketchLayer.clearLayers();
    if (!sketch) return;
    for (const track of sketch.tracks) {
      const points: L.LatLngExpression[] = [];
      for (let i = 0; i + 1 < track.points.length; i += 2) points.push([track.points[i + 1], track.points[i]]);
      if (points.length === 1) L.circleMarker(points[0], { className: "brw-sketch brw-sketch-point", radius: 3, interactive: false }).addTo(this.sketchLayer);
      else L.polyline(points, { className: "brw-sketch", weight: 2, interactive: false }).bindTooltip(track.name, { permanent: false }).addTo(this.sketchLayer);
    }
  }

  /** Fit the view to every plot shown (BRW-13): told to the host as any move is. */
  showEvery(): void {
    const all = [...this.drawn.values()].map((r) => r.getBounds());
    if (!all.length) return;
    const bounds = all.reduce((a, b) => a.extend(b), L.latLngBounds(all[0].getSouthWest(), all[0].getNorthEast()));
    this.map.fitBounds(bounds, { padding: [16, 16], maxZoom: 9, animate: false });
  }

  /** Fit without telling the host: a view restored, not moved by the analyst. */
  fitQuietly(area: BrowserArea): void {
    this.quiet = true;
    this.map.fitBounds(
      [
        [area.south, area.west],
        [area.north, area.east],
      ],
      { animate: false },
    );
    this.fitted = true;
    this.quiet = false;
  }

  /** The map's place changed size or was unfolded. */
  resized(): void {
    this.map.invalidateSize();
  }

  /** How many plots are shown with no outline. */
  get unmapped(): number {
    return this.plots.length - this.drawn.size;
  }
}
