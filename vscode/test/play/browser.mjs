// The Plot browser in the playground (docs/plot-browser-srd.md), played as a reader would: every
// plot of the catalogue listed with its period, a plot found by searching, tagged from its details
// (the tag offered again as a suggestion, and kept only while the tab is open, BRW-32), made a
// favourite by its star, then opened from the browser (BRW-09); its map outlines the plots,
// sketches the tracks of the one under the pointer and, switched on, filters to its view. A set
// is chosen with Ctrl-click and Select all, saved as a tag (BRW-25, BRW-28), and that tag renamed
// across the catalogue (BRW-22). A tool is run on the set, on a track named once for every plot
// (BRW-26, BRW-27), its gathered result opening in the results panel, a row's plot opened from it
// (CAP-30). The plot closed, the browser takes the map's place as the home page (BRW-33), until a
// plot is opened from it. Then a trial's runs, imported with their variables, are sorted and filtered
// by them (BRW-43, BRW-44), and the sample barrier trial is imported from Try.
import assert from "node:assert/strict";
import { showPanel } from "./dock.mjs";
import { choose, form } from "./questions.mjs";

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

  // A set: Serial 1 and, Ctrl-clicked, Serial 3; then every plot shown with Select all.
  await row("Serial 1").locator(".brw-c-title").click();
  await row("Serial 3").locator(".brw-c-title").click({ modifiers: ["Control"] });
  assert.equal(await browser.locator(".brw-d-title").innerText(), "2 plots selected");
  await browser.locator(".brw-select-all").click();
  const shown = await browser.locator(".brw-row").count();
  assert.equal(await browser.locator(".brw-row[aria-selected='true']").count(), shown);
  // Saved as a tag: every plot of the set gets it, so the set can be gathered again by choosing it.
  await browser.locator(".brw-details .brw-add").click();
  await browser.locator(".brw-tag-input").fill("Exercise set");
  await browser.locator(".brw-tag-input").press("Enter");
  await browser.locator('.brw-filters [data-tag="Exercise set"]').waitFor({ timeout: 60000 });
  await shot("browser-04-set");
  // Renamed across the catalogue, the panel first saying how many plots it changes.
  await browser.locator('[data-rename="Exercise set"]').click();
  await browser.locator(".brw-rename-input").fill("Gathered");
  assert.match(await browser.locator(".brw-rename-do").innerText(), /^Rename on \d+ plots$/);
  await browser.locator(".brw-rename-do").click();
  await browser.locator('.brw-filters [data-tag="Gathered"]').waitFor({ timeout: 60000 });
  assert.equal(await browser.locator('.brw-filters [data-tag="Exercise set"]').count(), 0);

  // A tool run on the set (BRW-26, BRW-27): a track named once for every plot, then the tool, the
  // ones that change a plot shown with why not; each plot run, the result gathered with a Plot column.
  await row("Serial 1").locator(".brw-c-title").click();
  await row("Serial 2").locator(".brw-c-title").click({ modifiers: ["Control"] });
  await page.mouse.move(0, 0);
  await browser.locator(".brw-details .brw-run-set").click();
  const tracks = form(page, "Run a tool on 2 plots (1 of 2): Tracks");
  await tracks.waitFor({ timeout: 60000 });
  await tracks.getByRole("checkbox").first().check();
  await tracks.getByRole("button", { name: "OK" }).click();
  await choose(page, "Track summary");
  await page.locator(".frame-results").waitFor({ timeout: 60000 });
  const results = page.frameLocator(".frame-results");
  await results.locator("th", { hasText: /^Plot$/ }).first().waitFor({ timeout: 60000 });
  assert.match(await results.locator(".summary").innerText(), /^Track summary ran on \d of 2 plots/);
  assert.match(await browser.locator(".brw-status").innerText(), /^Track summary ran on \d of 2 plots/);
  assert.ok(await browser.locator(".brw-run").isHidden(), "the run's progress goes when it finishes");
  await shot("browser-05-run-on-set");
  // Saved as an item of its own (CAP-26): listed in the browser, marked as a result.
  await results.getByRole("button", { name: "Save to catalogue…" }).click();
  const titled = form(page, "Save result");
  await titled.waitFor({ timeout: 60000 });
  await titled.getByRole("button", { name: "OK" }).click();
  await page.frameLocator(".frame-results").locator(".said", { hasText: /^Saved in / }).waitFor({ timeout: 60000 });
  await browser.locator(".brw-row .brw-result-mark").first().waitFor({ timeout: 60000 });
  await browser.locator("[data-kind='result']").waitFor();
  // A row's plot opened from the result (CAP-30).
  await page.frameLocator(".frame-results").locator("td a.plot-link", { hasText: "Serial 1" }).first().click();
  await page.waitForFunction(() => document.querySelector("#plots")?.value === "serial-1", undefined, { timeout: 60000 });

  // Closed: no plot open, so the browser is in the map's place, as Debrief's home page (BRW-33).
  await page.locator("#close-plot").click();
  await page.locator("main.home #browser").waitFor();
  assert.ok(await page.locator(".frame-map").isHidden(), "the map is out of sight with no plot open");
  assert.equal(await page.locator("#plots").inputValue(), "");
  assert.equal(await browser.locator(".brw-open-mark").count(), 0);
  assert.ok(await page.locator("#close-plot").isDisabled());
  await shot("browser-06-home");
  // A plot opened from it: the map back, the browser in its panel again.
  await row("Serial 3").click();
  await browser.locator(".brw-open-plot").click();
  await page.waitForFunction(() => document.querySelector("#plots")?.value === "serial-3", undefined, { timeout: 60000 });
  await page.locator("#body-browser #browser").waitFor({ state: "attached" });
  assert.ok(await page.locator(".frame-map").isVisible(), "the map is back");
}

