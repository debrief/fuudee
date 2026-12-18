---
date: 2026-12-18
authors: [ian]
categories: [Capability]
slug: browse-by-run-variable
---

# Sort and filter a trial's runs by their variables in the Plot browser

A simulated trial gives one plot a run, and the runs differ by their variables: the target's course and speed, the patrol pattern. The Plot browser now shows those variables, sorts by them and filters on them, so you can find *every run at 8 kn against the box patrol* without reading titles.

<!-- more -->

*The examples use the sample barrier trial; nothing here is from a real trial.*

![The Plot browser at 1440 pixels, dark theme, on the barrier trial's 24 runs and the sample exercise: in the filter panel, Run variables lists RED course 200, 225 and 250, RED speed 4 and 8, and BLUE patrol box, drifting, east-west racetrack and north-south racetrack, each with how many runs hold it, with 8 and box ticked; the chips say RED speed: 8 and BLUE patrol: box, and 3 of 25 plots; the list has columns RED course, RED speed and BLUE patrol before the period, sorted by RED speed; the details of run 07 list its run variables](images/phase-4/plot-browser-run-variables.png)

## A column for each variable

Import a folder of runs whose files carry `;;VAR:` lines, and open the Plot browser. Each variable the listed plots hold gets a column before the period, its value in each row. Press a variable's heading to sort by it: numbers go in numeric order, so 8 kn comes before 12 kn, and plots without that variable, such as an exercise in another catalogue, go last whichever way you sort.

## Filter by value

Under **Run variables** in the filter panel, each variable lists its values and how many runs hold each. Tick values to keep the runs holding them. Two values of one variable keep runs holding either; values of two variables keep runs matching both. Each value you tick appears as a chip above the list, which removes it, and **Clear filters** clears them all.

## Then run a tool on them

The details of a run list its variables. With the runs you want shown, **Select all** and **Run tool on set…** run CPA or First detection on just those, and the gathered table has a column for each variable too.

Try it in the [playground](../../try.md): **Try › Import the barrier trial: 24 simulated runs** makes the sample trial's runs in your browser and imports them, then shows the Plot browser. In VS Code, run `python -m debrief_sample runs FOLDER`, then **Import a folder of runs…** on a catalogue.
