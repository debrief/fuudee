// Onboarding (CAP-25, NFR-09, OUT-05) and the web demo (DEP-06, DEP-07), played as a reader would.
//
// playTours: each of the five walkthroughs, start to finish, by doing what each step asks with
// the pointer and the keyboard. Each step must tick itself off from what was done, and only on
// the walkthrough's own copy, in the walkthrough shown (panel review, 17 Oct 2026): the same
// thing done to another plot, a stretch for a shear, one track selected, Coverage before the log,
// ticks nothing; a step's button opens the walkthrough's copy first, and refuses before there is
// one; starting again unticks the steps and makes one fresh copy, however often it is pressed.
// Serial 1 itself gains no step.
//
// speedRun: the onboarding trial's tasks (docs/notes/onboarding-trial.md), in the playground
// only, not VS Code: import a REP file and a legacy .dpf plot, tidy a track, annotate, and export
// a figure traced back to its plot. Counts what the test does (each click, key and field filled
// in) and the time, and fails if the tasks come to ask much more; the trial with analysts is the
// product owner's to run.
//
// playDemo: the web demo at /demo/, full screen: every panel, the walkthroughs open, the sample
// serials by default, its Content-Security-Policy. Files of the reader's own (a REP file, a Word
// narrative, an exported image found again) are read in the browser only: no request carries
// them or sends anything, no WebSocket opens, even after the tab closes; and nothing derived from
// them is kept, in any of the browser's stores, after the tab closes (product owner and panel
// review, 17 Oct 2026).
import assert from "node:assert/strict";
import { fromMenu, onSelection, fromToolbar } from "./menus.mjs";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { CSP } from "../../play/csp.mjs";
import { DOCKED_PANELS, frames, layoutOf, mapPlaced, resizeTo, showPanel } from "./dock.mjs";
import { acceptAll, choose, exportMap, findSource, form } from "./questions.mjs";

const ready = (page) => page.waitForFunction(() => document.getElementById("status")?.textContent?.startsWith("Ready"), null, { timeout: 240000 });
const events = (page) => page.evaluate(() => window.debriefTours().events);
/** The step's event was sent; if not, what the page said meanwhile, to see why. */
const done = (page, event) =>
  page.waitForFunction((e) => window.debriefTours().events.includes(e), event, { timeout: 90000 }).catch(async (error) => {
    const said = await page.evaluate(() => [document.getElementById("status")?.textContent, ...[...document.querySelectorAll("#toasts .toast")].map((t) => t.textContent), JSON.stringify(window.debriefTours())]);
    throw new Error(`${event} was not done. The page said: ${said.join(" | ")}. ${error.message}`);
  });
/** Not ticked, after giving it the time a tick would take. */
const notDone = async (page, event, why) => {
  await page.waitForTimeout(600);
  assert.ok(!(await events(page)).includes(event), why);
};
const stepRow = (page, index) => page.locator("#tour .tour-step").nth(index);
/** A step's own button, in its body (open once it is the step to do next). */
const go = (page, index) => stepRow(page, index).locator(".tour-body > button");
/** A step's button, its step opened first if it is closed (a step done closes). */
async function press(page, index) {
  if ((await stepRow(page, index).locator(".tour-head").getAttribute("aria-expanded")) === "false") await stepRow(page, index).locator(".tour-head").click();
  await go(page, index).click();
}
const stepAdded = (page, count) => page.waitForFunction((c) => document.querySelectorAll("#history li").length > c, count, { timeout: 60000 });
const steps = (page) => page.locator("#history li").count();
/** How many steps a plot's history has, read from Python, whatever plot is open. */
const stepsOf = (page, item) => page.evaluate((i) => window.debriefStepsOf(i), item);
const copiesTitled = async (page, title) => (await page.locator("#plots option").allInnerTexts()).filter((t) => t === title).length;

/** The step is ticked, and says so to a screen reader. */
async function ticked(page, index, title) {
  const row = stepRow(page, index);
  await page.waitForFunction((i) => document.querySelectorAll("#tour .tour-step")[i]?.classList.contains("done"), index, { timeout: 30000 });
  assert.match(await row.locator(".tour-head").innerText(), new RegExp(`${title}`));
  assert.equal(await row.locator(".visually-hidden").innerText(), ", done");
  assert.equal(await row.locator(".tour-mark").innerText(), "✓");
}

/** How wide the map is, in pixels. */
const mapWidth = async (page) => (await page.locator(".frame-map").boundingBox()).width;
/** Wholly in sight in the walkthroughs' panel, docked on the right, not scrolled away in it or off the screen. */
const inSight = (locator) =>
  locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const g = document.getElementById("panel-tour").closest(".dock-panel").getBoundingClientRect();
    return r.height > 0 && r.top >= Math.max(0, g.top) - 1 && r.bottom <= Math.min(innerHeight, g.bottom) + 1 && r.left >= g.left - 1 && r.right <= g.right + 1;
  });
/** The page itself scrolls sideways. */
const pageSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);

/** Docked: the page fills the window from 900 px wide (dock.ts). */
const isDocked = (page) => page.evaluate(() => document.body.classList.contains("docked"));

/**
 * The window resized, once the layout has followed: docked from 900 px wide, the side column
 * narrower (dock.ts; product owner, 23 Oct 2026). A media query's change arrives after the resize.
 */
export const resize = resizeTo;

/**
 * Docked, the walkthroughs are a tab in the right-hand group, in front from the start, the map left
 * of them (product owner, 23 Oct 2026); the panels on the left start with the time controller.
 */
async function rightColumn(page) {
  const groups = (await layoutOf(page)).groups;
  const tour = groups.find((g) => g.panels.includes("panel-tour"));
  assert.equal(tour?.place, "right", "the walkthroughs in the right-hand group");
  assert.equal(tour.active, "panel-tour", "in front");
  assert.equal(groups.find((g) => g.place === "left")?.panels[0], "panel-time", "the left-hand panels start with the time controller");
  await mapPlaced(page);
  const map = await page.locator("#main").boundingBox();
  const panel = await page.locator(".dock-panel", { has: page.locator("#panel-tour") }).boundingBox();
  assert.ok(panel.x >= map.x + map.width - 1, "right of the map");
  assert.ok(Math.abs(panel.x + panel.width - (page.viewportSize()?.width ?? 0)) <= 1, "at the right edge of the window");
}

/** The walkthroughs' panel in view: its tab in front, docked; unfolded, narrow. */
const openTours = (page) => showPanel(page, "tour");

/**
 * Open on first load, wherever the panel is (product owner, 22 Oct 2026, superseding 17 Oct's
 * folded outside the web demo): docked, the right-hand group's tab in front; narrow, first in the side column.
 */
export async function openOnFirstLoad(page, where) {
  await page.locator("#panel-tour").waitFor({ state: "attached" });
  await page.waitForFunction(() => !!window.debriefLayout);
  if (await isDocked(page)) {
    await rightColumn(page);
  } else {
    assert.equal(await page.locator("#panel-tour button.fold").getAttribute("aria-expanded"), "true", `${where}: the walkthroughs open on first load`);
    assert.equal(await page.locator("#side > section:not([hidden])").first().getAttribute("id"), "panel-tour", `${where}: first in the side column`);
  }
  assert.equal(await page.locator("#body-tour").isVisible(), true, `${where}: their steps in sight`);
}

