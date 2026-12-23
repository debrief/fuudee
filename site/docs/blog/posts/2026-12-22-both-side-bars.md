---
date: 2026-12-22
authors: [ian]
categories: [Capability]
slug: both-side-bars
---

# A tidier Debrief in VS Code, laid out for legacy Debrief users

Debrief's views in VS Code used to share one side bar, eight of them stacked, so the Outline of the open plot showed only a few tracks at a time. They are now arranged round the map, in an order that people coming from legacy Debrief will recognise.

<!-- more -->

*The examples use the sample exercise; nothing here is from a real exercise.*

![Debrief in VS Code with serial 1 of the sample exercise open: on the left the time controller, the Outline listing all ten tracks, and the Tools for the two selected tracks; the map in the middle; on the right the Tote comparing BLUE ONE and RED ONE, then Coverage and History](images/phase-4/layout-both-side-bars.png)

Before, the same plot looked like this:

![The layout before: Time, Tote, Catalogues, Coverage, Outline, Timeline and Tools stacked in the left side bar, the Outline showing three of the ten tracks and the Tools out of sight below](images/phase-4/layout-before.png)

## What goes where

- **Left: most of your work.** Time, then the Outline, then the Tools.
- **Right: what you look at beside it.** The Tote, Coverage and History.
- **Below the map: what needs width.** The Timeline and Bearings are tabs of the panel. The map's title bar has a button for each.
- **In the Explorer: Catalogues.** They sit with your other files, where you import plot files. VS Code starts the section folded, at the foot of the Explorer; open it once and it stays open.

![The Explorer with the workspace's files above and Catalogues below, listing the sample exercise's four serials, serial 1 open on the map](images/phase-4/layout-explorer-catalogues.png)

Open a plot from Catalogues and Debrief's own side bar comes forward. With a plot already open the Explorer stays, so you can go from one to the next; press the Debrief icon to go back.

## Make it yours

The right side bar opens by itself with the first plot you open in a workspace. Close it (`Ctrl+Alt+B`, or `Cmd+Option+B` on macOS) and it stays closed. On a laptop that is worth knowing: with both side bars open on a screen 1366 pixels wide, the map has about 710 of them.

As with any VS Code view, drag one by its heading to put it somewhere else. If you had already moved Debrief's views, VS Code keeps them where you put them; **View: Reset View Locations** gives you the new layout.

## You need VS Code 1.106 or later

Earlier versions do not let an extension use the right side bar, so the oldest VS Code Debrief supports is now 1.106, up from 1.95. If your organisation installs VS Code for you, check its version in **Help › About** before you update Debrief.
