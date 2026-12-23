# Plot browser: layout and interaction

15 Dec 2026. Requirements: [plot-browser-srd.md](../plot-browser-srd.md) (BRW-nn). Interactive mock-up: https://claude.ai/artifact/8rmXRcqyRJ3RfVhbxeuz5C (two artboards, wide and narrow; press Play).

## The layout question

Decision 3 asked for a list, a map and a timeline kept in step, *if a working layout can be found*. Three views side by side do not fit an editor pane that shares its width with the plot editor: at 800 px each would be too small to use.

The answer is to make the timeline a **column of the list**. Each plot's row carries its bar on one time axis, so the list and the timeline share rows and need no width of their own, and no link between them can drift. Only two panes then need room: the list and the map.

| Pane width | Layout |
| --- | --- |
| Wide (about 1200 px and up) | Filter panel on the left (folds to a strip), the list with its timeline column in the middle, the map on the right with the plot's details below it |
| Narrow (about 800 px) | The list with its timeline column, then the map folded below it; filters behind a **Filters** button |

![The plot browser in a wide pane](images/plot-browser/wide-1440.png)

![The plot browser in a narrow pane](images/plot-browser/narrow-800.png)

The sample in the mock-up is fiction: an exercise *CASTLE 26* (a read-only, shared catalogue), a study catalogue, and five runs of a trial *K*.

## Parts

- **Toolbar.** Search (titles, platforms, tags), the active filters as removable chips, *N of M plots* and **Clear filters**.
- **Filter panel.** Catalogues (read-only ones marked), tags with counts, *Favourites only*. Open by default; the chevron folds it to a 40 px strip whose badge counts the active filters.
- **Selection bar.** Appears with a selection: *N plots*, **Select all N matching**, **Run tool…**, **Save set as tag…**, **Clear selection**.
- **List.** Checkbox, favourite star, title with catalogue and period beneath, platforms, the first tag and *+N*, and the timeline column. The axis heading's days are buttons that set the period filter.
- **Map.** Outlines from each item's bounding box; a sketch of the tracks for the plot under the pointer or selected. Drag to pan, scroll or + and − to zoom, a button to show every plot. The **Filter to map view** switch makes the view the area filter, and edges the map in the accent colour while it is on.
- **Details.** The plot under the pointer, or else the selected one, shown whole: title, catalogue, period, platforms and tags, with **+ Add tag** and a remove button on each tag (writable catalogues only), and **Open plot**.
- **Run.** **Run tool…** lists the tools that apply to every selected plot, and greys the others with the reason (*Needs a TMA solution in every plot: 9 of 12 have none*). A run shows *12 of 40 plots…* with Cancel; a cancelled run says how many ran and how many were not reached.
- **Save set as tag.** Names the tag, says how many plots it will reach, and warns which are in read-only catalogues and will be left out.
- **Focus** (VS Code only), at the right of the tab: maximises the pane and hides the side bars and Panel, changing no setting. The Activity Bar stays: hiding it needs `workbench.activityBar.location`, a setting for every editor, which an extension should not change for the analyst.

## Choices made, and why

- **List leads, map supports.** Exercises share one area, so their outlines stack; the mock-up's sample shows it. The map is kept cheap (outlines read from the catalogue alone) and earns its place by finding the plot that sits apart and by the area filter.
- **Outlines, not tracks, by default.** Outlines come from the STAC items, so the map draws without opening a plot file (BRW-15). A plot's tracks are read and sketched only for the plot under the pointer or selected.
- **The map's view filters only when asked.** Panning a map to look should not change a list the analyst is selecting from, so the area filter is a switch, off by default, and shows plainly when it is on.
- **Tags are catalogue metadata.** They are kept in the STAC item and shared through the catalogue, are not a revision, and are not steps in a plot's history (BRW-17, BRW-18). The cost: tags do not travel with a plot file given to a colleague.
- **Saving a set is tagging.** There are no saved searches or collections (decision 4). A saved set is a tag, gathered again by choosing it; reproducibility of a run rests on CAP-27's content hashes, not the tag.
- **One browser tab, home page by default.** It opens by itself when a workspace with catalogues starts with no plot open, which gives new analysts an obvious place to start (decision 12).

## Home page in the playground

The playground always opens a plot as it starts, so BRW-33's home page could not be seen there. **Close plot** in the top bar closes it, as closing the plot's editor tab does in VS Code: the open plot, selection, time and side panel are cleared, the map is hidden and the browser's element moves into the map's place (`showHome` in `vscode/play/host.ts`), back to its tab when a plot is shown again. Moving the element keeps the browser's filters and scroll, as VS Code keeps the one tab (BRW-35). Python is not told: the next plot opened replaces what it holds. Decision, product owner, 17 Dec 2026.

## Without Python in the playground

The playground's catalogue is Python's, in the page (Pyodide). When WebAssembly is turned off or Python cannot be downloaded, `vscode/play/samplecatalogue.ts` reads the sample from the site's own files instead: `catalog.json`, then each item its child links name, summarised by `summariseItem` as VS Code's reader does. The catalogue is then read-only (tagging says so, as for a read-only catalogue), sketches read the plot asset directly, and opening a plot shows it from its files, as the first plot is shown while Python starts. Nothing is written without Python, so there is still one writer. Decision, product owner, 17 Dec 2026.

## Run variables

A trial's runs differ by their variables (CAP-39), so the browser shows and filters them as it does tags, from the STAC item alone. The list gains a column for each variable the plots listed hold, before the timeline, sorting like any other (BRW-43): numbers in numeric order, and plots without the variable last either way, so an exercise among the runs never sits between them. The columns follow the plots listed, so filtering to a trial's catalogue brings them and an exercise catalogue shows none; six at most, so a run with many variables does not push the timeline out of the pane. The filter panel lists each variable's values with counts (BRW-44), the way tags are listed: a trial sweeps few values a variable (the barrier trial's three courses, two speeds and four patrols), so ticking values is quicker than typing a range. Values of one variable combine with OR and variables with AND, so *RED speed 8* and *BLUE patrol box* keep the three runs with both. In the view state (`BrowserState.variables`, `sort_variable`), a number is kept as the list writes it. Decision, product owner, 18 Dec 2026.

## Not yet designed

- A range filter for a number swept over many values (open issue 4).

- Tagging several plots at once, other than **Save set as tag**, and renaming or merging a tag (BRW-22).
- Dragging across the time axis to set a period, and zooming the axis for long studies.
- The empty state with no catalogue, and a catalogue that cannot be read (BRW-04).
- Keyboard paths through the map (BRW-31): the list is the route today.