/** A colour as the browser computes it (rgb(), rgba() or color(srgb ...)), as [r, g, b, a] in 0 to 255 and 0 to 1. */
function rgba(text) {
  const srgb = text.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/);
  if (srgb) return [Number(srgb[1]) * 255, Number(srgb[2]) * 255, Number(srgb[3]) * 255, srgb[4] === undefined ? 1 : Number(srgb[4])];
  const rgb = text.match(/^rgba?\(([\d.]+),? ([\d.]+),? ([\d.]+)(?:,? \/? ?([\d.]+))?\)$/);
  assert.ok(rgb, `a colour: ${text}`);
  return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), rgb[4] === undefined ? 1 : Number(rgb[4])];
}
const over = ([r, g, b, a], [R, G, B]) => [r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a), 1];
const luminance = (c) => {
  const [r, g, b] = c.slice(0, 3).map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG's contrast ratio between two opaque colours. */
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const near = (a, b, by = 2) => a.slice(0, 3).every((v, i) => Math.abs(v - b[i]) <= by);

/**
 * The guidance accent (style guide, Theme; product owner, 22 Oct 2026): the theme's link colour
 * (--vscode-textLink-foreground) as a 3 px edge on the panel, a heading bar tinted with it, the
 * steps' numbers in it and the next step's a disc of it; folded, the tab carries it too. Docked,
 * the panel's tab is its heading, and carries the tint and an edge of the accent (product owner,
 * 23 Oct 2026). Its heading or tab and step text keep WCAG AA contrast, 4.5:1, on the theme given.
 * Returns the ratios.
 */
export async function guidanceAccent(page, scheme) {
  await page.locator("#tour .tour-step.next .tour-mark").waitFor();
  const read = () =>
    page.evaluate(() => {
      const css = (el, prop) => getComputedStyle(el).getPropertyValue(prop);
      const probe = document.createElement("span");
      probe.style.color = "var(--vscode-textLink-foreground)";
      probe.style.backgroundColor = "var(--vscode-sideBar-background)";
      document.body.append(probe);
      const theme = { accent: css(probe, "color"), sideBar: css(probe, "background-color") };
      probe.remove();
      /** The colours behind an element, nearest first, until an opaque one. */
      const behind = (el) => {
        const layers = [];
        for (let at = el; at; at = at.parentElement) {
          const bg = css(at, "background-color");
          if (bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") layers.push(bg);
        }
        return layers;
      };
      const panel = document.getElementById("panel-tour");
      const docked = document.body.classList.contains("docked");
      // Docked, the heading is the panel's tab.
      const heading = docked ? document.querySelector('.dv-tab[data-panel="panel-tour"]') : panel.querySelector(":scope > h2");
      const text = (el) => ({ color: css(el, "color"), behind: behind(el), what: el.className || el.tagName });
      return {
        theme,
        light: document.documentElement.classList.contains("light"),
        folded: !docked && panel.classList.contains("folded"),
        docked,
        tabEdge: docked ? css(heading, "box-shadow") : "",
        edge: { width: css(panel, "border-left-width"), colour: css(panel, "border-left-color"), style: css(panel, "border-left-style") },
        bar: css(heading, "background-color"),
        tab: css(panel, "background-color"),
        texts: panel.classList.contains("folded")
          ? [text(heading.querySelector("button.fold"))]
          : [
              text(docked ? heading.querySelector(".dv-default-tab-content") : heading.querySelector("button.fold")),
              ...[...panel.querySelectorAll(".tour-title, .tour-summary, .tour-step:not(.done) .tour-mark, .tour-body:not([hidden]) p")].map(text),
            ],
        marks: [...panel.querySelectorAll(".tour-step:not(.done):not(.next) .tour-mark")].map((m) => ({ color: css(m, "color"), border: css(m, "border-top-color") })),
        next: (() => {
          const m = panel.querySelector(".tour-step.next .tour-mark");
          return { color: css(m, "color"), bg: css(m, "background-color") };
        })(),
      };
    });
  const ratios = [];
  const check = async (folded) => {
    const got = await read();
    assert.equal(got.light, scheme === "light", `the playground's ${scheme} theme`);
    assert.equal(got.folded, folded);
    const accent = rgba(got.theme.accent);
    const sideBar = rgba(got.theme.sideBar);
    const tint = [0.14 * accent[0] + 0.86 * sideBar[0], 0.14 * accent[1] + 0.86 * sideBar[1], 0.14 * accent[2] + 0.86 * sideBar[2]];
    assert.ok(!near(accent, sideBar, 10), `${scheme}: the accent stands apart from the panel's background`);
    // The edge: 3 px of the theme's link colour, folded or open.
    assert.equal(got.edge.width, "3px", `${scheme}: a 3 px edge`);
    assert.equal(got.edge.style, "solid");
    assert.ok(near(rgba(got.edge.colour), accent), `${scheme}: the edge in the accent (${got.edge.colour}, ${got.theme.accent})`);
    assert.ok(near(rgba(got.bar), tint), `${scheme}: the ${got.docked ? "tab" : "heading bar"} tinted with the accent (${got.bar})`);
    if (got.docked) {
      // As the browser writes it: the colour, then "3px 0px 0px 0px inset".
      assert.match(got.tabEdge, /3px 0px 0px 0px inset/, `${scheme}: the tab's 3 px edge`);
      assert.ok(near(rgba(got.tabEdge.match(/^(rgba?\([^)]*\)|color\([^)]*\))/)[1]), accent), `${scheme}: the tab's edge in the accent (${got.tabEdge})`);
    }
    if (!folded) {
      for (const mark of got.marks) assert.ok(near(rgba(mark.color), accent) && near(rgba(mark.border), accent), `${scheme}: a step's number in the accent`);
      assert.ok(got.marks.length >= 3, "the steps to come are numbered");
      assert.ok(near(rgba(got.next.bg), accent), `${scheme}: the next step's marker a disc of the accent`);
      assert.ok(near(rgba(got.next.color), sideBar), `${scheme}: its number the panel's background`);
    }
    for (const t of got.texts) {
      const back = t.behind.reverse().reduce((under, layer) => over(rgba(layer), under), [0, 0, 0, 1]);
      const fore = over(rgba(t.color), back);
      const ratio = contrast(fore, back);
      ratios.push(ratio);
      assert.ok(ratio >= 4.5, `${scheme}${folded ? ", folded" : ""}: ${t.what} at ${ratio.toFixed(2)}:1, under WCAG AA's 4.5:1 (${t.color} on ${t.behind.join(" over ")})`);
    }
  };
  // Docked, tabs replace folding: in front, the panel is open.
  if (await isDocked(page)) {
    await openTours(page);
    await check(false);
    return { least: Math.min(...ratios), count: ratios.length };
  }
  const fold = page.locator("#panel-tour button.fold");
  const wasOpen = (await fold.getAttribute("aria-expanded")) === "true";
  if (!wasOpen) await fold.click();
  await check(false);
  await fold.click();
  await check(true);
  await fold.click();
  return { least: Math.min(...ratios), count: ratios.length };
}

/** The first hour post's demo, which includes the walkthroughs: open when it starts, accented. */
export async function playTourInThePost(browser, siteUrl, shot) {
  const post = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
  const errors = [];
  post.on("pageerror", (e) => errors.push(String(e)));
  await post.goto(`${siteUrl}/blog/2026/10/22/first-hour/`);
  const demo = post.locator(".debrief-demo").first();
  assert.match(await demo.getAttribute("data-demo"), /panels=tour/, "the post's demo includes the walkthroughs");
  await demo.getByRole("button", { name: "Start the demo" }).click();
  const frame = post.frameLocator(".debrief-demo-frame");
  await frame.locator("#body-tour").waitFor({ timeout: 60000 });
  // The post's column is narrower than 900 px: the side column, as before (product owner, 23 Oct 2026).
  assert.equal(await frame.locator("body.docked").count(), 0, "the post's demo is not docked");
  assert.equal(await frame.locator("#panel-tour button.fold").getAttribute("aria-expanded"), "true", "in the post's demo the walkthroughs open on first load");
  assert.equal(await frame.locator("#body-tour").isVisible(), true);
  assert.equal(await frame.locator("#side > section:not([hidden])").first().getAttribute("id"), "panel-tour", "first in the demo's side column");
  assert.equal(await frame.locator("#panel-tour").evaluate((p) => getComputedStyle(p).borderLeftWidth), "3px", "with the accent's edge");
  await frame.locator("#status", { hasText: "Ready" }).waitFor({ timeout: 240000 });
  await demo.scrollIntoViewIfNeeded();
  await shot("accent-03-in-the-post", post);
  assert.deepEqual(errors, []);
  await post.close();
}

/** Start a walkthrough: chosen in the panel, its first step's button makes and opens the copy. */
async function startTour(page, tour) {
  await openTours(page);
  await page.selectOption("#tour-pick", tour);
  await go(page, 0).click();
  await done(page, `${tour}Opened`);
  assert.equal(await page.locator("#plots").inputValue(), `serial-1-${tour}`);
  await ticked(page, 0, "Open a copy of serial 1");
  await showPanel(page, "outline"); // in front, whatever the walkthrough before brought forward
}

/**
 * What comes after a walkthrough (product owner, 23 Oct 2026). Before its steps are done, a quiet
 * link skips to the next; once they are, a button in the accent offers it, the keyboard on it and
 * the status line saying so; after the last walkthrough, that all are done, and a link to start again.
 */
async function nextOffered(page, title) {
  const ahead = page.locator("#tour .tour-ahead");
  const next = ahead.locator("button.tour-next");
  await next.waitFor({ timeout: 30000 });
  assert.equal(await next.innerText(), `Next walkthrough: ${title}`);
  assert.equal(await ahead.locator(".tour-skip").count(), 0, "done, the quiet link gives way to the button");
  assert.match(await ahead.locator(".tour-complete").innerText(), /: done\. Every step is ticked\./);
  await page.waitForFunction(() => document.activeElement?.classList.contains("tour-next"), null, { timeout: 5000 });
  assert.match(await page.locator("#tour .tour-said").innerText(), new RegExp(`Next walkthrough: ${title}: the button below the steps`));
  // In the accent: the next step's disc's colours, the panel's background as its text.
  const [bg, fg, accent, sideBar] = await next.evaluate((b) => {
    const probe = document.createElement("span");
    probe.style.color = "var(--vscode-textLink-foreground)";
    probe.style.backgroundColor = "var(--vscode-sideBar-background)";
    document.body.append(probe);
    const out = [getComputedStyle(b).backgroundColor, getComputedStyle(b).color, getComputedStyle(probe).color, getComputedStyle(probe).backgroundColor];
    probe.remove();
    return out;
  });
  assert.ok(near(rgba(bg), rgba(accent)) && near(rgba(fg), rgba(sideBar)), `the button in the accent: ${bg} and ${fg}`);
  assert.ok(contrast(rgba(fg), rgba(bg)) >= 4.5, "its text at WCAG AA's 4.5:1");
  return next;
}
/** The walkthrough's quiet link to the next, before its steps are done. */
async function skipOffered(page, title) {
  const skip = page.locator("#tour .tour-ahead button.tour-skip");
  assert.equal(await skip.innerText(), `Skip to next walkthrough: ${title}`);
  assert.equal(await page.locator("#tour .tour-ahead button.tour-next").count(), 0, "no button in the accent until the steps are done");
}
/** Nothing in the panel's end, or the panel, wider than its column, at laptop's and phone's widths. */
async function nextFits(page) {
  for (const width of [1366, 390]) {
    await resize(page, width, 800);
    await frames(page);
    assert.equal(await pageSideways(page), false, `at ${width} px the page does not scroll sideways`);
    const over = await page.evaluate(() =>
      ["#tour", ".tour-ahead", ".tour-ahead button", ".tour-complete"].flatMap((s) => {
        const el = document.querySelector(s);
        if (!el || !el.offsetParent) return [];
        const r = el.getBoundingClientRect();
        const tour = document.getElementById("tour").getBoundingClientRect();
        return el.scrollWidth > el.clientWidth + 1 || r.right > tour.right + 1 || r.left < tour.left - 1 ? [`${s} ${el.scrollWidth}/${el.clientWidth}`] : [];
      }),
    );
    assert.deepEqual(over, [], `at ${width} px the next walkthrough's button fits its column`);
  }
  await resize(page, 1400, 820);
}

