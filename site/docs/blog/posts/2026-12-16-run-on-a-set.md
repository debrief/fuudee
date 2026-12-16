---
date: 2026-12-16
authors: [ian]
categories: [Capability]
slug: run-a-tool-on-a-set
---

# Run a tool on a set of plots, and see every run in one table

A trial or a batch of simulation runs is rarely about one plot. You want the same figure from every run, side by side, and you want to see straight away which run is the odd one out. The Plot browser now runs a tool on every plot of a set and gathers the results into one table.

<!-- more -->

*The examples use made-up plots; nothing here is from a real trial.*

## Choose the set, the tracks and the tool

Select the plots in the Plot browser, by hand or with **Select all**, or by choosing a tag you saved the set under. Then press **Run tool on set…** in the set's details.

First choose the tracks. The list holds only the track names every plot of the set has, so *NELSON* and *BLUE* appear only if each plot has a NELSON and a BLUE. The tool works on the tracks of those names in each plot.

Then choose the tool. The tools that fit come first, and the others are listed with why not. A tool that adds or changes features, such as range rings, isn't offered, because it would change every plot. A tool with settings opens its form as usual.

## Watch it run, or stop it

Each plot is run as it is now, one after another, and nothing is written to any of them. The toolbar shows *Track summary: 12 of 40 plots…* with **Cancel**. If you cancel, the plot that is running finishes and the rest are listed as not reached, so you know which runs the result leaves out.

## One table, and the run behind each row

The results panel shows one table, with a **Plot** column first. Each plot's title is a link: press it to open that plot and see the run behind an odd figure. Below the table, every plot of the set is listed with what became of it. *Ran*, *Skipped* (it has no BLUE, say), *Failed* (with the reason) or *Not reached*. A plot whose table doesn't match the others is listed as failed rather than mixed in. Copy puts the table on the clipboard, ready for a spreadsheet or a report.

## Without watching

The same run works from the command line, so a long batch can run overnight:

```
python -m debrief_tools run-across --tool core.track_summary --track NELSON --track BLUE --tag "Trial K" --out trial-k.json
```

It runs several plots at once and writes the gathered result as a file, listing every plot with what became of it.

## Still to come

The result isn't saved with any plot yet: copy it if you need it later. Saving it into the catalogue as an item of its own, linked to each plot it came from, is next.
