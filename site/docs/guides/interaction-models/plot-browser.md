# Plot browser

How an analyst finds plots across their catalogues, tags them, marks favourites and opens one: one list of every plot, filtered and sorted, with each plot's period as a bar on one time axis. The requirements are in `docs/plot-browser-srd.md` (BRW-01 to BRW-42); the design is `docs/notes/plot-browser.md`. This page covers the list, the map, the filters, the details, tagging and favourites. Choosing a set of plots and running a tool on it follow.

## Requirements cited

| SRD | Requirement |
| --- | --- |
| BRW-01 | An editor tab in VS Code, a panel in the playground and the web demo, drawn by one component. |
| BRW-02, BRW-04 | Every catalogue's plots as one set; a catalogue that cannot be read named, with why. |
| BRW-05, BRW-07, BRW-13, BRW-30 | A map of the same plots: outlines from each item's bounding box, a sketch of the tracks of the plot pointed at, pan and zoom, Filter to map view. |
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
3. **The map.** Beside the list, the details beneath it; below the list in a narrow pane, where it folds away. Each plot the list shows is outlined from its catalogue item's bounding box, the larger beneath, so a small one can still be pointed at; the plot's file is not read. The plot under the pointer, in the list or on the map, or else the one selected, is also sketched: its tracks, read from its plot file and thinned to 200 points a track (300 tracks at most), asked for once the pointer rests for 150 ms, kept for the next time, and dropped if the pointer has moved on. The selected outline is heavier, the one under the pointer dashed. Choosing an outline selects its plot and scrolls the list to it. Drag to pan; scroll, + and − to zoom; ⤢ shows every plot. A plot with no bounding box is listed but not drawn, and the map says how many.
4. **Filter to map view.** Off by default, so looking around the map changes nothing else. On, the map's view is the area filter: panning and zooming change the list at once, the map is edged in the focus colour, and a chip *In map view* turns it off. Only plots whose outline meets the view are listed: a plot with no outline is left out while it is on.
5. **Filters.** The search box matches titles, platforms and tags, ignoring case. The filter panel, open by default and folding to a strip, chooses catalogues, tags and favourites only. Each active filter is a chip with a remove button; the count says *12 of 310 plots*, and **Clear filters** clears them all. When nothing matches, the browser says which filters are active.
6. **Details.** Beside the list: the plot under the pointer, or else the one selected, whole: title, catalogue, period, platforms and tags, who last changed its tags and when, **Open plot** and the favourite.
7. **Tags.** **+ Add tag** opens a field offering the tags already used; Enter adds, Escape closes. Each tag has a remove button. A tag is up to 40 characters and matches others ignoring case: *Trial K* and *trial k* are one tag, kept as first written. Tags are written into the plot's STAC item under its lock, re-read first so nobody's change is lost; they are not a step in the plot's history and change nothing that drew from it. A plot in a read-only catalogue cannot be tagged, and its details say so.
8. **Favourites.** The star on a row or in the details (F on the selected row). Favourites are the analyst's own, kept in their Debrief settings by catalogue and item, never in a catalogue. A favourite whose plot is gone is counted, not listed.
9. **Opening.** Double-click, Enter or **Open plot**. In VS Code the plot opens in the plot editor beside the browser; the browser stays open and marks the plot *Open*.
10. **What is kept.** Filters (the map's area among them), sort, and the filter panel's and map's folding are kept for the workspace in VS Code and while the tab is open in the playground; never in a catalogue.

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
  A->>B: rests the pointer on a plot
  B->>H: sketch_asked (the plot)
  H->>H: read its plot file, thin its tracks
  H-->>B: show_plots (sketch), kept
```

## Reference implementation

`vscode/webview/browsercontrol.ts` (the component), `vscode/webview/browsermap.ts` (the map), `vscode/webview/browserlogic.ts` (filtering, sorting, the axis, the area, thinning a sketch), `vscode/webview/panels/flows/browser.ts` (commands, tagging and favourites, for both hosts), `vscode/src/panels/browser.ts` (the VS Code tab), and `debrief/set_tags` and `debrief/rename_tag` in `debrief-tools`.