/** Over the ground, for each track of a REP file, as legacy Debrief asked: each question answered once it is asked. */
async function answerImport(page) {
  const dialog = page.locator("dialog#ask[open]", { has: page.locator("#ask-title", { hasText: / plotted\? / }) });
  for (let i = 0; i < 4; i++) {
    const asked = await dialog.waitFor({ timeout: 8000 }).then(() => true, () => false);
    if (!asked) break;
    const title = await page.locator("#ask-title").innerText();
    await choose(page, "Over the ground (OTG)");
    await page.waitForFunction((t) => !document.querySelector("dialog#ask[open]") || document.getElementById("ask-title")?.textContent !== t, title, { timeout: 10000 });
  }
}

/** Draw an area on the map, clear of the tracks (the north-east of the exercise area), and name it. */
async function drawArea(page, act = async (x) => x) {
  const mapFrame = page.frameLocator(".frame-map");
  await act(mapFrame.getByRole("toolbar", { name: "Draw an annotation" }).getByRole("button", { name: "Area", exact: true }).click());
  const box = await page.locator(".frame-map").boundingBox();
  const at = (fx, fy) => [box.x + box.width * fx, box.y + box.height * fy];
  for (const [fx, fy] of [[0.72, 0.1], [0.84, 0.1], [0.84, 0.2]]) await act(page.mouse.click(...at(fx, fy)));
  await act(page.mouse.dblclick(...at(0.72, 0.2)));
  const form = page.frameLocator(".frame-annotation");
  await act(form.locator("#field-name input").fill("Search area"));
  await act(form.getByRole("button", { name: "Add" }).click());
}

