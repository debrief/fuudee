# Plot browser

How an analyst finds plots across their catalogues, tags them, marks favourites and opens one: one list of every plot, filtered and sorted, with each plot's period as a bar on one time axis. The requirements are in `docs/plot-browser-srd.md` (BRW-01 to BRW-44); the design is `docs/notes/plot-browser.md`. This page covers the list, the map, the filters (run variables among them), the details, tagging, favourites, sets of plots, running a tool on a set and Focus. How a run across plots works is in `docs/notes/cross-plot-runs.md`.

## Requirements cited

| SRD | Requirement |
| --- | --- |
| BRW-01 | An editor tab in VS Code, a panel in the playground and the web demo, drawn by one component. |
| BRW-02, BRW-04 | Every catalogue's plots as one set; a catalogue that cannot be read named, with why. |
| BRW-05, BRW-07, BRW-13, BRW-30 | A map of the same plots: outlines from each item's bounding box, a sketch of the tracks of the plot pointed at, pan and zoom, Filter to map view. |
| BRW-06, BRW-08 | One row a plot, each column sorting; the period a bar in the list's last column, on one axis. |
| BRW-09, BRW-36 | A plot opened from the browser opens beside it, and is marked open in words. |
| BRW-10 to BRW-16 | Filters by text, catalogue, tag and favourites, shown as chips with a count; kept for the workspace. |
| BRW-43, BRW-44 | A column for each run variable, sorting numbers in order; each variable's values offered as filters. |
| BRW-17 to BRW-21, BRW-41, BRW-42 | Tags in the plot's STAC item, not a revision, ignoring case; a read-only catalogue's plots left out, saying why. |
| BRW-22 | A tag renamed or removed across every writable catalogue, first saying how many plots it changes. |
| BRW-25, BRW-28 | Plots selected by hand or all those shown; a set saved as a tag. |
| BRW-26, BRW-27, BRW-38 | A tool run on a set: only tools that fit every plot offered, the others with why; progress and Cancel; the result in the results panel, Focus left so it can be seen. |
| CAP-26, CAP-27, CAP-30, CAP-40 | One gathered result, every plot listed with what became of it, each row opening its plot, with each run's variables as columns. |
| BRW-37 | Focus in VS Code: the browser takes the window, and gives it back. |
| BRW-23, BRW-24 | Favourites in the analyst's own settings; those whose plot is gone counted. |
| BRW-32 | In the web demo, tags and favourites last only for the tab, and the browser says so. |
| BRW-33 to BRW-35 | Debrief's home page in VS Code (a setting turns it off); **Browse plots**, **Browse this catalogue**; one tab. |

## Model

