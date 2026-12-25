# Studies across simulation runs

17 Dec 2026. Requirements: SRD CAP-39 to CAP-42, DEP-08. Decisions: [decision log](../decision-log-2026-10.md#decisions-on-studies-across-runs-december-2026). Builds on [importing a folder of runs](folder-of-runs.md) and [cross-plot runs](cross-plot-runs.md).

## The need

Community T (SRD §3) permutes a scenario's variables and runs it many times. The folder import makes each run a plot, and a cross-plot run gathers a tool's table across them, but two things were missing before a trial could be analysed:

1. **Which run had which variables.** They were only in each plot's title, as words. A result could be read row by row but not sorted, grouped or charted by course, speed or pattern.
2. **Tools whose answer is one row per run.** Closest approach draws a line and moves current time, so it cannot run on a set (only tools that change no feature can). No tool gave when a sensor first held a target.

The product owner chose closest point of approach and first detection as the first two measures (geometry and sensor performance), and variables written in the run's file.

## Run variables (CAP-39)

- **The line.** `;;VAR: <name>=<value>`, one variable a line, anywhere in the file: `;;VAR: RED course=225`, `;;VAR: BLUE patrol=box`. A comment to legacy Debrief, as `;;TITLE:` and `;;MODE:` are. Unlike the plotting line it may come after the first position, as it changes nothing about how the file is read; a simulator usually writes it at the top.
- **Typed.** A value that Python's `float` reads (and is finite) is a number; any other is text. Units are the name's business (`RED speed kn=8`): a unit parser would guess, and the result's columns are named by the variable, so the unit shows where the analyst wrote it.
- **Refused lines**, each said in the import's notes: no `=`, an empty name or value, a name over 40 characters, a name given before (ignoring case; the first wins, as for the title).
- **Where they are kept.** On the plot's STAC item, `debrief:variables`, a list of `RunVariable` (`name`, then `number` or `text`), written when the item is made. The item is where the Plot browser and cross-plot runs read a plot's details without opening the plot, and the variables are the source's, as the title is: catalogue metadata, not a step in the plot's history. A plot file passed on alone does not carry them; its source file, kept in the item, does.
- **Not here.** Editing variables after import; variables from any file but REP. The Plot browser's columns, sort and filter by variable came after (BRW-43, BRW-44, 18 Dec 2026).

## Variables in a gathered result (CAP-40)

`debrief/run_on_plot` reads the plot's item and returns its variables with the run (`CrossPlotRun.variables`). `across.gather` then puts a column for each variable after the Plot column of every table, in the order the variables are first met among the contributing plots. A variable every contributing plot holds as a number is a column of numbers, ready to chart; otherwise a column of text, a plot without it given an empty string. The run list in the result keeps each plot's variables, so a saved result still says which run was which (CAP-27).

A variable named like one of the tool's own columns (*Range*, say) gives two columns of that name; renaming one is left until it happens.

Gathering, not the tool, adds them: a tool sees one plot and knows nothing of a study. Any tool that runs on a set gains the columns with no change.

## CPA (CAP-41)

`core.cpa`, on two tracks: one row, *Time*, *Range* (nmi) and *Bearing from* the first track (degrees), from the same kernel function as Closest approach (`closest_approach`). Its outputs are `non_spatial` alone, so it runs on a set. Closest approach is unchanged.

Considered: offering Closest approach for sets and dropping its line, as a set run already drops a change of time. The product owner chose a tool of its own (17 Dec 2026), so a tool on a set does exactly what it does on one plot.

## First detection (CAP-42)

`core.first_detection`, on two tracks, the first the sensor's host (BLUE ONE), the second the target (RED ONE). The first cut of any sensor hosted by the first track, at or after the later of the two tracks' starts and no later than the earlier of their ends, gives one row: *Time*, *Sensor*, *Bearing* (measured), *True bearing* and *Range* (nmi), the last two from the host's interpolated position to the target's at the cut's time.

- **Taken on trust.** A cut does not name what it held, so the tool cannot tell a cut of the target from one of another contact. In a run with one target, the first cut is of it. The tool's judgement text says so.
- **No detection.** A plot with no cut in that time gives no row. A table's numbers cannot be left empty (`ResultColumn.numbers` is a list of floats), so the tool fails with *BLUE ONE's sensors made no cut while RED ONE was tracked*, and on a set that plot is listed as failed with those words. A track with no sensor in the plot is a different case, and is said to be one: *the plot holds no sensor of RED ONE's, so it can't show whether RED ONE detected BLUE ONE*. The count of runs without a detection is read from the run list, not the table. Allowing empty numbers would change the result's file type in both languages; it waits until a study needs non-detections in the same table.

## The sample trial (DEP-08)

The barrier trial's 24 runs gain three variables (`RED course`, `RED speed`, `BLUE patrol`) and BLUE ONE's bow sonar, its cuts written as `;SENSOR:` lines with no range. The sonar is the sample's own model (`synth.sonar_bearings`): a passive bow sonar with baffles astern, holding RED ONE within a detection range that is longer when RED ONE is faster (louder), gained and lost at random. So the two measures differ by run for reasons an analyst can find: CPA by course and patrol, first detection by speed (about 1.6 nmi at 4 kn, 2.9 at 8 kn with seed 1995) and by where BLUE ONE was pointing. The review copy adds a catalogue *Barrier trial, analysed* with the runs imported and both tools' results saved (`run-across --save-to`), so a reviewer sees a study without running one.

## Not done

- Charting a gathered table by a variable in the results panel (it shows a table).
- A detection's own target: cuts carry no contact id.
