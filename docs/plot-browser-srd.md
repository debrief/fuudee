# Plot browser — Software Requirements (Draft)

15 Dec 2026 · @Ian Mayo · supplements [srd.md](srd.md)

## 1. Purpose

The plot browser is the STAC browser of CAP-08, made concrete. It is an editor pane where an analyst finds, tags and gathers plots across one or several catalogues, and starts composite (cross-plot) analysis on the plots found. It browses: it never adds a plot to a catalogue.

- **What it adds.** A list with a timeline column, and a map, kept in step and filtered by text, period, area, platform, catalogue, tag and favourite. Analysts tag plots to group them, favourite plots for themselves, and run a tool across a set of plots.
- **What stays where it is.** The Catalogues tree remains the quick way to open a plot. Collation (coverage, source preference, new data, review flags: CAP-08 to CAP-12) and import stay in the Catalogues tree and the Coverage view.
- **Out of scope.** Importing files, creating or moving catalogues, moving or renaming plots, saved searches, hand-made collections, and serial, phase or participant filters (they wait for the exercise model, SUB-08).
- **Hosts.** VS Code as an editor pane, and the playground and web demo, from one shared webview component.

Related SRD requirements: SUB-15 to SUB-17, SUB-35, CAP-26, CAP-27, CAP-30, CAP-31, CON-05 to CON-10, NFR-01, NFR-06, NFR-13; and the [panel-parity SRD](panel-parity-srd.md). The layout and its reasons are in the design note, [Plot browser](notes/plot-browser.md).

### 1.1 Reading this document

- Identifiers are `BRW-nn`. They use **shall** and **should** as in srd.md §1.2.
- The name an analyst sees is **Plot browser** (*Debrief: Browse plots*). "STAC" is not a word analysts use (language guide).

## 2. Decisions

Taken by the product owner in requirements development, 7 to 15 Dec 2026, and logged in the [decision log](decision-log-2026-10.md).

| # | Question | Decision |
| --- | --- | --- |
| 1 | What the browser is | A richer editor pane for browsing, discovery, favourites, tagging and organising plots |
| 2 | Where tags live | In the plot's STAC item, shared through the catalogue; a tag change is not a revision |
| 3 | Main view | List, map and timeline kept in step, if a working layout can be found (it was: the timeline is a column of the list) |
| 4 | What organising means | Tags group and gather plots of relevance; no saved searches, collections or file moves |
| 5 | What the pane does | Browses one or several catalogues; never adds plots; supports tagging and composite analysis |
| 6 | Composite runs | Select by hand or all matching the filters, run an applicable tool there, and save the set under a tag |
| 7 | Map content | Plot outlines; a sketch of a plot's tracks on hover or selection |
| 8 | Filters | What items hold today, plus tags and favourites |
| 9 | Hosts | VS Code, playground and web demo, one shared component |
| 10 | Form of the UI design | An interactive mock-up at two pane widths |
| 11 | VS Code's layout | A Focus button maximises the pane and hides the side bars and Panel; no setting is changed and the Activity Bar stays |
| 12 | Opening by itself | Yes: as Debrief's home page when a workspace with catalogues starts with no plot open; a setting turns it off |

Data-file schema compatibility is not a constraint on this work: Debrief is not yet in production (product owner, 15 Dec 2026).

## 3. Requirements

### 3.1 Pane and catalogues

