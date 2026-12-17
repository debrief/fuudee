---
date: 2026-12-17
authors: [ian]
categories: [Capability]
slug: studies-across-runs
---

# How close, and how soon heard: a study across simulation runs

A simulated trial changes a few things from run to run: the target's course and speed, the patrol's pattern. What you want at the end is a table of the outcome against those choices. Debrief now reads each run's choices from its file, and has two tools that give one row per run: **CPA** and **First detection**.

<!-- more -->

*The examples use the sample barrier trial, which is made up; nothing here is from a real trial.*

## Say what the run was

A simulator can write each choice into the run's REP file as a line of its own:

```
;;TITLE: Barrier trial, run 07: RED ONE 200° at 8 kn, BLUE ONE box
;;VAR: RED course=200
;;VAR: RED speed=8
;;VAR: BLUE patrol=box
```

When the file is imported, alone or in a folder of runs, Debrief keeps these with the plot in its catalogue. A value that reads as a number is kept as a number, anything else as words. Put the units in the name if they matter (`RED speed kn=8`). Legacy Debrief reads the lines as comments, so the files still open there.

## Two tools, one row each

**CPA** takes two tracks and gives when they were closest, how close, and the bearing from the first to the second then. It draws nothing and leaves the time alone, so it can run on a whole set. **Closest approach**, which draws the line and moves current time, is still there for one plot.

**First detection** takes the track carrying the sensors, then the target. It finds the first cut by any of the first track's sensors while both are tracked, and gives the time, the sensor, the bearing it measured, and the true bearing and range to the target then.

## Run them across the trial

Select the runs in the Plot browser, press **Run tool on set…**, choose *BLUE ONE* and *RED ONE*, then CPA or First detection. The table now has a column for each of the run's variables straight after the **Plot** column, so you can sort by speed, or copy the table into a spreadsheet and group by pattern.

In the sample trial, the first detection range is about 1.6 nmi when RED ONE makes 4 kn and about 3 nmi at 8 kn, because the sample's sonar hears a faster target further off. A few runs are heard much closer than others at the same speed: those are the rows to open and look at, perhaps RED ONE coming up BLUE ONE's baffles astern.

From the command line, the result can also be saved straight into a catalogue:

```
python -m debrief_tools run-across --tool core.first_detection --track "BLUE ONE" --track "RED ONE" --store barrier-trial --save-to barrier-trial
```

## Things to know

- A sensor cut doesn't say what it was of. First detection takes the first cut while both tracks are tracked to be of the target, so check that nothing else was held first.
- A run with no detection gives no row. It is listed under the table as failed, saying that no cut was made, so count those from the list.
- The Plot browser can't filter or sort the plots themselves by variable yet. That's next.

To try it, `python -m debrief_sample runs FOLDER` writes the 24 runs, now with their variables and BLUE ONE's sonar cuts, ready for **Import a folder of runs…**. The review copy also has *Barrier trial, analysed*: the runs already imported, with both results saved beside them.
