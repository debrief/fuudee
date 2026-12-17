# Plot browser

How an analyst finds plots across their catalogues, tags them, marks favourites and opens one: one list of every plot, filtered and sorted, with each plot's period as a bar on one time axis. The requirements are in `docs/plot-browser-srd.md` (BRW-01 to BRW-42); the design is `docs/notes/plot-browser.md`. This page covers the list, the filters, the details, tagging and favourites. The map, choosing a set of plots and running a tool on it follow.

## Requirements cited

| SRD | Requirement |
| --- | --- |
| BRW-01 | An editor tab in VS Code, a panel in the playground and the web demo, drawn by one component. |
| BRW-02, BRW-04 | Every catalogue's plots as one set; a catalogue that cannot be read named, with why. |
| BRW-06, BRW-08 | One row a plot, each column sorting; the period a bar in the list's last column, on one axis. |
| BRW-09, BRW-36 | A plot opened from the browser opens beside it, and is marked open in words. |
| BRW-10 to BRW-16 | Filters by text, catalogue, tag and favourites, shown as chips with a count; kept for the workspace. |
| BRW-17 to BRW-21, BRW-41, BRW-42 | Tags in the plot's STAC item, not a revision, ignoring case; a read-only catalogue's plots left out, saying why. |
| BRW-23, BRW-24 | Favourites in the analyst's own settings; those whose plot is gone counted. |
| BRW-32 | In the web demo, tags and favourites last only for the tab, and the browser says so. |
| BRW-33 to BRW-35 | Debrief's home page in VS Code (a setting turns it off); **Browse plots**, **Browse this catalogue**; one tab. |

## Model

1. **Where it opens.** In VS Code: **Browse plots** on the Catalogues view's title bar and in the Command Palette, **Browse this catalogue** on a catalogue's menu (filtered to it), and by itself when VS Code starts in a workspace with catalogues and no plot open (**Debrief › Plot browser: Open at start** turns this off). There is one tab; asking again brings it forward, its filters kept. In the playground and the web demo it is the **Plot browser** panel, a tab beside the Timeline and Coverage.
2. **The list.** Every plot of every catalogue, newest first: its title, catalogue and period, its platforms (its tracks' names), its tags, its favourite star and a bar for its period. A heading sorts by its column; again, the other way. The time axis's day headings filter to that day. The list draws only the rows in sight, so a thousand plots scroll as easily as ten.
3. **Filters.** The search box matches titles, platforms and tags, ignoring case. The filter panel, open by default and folding to a strip, chooses catalogues, tags and favourites only. Each active filter is a chip with a remove button; the count says *12 of 310 plots*, and **Clear filters** clears them all. When nothing matches, the browser says which filters are active.
4. **Details.** Beside the list: the plot under the pointer, or else the one selected, whole: title, catalogue, period, platforms and tags, who last changed its tags and when, **Open plot** and the favourite.
5. **Tags.** **+ Add tag** opens a field offering the tags already used; Enter adds, Escape closes. Each tag has a remove button. A tag is up to 40 characters and matches others ignoring case: *Trial K* and *trial k* are one tag, kept as first written. Tags are written into the plot's STAC item under its lock, re-read first so nobody's change is lost; they are not a step in the plot's history and change nothing that drew from it. A plot in a read-only catalogue cannot be tagged, and its details say so.
6. **Favourites.** The star on a row or in the details (F on the selected row). Favourites are the analyst's own, kept in their Debrief settings by catalogue and item, never in a catalogue. A favourite whose plot is gone is counted, not listed.
7. **Opening.** Double-click, Enter or **Open plot**. In VS Code the plot opens in the plot editor beside the browser; the browser stays open and marks the plot *Open*.
8. **What is kept.** Filters, sort and the filter panel's folding are kept for the workspace in VS Code and while the tab is open in the playground; never in a catalogue.

```mermaid
sequenceDiagram
  participant A as Analyst
  participant B as Plot browser (component)
  participant H as Host (VS Code or playground)
  participant S as Tool service (Python)
  A->>B: + Add tag, "Trial K", Enter
  B->>H: tags_asked (plots, tags_added)
  H->>S: debrief/set_tags (re-read under lock, tags only)
  S-->>H: changed, left out with why
  H->>H: read the catalogues again
  H-->>B: show_plots (the plots, what to say)
```

## Reference implementation

`vscode/webview/browsercontrol.ts` (the component), `vscode/webview/browserlogic.ts` (filtering, sorting, the axis), `vscode/webview/panels/flows/browser.ts` (commands, tagging and favourites, for both hosts), `vscode/src/panels/browser.ts` (the VS Code tab), and `debrief/set_tags` and `debrief/rename_tag` in `debrief-tools`.