1. **Where it opens.** In VS Code: **Browse plots** on the title bar of Catalogues, in the Explorer, and in the Command Palette, **Browse this catalogue** on a catalogue's menu (filtered to it), and by itself when VS Code starts in a workspace with catalogues and no plot open (**Debrief › Plot browser: Open at start** turns this off). There is one tab; asking again brings it forward, its filters kept. In the playground and the web demo it is the **Plot browser** panel, a tab beside the Timeline and Coverage.
2. **The list.** Every plot of every catalogue, newest first: its title, catalogue and period, its platforms (its tracks' names), its tags, its favourite star and a bar for its period. A heading sorts by its column; again, the other way. The time axis's day headings filter to that day. The list draws only the rows in sight, so a thousand plots scroll as easily as ten. When the plots listed are simulation runs with variables (`;;VAR:` lines), each variable gets a column before the period, six at most: its heading sorts numbers in numeric order (8 before 12), text alphabetically, and plots without it go last either way. In a very narrow pane the columns fold away into the details. In the playground, **Try › Import the barrier trial: 24 simulated runs** gives the sample's simulated trial to try this on.
3. **The map.** Beside the list, the details beneath it; below the list in a narrow pane, where it folds away. Each plot the list shows is outlined from its catalogue item's bounding box, the larger beneath, so a small one can still be pointed at; the plot's file is not read. The plot under the pointer, in the list or on the map, or else the one selected, is also sketched: its tracks, read from its plot file and thinned to 200 points a track (300 tracks at most), asked for once the pointer rests for 150 ms, kept for the next time, and dropped if the pointer has moved on. The selected outline is heavier, the one under the pointer dashed. Choosing an outline selects its plot and scrolls the list to it. Drag to pan; scroll, + and − to zoom; ⤢ shows every plot. A plot with no bounding box is listed but not drawn, and the map says how many.
4. **Filter to map view.** Off by default, so looking around the map changes nothing else. On, the map's view is the area filter: panning and zooming change the list at once, the map is edged in the focus colour, and a chip *In map view* turns it off. Only plots whose outline meets the view are listed: a plot with no outline is left out while it is on.
5. **Filters.** The search box matches titles, platforms and tags, ignoring case. The filter panel, open by default and folding to a strip, chooses catalogues, tags and favourites only, and, once a plot holds run variables, each variable's values with how many plots hold each. Values of one variable keep plots holding any of them; two variables keep plots matching both; a plot without the variable is left out. Each active filter is a chip with a remove button; the count says *12 of 310 plots*, and **Clear filters** clears them all. When nothing matches, the browser says which filters are active.
6. **Details.** Beside the list: the plot under the pointer, or else the one selected, whole: title, catalogue, period, platforms and tags, who last changed its tags and when, **Open plot** and the favourite.
7. **Tags.** **+ Add tag** opens a field offering the tags already used; Enter adds, Escape closes. Each tag has a remove button. A tag is up to 40 characters and matches others ignoring case: *Trial K* and *trial k* are one tag, kept as first written. Tags are written into the plot's STAC item under its lock, re-read first so nobody's change is lost; they are not a step in the plot's history and change nothing that drew from it. A plot in a read-only catalogue cannot be tagged, and its details say so.
8. **Favourites.** The star on a row or in the details (F on the selected row). Favourites are the analyst's own, kept in their Debrief settings by catalogue and item, never in a catalogue. A favourite whose plot is gone is counted, not listed.
9. **Opening.** Double-click, Enter or **Open plot**. In VS Code the plot opens in the plot editor beside the browser; the browser stays open and marks the plot *Open*.
10. **Sets.** Click selects a plot; Ctrl-click (Cmd-click on macOS) adds one or takes it away; Shift-click selects every plot from the last one chosen. From the keyboard, Shift with the arrow keys extends the selection, Ctrl+A selects every plot shown and Escape keeps only the current one. **Select all N**, beside the count, takes every plot the filters match. With more than one selected, the details are the set's: how many, the tags its plots hold (*Odd, 3 of 6*), each removable from all of them, and **Save set as tag**, which gives every plot of the set the tag typed, so the set is gathered again by choosing that tag. Plots in read-only catalogues are left out, said before and after.
11. **Renaming a tag.** ✎ beside a tag in the filter panel opens a field with its name. **Rename on N plots** and **Remove from N plots** say how many plots change, and how many in read-only catalogues keep the tag; Enter renames, Escape leaves it. Renamed to a tag a plot holds already, the two become one. A filter on the old name follows it to the new one. It is one change to each plot's item, not a step in any plot's history.
12. **Running a tool on a set.** **Run tool on set…** in the set's details asks two things. First the tracks, by name, from those every plot of the set holds (ignoring case): the tool works on the tracks of those names in each plot. Then the tool: those that fit the tracks come first, and the rest are listed with why not (*Changes the plot, so it runs on one plot at a time*). A tool with parameters opens its form, saying what it acts on. Each plot is then run as it is now, one after another, and nothing is written to any of them. The toolbar shows *Track summary: 12 of 40 plots…* with **Cancel**; the plot running finishes, and the rest are listed as not reached. The results panel shows one table for each table the tool gives, a **Plot** column first, each plot's title a link that opens it, then a column for each run variable the plots hold (CAP-40), then every plot of the set with what became of it (ran, skipped, failed, not reached) and why. A plot missing one of the tracks is skipped. A plot whose table does not match the others is failed. A gathered result is always a table, even from a tool that draws a graph. In VS Code, a run started under Focus leaves Focus so the result can be seen. **Save to catalogue…** in the results panel saves the result as an item of its own (CAP-26): choose the catalogue (the one holding most of its plots comes first) and the title. It records each plot that ran, at the revision it ran at, and writes nothing to the plots. A saved result is listed in the Catalogues tree and in the browser, its row marked *▦ Result*; the **Kind** filter, shown once a catalogue holds results, keeps plots or results. Opening a result shows its tables again; a result selected with plots is left out of a run.
13. **Focus** (VS Code). The browser's editor group is maximised and the side bars and Panel hidden; **Leave focus** shows both of Debrief's side bars and the Panel again. No setting is changed and the Activity Bar stays. VS Code does not tell Debrief which of them were showing before, so leaving Focus shows them all.
14. **What is kept.** Filters (the map's area among them), sort, and the filter panel's and map's folding are kept for the workspace in VS Code and while the tab is open in the playground; never in a catalogue.
15. **Without Python** (playground). When WebAssembly is turned off or Python cannot be downloaded, the sample's plots are still listed, read from the site's files: search, filters, outlines and sketches work, and a plot opens to look at. The catalogue is read-only, so tags cannot be changed and no tool runs; the browser says so above the list.
16. **No plot open** (playground). **Close plot**, beside the plot list in the top bar, closes the plot as closing its editor tab does in VS Code. The Plot browser then takes the map's place, as Debrief's home page (BRW-33), and its own tab says where it went. Opening a plot from it, or choosing one from the list, brings the map back and puts the browser in its tab again.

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
  A->>B: ✎ on a tag, new name, Rename on N plots
  B->>H: tag_rename_asked (tag_name, tag_renamed_to)
  H->>S: debrief/rename_tag (every writable catalogue)
  S-->>H: changed, left out with why
  H-->>B: show_plots (the plots, what to say)
  A->>B: Run tool on set…
  B->>H: set_run_asked (plots)
  H->>A: the tracks, then the tool (and its form)
  loop each plot, until Cancel (set_run_cancelled)
    H->>S: debrief/run_on_plot (read-only)
    S-->>H: contributed, skipped or failed, with why
    H-->>B: show_plots (set_run: 12 of 40 plots)
  end
  H->>S: debrief/gather_runs
  S-->>H: one table, a Plot column first; every plot listed
  H->>H: results panel (show_cross_plot); a row opens its plot
  A->>H: Save to catalogue… (result_save_asked)
  H->>A: the catalogue, then the title
  H->>S: debrief/save_result (parents: the plots that ran)
  S-->>H: the item and its title
  H-->>B: show_plots (the result listed, marked Result)
```

## Reference implementation

`vscode/webview/browsercontrol.ts` (the component), `vscode/webview/browsermap.ts` (the map), `vscode/webview/browserlogic.ts` (filtering, sorting, the axis, the area, thinning a sketch), `vscode/webview/panels/flows/browser.ts` (commands, tagging and favourites, for both hosts), `vscode/webview/panels/flows/crossplot.ts` (running a tool on a set, for both hosts), `vscode/webview/results.tsx` (the gathered result), `vscode/src/panels/browser.ts` (the VS Code tab), and `debrief/set_tags`, `debrief/rename_tag`, `debrief/run_on_plot`, `debrief/gather_runs` and `debrief/save_result` in `debrief-tools`.
