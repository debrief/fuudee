---
date: 2026-12-22
authors: [ian]
categories: [Capability]
slug: both-side-bars
---

# A tidier Debrief in VS Code: the plot on the left, the analysis on the right

Debrief's views in VS Code used to share one side bar, eight of them stacked, so the Outline of the open plot showed only a few tracks at a time. They now have a side bar each side of the map, and the panel below it.

<!-- more -->

*The examples use the sample exercise; nothing here is from a real exercise.*

![Debrief in VS Code with serial 1 of the sample exercise open: on the left the Outline lists all ten tracks, the annotations and the supporting files, with Catalogues below and History and Coverage folded; the map is in the middle; on the right are the time controller, the Tote comparing BLUE ONE and RED ONE, and the Tools for the two selected tracks](images/phase-4/layout-both-side-bars.png)

Before, the same plot looked like this:

![The layout before: Time, Tote, Catalogues, Coverage, Outline, Timeline and Tools stacked in the left side bar, the Outline showing three of the ten tracks and the Tools out of sight below](images/phase-4/layout-before.png)

## What goes where

- **Left: what there is.** The Outline of the open plot, with most of the height, then Catalogues. History and Coverage are folded at the foot.
- **Right: what you do with it.** The time controller, the Tote and the Tools stay in sight together, so you can select two tracks, read the range between them and run a tool without scrolling.
- **Below the map: what needs width.** The Timeline and Bearings are tabs of the panel. The map's title bar has a button for each.

![Bearings opened below the map from its button on the map's title bar, showing the 132 cuts of BLUE ONE's towed array over time, with the Outline, Time, Tote and Tools still in sight](images/phase-4/layout-bearings-panel.png)

## Make it yours

The right side bar opens by itself with the first plot you open in a workspace. Close it (`Ctrl+Alt+B`, or `Cmd+Option+B` on macOS) and it stays closed. On a laptop that is worth knowing: with both side bars open on a screen 1366 pixels wide, the map has about 710 of them.

As with any VS Code view, drag one by its heading to put it somewhere else. If you had already moved Debrief's views, VS Code keeps them where you put them; **View: Reset View Locations** gives you the new layout.

## You need VS Code 1.106 or later

Earlier versions do not let an extension use the right side bar, so the oldest VS Code Debrief supports is now 1.106, up from 1.95. If your organisation installs VS Code for you, check its version in **Help › About** before you update Debrief.