- **BRW-01** The browser shall open as an editor pane in VS Code and as a panel in the playground and web demo. All three shall draw it from one host-neutral component; neither host re-implements it.
- **BRW-02** The browser shall show the plots of every configured catalogue as one set (SUB-17), each plot naming its catalogue.
- **BRW-03** The browser shall never add, move, rename or delete a plot or catalogue. Its only writes are tags (to the STAC item) and favourites (to the analyst's settings).
- **BRW-04** A catalogue that cannot be read shall be named, with the reason, while the rest stay browsable.

### 3.2 When and how it is shown

- **BRW-33** When VS Code starts in a workspace with Debrief catalogues and no plot open, the browser shall open as Debrief's home page. A Debrief setting shall turn this off.
- **BRW-34** The browser shall also open from the Catalogues view's title bar (**Browse plots**), the Command Palette (**Debrief: Browse plots**), and a catalogue's menu (**Browse this catalogue**, filtered to it).
- **BRW-35** There shall be one browser tab. Asking for it again shall bring it forward with its filters kept.
- **BRW-36** Opening a plot from the browser shall open it in a plot editor beside the browser, which stays open and marks the plot open.
- **BRW-37** In VS Code, a **Focus** button shall maximise the browser's editor group and hide the side bars and Panel; pressing it again shall restore them. It shall change no VS Code setting, and the Activity Bar stays.
- **BRW-38** A composite run started while Focus has hidden the Panel shall bring the Panel back, so its result can be seen.
- **BRW-39** The browser shall refresh when a catalogue it shows changes (an import, a save, a plot file added), keeping filters and selection.

### 3.3 Views

- **BRW-05** The list (with its timeline column) and the map shall always show the same plots: those matching the current filters. Selecting a plot in one shall select it in the other.
- **BRW-06** The list shall have one row per plot: title, period, catalogue, platforms, tags and favourite, and the run variables of BRW-43. Each column shall sort. The list shall be virtualised. A cell too narrow for its text shall show it whole in a tooltip and in the plot's details.
- **BRW-07** The map shall draw each plot's outline from its STAC bounding box. Hovering over or selecting a plot shall draw a simplified sketch of its tracks, read from its plot file. A plot with no bounding box shall be listed but not drawn, and the map shall say how many are missing.
- **BRW-08** The timeline shall be the list's last column, sharing its rows: one bar per plot across its period, on one time axis for the plots shown. Choosing a day in the axis heading, or dragging across the axis, shall set the period filter.
- **BRW-09** Choosing a plot (double-click, Enter, tap) shall open it in the plot editor. The open plot shall be marked in the list and map, with an icon and words.
- **BRW-40** Beside the map (below it in a narrow pane), the details of the plot under the pointer, or else the selected plot, shall be shown whole: title, catalogue, period, platforms, run variables (CAP-39) and tags.
- **BRW-43** When the plots listed hold run variables (CAP-39), the list shall give each variable a column before the timeline, named by the variable and showing each plot's value, the variables most plots hold first and then in their files' order, six at most (the rest are in the details and filters). Each such column shall sort: numbers in numeric order, text alphabetically, and plots without the variable last, whichever way. In a very narrow pane the columns fold away, as the tags column does. (Decision, product owner, 18 Dec 2026.)

### 3.4 Filters

- **BRW-10** The analyst shall be able to filter by text (title, track names, tags), period, area, platform, catalogue, tag, favourites only and run variable (BRW-44).
- **BRW-11** Filters of different kinds shall combine with AND; several values of one kind shall combine with OR. Each run variable is a kind of its own.
- **BRW-44** The filter panel shall offer, once a plot holds one, each run variable with its values and how many plots hold each: names matched ignoring case, numbers in numeric order, text values matched ignoring case. Choosing values keeps the plots holding the variable at one of them; a plot without the variable is left out. Each value chosen is a chip (*RED speed: 8*) that removes it. Like every filter, these are view state (BRW-16) and read only the STAC items (BRW-15). (Decision, product owner, 18 Dec 2026.)
- **BRW-12** Platform names shall match ignoring case and runs of spaces, as collation's proposals do.
- **BRW-13** The map shall pan (drag) and zoom (scroll, + and − buttons, and **Show every plot**). A **Filter to map view** switch shall make the map's view the area filter: while it is on, panning and zooming change the list at once, and the map is edged in the accent colour. While it is off, panning and zooming change nothing else.
- **BRW-14** Active filters shall show as removable chips, with a count (*42 of 310 plots*) and **Clear filters**. When nothing matches, the browser shall say which filters are active.
- **BRW-15** Filtering shall read only the catalogues' STAC JSON, never a plot file (SUB-15).
- **BRW-16** Filters, sort and layout shall be view state: restored when the pane reopens in the same workspace, never written to a catalogue. The filter panel (catalogues, tags, favourites, run variables) shall be open by default and fold to a narrow strip that shows how many filters are active.

### 3.5 Tags

- **BRW-17** Tags shall be held in the plot's STAC item as a list of short text labels, modelled in LinkML.
- **BRW-18** Changing tags shall not be a revision (CAP-12): it shall not change the item's revision, flag any product or add a step to the plot's history.
- **BRW-19** The analyst shall add or remove a tag on one or many selected plots, offered the tags already used in the catalogues shown. Tags shall match ignoring case.
- **BRW-41** For one plot, tags shall be added and removed in its details: **+ Add tag** opens a field (Enter adds, Escape closes) offering the tags already used as one-press choices, and each tag has a remove button. The field shall say the tag is shared through the catalogue and is not a revision.
- **BRW-20** A tag write shall re-read the item and change only its tags, so a change made by someone else since is never lost (SUB-28).
- **BRW-21** A plot in a read-only catalogue shall not be taggable, saying why (CON-10). Tagging several plots shall say which were left out.
- **BRW-22** The analyst should be able to rename or remove a tag across every writable catalogue shown, as one action that first says how many plots it changes.
- **BRW-42** The item should record who last changed its tags, and when.

### 3.6 Favourites

- **BRW-23** Favourites shall be personal, kept in the analyst's Debrief settings by catalogue and item id, never in a catalogue.
- **BRW-24** A favourite whose plot can no longer be found shall be left out, and the favourites filter shall say how many.

### 3.7 Composite analysis

- **BRW-25** The analyst shall select plots by hand (click, Shift and Ctrl, the keyboard) or with **Select all N matching**.
- **BRW-26** The tools offered for a selection shall be those that apply to every plot in it (TL-08), each with its generated form (TL-07). A tool that does not apply shall be shown with the reason (CON-10).
- **BRW-27** A run shall show progress (*12 of 40 plots*) and be cancellable. Its result shall open in the results panel, with provenance and drill-down as CAP-27 and CAP-30 require. Saving the result (CAP-26) is done from the results panel, not the browser.
- **BRW-28** **Save set as tag** shall apply a tag the analyst names to every plot in the selection, under BRW-21's limits, so the set can be gathered again by its tag.

### 3.8 Performance, accessibility and hosts

- **BRW-29** With 1,000 plots across 5 catalogues, a filter change shall update the list and map within 500 ms (NFR-01), and the list shall appear within 2 s of opening the pane.
- **BRW-30** A track sketch shall appear within 1 s for a plot of up to 300 tracks, cached, and abandoned if the pointer moves on.
- **BRW-31** Everything shall work from the keyboard and by touch (NFR-13). The list shall be the keyboard route to everything the map offers. No mark shall rely on colour alone.
- **BRW-32** In the web demo, tags and favourites shall work on the in-browser catalogue but last only for the tab (DEP-07), and the pane shall say so.

## 4. Changes to the SRD

Made in the same pull request as this document.

| SRD | Change |
| --- | --- |
| CAP-08 | Names the plot browser for finding, tagging and composite runs; collation and import stay in the Catalogues tree and Coverage |
| CAP-12 | A change to an item's tags is not a revision and flags no product; tags are catalogue metadata, outside the plot's history |
| Panel-parity SRD §3.1 | The plot browser is a shared webview component from the start |

## 5. Risks

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| The map adds little | Exercises share one area, so outlines overlap; the map mainly finds the odd plot out | Keep the map cheap (outlines only), and let the list lead |
| Filter to map view drops plots quietly | A small pan changes the list, and a "Select all" set with it | The accent edge and the *Area: map view* chip; watch in trials |
| Tags sit outside plot history | Tags don't travel in a plot file passed to a colleague (PRN-01, PRN-02) | Accept that tags are catalogue-level; record who last changed them (BRW-42) |
| A tag is not a fixed set | Plots tagged later join the set, and read-only plots never can; a re-run may differ | CAP-27's content hashes make each run reproducible; the result lists exactly which plots ran |
| Tag sprawl | Free text across a shared catalogue drifts (*Serial3*, *serial 3*) | Offer existing tags while typing; rename and merge (BRW-22) |
| No serial filter | O and N work by serial; titles are the only clue until SUB-08 exists | A first slice of the exercise model as a later step |
| Opening cost | Every item of every catalogue is read when the pane opens; the [7 Nov review](review-2026-11-07.md) found catalogues re-opened on every call | An mtime-keyed cache, or the optional SQLite index (SUB-16) |
| Scale of the timeline | At 1,000 plots, one bar per row over weeks becomes hard to read | Zoom on the time axis, and sorting by period, before the 1,000-plot budget is tested |
| Two ways to open a plot | The tree and the browser both open plots | The guides say when to use each; walkthrough (a) of CAP-25 starts from the browser |

## 6. Open issues

1. Favourites: personal only (assumed), or also shareable?
2. Should the open plot's platforms be offered as a quick filter (*plots with these platforms*)?
3. The VS Code command behind **Focus** (BRW-37) is to be confirmed against the current VS Code release.
4. A number variable swept over many values (a range of speeds, not two or three) lists every value; a *from* and *to* range filter for numbers would suit it better, and waits for such a study (BRW-44).