// Run variables (BRW-43, BRW-44): a trial's runs imported as a folder, each with its ;;VAR: lines,
// get a column each in the list, sorted by as the others are, plots without them last; the filter
// panel offers each variable's values, values of one combining with OR and variables with AND, each
// value a chip that removes it.
export async function playRunVariables(page, shot) {
  const browser = page.locator("#browser");
  const fix = (m, kn) => `951212 05${m}000.000 NELSON @C 50 20 00.00 N 004 0${7 - m} 00.00 W 090.0 ${kn}.0 0\n`;
  const runs = [
    [4, "box"],
    [8, "box"],
    [12, "drifting"],
    [8, "drifting"],
  ].map(([kn, patrol], i) => ({
    name: `barrier-0${i + 1}.rep`,
    mimeType: "text/plain",
    buffer: Buffer.from(`;;TITLE: Barrier run ${i + 1}\n;;VAR: RED speed=${kn}\n;;VAR: BLUE patrol=${patrol}\n${fix(0, kn)}${fix(1, kn)}`),
  }));
  await showPanel(page, "catalogue");
  await page.locator('#items li[data-key="catalogue:play"] > .row').click({ button: "right" });
  await page.locator(".context-menu [role=menuitem]", { hasText: "Import a folder of runs…" }).click();
  await page.locator("#pick-file").setInputFiles(runs);
  await page.locator(".toast", { hasText: /^Imported 4 runs\./ }).waitFor({ timeout: 60000 });
  // The plot closed, the browser is the home page, as wide as the map was: its panel beside the Tote
  // is narrow enough that the variable columns fold away into the details (BRW-43).
  await page.locator("#close-plot").click();
  await page.locator("main.home #browser").waitFor();
  if (await browser.locator(".brw-clear").isVisible()) await browser.locator(".brw-clear").click();

  // A column for each variable, after the tags and before the timeline.
  const heading = (name) => browser.locator(`.brw-head [data-variable="${name}"]`);
  await heading("RED speed").waitFor({ timeout: 60000 });
  assert.deepEqual(await browser.locator(".brw-head .brw-c-var").allInnerTexts(), ["RED speed", "BLUE patrol"]);
  // Sorted by RED speed: numbers in numeric order (12 after 8), plots without it last; again, the other way.
  await heading("RED speed").click();
  const speeds = () => browser.locator(".brw-row").evaluateAll((rows) => rows.sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top)).map((r) => r.querySelectorAll(".brw-c-var")[0]?.textContent ?? ""));
  assert.deepEqual((await speeds()).slice(0, 5), ["4", "8", "8", "12", ""]);
  await heading("RED speed").click();
  assert.deepEqual((await speeds()).slice(0, 4), ["12", "8", "8", "4"]);
  assert.equal(await browser.locator('.brw-head [aria-sort="descending"]').innerText(), "RED speed ▾");

  // Filtered: values of one variable with OR, variables with AND.
  const value = (name, v) => browser.locator(`.brw-filters [data-variable="${name}"][data-value="${v}"]`);
  await value("RED speed", "8").check();
  await value("RED speed", "12").check();
  await browser.locator(".brw-count", { hasText: /^3 of \d+ plots/ }).waitFor();
  await value("BLUE patrol", "drifting").check();
  await browser.locator(".brw-count", { hasText: /^2 of \d+ plots/ }).waitFor();
  assert.deepEqual(await browser.locator(".brw-chip").allInnerTexts(), ["RED speed: 8 ×", "RED speed: 12 ×", "BLUE patrol: drifting ×"]);
  // The details list the run's variables.
  await browser.locator(".brw-row").first().click();
  await page.mouse.move(0, 0);
  assert.match(await browser.locator(".brw-details").innerText(), /Run variables\s+RED speed: 12\s+BLUE patrol: drifting/);
  await shot("browser-07-run-variables");
  // A chip removes its value alone.
  await browser.locator(".brw-chip", { hasText: "RED speed: 12" }).click();
  await browser.locator(".brw-count", { hasText: /^1 of \d+ plots/ }).waitFor();
  await browser.locator(".brw-clear").click();

  // The sample's barrier trial (DEP-08), from Try: its 24 runs made in the page and imported as a
  // folder of runs, their three variables the browser's columns, those most plots hold first.
  await page.locator("#open-try").click();
  await page.locator("#barrier-trial").click();
  await page.locator(".toast", { hasText: /^Imported 24 runs\./ }).waitFor({ timeout: 120000 });
  await browser.locator('.brw-head [data-variable="RED course"]').waitFor({ timeout: 60000 });
  // Still sorted by RED speed, its heading keeps its arrow.
  assert.deepEqual(await browser.locator(".brw-head .brw-c-var").allInnerTexts(), ["RED speed ▾", "BLUE patrol", "RED course"]);
  await value("BLUE patrol", "box").check();
  await browser.locator(".brw-count", { hasText: /^8 of \d+ plots/ }).waitFor();
  await shot("browser-08-barrier-trial");
  await browser.locator(".brw-clear").click();
}

export const plays = [
  { name: "browser", start: "arranged", cost: 40, play: ({ page, shot }) => playBrowser(page, shot) },
  { name: "browser-variables", after: "browser", cost: 35, play: ({ page, shot }) => playRunVariables(page, shot) },
];