export async function playTours(page, shot, root) {
  const mapFrame = page.frameLocator(".frame-map");
  const dialog = page.locator("dialog.track-form");
  const side = page.locator("#side-frame");
  const serial1 = await stepsOf(page, "serial-1");

  // The walkthroughs start open, here as everywhere (product owner, 22 Oct 2026). Docked, they are
  // alone on the right (product owner, 23 Oct 2026, second round): no other tab can hide a step's
  // words. This reader rearranged the panels at the start of play.mjs, remembered in this browser:
  // Reset layout puts them back. From their tab, the keyboard goes into the walkthroughs.
  await page.locator("#reset-layout").click();
  await openTours(page);
  await rightColumn(page);
  // In their own group beneath Bearings, both in sight (product owner, 25 Oct 2026).
  const rightGroups = (await layoutOf(page)).groups.filter((g) => g.place === "right");
  assert.deepEqual(rightGroups.map((g) => [g.panels, g.active]), [[["panel-bearings"], "panel-bearings"], [["panel-tour"], "panel-tour"]], "Bearings and the walkthroughs, each in a group of its own, both in front");
  await page.locator('.dv-tab[data-panel="panel-tour"]').focus();
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement?.closest("section.panel")?.id), "panel-tour", "Tab from their tab goes into the walkthroughs");
  assert.equal(await stepRow(page, 0).locator(".tour-head").getAttribute("aria-expanded"), "true");
  await stepRow(page, 0).locator(".tour-media svg").waitFor({ timeout: 15000 }); // the same picture as VS Code's
  assert.equal(await stepRow(page, 0).locator(".tour-media").getAttribute("role"), "img");

  // Before its copy, a step's button does nothing to the plot that is open, and says why.
  await page.selectOption("#tour-pick", "annotate");
  await stepRow(page, 1).locator(".tour-head").click();
  await go(page, 1).click();
  await page.locator(".toast", { hasText: "Open a copy of serial 1 first" }).waitFor();
  assert.equal(await page.locator("#plots").inputValue(), "serial-1");

  // --- Open and explore a serial -----------------------------------------------------
  await page.selectOption("#tour-pick", "explore");
  // Pressed twice: one copy, not two.
  await go(page, 0).dblclick();
  await done(page, "exploreOpened");
  await page.waitForTimeout(500);
  assert.equal(await copiesTitled(page, "Serial 1: Open and explore a serial"), 1, "a double click makes one copy");
  await ticked(page, 0, "Open a copy of serial 1");
  await skipOffered(page, "Import and collate");
  await shot("tour-01-explore-open");
  // The step's words stay in sight while another panel is scrolled to its end, and while the step
  // is done there: its button puts the keyboard on the time controller's tab, never scrolling the
  // walkthroughs, nor the page.
  const outlineList = page.locator("#outline");
  await outlineList.evaluate((s) => (s.scrollTop = s.scrollHeight));
  // To its end, however far that is: the Outline's group takes the rest of its column (product owner, 24 Oct 2026).
  const outlineEnd = await outlineList.evaluate((s) => [s.scrollTop, s.scrollHeight - s.clientHeight]);
  assert.ok(outlineEnd[0] > 0 && outlineEnd[0] >= outlineEnd[1] - 1, `the Outline's list scrolled to its end: [scrollTop, its end] ${outlineEnd}`);
  const stepWords = stepRow(page, 1).locator(".tour-body p").first();
  assert.ok(await inSight(stepWords), "the step's words in sight, the Outline scrolled to its end");
  // Beneath Bearings the walkthroughs are compact (product owner, 25 Oct 2026): the step's button is
  // in sight once their panel is scrolled to it, the page never.
  await go(page, 1).scrollIntoViewIfNeeded();
  assert.ok(await inSight(go(page, 1)), "and its button");
  const tourScroll = () => page.evaluate(() => document.getElementById("panel-tour").closest(".dock-panel").scrollTop);
  const scrolledTo = await tourScroll();
  // Its button only takes the reader there: pressing it ticks nothing.
  await go(page, 1).click();
  assert.equal(await tourScroll(), scrolledTo, "the walkthroughs not scrolled as it is done");
  assert.equal(await page.evaluate(() => scrollY), 0, "the page itself does not scroll");
  assert.equal(await page.evaluate(() => document.activeElement?.dataset?.panel), "panel-time", "the keyboard on the time controller's tab");
  assert.equal(await stepRow(page, 1).getAttribute("class"), "tour-step next");
  await page.locator("#timebar .tc-current").focus();
  await page.keyboard.press("ArrowRight");
  await done(page, "timeMoved");
  await ticked(page, 1, "Move current time");
  // Select from the keyboard, as the step says: Enter, then Ctrl+Enter adds. One track is not it.
  await page.locator('#outline li[data-id="track-blue-one"]').focus();
  await page.keyboard.press("Enter");
  await notDone(page, "selected", "one track selected is not the step");
  await page.locator('#outline li[data-id="track-red-one"]').focus();
  await page.keyboard.press("Control+Enter");
  await done(page, "selected");
  await ticked(page, 2, "Select tracks in the Outline");
  // The Tote, from the Outline's menu: one track selected (Enter), then Shift+F10. With both still
  // selected, Set as Tote primary cannot act, saying why (decision, product owner, 29 Oct 2026).
  await page.locator('#outline li[data-id="track-blue-one"]').focus();
  await page.keyboard.press("Shift+F10");
  assert.equal(await page.getByRole("menuitem", { name: "Set as Tote primary" }).getAttribute("aria-disabled"), "true");
  assert.equal(await page.getByRole("menuitem", { name: "Set as Tote primary" }).getAttribute("title"), "Select one track to be the Tote's primary.");
  await page.keyboard.press("Escape");
  for (const [id, item] of [["track-blue-one", "Set as Tote primary"], ["track-red-one", "Add to Tote"]]) {
    await page.locator(`#outline li[data-id="${id}"]`).focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Shift+F10");
    await page.getByRole("menuitem", { name: item }).click();
  }
  await done(page, "toteChosen");
  await ticked(page, 3, "Compare tracks in the Tote");
  assert.ok(await inSight(stepRow(page, 4).locator(".tour-body p").first()), "the Timeline step's words in sight");
  await page.locator('#timeline .tl-row[data-kind="narrative"]').nth(3).click();
  assert.ok(await inSight(stepRow(page, 4).locator(".tour-head")), "the step still in sight, the Timeline used under the map");
  await done(page, "timelineChosen");
  await ticked(page, 4, "Read the narrative in the Timeline");
  assert.match(await page.locator("#tour .tour-said").innerText(), /That is the whole of Open and explore a serial/);
  // Done: the next walkthrough offered, the keyboard on it; pressed, it is the walkthrough shown,
  // as if chosen from the list (which stays), the keyboard on its first step's button.
  const toCollate = await nextOffered(page, "Import and collate");
  await openTours(page);
  await shot("tour-02-explore-done");
  await shot("next-01-explore-done");
  await nextFits(page);
  await toCollate.focus();
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => window.debriefTours().tour === "collate");
  assert.equal(await page.locator("#tour-pick").inputValue(), "collate", "the list shows it too");
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.focus), "go-open", "the keyboard on its first step's button");
  await skipOffered(page, "Tidy a track");

  // --- Import and collate ------------------------------------------------------------
  await startTour(page, "collate");
  // Coverage looked at before the log is imported is not the step.
  await stepRow(page, 2).locator(".tour-head").click();
  await go(page, 2).click();
  await notDone(page, "coverageShown", "Coverage before the log is imported");
  // A file of the reader's own is not the walkthrough's import.
  await page.locator("#file").setInputFiles(path.join(root, "sample", "serial-3", "sources", "red-one.rep"));
  await answerImport(page);
  await page.locator(".toast", { hasText: /^Imported 1 track/ }).waitFor({ timeout: 60000 });
  await notDone(page, "imported", "the reader's own file is not the walkthrough's log");
  // The new plot is offered, not opened (PAR-12): the copy stays open.
  assert.equal(await page.locator("#plots").inputValue(), "serial-1-collate");
  // The step's button opens the walkthrough's copy again, then imports its log.
  await go(page, 1).click();
  await answerImport(page);
  await done(page, "imported");
  assert.equal(await page.locator("#plots").inputValue(), "serial-1-collate", "the copy is open: the log is new data for it");
  await page.locator('#items li[data-key="plot:play:blue-one-nav-log"] > .row .icon[data-icon="sparkle"]').waitFor({ state: "attached", timeout: 60000 });
  // Coverage may already be in front once the log is in, which is the step done; if not, its
  // button brings its tab to the front.
  if (!(await events(page)).includes("coverageShown")) await go(page, 2).click();
  await done(page, "coverageShown");
  const coverage = page.locator("#coverage");
  let n = await steps(page);
  await coverage.locator(".cov-take").first().focus();
  await page.keyboard.press("Enter");
  await done(page, "newDataTaken");
  await stepAdded(page, n);
  const blue = coverage.locator('.cov-platform[data-track="track-blue-one"]');
  const choice = blue.locator("select", { has: page.locator("option", { hasText: "blue-one-nav-log" }) }).first();
  await choice.focus();
  const picked = () => choice.evaluate((s) => s.options[s.selectedIndex].text);
  for (let i = 0; i < 6 && !(await picked()).includes("blue-one-nav-log"); i++) await page.keyboard.press("ArrowDown");
  n = await steps(page);
  await page.keyboard.press("Enter");
  await done(page, "sourceChosen");
  await stepAdded(page, n);
  await ticked(page, 4, "Choose a source for a period");
  await nextOffered(page, "Tidy a track");
  await openTours(page);
  await shot("tour-03-collate-done");

  // --- Tidy a track ------------------------------------------------------------------
  await startTour(page, "tidy");
  assert.match(await page.locator("#history li .name").first().textContent(), /^GPS glitches put into RED ONE$/);
  // The same change to another plot ticks nothing: serial 2's RED ONE smoothed by hand.
  await page.selectOption("#plots", "serial-2");
  await page.waitForFunction(() => document.getElementById("plot-title")?.textContent === "Serial 2", null, { timeout: 60000 });
  n = await steps(page);
  await page.locator('#outline li[data-id="track-red-one"]').click();
  await onSelection(page, "Smooth track…");
  await page.locator("#track-form-window").fill("5");
  await dialog.getByRole("button", { name: "Preview" }).click();
  await side.getByRole("button", { name: "Apply" }).click();
  await stepAdded(page, n);
  await notDone(page, "smoothed", "smoothing another plot is not the step");
  // The step's button takes the reader back to the copy (with Serial 2 open) before it acts.
  await go(page, 1).click(); // selects RED ONE and opens Jumps…
  await page.waitForFunction(() => document.getElementById("plots")?.value === "serial-1-tidy", null, { timeout: 60000 });
  await page.locator(".toast", { hasText: "the walkthrough works on its copy" }).first().waitFor();
  await dialog.getByRole("button", { name: "Find" }).click();
  await side.getByRole("button", { name: "Remove 3 jumps" }).click();
  await done(page, "jumpsRemoved");
  await go(page, 2).click();
  await page.locator("#track-form-window").fill("5");
  await dialog.getByRole("button", { name: "Preview" }).click();
  await side.getByRole("button", { name: "Apply" }).click();
  await done(page, "smoothed");
  await go(page, 3).click();
  await side.locator(".fix-list li").nth(60).click();
  await side.getByRole("button", { name: "Label…" }).click();
  await page.locator("#track-form-text").fill("Turned away");
  await dialog.getByRole("button", { name: "Save" }).click();
  await done(page, "fixMarked");
  await side.getByRole("button", { name: "Close" }).click();
  // A stretch is not the shear the step asks for.
  await page.locator('#outline li[data-id="track-blue-one"]').click();
  await onSelection(page, "Stretch track…");
  await page.locator("#track-form-speed").fill("8");
  n = await steps(page);
  await dialog.getByRole("button", { name: "Stretch" }).click();
  await stepAdded(page, n);
  await notDone(page, "sheared", "a stretch is not a shear");
  await go(page, 4).click();
  await page.locator("#track-form-course").fill("200");
  await page.locator("#track-form-speed").fill("6");
  await dialog.getByRole("button", { name: "Shear" }).click();
  await done(page, "sheared");
  await ticked(page, 4, "Shear a leg, as in TMA");
  await nextOffered(page, "Annotate and export a figure");
  await openTours(page);
  // The site's picture of it (the first hour post) at a laptop's 1366 × 768, docked, then back.
  await resize(page, 1366, 768);
  await rightColumn(page);
  await shot("tour-04-tidy-done");
  await resize(page, 1400, 820);
  // Started again: one fresh copy, its steps unticked; the old copy gone.
  await press(page, 0);
  await page.waitForFunction(() => { const e = window.debriefTours().events; return e.includes("tidyOpened") && !e.includes("jumpsRemoved") && !e.includes("sheared"); }, null, { timeout: 60000 });
  assert.equal(await copiesTitled(page, "Serial 1: Tidy a track"), 1, "starting again leaves one copy");
  assert.match(await page.locator("#history li .name").first().textContent(), /^GPS glitches put into RED ONE$/, "the fresh copy has its glitches again");
  assert.equal(await stepRow(page, 1).getAttribute("class"), "tour-step next");

  // --- Annotate and export a figure --------------------------------------------------
  await startTour(page, "annotate");
  await drawArea(page);
  await done(page, "annotationAdded");
  await page.locator(".frame-annotation").waitFor({ state: "detached" }); // its form closed, the plot saved
  await go(page, 2).click(); // selects BLUE ONE and RED ONE and opens Frequencies…
  await page.locator("#freq-label_interval").selectOption({ label: "Every 10 min" });
  await dialog.getByRole("button", { name: "Apply" }).click();
  await done(page, "frequenciesSet");
  await go(page, 3).click(); // Export image…, as VS Code's step runs it (PAR-14): its questions asked at once
  const exported = await exportMap(page, { size: "Slide, 1600 × 900", started: true });
  assert.match(exported.name, /\.png$/);
  await done(page, "imageExported");
  const short = exported.said.match(/Its ID, (DBF-[0-9A-Z-]+),/)[1];
  // The plot changes; then the image is traced by the ID in its corner, typed.
  await fromToolbar(page, "North arrow");
  await page.locator("#history li", { hasText: "North arrow added" }).first().waitFor({ state: "attached" }); // History behind another tab here
  await go(page, 4).click(); // Find source of image, as VS Code's step runs it
  await choose(page, "Type the ID from the image's corner…");
  await form(page, "Find source of image").waitFor();
  assert.equal(await page.evaluate(() => document.activeElement?.id), "track-form-text");
  await page.keyboard.type(short);
  await page.keyboard.press("Enter");
  await done(page, "imageTraced");
  await mapFrame.locator(".revision-banner").waitFor({ state: "visible", timeout: 60000 });
  await ticked(page, 4, "Find the image's source");
  // Bearings and TMA comes after it (product owner, 25 Oct 2026).
  await nextOffered(page, "Bearings and TMA");
  await openTours(page);
  await shot("tour-05-annotate-done");
  await mapFrame.locator(".revision-banner button", { hasText: "Go to latest" }).click();

  // --- Bearings and TMA --------------------------------------------------------------
  await playTmaTour(page, shot);
  // The last: all done, no next to offer, and a link to start again, the keyboard on it.
  const ahead = page.locator("#tour .tour-ahead");
  await ahead.locator("button.tour-again").waitFor({ timeout: 30000 });
  assert.match(await ahead.locator(".tour-complete").innerText(), /^All walkthroughs done\./);
  assert.equal(await ahead.locator("button.tour-next, button.tour-skip").count(), 0);
  assert.equal(await ahead.locator("button.tour-again").innerText(), "Start again: Open and explore a serial");
  // The status line said so, where the last step was done (playTmaTour).
  assert.match(await page.locator("#tour .tour-said").innerText(), /All walkthroughs done\.$/);
  await openTours(page);
  await shot("next-02-all-done");

  // Serial 1 itself, read from Python: no step was added to it by any walkthrough.
  assert.equal(await stepsOf(page, "serial-1"), serial1, "Serial 1's history gained no step");

  // The panel at laptops' widths, docked on the right; at a phone's and a blog's widths, and in the
  // side column of a 650 to 750 px window (210 px wide there), first in the side column as before;
  // in a wider font too: nothing scrolls sideways, the page, Import's file boxes neither. Docked,
  // the map keeps half the width or more.
  const widths = [];
  for (const wide of [false, true]) {
    const style = wide ? await page.addStyleTag({ content: "#side *, .dock-panel * { letter-spacing: 0.1em !important; font-size: 15px !important }" }) : undefined;
    for (const width of [1440, 1366, 1280, 1200, 1024, 900, 899, 750, 700, 650, 390, 280, 210]) {
      await resize(page, width, 800);
      await frames(page);
      if (width >= 900) {
        await openTours(page);
        await rightColumn(page);
        // Half the width or more; 40% while a TMA solution is open, its column widened (product owner, 25 Oct 2026).
        const share = (await page.evaluate(() => !!window.debriefTma?.shown?.solution_id)) ? 0.4 : 0.5;
        assert.ok((await page.locator("#main").boundingBox()).width >= width * share - 3, `at ${width} px the map keeps ${share * 100}% of the width (to a few pixels): ${(await page.locator("#main").boundingBox()).width}`);
      } else {
        assert.equal(await page.locator("#dock").isHidden(), true, `not docked at ${width} px`);
        assert.equal(await page.locator("#side > section:not([hidden])").first().getAttribute("id"), "panel-tour", `at ${width} px the walkthroughs are first in the side column`);
        assert.equal(await page.locator("#side > section:not([hidden])").nth(1).getAttribute("id"), "panel-time");
      }
      assert.equal(await pageSideways(page), false, `at ${width} px the page does not scroll sideways`);
      const overNow = () => page.evaluate(() =>
        ["#side", ".dock-panel:has(#panel-tour)", "#body-tour", "#tour", ".tour-steps", ".tour-pick", ".tour-ahead", "#body-import", ...[...document.querySelectorAll(".tour-body")].map((_, i) => `.tour-step:nth-child(${i + 1}) .tour-body`)].flatMap((s) => {
          const el = document.querySelector(s);
          if (!(el && el.offsetParent && el.scrollWidth > el.clientWidth + 1)) return [];
          // Said with what reaches past its edge, the deepest few, so a failure names its cause.
          const edge = el.getBoundingClientRect().left + el.clientWidth + 1;
          const past = [...el.querySelectorAll("*")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > edge && !e.closest(".leaflet-container *"));
          const named = past.slice(-3).map((e) => `${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ""}.${String(e.className).split(" ")[0]}`);
          return [`${s} ${el.scrollWidth}/${el.clientWidth}${named.length ? ` (${named.join(", ")})` : ""}`];
        }),
      );
      // Polled: a panel being laid out again (a canvas, the plots in Bearings) may be wider for a frame or two.
      let over = await overNow();
      for (let i = 0; i < 30 && over.length; i++) over = await new Promise((r) => setTimeout(r, 100)).then(overNow);
      widths.push(`${wide ? "wide font, " : ""}${width} px: ${over.length ? over.join(", ") : "fits"}`);
      assert.deepEqual(over, [], `${wide ? "in a wide font, " : ""}at ${width} px the walkthroughs do not scroll sideways`);
      if (width === 280 && !wide) {
        await page.locator("#panel-tour").scrollIntoViewIfNeeded();
        await shot("tour-06-narrow");
      }
    }
    await style?.evaluate((s) => s.remove());
  }
  await resize(page, 1400, 820);
  await rightColumn(page);
  // Started again from the all-done state: the first walkthrough shown, as if chosen from the list.
  await page.locator("#tour .tour-ahead button.tour-again").click();
  await page.waitForFunction(() => window.debriefTours().tour === "explore");
  assert.equal(await page.locator("#tour-pick").inputValue(), "explore");
  // The layout put back, for the speed run after.
  await page.locator("#reset-layout").click();
  await mapPlaced(page);
  console.log(`Walkthroughs played, every step ticked by what was done on its copy, none by the same thing done elsewhere: ${(await events(page)).length} of 27 (Tidy a track started again). Docked on the right from 900 px, the step's words in sight while another panel scrolls; sideways scroll: ${widths.join("; ")}.`);
}

