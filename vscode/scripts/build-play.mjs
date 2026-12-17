// Bundles the playground (vscode/play) into a folder of the site: Debrief's own
// webviews, unchanged, plus the page that hosts them and the Python worker.
// scripts/build_playground.sh adds the wheels and the sample exercise.
import { build } from "esbuild";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { demoPage } from "../play/demo.mjs";
import { withoutThemes } from "./csstrim.mjs";
import { writeMessageValidator } from "./messagevalidator.mjs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "dist/play");
mkdirSync(out, { recursive: true });
const common = { bundle: true, minify: true, sourcemap: false, logLevel: "warning", target: "es2022" };
// One geographiclib in each bundle, this folder's: @debrief/kernel (ts/kernel) is linked from outside
// it with node_modules of its own, so without this a bundle holding both would carry two.
const geographiclib = { "geographiclib-geodesic": path.resolve("node_modules/geographiclib-geodesic") };
// The webview messages' validator, compiled now: the page checks every message as VS Code does, and
// so do the webviews in its frames (PAR-13).
const validator = writeMessageValidator(path.resolve("dist-gen"));

await build({
  ...common,
  entryPoints: {
    map: "webview/map.ts",
    form: "webview/form.tsx",
    annotation: "webview/annotationform.tsx",
    results: "webview/results.tsx",
    bearings: "webview/bearings.ts",
    shim: "play/shim.ts",
    geodesic: "play/geodesic.ts",
  },
  outdir: out,
  platform: "browser",
  format: "iife",
  jsx: "automatic",
  loader: { ".png": "dataurl", ".svg": "dataurl" },
  define: { "process.env.NODE_ENV": '"production"' },
  alias: { ...geographiclib, "debrief-webview-message-validator": validator.file },
  nodePaths: validator.nodePaths,
});
await build({
  ...common,
  entryPoints: { host: "play/host.ts", "python.worker": "play/python.worker.ts" },
  outdir: out,
  platform: "browser",
  format: "esm",
  alias: { ...geographiclib, "debrief-webview-message-validator": validator.file },
  nodePaths: validator.nodePaths,
  external: ["https://*"],
});
for (const file of ["index.html", "geodesic.html", "frame-map.html", "frame-form.html", "frame-annotation.html", "frame-results.html", "frame-bearings.html", "theme.css", "host.css", "dock.css", "play.py"]) {
  cpSync(path.join("play", file), path.join(out, file));
}
// Dockview's own styles (dockview-core, pinned in package.json), served from here like everything else,
// without its own themes: the page has one of its own, from the theme's variables (play/dock.css).
writeFileSync(path.join(out, "dockview.css"), withoutThemes(readFileSync("node_modules/dockview-core/dist/styles/dockview.css", "utf8")));
cpSync("webview/timecontrol.css", path.join(out, "timecontrol.css"));
cpSync("webview/tote.css", path.join(out, "tote.css"));
cpSync("webview/timeline.css", path.join(out, "timeline.css"));
cpSync("webview/coverage.css", path.join(out, "coverage.css"));
cpSync("webview/browser.css", path.join(out, "browser.css"));
// Leaflet's own styles, for the Plot browser's map on the page itself (the plot map has them in its frame).
cpSync("node_modules/leaflet/dist/leaflet.css", path.join(out, "leaflet.css"));
cpSync("webview/tma.css", path.join(out, "tma.css"));
cpSync("media/land.geojson", path.join(out, "land.geojson"));
// The walkthroughs' pictures, the same as VS Code's Get Started page shows (CAP-25).
cpSync("media/walkthroughs", path.join(out, "walkthroughs"), { recursive: true });
// The web demo, full screen at /demo/ beside the playground (DEP-06).
const demo = path.join(out, "..", "demo");
mkdirSync(demo, { recursive: true });
writeFileSync(path.join(demo, "index.html"), demoPage(readFileSync(path.join("play", "index.html"), "utf8"), `../${path.basename(out)}/`));
console.log(`Playground bundled into ${out}, and the web demo into ${demo}`);
