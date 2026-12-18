// A plot's source read in the browser (SUB-10; product owner, 18 Dec 2026), played on serial 1:
// - the Outline's Supporting files lists BLUE ONE's REP file as a source;
// - choosing it opens it to read, read-only, its lines as imported, said to be a source;
// - Close (and Escape) puts it away, the keyboard back where it was;
// - a supporting file opens the same way, said to be one.
import assert from "node:assert/strict";
import { showPanel } from "./dock.mjs";

export async function playSourceFile(page, shot) {
  const row = (id) => page.locator(`#outline li[data-id="${id}"]`);
  const view = page.locator("#file-view");

  await page.selectOption("#plots", "serial-1");
  await page.waitForFunction(() => document.getElementById("plot-title")?.textContent === "Serial 1", null, { timeout: 60000 });
  await showPanel(page, "outline");
  await page.waitForFunction(() => document.querySelector("#outline li[data-id='section:files']"));
  if ((await row("section:files").getAttribute("aria-expanded")) !== "true") {
    await row("section:files").focus();
    await page.keyboard.press("ArrowRight");
  }
  const source = row("file:source-blue-one.rep");
  await source.waitFor();
  assert.match(await source.innerText(), /blue-one\.rep/);
  assert.match(await source.innerText(), /source/);

  // Chosen: the file as imported, to read, never to change.
  await source.click();
  await view.waitFor({ timeout: 30000 });
  assert.equal(await view.getAttribute("aria-label"), "blue-one.rep");
  assert.match(await view.locator("p.detail").innerText(), /^Source, as imported: never changed by Debrief\. [\d,]+ lines\.$/);
  const text = page.locator("#file-view-text");
  const lines = (await text.innerText()).split("\n").filter(Boolean);
  assert.ok(lines.length > 10, `the REP file's lines shown: ${lines.length}`);
  assert.ok(lines.some((l) => /^\d{6} \d{6}(\.\d+)? /.test(l) && /BLUE_?ONE|"BLUE ONE"/.test(l)), `a REP fix of BLUE ONE: ${lines.slice(0, 3).join(" | ")}`);
  assert.equal(await text.evaluate((e) => e.isContentEditable || e.tagName !== "PRE"), false, "read-only");
  assert.equal(await text.evaluate((e) => document.activeElement === e), true, "the keyboard in the text, to scroll it");
  await shot("source-file");
  await view.locator("button", { hasText: "Close" }).click();
  await view.waitFor({ state: "detached" });

  // A supporting file: the narrative log, kept with the plot.
  await row("file:supporting_file-narrative.txt").click();
  await view.waitFor({ timeout: 30000 });
  assert.match(await view.locator("p.detail").innerText(), /^Supporting file, kept with the plot\./);
  await page.keyboard.press("Escape");
  await view.waitFor({ state: "detached" });
}

export const plays = [{ name: "sourcefile", start: "ready", cost: 8, play: ({ page, shot }) => playSourceFile(page, shot) }];