/**
 * Bearings and TMA (product owner, 25 Oct 2026; fitted properly, 25 Oct 2026), start to finish on
 * its copy of serial 1, as legacy Debrief's TMA tutorial fits a leg: each step's button does what
 * it says (the towed array selected in the Outline and shown in Bearings, the cut at 09:46Z chosen
 * in the Outline, the period chosen and the first guess opened, Move… and Shear… opened for the
 * solution, the cut at 11:12Z chosen, the position at 10:38Z chosen), and the reader does the
 * step, from the keyboard where the step says how, with the Tools' entries (product owner, 27 Oct
 * 2026): keeps the side the Bow sonar agrees with (Keep starboard), makes Debrief's first guess,
 * moves its start along the first bearing to RED ONE's range, shears the first leg to fit, leaves
 * the wild bearing out (Leave out of Contact 1 solution), splits before 10:38Z (Split before), and
 * fits the second leg as the first, This leg in Move… and Shear…. The RMS and the cue are what the steps
 * say (held to the sample by test_walkthrough.py), to a tenth of a degree. Polls, never waits fixed
 * times; nothing depends on the font.
 */
export async function playTmaTour(page, shot) {
  const mapFrame = page.frameLocator(".frame-map");
  const view = page.locator("#bearings");
  // The row chosen in the Outline (product owner, 27 Oct 2026): the walkthrough's buttons choose there.
  const active = page.locator("#outline li.selected").last();
  const op = (id) => page.locator(`#tools li.outline-op[data-op="${id}"] button`);
  const chosenSays = (start) => page.waitForFunction((s) => [...document.querySelectorAll("#outline li.selected")].some((r) => (r.getAttribute("aria-label") ?? "").startsWith(s)), start, { timeout: 30000 });
  const shown = () => page.evaluate(() => window.debriefTma.shown);
  const rms = () => page.evaluate(() => window.debriefTma.residuals?.rms);
  const cue = () => view.locator(".tma-cue-text").innerText();
  const focused = () => page.evaluate(() => document.activeElement?.textContent ?? "");
  const picture = async (name) => {
    await page.evaluate(() => document.querySelectorAll("#toasts .toast").forEach((t) => t.remove()));
    // The plot once there is a solution; before, the cut chosen.
    await ((await view.locator(".tma-canvas").isVisible()) ? view.locator(".tma-canvas") : active).scrollIntoViewIfNeeded();
    await shot(name);
  };
  /** The RMS once the step is saved, within a tenth of a degree of the sample's (test_walkthrough.py), and the cue's words. */
  const settledAt = async (rmsSaid, cueSaid) => {
    const now = () => page.evaluate(() => `RMS ${window.debriefTma.residuals?.rms}, cue "${document.querySelector("#bearings .tma-cue-text")?.textContent}"`);
    await page.waitForFunction((r) => Math.abs((window.debriefTma.residuals?.rms ?? 999) - r) < 0.1 && !document.querySelector("#bearings .tma-rms")?.textContent?.includes("while dragging"), rmsSaid, { timeout: 60000 }).catch(async (e) => assert.fail(`RMS ${rmsSaid}° expected: ${await now()} (${e.message})`));
    await page.waitForFunction((c) => document.querySelector("#bearings .tma-cue-text")?.textContent?.startsWith(c), cueSaid, { timeout: 30000 }).catch(async (e) => assert.fail(`"${cueSaid}" expected: ${await now()} (${e.message})`));
  };
  const dialog = page.locator("dialog.track-form");
  const towed = "sensor-blue-one-towed-array";
  // A step that needs the solution, before there is one, says so and does nothing.
  await page.selectOption("#tour-pick", "tma");
  await startTour(page, "tma");
  await page.waitForFunction((s) => window.debriefTma.shown?.sensor_id === s && !window.debriefTma.shown.solution_id && window.debriefTma.shown.cuts?.length > 0, towed, { timeout: 60000 });
  assert.match(await view.locator(".tma-title").innerText(), /^Towed array on BLUE ONE · \d+ cuts, \d+ ambiguous$/);
  assert.deepEqual(await page.evaluate(() => window.debriefSelection().picks), [towed], "the towed array selected in the Outline, Bearings following");
  assert.match(await page.locator("#history li .name").first().textContent(), /^A wild bearing put into Towed array cut at 11:12:00Z$/);
  await press(page, 3);
  await page.locator(".toast", { hasText: "Make the solution first" }).first().waitFor({ timeout: 10000 });
  await notDone(page, "solutionMoved", "nothing to move yet");

  // 2. The Bow sonar's cut at 09:46Z reads 235.3°, as the step says, its cuts opened in the Outline.
  const bow = page.locator('#outline li[data-id="sensor-blue-one-bow-sonar"]');
  await bow.click();
  await page.waitForFunction(() => window.debriefTma.shown?.sensor_id === "sensor-blue-one-bow-sonar", null, { timeout: 30000 });
  await bow.locator(".twisty").click();
  await page.locator("#outline li.cut", { hasText: "09:46:00Z" }).first().waitFor();
  assert.match(await page.locator("#outline li.cut", { hasText: "09:46:00Z" }).first().innerText(), /09:46:00Z\s+235\.3°/);
  await bow.locator(".twisty").click();
  // The cut at 09:46Z chosen in the Outline, current time there; the side the Bow sonar agrees with
  // kept from the keyboard, as the step says: Keep starboard in the Tools.
  await press(page, 1);
  await chosenSays("Cut at 09:46:00Z, ");
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("aria-label")?.slice(0, 16)), "Cut at 09:46:00Z", "the keyboard on the cut, in the Outline");
  assert.match(await active.getAttribute("aria-label"), /236\.3° to starboard/);
  await showPanel(page, "tools");
  await op("keep-starboard").focus();
  assert.equal(await focused(), "Keep starboard: this cut");
  await picture("tma-walk-01-keep-a-side");
  await page.keyboard.press("Enter");
  await done(page, "sideKept");
  await ticked(page, 1, "Keep a side of an ambiguous bearing");

  // 3. The period chosen and Debrief's first guess opened; made from the keyboard, as it is.
  await press(page, 2);
  await view.locator(".tma-form").waitFor({ state: "visible", timeout: 30000 });
  assert.match(await view.locator(".tma-form-title").innerText(), /^First guess for 102 cuts 09:46:00Z–12:00:00Z, 101 ambiguous$/);
  assert.equal(await view.locator('.tma-form input[name="range"]').inputValue(), "4.94 nmi");
  assert.equal(await view.locator('.tma-form input[name="speed"]').inputValue(), "8.0 kn");
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute("name")), "range", "the form has the keyboard");
  await page.keyboard.press("Enter");
  await done(page, "solutionMade");
  await page.waitForFunction(() => window.debriefTma.residuals?.rows.length === 102, null, { timeout: 60000 });
  await settledAt(55.9, "95 of 102 beyond 3.0°");
  assert.equal(Math.round(await rms()), 56, "the RMS the step says");
  await picture("tma-walk-02-first-guess");

  // 4. Moved along the first bearing to RED ONE's range, by typing what the step gives: the RMS up.
  await press(page, 3);
  await page.locator("#track-form-distance").waitFor({ timeout: 30000 });
  assert.equal(await page.locator("#track-form-extent").inputValue(), "whole");
  await page.locator("#track-form-distance").fill("1.67 nmi");
  await page.locator("#track-form-bearing").fill("056.3");
  await dialog.getByRole("button", { name: "Move", exact: true }).click();
  await done(page, "solutionMoved");
  await settledAt(62.7, "99 of 102 beyond 3.0°");
  await notDone(page, "solutionSheared", "a move is not the shear");
  await ticked(page, 3, "Put the start at RED ONE's range");
  await picture("tma-walk-03-at-range");

  // 5. The first leg's errors boxed in the Error pane (the zoom stays), then the shear typed.
  const canvasAt = await view.locator(".tma-canvas").boundingBox();
  const corners = await page.evaluate(() => {
    const rows = window.debriefTma.residuals.rows;
    const last = rows.findIndex((r) => r.time.endsWith("T10:32:00.000Z"));
    return { a: window.debriefTma.pointOf(rows[0].id), b: window.debriefTma.pointOf(rows[last].id) };
  });
  await page.mouse.move(canvasAt.x + Math.min(corners.a.x, corners.b.x) - 40, canvasAt.y + corners.b.y - 4);
  await page.mouse.down();
  await page.mouse.move(canvasAt.x + Math.max(corners.a.x, corners.b.x) + 40, canvasAt.y + corners.a.y + 4, { steps: 6 });
  await page.mouse.up();
  await page.waitForFunction(() => window.debriefTma.plotState.zoomed);
  await press(page, 4);
  await page.locator("#track-form-course").waitFor({ timeout: 30000 });
  await page.locator("#track-form-course").fill("246");
  await page.locator("#track-form-speed").fill("3.8 kn");
  await dialog.getByRole("button", { name: "Shear", exact: true }).click();
  await done(page, "solutionSheared");
  await settledAt(38.77, "64 of 102 beyond 3.0°");
  assert.ok((await page.evaluate(() => window.debriefTma.plotState.zoomed)), "the zoom stays");
  // Up to 10:32Z all but 2 of the 40 within 3°: the first leg fitted.
  const leg1 = await page.evaluate(() => window.debriefTma.residuals.rows.filter((r) => r.time <= "2023-06-15T10:32:00.000Z").map((r) => r.residual));
  assert.equal(leg1.length, 40);
  assert.equal(leg1.filter((v) => Math.abs(v) > 3).length, 2, "all but 2 of the first leg's errors within 3°");
  await ticked(page, 4, "Shear the first leg to fit");
  await picture("tma-walk-04-first-leg-fitted");
  await view.getByRole("button", { name: "Reset zoom" }).click();
  await page.waitForFunction(() => !window.debriefTma.plotState.zoomed);

  // 6. The cut at 11:12Z chosen in the Outline, the solution still shown: Leave out, in the Tools.
  await press(page, 5);
  await chosenSays("Cut at 11:12:00Z, ");
  assert.ok(!!(await shown()).solution_id, "a cut of the solution keeps it shown in Bearings");
  await showPanel(page, "tools");
  await op("leave-out").focus();
  assert.equal(await focused(), "Leave out of Contact 1 solution");
  await page.keyboard.press("Enter");
  await done(page, "cutLeftOut");
  await page.waitForFunction(() => window.debriefTma.residuals?.excluded === 1, null, { timeout: 60000 });
  await settledAt(38.34, "63 of 101 beyond 3.0°");

  // 7. The position at 10:38Z chosen in the Outline and current time there; Split before, in the Tools.
  await press(page, 6);
  await chosenSays("Position at 10:38:00Z");
  assert.match(await view.locator(".tma-title").innerText(), / · fix at 10:38:00Z$/);
  await showPanel(page, "tools");
  await op("split-before").focus();
  assert.equal(await focused(), "Split before 10:38:00Z");
  await page.keyboard.press("Enter");
  // The split is not the step: the step ends on a leg dragged (product owner, 25 Oct 2026).
  await page.waitForFunction(() => window.debriefTma.residuals?.rows.some((r) => r.leg === 2), null, { timeout: 60000 });
  await notDone(page, "legDragged", "a split is not the step: dragging a leg is");
  await picture("tma-walk-05-split");
  const legOf = (n) => page.evaluate((leg) => window.debriefTma.residuals.rows.filter((r) => r.leg === leg).map((r) => r.calculated), n);
  const leg1Before = await legOf(1);
  // This leg on the map: current time is at 10:38Z, so its handles drag the second leg (M3).
  const legButton = mapFrame.getByRole("button", { name: "This leg", exact: true });
  await legButton.waitFor({ timeout: 30000 });
  await legButton.click();
  await page.waitForFunction(() => document.querySelector(".frame-map").contentDocument.querySelector('.track-handle[data-role="end"]')?.getAttribute("aria-label")?.includes("leg 2 of 2"), null, { timeout: 30000 });
  // Pinned on its first bearing by typing, the leg offered in Move… (This leg): its error at 10:38Z on zero.
  await showPanel(page, "outline");
  await fromMenu(page, await page.evaluate(() => window.debriefTma.shown.solution_id), "Move track…"); // the solution's row: a position of it is selected
  await page.locator("#track-form-extent").selectOption("leg");
  assert.match(await page.locator("#track-form-extent option:checked").innerText(), /^This leg: leg 2 of 2, /);
  await page.locator("#track-form-distance").fill("0.17 nmi");
  await page.locator("#track-form-bearing").fill("155");
  await dialog.getByRole("button", { name: "Move", exact: true }).click();
  await done(page, "legDragged");
  await ticked(page, 6, "Split at the turn and fit the second leg");
  await page.waitForFunction(() => Math.abs(window.debriefTma.residuals.rows.find((r) => r.time.endsWith("T10:38:00.000Z"))?.residual ?? 9) < 0.5, null, { timeout: 60000 });
  // Then sheared about that start: the RMS near the bearings' own accuracy, the cue as the step says.
  await fromMenu(page, await page.evaluate(() => window.debriefTma.shown.solution_id), "Shear track…"); // the solution's row: a position of it is selected
  await page.locator("#track-form-extent").selectOption("leg");
  await page.locator("#track-form-course").fill("200");
  await page.locator("#track-form-speed").fill("5.2 kn");
  await dialog.getByRole("button", { name: "Shear", exact: true }).click();
  await settledAt(1.84, "9 of 101 beyond 3.0°, the largest 4.8°");
  assert.equal((await rms()).toFixed(1), "1.8");
  assert.deepEqual(await legOf(1), leg1Before, "the first leg stays where it was");
  assert.equal(await view.locator(".tma-cue-mark").innerText(), "✗");
  // The last step of the last walkthrough: the status line (a live region) says all are done.
  await page.locator("#tour .tour-ahead button.tour-again").waitFor({ timeout: 30000 });
  assert.match(await page.locator("#tour .tour-said").innerText(), /All walkthroughs done\.$/);
  assert.equal(await page.locator("#tour .tour-said").getAttribute("role"), "status");
  await picture("tma-walk-06-second-leg-fitted");
  const said = `Bearings and TMA: RMS 55.9° first guess, 62.7° at range, 38.8° first leg (its own ${Math.sqrt(leg1.reduce((s, v) => s + v * v, 0) / leg1.length).toFixed(2)}°), 38.3° wild left out, ${(await rms()).toFixed(2)}° both legs: ${await cue()}.`;

  // At a phone's width (390 px), a step's button that chooses a cut leaves that cut's row in
  // sight in the Outline: in the page, and not under the next section's heading (the panel's L7).
  await resize(page, 390, 800);
  await press(page, 5);
  await chosenSays("Cut at 11:12:00Z, ");
  const rowSeen = () =>
    page.evaluate(() => {
      const row = [...document.querySelectorAll("#outline li.selected")].pop();
      const r = row.getBoundingClientRect();
      const on = document.elementFromPoint(r.left + Math.min(40, r.width / 2), r.top + r.height / 2);
      return { inPage: r.top >= 0 && r.bottom <= innerHeight, onTop: !!on && row.contains(on), top: Math.round(r.top), over: on ? `${on.tagName}.${on.className}` : "" };
    });
  let seen = await rowSeen();
  for (let i = 0; i < 30 && !(seen.inPage && seen.onTop); i++) seen = await new Promise((r) => setTimeout(r, 100)).then(rowSeen);
  assert.ok(seen.inPage && seen.onTop, `at 390 px the cut chosen is in sight, not covered: ${JSON.stringify(seen)}`);
  await shot("tma-walk-07-phone");
  await resize(page, 1400, 820);
  console.log(said);
}

