---
date: 2026-12-24
authors: [ian]
categories: [Practice]
slug: ask-a-question-about-a-period
---

# Ask Debrief about a period, yourself or through an assistant

*"When were BLUE ONE and RED ONE within 2 nmi of each other in serial 2?"* Until now that meant stepping through time and watching the Tote. Debrief now answers it in one go, and VS Code's chat can ask it for you, if you let it.

<!-- more -->

*Everything here uses the sample exercise. No real data was used, and we checked the models' answers against Debrief's own figures.*

## Three new tools

Select two tracks and open the Tools view. None of these draws on the map or changes the plot, and all three also run across a set of plots.

**Periods in range** gives each period the tracks were within a range of each other. For serial 2, at 2 nmi:

| Start | End | Duration (min) | Closest (nmi) |
| --- | --- | --- | --- |
| 12:21:00 | 12:54:37 | 33.6 | 1.42 |
| 13:05:06 | 13:20:53 | 15.8 | 1.74 |
| 14:02:52 | 14:19:19 | 16.5 | 1.64 |
| 15:35:27 | 15:55:41 | 20.2 | 1.52 |
| 16:13:13 | 16:23:28 | 10.2 | 1.95 |
| 16:35:03 | 16:51:03 | 16.0 | 1.83 |

**Measure over time** gives range, bearing, speed or any of the Tote's other measures at equal steps.

**Key events** puts the story of two tracks in time order, and says where each line came from. Part of serial 2:

| Time | Event | Detail | Source |
| --- | --- | --- | --- |
| 12:24:00 | First cut | Bow sonar, bearing 257.5° | Sensor Bow sonar |
| 12:33:46 | Closest approach | RED ONE 1.42 nmi from BLUE ONE, bearing 299.9° | Tracks BLUE ONE and RED ONE |
| 12:40:00 | Narrative, Sonar | Bow sonar contact, bearing 317.2°T. Classifying. | Narrative, BLUE ONE |

The first cut is 16 minutes before the narrative's first mention of a contact. Side by side, that is easy to see. In [yesterday's test](2026-12-23-can-a-language-model-drive-debrief.md) both small models, at least once, took a first detection from the narrative instead.

## Letting an assistant read

An assistant such as VS Code's chat can now use these tools, and a few that find plots and read the narrative. It can look, but it can't change anything.

It starts with no access. Run **Debrief: Let an assistant read catalogues…** and choose for each catalogue:

![The choice for the sample exercise: No model, Offline models only (as now), or Any model, with the warning that what an online model reads leaves this machine](images/phase-4/assistant-which-models.png)

**"Offline models only" is a safeguard against a mistake, not a security control.** VS Code doesn't tell Debrief which model is asking. So Debrief opens the catalogue only while every model VS Code lists is one you have said runs offline, and closes it when another appears. If plots must never leave the machine, rely on the machine's network, not on this.

## Harder to misread

The test showed small models going wrong on answers that could be taken two ways. So the assistant's answers are stricter than a person needs:

- a track or plot goes by its name, and a wrong one is refused with the nearest: *There is no track 'BLUE 1' in Serial 2. Nearest: BLUE ONE.*
- values are in nautical miles, knots and degrees, and say so;
- a time a track doesn't cover is refused, not left blank;
- an ambiguous bearing is given both ways, since choosing the side is your job.

History also now names the model beside the program that made a change.

## Trying it with a real model

We ran two small offline models in VS Code's chat, on a machine with no graphics card and no GitHub account.

![VS Code's chat answering when BLUE ONE first detected RED ONE in serial 1: 08:29 on the bow sonar, at 3.587 nmi, in 1 minute 23 seconds](images/phase-4/assistant-chat-answer.png)

**Qwen 3.5 4B answered three questions out of three correctly**, in one and a half to three and a half minutes each. **LFM 2.5 8B gave no right answer in three tries at one question.** Once it gave a single period, with its ends four minutes out, where there were two, and said nothing was missing. So check what an assistant tells you against the plot.

Trying it also found faults that our earlier check, with a script in place of a model, had missed. "Offline models only" never opened a catalogue, because VS Code always lists one online entry. The names of Debrief's tools were easy to miscopy. Both are corrected.

One caution: VS Code's general assistant can also read the files in the folder you have open, whatever you choose in Debrief. Keep a catalogue outside that folder if an assistant must not read it.

## What we don't know yet

Three questions are too few to rate a model. We haven't yet run the 20 requests again, or tried an online model in the chat. Both are still to do, with questions an analyst would ask.
