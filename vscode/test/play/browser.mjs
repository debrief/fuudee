// The Plot browser in the playground (docs/plot-browser-srd.md), played as a reader would: every
// plot of the catalogue listed with its period, a plot found by searching, tagged from its details
// (the tag offered again as a suggestion, and kept only while the tab is open, BRW-32), made a
// favourite by its star, then opened from the browser (BRW-09); its map outlines the plots,
// sketches the tracks of the one under the pointer and, switched on, filters to its view.
import assert from "node:assert/strict";
import { showPanel } from "./dock.mjs";

export async function playBrowser(page, shot) {
  const browser = page.locator("#browser");
  const row = (title) => browser.locator(".brw-row", { has: page.locator(".brw-title", { hasText: new RegExp(`${title}$`) }) });
  await showPanel(page, "browser");
  await row("Serial 1").waitFor({ timeout: 60000 });
  // The web demo's words for where tags and favourites go.
  assert.match(await browser.locator(".brw-notes").innerText(), /last only while this tab is open/);
  assert.match(await browser.locator(".brw-count").innerText(), /\d+ plots?/);

  // Found by searching: only the plots whose title, platforms or tags match; none, and it says so.
  await browser.locator(".brw-search").fill("no such plot");
  await browser.locator(".brw-empty", { hasText: "No plot matches these filters: Search: no such plot." }).waitFor();
  assert.match(await browser.locator(".brw-count").innerText(), /^0 of \d+ plots/);
  await browser.locator(".brw-clear").click();
  await row("Serial 1").waitFor();

  // Tagged from its details: + Add tag, typed, Enter.
  await row("Serial 1").click();
  assert.equal(await browser.locator(".brw-d-title").innerText(), "Serial 1");
  // The pointer moved off the list first: brought into view, the button's column scrolls the map
  // under it, and the details would follow a plot hovered there.
  await page.mouse.move(0, 0);
  await browser.locator(".brw-add").click();
  await browser.locator(".brw-tag-input").fill("Trial K");
  await browser.locator(".brw-tag-input").press("Enter");
  await row("Serial 1").locator(".brw-tag", { hasText: "Trial K" }).waitFor({ state: "attached", timeout: 60000 });
  // (Attached, not visible: a narrow panel folds the Tags column away; the details show it.)
  await browser.locator(".brw-details .brw-tag", { hasText: "Trial K" }).waitFor();
  assert.match(await browser.locator(".brw-details").innerText(), /Tags last changed by you, in the browser/);
  await shot("browser-01-tagged");

  // The tag is offered again on another plot.
  await row("Serial 2").click();
  await browser.locator(".brw-add").click();
  await browser.locator(".brw-suggestion", { hasText: "Trial K" }).waitFor();
  await browser.locator(".brw-tag-input").press("Escape");

  // A favourite by its star, said in words as well as by the star.
  const star = row("Serial 2").locator(".brw-star");
  await star.click();
  await page.waitForFunction(() => [...document.querySelectorAll("#browser .brw-row")].some((r) => r.textContent.includes("Serial 2") && r.querySelector(".brw-star")?.getAttribute("aria-pressed") === "true"));

  // Opened from the browser: the plot is the one open, and marked so.
  await row("Serial 2").click();
  await browser.locator(".brw-open-plot").click();
  await page.waitForFunction(() => document.querySelector("#plots")?.value === "serial-2", undefined, { timeout: 60000 });
  await row("Serial 2").locator(".brw-open-mark").waitFor();
  await shot("browser-02-opened");

  // The map (BRW-07, BRW-13): an outline a plot, and the tracks of the plot under the pointer,
  // read by Python from its plot file.
  assert.ok((await browser.locator(".brw-map path.brw-outline").count()) >= 4, "the serials outlined");
  await row("Serial 3").hover();
  await browser.locator(".brw-map path.brw-sketch").first().waitFor({ timeout: 30000 });
  // Filter to map view: the view becomes the area filter, said by a chip that turns it off.
  await browser.locator(".brw-map-filter").check();
  await browser.locator('.brw-chip[data-chip="area"]').waitFor();
  assert.ok(await browser.locator(".brw-map-box.brw-map-filtering").count());
  await shot("browser-03-map");
  await browser.locator('.brw-chip[data-chip="area"]').click();
  assert.equal(await browser.locator(".brw-map-filter").isChecked(), false);
}

export const plays = [{ name: "browser", start: "arranged", cost: 30, play: ({ page, shot }) => playBrowser(page, shot) }];