/**
 * The most the trial's tasks may take in the playground before the speed run fails: a regression in
 * what they ask. 40 since panel parity phase 4 (product owner, 30 Oct 2026): export asks VS Code's
 * three questions, and Find source of image is on Catalogues' title bar menu, as in VS Code.
 */
export const SPEED_RUN_MOST = 40;

/**
 * The onboarding trial's tasks, in the playground (not VS Code), done as quickly as the page
 * answers, counting each thing the test does. Not the trial: it shows the tasks can be done, and
 * fails if they come to ask more than SPEED_RUN_MOST actions.
 */
export async function speedRun(page, root) {
  let actions = 0;
  const act = async (what, n = 1) => {
    actions += n;
    return what;
  };
  const started = Date.now();
  const tasks = [];
  const lap = (name, from, count) => tasks.push(`${name}: ${actions - count} actions, ${((Date.now() - from) / 1000).toFixed(1)} s`);
  const dialog = page.locator("dialog.track-form");
  const side = page.locator("#side-frame");
  const mapFrame = page.frameLocator(".frame-map");
  const go = (index) => stepRow(page, index).locator(".tour-body > button");

  await openTours(page);
  // A file chosen as a reader does: Import… in the top bar, then the file box, then the file in the
  // browser's chooser; each a counted action (panel review, 23 Oct 2026).
  const chooseFile = async (file) => {
    await act(page.locator("#open-import").click());
    const [chooser] = await Promise.all([page.waitForEvent("filechooser"), page.locator("#file").click()]);
    await act(chooser.setFiles(file));
  };
  // 1. Import a REP file (serial 2's RED ONE, over the ground) and a legacy .dpf plot (product owner, 17 Oct 2026).
  let t = Date.now();
  let c = actions;
  await chooseFile(path.join(root, "sample", "serial-2", "sources", "red-one.rep"));
  await page.locator("dialog#ask[open]").waitFor({ timeout: 60000 });
  await act(choose(page, "Over the ground (OTG)"));
  // What came in is said; the plot offered, not opened (PAR-12): nothing to close.
  await page.locator(".toast", { hasText: /^Imported 1 track/ }).waitFor({ timeout: 60000 });
  const dpf = path.resolve("../python/debrief-io/tests/data/shapes.dpf");
  assert.ok(existsSync(dpf), "the legacy plot the speed run imports");
  await chooseFile(dpf);
  await page.locator(".toast", { hasText: /^Imported / }).last().waitFor({ timeout: 60000 });
  lap("Import (REP and .dpf)", t, c);

  // 2. Tidy RED ONE: the walkthrough's copy, its jumps removed, smoothed over 5 fixes.
  t = Date.now();
  c = actions;
  await openTours(page);
  await act(page.selectOption("#tour-pick", "tidy"));
  if ((await stepRow(page, 0).locator(".tour-head").getAttribute("aria-expanded")) === "false") await act(stepRow(page, 0).locator(".tour-head").click());
  await act(go(0).click());
  await page.waitForFunction(() => document.getElementById("plots")?.value === "serial-1-tidy", null, { timeout: 60000 });
  let n = await steps(page);
  await act(go(1).click());
  await act(dialog.getByRole("button", { name: "Find" }).click());
  await act(side.getByRole("button", { name: "Remove 3 jumps" }).click());
  await stepAdded(page, n);
  n = await steps(page);
  await act(go(2).click());
  await act(page.locator("#track-form-window").fill("5"));
  await act(dialog.getByRole("button", { name: "Preview" }).click());
  await act(side.getByRole("button", { name: "Apply" }).click());
  await stepAdded(page, n);
  assert.match(await page.locator("#history li .name").first().textContent(), /^RED ONE smoothed over 5 fixes$/);
  lap("Tidy", t, c);

  // 3. Annotate: an area drawn and named; both tracks labelled every 10 minutes.
  t = Date.now();
  c = actions;
  n = await steps(page);
  await drawArea(page, act);
  await stepAdded(page, n);
  await act(page.locator('#outline li[data-id="track-blue-one"]').click());
  await act(page.locator('#outline li[data-id="track-red-one"]').click({ modifiers: ["Control"] }));
  await act(onSelection(page, "Frequencies: labels, symbols and arrows…"));
  await act(page.locator("#freq-label_interval").selectOption({ label: "Every 10 min" }));
  n = await steps(page);
  await act(dialog.getByRole("button", { name: "Apply" }).click());
  await stepAdded(page, n);
  lap("Annotate", t, c);

  // 4. Export a traceable figure: a slide PNG with its ID, then found again by the ID.
  t = Date.now();
  c = actions;
  // Export is a menu in the top bar now: opening it is one more action (product owner, 23 Oct 2026).
  // Then VS Code's three steps (PAR-10): the size (a slide, the default: Enter), what it shows (as
  // offered: Enter), the file's name (as offered: Enter).
  await act(showPanel(page, "export"));
  await act(page.locator("#export-image").click());
  await page.locator("dialog#ask[open]").waitFor({ timeout: 60000 });
  await act(page.keyboard.press("Enter"));
  await form(page, "what it shows").waitFor();
  await act(page.keyboard.press("Enter"));
  await form(page, "where to save it").waitFor();
  await act(Promise.all([page.waitForEvent("download", { timeout: 90000 }), page.keyboard.press("Enter")]));
  const exported = page.locator(".toast", { hasText: /^Exported / }).last();
  await exported.waitFor({ timeout: 60000 });
  const short = (await exported.innerText()).match(/Its ID, (DBF-[0-9A-Z-]+),/)[1];
  // Find source of image, on Catalogues' title bar menu as VS Code places it: by the ID typed.
  await act(showPanel(page, "catalogue"));
  await act(page.locator("#catalogues-more").click());
  await act(page.locator(".context-menu [role=menuitem]", { hasText: "Find source of image…" }).click());
  await act(choose(page, "Type the ID from the image's corner…"));
  await act(page.locator("#track-form-text").fill(short));
  await act(page.locator("#track-form-text").press("Enter"));
  await mapFrame.locator(".revision-banner").waitFor({ state: "visible", timeout: 60000 });
  await act(mapFrame.locator(".revision-banner button").press("Enter")); // Edit the plot: it has not changed since
  await mapFrame.locator(".revision-banner").waitFor({ state: "hidden" });
  lap("Export a traceable figure", t, c);

  const seconds = (Date.now() - started) / 1000;
  console.log(`Onboarding speed run, in the playground only (the trial's tasks, done by the test as fast as the page answers; the walkthrough's buttons used where a step has one): ${actions} actions in ${seconds.toFixed(1)} s, at most ${SPEED_RUN_MOST} allowed. ${tasks.join("; ")}.`);
  assert.ok(actions <= SPEED_RUN_MOST, `the trial's tasks take ${actions} actions, more than ${SPEED_RUN_MOST}`);
  return { actions, seconds, tasks };
}

