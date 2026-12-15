---
date: 2026-12-15
authors: [ian]
categories: [Capability]
slug: folder-of-runs
---

# A folder of simulation runs, imported in one go

Analysts who study simulated trials run one scenario many times, changing its variables each time, and each run writes a REP file. Until now each file was imported on its own, with a question for every track. Now **Import a folder of runs…** on a catalogue's menu imports the whole folder, one plot per run.

<!-- more -->

*The runs in this post are invented, like the rest of Debrief's sample data.*

## A title for each run

A run's file can say what its plot is called:

```text
;; ASSET Build version:4-August-2006 13:34
;;TITLE: Run 07, target at 12 kn, layer depth 60 m
951212 050000.000 NELSON @C 50 20 00.00 N 004 07 00.00 W 090.0 12.0 0
```

The first `;;TITLE:` line names the plot, so the runs are listed by what changed in each, not as `run-01` to `run-24`. Legacy Debrief reads the line as a comment and opens the file as before. A file without the line is titled by its name.

## Importing the folder

Right-click a catalogue in Catalogues and choose **Import a folder of runs…**, then pick the folder. Debrief asks once, *How are the tracks in these 24 runs plotted?*, over the ground or by dead reckoning, and then imports the runs one at a time, showing which one it is on. **Cancel** stops before the next run.

- **Runs already in the catalogue are left alone.** A run is recognised by its contents, whatever the file is called. So the folder can be imported again while the simulation is still running, and only the finished runs since are added. A stopped import carries on from where it stopped.
- **A bad file doesn't stop the rest.** It is listed with why, and the summary says, for example, *Imported 21 runs. 2 runs were already in the catalogue. 1 file could not be imported.* **Show what was not imported** lists the failures and anything each run left out.
- **Overnight, without Debrief open:** `python -m debrief_io import-runs FOLDER --catalogue CATALOGUE --mode dr` does the same from the command line.

In the playground, which can't read a folder from your browser, choose the runs' files together.

## What's next

Each run is now an ordinary plot in the catalogue. The [plot browser](https://github.com/debrief/fuudee/blob/main/docs/plot-browser-srd.md) will find them, and run a measurement across all of them at once. Recording each run's variables (the speed or depth it changed) for sorting and filtering will come once we've seen the analysts' own files.

The [collation guide](../../guides/interaction-models/collation.md#importing-a-folder-of-runs) has the rules, and the [design note](https://github.com/debrief/fuudee/blob/main/docs/notes/folder-of-runs.md) explains why the import goes one run at a time.
