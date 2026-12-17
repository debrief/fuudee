---
date: 2026-12-15
authors: [ian]
categories: [Capability]
slug: plot-browser
---

# The Plot browser: every plot in one list and on one map, tagged your way

A trial or a run of simulations leaves you with dozens or hundreds of plots across several catalogues, and the Catalogues tree shows them one folder at a time. The Plot browser shows them all in one list, with each plot's period as a bar on one time axis, a map of where each one is, filters to narrow it down, and tags to gather the plots that belong together.

<!-- more -->

*The pictures show the browser with made-up plots; nothing in them is a real trial.*

## One list

![The Plot browser at 1440 pixels, dark theme: filters by catalogue, tag and favourite on the left; the list of 30 plots with title, catalogue, platforms, tags and a bar for each plot's period under day headings from 3 to 7 November; Serial 1 marked Open; on the right a map with each plot's area outlined, Serial 3 selected with a heavier outline and its two tracks sketched, and its details beneath, with + Add tag, Open plot and Add to favourites](images/phase-4/plot-browser-wide.png)

Each row is a plot: its title, its catalogue and period, its platforms (the names of its tracks), its tags and a star for a favourite. The last column is a time line: each plot's period is a bar on one axis for every plot shown, so a week of runs reads at a glance. Press a day's heading to see only the plots on that day. Press any other heading to sort by it, and again to sort the other way. The list draws only the rows in sight, so a thousand plots scroll as easily as ten.

The plot you have open is marked *Open*, in words as well as by its icon. Point at a plot, or select it, and its details show beside the list, whole: nothing is cut short there.

## On the map

Beside the list, a map outlines the area each plot covers, from its catalogue: nothing is opened to draw it. Point at a plot, in the list or on the map, and its tracks are sketched inside its outline, so you can tell at a glance which run went where; the sketch is kept, so pointing at it again is instant. Choose an outline to select its plot, and the list scrolls to it. Drag to pan, scroll or use + and − to zoom, and ⤢ to see every plot again. A plot whose catalogue gives no area is listed but not drawn, and the map says how many.

Looking around the map changes nothing else, until you switch on **Filter to map view**. Then the map's view is a filter: pan or zoom and the list follows at once, showing only the plots in view. The map is edged in colour and a chip says *In map view*; remove the chip, or switch it off, to see them all again.

## Narrow it down

Type in the search box to match titles, platforms and tags. Tick catalogues, tags or **Favourites only** in the filter panel; it folds away to a strip when you want the room. Every filter shows as a chip you can remove, with a count such as *12 of 310 plots*, and **Clear filters** clears them all. When nothing matches, the browser says which filters are active, so an empty list is never a mystery. Your filters and sort are kept for the workspace, and never written into a catalogue.

## Tags and favourites

In a plot's details, **+ Add tag** opens a field that offers the tags already used, so *Trial K* stays *Trial K*; Enter adds it, Escape closes the field. Each tag has a button to remove it. Tags match ignoring case, so *trial k* is the same tag.

A tag is kept in the plot's catalogue, so everyone using that catalogue sees it. It is not a change to the plot: it adds nothing to the plot's history and flags nothing that drew from it. If a colleague tags the same plot at the same moment, neither tag is lost. A plot in a read-only catalogue cannot be tagged, and its details say why.

A favourite is yours alone: press a plot's star (or F on the selected row). Favourites are kept in your own Debrief settings, not in a catalogue. If a favourite's plot is ever removed, the browser counts it rather than leaving a gap.

## Sets of plots

Click a plot to select it, Ctrl-click (Cmd-click on macOS) to add another or take one away, and Shift-click to take every plot in between; from the keyboard, Shift with the arrow keys does the same and Ctrl+A takes them all. **Select all**, beside the count, takes every plot your filters match, so *all the CPA runs from 4 November* is a filter and one press.

With more than one plot selected, the details are the set's: how many, the tags they hold and how many hold each, with a button to take a tag off them all. **Save set as tag** gives every plot in the set the tag you type, so you can gather the set again later by choosing that tag. Plots in a read-only catalogue are left out, and the browser says so before you start and after.

![The Plot browser filtered to the CPA tag, all 8 matching plots selected: the details say 8 plots selected, with CPA and Trial K each held by 8 of 8 and a field for Save set as tag; in the filter panel the tag Trial K is being renamed Trial K 2026, with Rename on 24 plots, Remove from 24 plots and Cancel](images/phase-4/plot-browser-set.png)

Tags drift: *Serial3* in one catalogue, *serial 3* in another. Press ✎ beside a tag in the filter panel to rename it, or remove it, in every catalogue you can change. The buttons say how many plots it will change, and how many in read-only catalogues will keep the old name, before you press them.

In VS Code, **Focus** gives the browser the whole window, hiding the Side Bar and Panel; **Leave focus** brings them back. None of your settings change.

## Where to find it

In VS Code the browser is an editor tab. It opens by itself when you start VS Code in a workspace with catalogues and no plot open, as Debrief's home page; to turn that off, search Settings for *Plot browser* and clear **Open at start**. Open it at any time with **Browse plots** on the Catalogues view's title bar or in the Command Palette, or with **Browse this catalogue** on a catalogue's menu, which shows that catalogue alone. There is only ever one tab: asking again brings it forward with your filters kept. A plot you open from it opens beside it, so the browser stays where you left it.

In a narrower editor the map and the details move under the list, and the map folds away when you want the room:

![The Plot browser at 800 pixels: the filters above, the list with the Catalogue and Platforms columns folded away, then the map with Serial 3's tracks sketched, and its details below](images/phase-4/plot-browser-narrow.png)

In the playground and the web demo it is the **Plot browser** panel, beside the Timeline and Coverage under the map. Your tags and favourites there last only while the tab is open, and the browser says so. Try it here:

<div class="debrief-demo" data-demo="?panels=browser,catalogue" data-height="720px"></div>

## What is next

Running a tool on a whole set, with progress and Cancel, comes with cross-plot analysis: one result for the set, naming every plot that contributed.