/** The web demo, at /demo/ on the built site. */
export async function playDemo(browser, siteUrl, shot) {
  const context = await browser.newContext({ viewport: { width: 1400, height: 820 }, acceptDownloads: true });
  const requests = [];
  const sockets = [];
  const violations = [];
  context.on("request", (request) => requests.push({ url: request.url(), method: request.method(), body: request.postDataBuffer() }));
  const errors = [];
  const watch = (on) => {
    on.on("pageerror", (e) => errors.push(String(e)));
    on.on("websocket", (ws) => sockets.push(ws.url()));
    on.on("console", (m) => /Content Security Policy|Refused to/.test(m.text()) && violations.push(m.text()));
  };
  let page = await context.newPage();
  watch(page);

  // The home page leads to it.
  await page.goto(`${siteUrl}/`);
  const link = page.locator('a[href$="demo/"]').first();
  assert.equal(await link.count(), 1, "the home page links to the web demo");
  await Promise.all([page.waitForURL(/\/demo\/$/), link.click()]);
  await ready(page);
  assert.equal(await page.title(), "Debrief web demo");
  // Its policy, before anything it loads, in the page and in each frame (product owner, 17 Oct 2026).
  assert.equal(await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content"), CSP);
  for (const frame of page.frames().slice(1)) assert.equal(await frame.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content"), CSP, frame.url());
  // Full screen, docked: every panel a tab, the walkthroughs in front on the right; Plot, Import…,
  // Export and Try in the top bar; the sample serials by default.
  const tabs = async () => page.$$eval(".dv-tab[data-panel]", (all) => all.map((t) => t.dataset.panel).filter((id) => id !== "map").sort()); // the map has no tab shown
  assert.deepEqual(await tabs(), [...DOCKED_PANELS].sort());
  for (const id of ["open-import", "open-export", "open-try", "reset-layout"]) assert.equal(await page.locator(`#${id}`).isVisible(), true, id);
  await rightColumn(page);
  // On a phone, the one column as before, the walkthroughs first; and docked again when wide.
  await resize(page, 390, 844);
  const shown = async () => page.$$eval("#side > section", (all) => all.filter((s) => !s.hidden).map((s) => s.id));
  assert.deepEqual(await shown(), ["panel-tour", "panel-time", "panel-tote", "panel-outline", "panel-timeline", "panel-catalogue", "panel-coverage", "panel-browser", "panel-bearings", "panel-tools", "panel-history"]);
  assert.equal(await page.locator("#dock").isHidden(), true);
  assert.equal(await pageSideways(page), false, "at 390 px the demo does not scroll sideways");
  // The site's picture of it (the first hour post), as it opens on a laptop's 1366 × 768.
  await resize(page, 1366, 768);
  await rightColumn(page);
  await page.mouse.move(2, 2);
  await shot("demo-00-default-1366", page);
  await resize(page, 1400, 820);
  await rightColumn(page);
  // The reader moves Coverage beside the walkthroughs, by its tab's menu: a layout to remember.
  await page.locator('.dv-tab[data-panel="panel-coverage"]').focus();
  await page.keyboard.press("Shift+F10");
  await page.getByRole("menuitem", { name: "Move to right: Walkthroughs" }).click();
  await page.waitForFunction(() => window.debriefLayout().groups.some((g) => g.panels.includes("panel-tour") && g.panels.includes("panel-coverage")));
  assert.equal(await page.locator("#plots").inputValue(), "serial-1");
  assert.deepEqual(await page.locator("#plots option").allInnerTexts(), ["Serial 1", "Serial 2", "Serial 3", "Serial 4"]);
  assert.ok((await page.locator("#tools button").count()) > 3);
  assert.ok(await page.frameLocator(".frame-map").locator(".leaflet-interactive").count());
  await shot("demo-01-full-screen", page);

  // A file of the reader's own, its narrative's source and type named after the marker: read in the browser.
  const marker = `LOCALONLY${Date.now().toString(36).toUpperCase()}`;
  const rep =
    [
      `;; ${marker}: a file of the reader's own`,
      ...Array.from({ length: 12 }, (_, i) => `230615 0${8 + Math.floor(i / 6)}${String((i % 6) * 10).padStart(2, "0")}00.000 ${marker} @A 37 00 00.00 N 075 ${String(30 + i).padStart(2, "0")} 00.00 W 090.0 10.0 0`),
      `;NARRATIVE2: 230615 083000.000 ${marker} ${marker}TYPE Seen by ${marker} at the start.`,
    ].join("\n") + "\n";
  await page.locator("#file").setInputFiles({ name: `${marker.toLowerCase()}.rep`, mimeType: "text/plain", buffer: Buffer.from(rep) });
  await answerImport(page);
  const imported = page.locator(".toast", { hasText: /^Imported 1 track/ });
  await imported.waitFor({ timeout: 60000 });
  await imported.getByRole("button", { name: "Open plot" }).click();
  await page.waitForFunction((m) => document.getElementById("outline")?.textContent?.includes(m), marker, { timeout: 60000 });
  // The Timeline used on it: its source filtered out, its words highlighted (H1, panel review, 17 Oct 2026).
  const timeline = (selector) => page.locator(`#timeline ${selector}`);
  await timeline(".tl-filter-button").click();
  await timeline(`.tl-filter input[data-member="sources"][data-name="${marker}"]`).uncheck();
  await timeline(`.tl-filter input[data-member="types"][data-name="${marker}TYPE"]`).uncheck();
  await timeline(".tl-filter-button").click();
  await timeline(".tl-view-button").click();
  await timeline(".tl-highlights").fill(`${marker}, seen`);
  await page.waitForFunction(() => window.debriefTimeline().view.highlights.length === 2);
  await timeline(".tl-view-button").click();
  // A Word narrative read into it.
  await page.locator("#narrative-file").setInputFiles(path.resolve(import.meta.dirname, "red-one-log.docx"));
  await page.locator("dialog#ask[open], dialog.track-form[open]").first().waitFor({ timeout: 60000 });
  await acceptAll(page);
  // An image exported, and found again from its file.
  const { data: png } = await exportMap(page);
  await findSource(page, { file: { name: "figure.png", mimeType: "image/png", buffer: png } });
  await page.frameLocator(".frame-map").locator(".revision-banner").waitFor({ state: "visible", timeout: 60000 });
  await page.frameLocator(".frame-map").locator(".revision-banner button").click();

  // Never sent: the worker's requests are watched too (its wheels and Pyodide come through it).
  const sending = () => requests.filter((r) => r.body?.length || !["GET", "HEAD"].includes(r.method));
  const carrying = () => requests.filter((r) => r.url.toUpperCase().includes(marker) || (r.body && r.body.toString("latin1").includes(marker)));
  assert.ok(requests.some((r) => r.url.includes("/play/wheels/")) && requests.some((r) => r.url.includes("pyodide")), "the worker's requests are seen");
  assert.deepEqual(carrying(), [], "no request carries the file, in its address or its body");
  assert.deepEqual(sending(), [], "the demo sends nothing anywhere: every request only fetches");
  assert.deepEqual(sockets, [], "no WebSocket opens");

  // Nothing derived from it kept, in any of the browser's stores.
  const kept = async (on) =>
    on.evaluate(async (m) => {
      const values = (storage) => Array.from({ length: storage.length }, (_, i) => `${storage.key(i)}=${storage.getItem(storage.key(i))}`);
      const opfs = [];
      try {
        for await (const [name] of (await navigator.storage.getDirectory()).entries()) opfs.push(name);
      } catch {
        // no origin private file system here: nothing in it
      }
      return {
        local: values(localStorage).filter((v) => v.toUpperCase().includes(m) || /BLUE ONE|RED ONE|SEEN/i.test(v)),
        session: values(sessionStorage).filter((v) => v.toUpperCase().includes(m)),
        indexedDB: (await indexedDB.databases()).map((d) => d.name),
        caches: await caches.keys(),
        opfs,
      };
    }, marker);
  const none = { local: [], session: [], indexedDB: [], caches: [], opfs: [] };
  assert.deepEqual(await kept(page), none);
  // The layout is remembered, and only its shape: panels' ids and names, sizes and Dockview's own
  // words; nothing from a plot, a file or a narrative (product owner, 23 Oct 2026).
  const layout = await page.evaluate(() => localStorage.getItem("debrief.play.layout"));
  assert.ok(layout, "the layout is remembered");
  assert.ok(JSON.parse(layout).layout.grid, "Dockview's description of it");
  const words = [];
  const walk = (value, key) => {
    if (key !== undefined) words.push(key);
    if (typeof value === "string") words.push(value);
    else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, Array.isArray(value) ? undefined : k);
  };
  walk(JSON.parse(layout));
  const allowed = new Set(["map", "Map", ...DOCKED_PANELS, "Walkthroughs", "Time", "Tote", "Outline", "Catalogues", "Timeline", "Coverage", "Tools", "History", "Plot browser"]);
  const unexpected = [...new Set(words)].filter((w) => !allowed.has(w) && !/^\d+$/.test(w) && !/^[a-zA-Z]+$/.test(w));
  assert.deepEqual(unexpected, [], "the layout holds only panels' ids and names, numbers and Dockview's words");
  assert.doesNotMatch(layout, new RegExp(`${marker}|BLUE ONE|RED ONE|Serial|SEEN`, "i"), "nothing from a plot in the layout");
  // The Timeline's filter is remembered all the same, without the words: its kinds and view only.
  const remembered = await page.evaluate(() => localStorage.getItem("debrief.play.timelineFilter"));
  assert.ok(remembered && !/sources|types|highlights/.test(remembered), `the Timeline keeps no words: ${remembered}`);

  // Closed: nothing sent as it closes (a beacon, a request kept alive), and nothing kept.
  const beforeClose = requests.length;
  await page.close();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  assert.deepEqual(sending(), [], "nothing sent as the tab closes");
  assert.deepEqual(requests.slice(beforeClose), [], "no request at all as the tab closes");
  page = await context.newPage();
  watch(page);
  await page.goto(`${siteUrl}/demo/`);
  await ready(page);
  assert.deepEqual(await page.locator("#plots option").allInnerTexts(), ["Serial 1", "Serial 2", "Serial 3", "Serial 4"]);
  assert.doesNotMatch(await page.locator("#outline").innerText(), new RegExp(marker));
  assert.deepEqual(await kept(page), none);
  // The layout as the reader left it, in this browser.
  assert.ok((await layoutOf(page)).groups.some((g) => g.panels.includes("panel-tour") && g.panels.includes("panel-coverage")), "the layout remembered");
  // A walkthrough runs here as in the playground: its tab to the front (Coverage, moved beside it, was).
  await openTours(page);
  await page.selectOption("#tour-pick", "explore");
  await go(page, 0).click();
  await done(page, "exploreOpened");
  await openTours(page);
  await shot("demo-02-walkthrough", page);
  assert.deepEqual(sockets, []);
  assert.deepEqual(violations, [], "nothing the page needs is refused by its policy");
  console.log(`Web demo: every panel, docked, the walkthroughs open, its policy in the page and every frame; a REP file, a Word narrative and an image of the reader's own read in the browser: ${requests.length} requests, none carrying them or sending anything, no WebSocket, nothing as the tab closed; nothing derived from them kept after; the layout remembered, its shape only.`);
  assert.deepEqual(errors, []);
  await context.close();
}

/**
 * The walkthroughs on a first visit, at a laptop's 1366 px, in the dark and light themes: open,
 * docked in front on the right, with the guidance accent on their tab and AA contrast; then at
 * 800 px, first in the side column, the same (product owners, 22 and 23 Oct 2026).
 */
export async function accentOn({ browser, errors, shot, shots, ready }, url, name) {
  const said = [];
  for (const scheme of ["dark", "light"]) {
    const on = await browser.newPage({ viewport: { width: 1366, height: 820 }, colorScheme: scheme });
    on.on("pageerror", (e) => errors.push(String(e)));
    on.on("console", (m) => m.text().startsWith("webview_message_refused") && errors.push(m.text())); // a message the page refused (CON-08)
    await on.goto(url);
    await openOnFirstLoad(on, `${name}, ${scheme}`);
    const wide = await guidanceAccent(on, scheme);
    if (shots) {
      await ready(on);
      await on.mouse.move(2, 2);
      await shot(`accent-${name}-${scheme}`, on);
    }
    await resize(on, 800, 800);
    const narrow = await guidanceAccent(on, scheme);
    said.push(`${scheme}: ${wide.count + narrow.count} texts, the least ${Math.min(wide.least, narrow.least).toFixed(2)}:1`);
    await on.close();
  }
  console.log(`Walkthroughs in the ${name} on first load: open, the guidance accent on edge, heading bar, step numbers and the folded tab; contrast (WCAG AA 4.5:1) ${said.join("; ")}.`);
}

/** Played by play.mjs (shards.mjs: the descriptor's fields). */
export const plays = [
  // The walkthroughs, each start to finish on a fresh copy, then the onboarding trial's tasks
  // as a speed run, each from a fresh page (CAP-25, NFR-09); on the same page: Python started once for both.
  { name: "walkthroughs", start: "ready", cost: 90, play: async ({ page, shot, root }) => (await playTours(page, shot, root), await speedRun(page, root)) },
  { name: "accent-playground", start: "blank", cost: 20, play: (ctx) => accentOn(ctx, `${ctx.BASE}/index.html`, "playground") },
  // The web demo (DEP-06, DEP-07), and the walkthrough in its post, from the built site.
  {
    name: "web-demo",
    start: "blank",
    site: true,
    cost: 58,
    play: async (ctx) => {
      const siteServer = ctx.serve(ctx.site);
      const siteUrl = `http://127.0.0.1:${siteServer.address().port}`;
      await playDemo(ctx.browser, siteUrl, ctx.shot);
      await accentOn(ctx, `${siteUrl}/demo/`, "demo");
      await playTourInThePost(ctx.browser, siteUrl, ctx.shot);
      siteServer.close();
    },
  },
];
