/**
 * The Plot browser in VS Code (docs/plot-browser-srd.md): an editor tab of its own, Debrief's home
 * page (BRW-33), drawing the same component as the playground's (browsercontrol.ts, BRW-01). The
 * extension reads the catalogues and the analyst's favourites, and makes what the analyst asks
 * (opening a plot, tags, favourites); this page only shows the plots and says what was asked.
 */
import { pageReady, pageShown } from "./timing.js";
import "./browser.css";
import "./browserpage.css";
import { PlotBrowserControl } from "./browsercontrol.js";
import { browserEvents } from "./dispatch.js";
import { host, onMessage } from "./vscode.js";

const root = document.getElementById("root")!;
import "leaflet/dist/leaflet.css";

const control = new PlotBrowserControl(root, browserEvents((m) => host.postMessage(m)), { land: document.body.dataset.land, focus: true });

onMessage((message) => {
  if (message.kind !== "show_plots") return;
  if (message.browser) {
    control.show(message.browser, message.browser_state ?? undefined);
    pageShown(message.browser.plots.length > 0);
  }
  if (message.sketch) control.sketched(message.sketch);
  if (message.set_run) control.running(message.set_run);
  if (message.browser_focus !== undefined && message.browser_focus !== null) control.focused(message.browser_focus);
  if (message.message !== undefined && message.message !== null) control.say(message.message);
});
pageReady();
host.postMessage({ kind: "ready" });
