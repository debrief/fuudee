---
date: 2026-12-25
authors: [ian]
categories: [Practice]
slug: does-a-briefing-help-a-small-model
---

# Does a briefing help a small model?

A new analyst gets a briefing: what data we hold, which tools answer what, and what the customer cares about. We gave one to the assistants that read plots in Debrief, and measured whether it helped a small model that runs offline. The answer: **a little, in choosing its tools, but not enough to trust it more.**

<!-- more -->

*Everything here uses the sample exercise and the sample barrier trial. No real data was used, and every answer was checked against Debrief's own figures.*

## The briefing

It's under a page, and VS Code's chat reads it by itself. It covers:

- what a plot holds, and what each part can't tell you: a sensor cut doesn't say what it was of, and a narrative may be wrong or late;
- which tool answers which question;
- what an analyst finds of value: the turning points, each figure with its time and source, and where the narrative and the tracks disagree;
- how to work: take figures from the tools, and say so when the plot doesn't hold the answer.

## The test

We wrote 27 questions over ten areas, from *"I missed serial 2. What happened?"* to *"Which run of the barrier trial had the longest range at first detection?"* Four had no answer in the plots. Qwen 3.5 4B, on a machine with no graphics card, answered each one twice: with the few lines it had before, and with the briefing.

| | Before | With the briefing |
| --- | --- | --- |
| Right | 21 of 27 | 22 of 27 |
| Marked wrong, without saying so | 3 | 3 |
| No answer in 15 minutes | 2 | 1 |

One more right answer is too small a gain to rely on. The answers themselves say more.

**The briefing helped it pick the right tool.** Asked which cargo ship BLUE ONE passed closest to, the model had been searching for times within 0.001 nmi. It named the wrong ship after 14 calls. With the briefing, it was right after seven.

**It didn't stop every mistake.** Briefed or not, the model got one delay wrong, 51 minutes instead of 16, by picking the wrong log entry. One of its written briefs swapped what the two sides intended.

## A fault of our own

We asked whether RED ONE ever detected BLUE ONE in serial 2. The sample records no sensors for RED ONE, so the plot can't say. The model answered *"No, never"*, both times.

Debrief had told it that *RED ONE's sensors made no cut*, which a person could misread too. First detection now says:

> the plot holds no sensor of RED ONE's, so it can't show whether RED ONE detected BLUE ONE

We asked again, twice each way. With the briefing, the model now said both times that the plot can't tell. Without it, the model read the same words and still answered no: RED ONE *"has no sensors on board"*. It took a clear answer and a briefing together.

## What we take from it

The briefing stays, because it costs little. But it works best with clear answers from Debrief, and it's still worth checking what an assistant tells you against the plot.

This was one model, asked each question once, and we wrote both the questions and the briefing. A stronger online model answered 59 of 60 requests in [an earlier test](2026-12-23-can-a-language-model-drive-debrief.md) without a briefing, so we'd expect it to gain less.
