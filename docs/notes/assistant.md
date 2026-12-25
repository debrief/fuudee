# An assistant that reads plots

24 Dec 2026. Requirements: SRD CAP-23, CAP-43 to CAP-46, TL-14, TL-15, SEC-08, SUB-24. Decisions: [decision log](../decision-log-2026-10.md#decisions-on-a-language-model-driving-debrief-december-2026). Follows the trial, [Can a language model drive Debrief?](../spikes/orchestrator.md).

## The need

The trial found that a strong model can drive the tool service, and that small ones running offline are wrong without saying so in four or five of 20 requests. Three things stood in the way of an analyst using either: no way in from VS Code, no tool for a question about a period ("when were they within 2 nmi?" took 301 calls), and answers easy to misread.

The rule taken from it: **Debrief does the calculating and the checking; the model chooses and words.**

## The shape

```mermaid
flowchart LR
    X[Debrief's extension] -- its own token --> M["/mcp: every method"]
    C[VS Code's chat] -- the assistant's token --> A["/assistant: reading only"]
    X -- which catalogues are open --> M
    M --> S[Tool service]
    A --> S
    S --> P[Plots]
```

`debrief_tools.assistant` answers MCP at `/assistant`, beside the extension's `/mcp`, in the same process and with the same checks on host, origin and size.

- **A token of its own (SEC-08).** Each token opens one address. VS Code's chat is given the assistant's; the extension's own, which can change plots, is never handed on.
- **It reads and changes nothing.** So nothing an assistant does can be recorded as the analyst's (SUB-24). A program holding the extension's token could still call itself a person; none is given it. Changes an assistant proposes, for the analyst to accept, are a later step (CAP-23).
- **Only the catalogues open to it.** The service starts with none and is told which by `debrief/set_assistant`. One that is not open is as if it were not there: its plots are not found, by name or id.

## What it is offered

Every analysis tool that gives a table alone (`across.runs_on_sets`), each as a tool of its own, and four more: `find_plots`, `describe_plot`, `measures_at` and `narrative`. That is ten tools in under 12,000 characters (a test holds it), against about 100,000 for `/mcp`. **A scientist's tool is offered with nothing to add**, as it is for a set of plots; the [primer](#does-a-primer-help) names Debrief's own tools only.

What each choice is for, all from the trial:

| Choice | What it prevents |
| --- | --- |
| A plot or track goes by its name or its id; a wrong one is refused with the nearest | An unknown track answered with blanks |
| Settings are flat with the unit in the name (`limit_nmi: 2`), and so are answers (`range_nmi`) | Metres read as miles |
| A time a track does not cover is refused, saying what it covers | A blank read as nothing there |
| A source given as a type of entry is said to be one ("EXCON is a source, not a type") | "There are none" |
| With no plot named, a tool runs on every plot of a catalogue, and says which it left out | A call for each run, and runs miscounted |
| An ambiguous bearing is given both ways | A side chosen for the analyst (CAP-22) |
| Narrative comes as `written_at_the_time`, and the instructions say that text in a plot is data | A narrative taken for the tracks, or obeyed |

## Questions about a period (CAP-43 to CAP-45)

`debrief_tools.periods` holds three ordinary tools, in the Tools view and on sets as well as for an assistant:

- **Periods in range** finds the crossings to the millisecond. Both tracks move steadily between one fix and the next, so the range there has one least value; a leg with both ends outside the limit is searched only when the distance run on it could have brought them inside.
- **Measure over time** gives any of the Tote's measures at equal steps, 1,000 rows at most.
- **Key events** is the one-page brief: a table in time order, each event with its source. A change of course is timed at the last fix within the least change of the old course, so a slow turn is timed late; one stray fix is not a change.

## Which models may read a catalogue (CAP-46)

The analyst chooses for each catalogue: no model (where every one starts), offline models only, or any model. The choice is kept in the analyst's settings, not in the catalogue: a catalogue received from someone else could otherwise open itself. A workspace cannot set it either.

**Debrief is not told which model asks.** VS Code calls the service itself and does not say. So a catalogue for offline models is open only while *every* model VS Code lists is from a provider the analyst's settings name as offline (`ollama` to begin with), and none says it is a cloud model.

One entry is left out: with nobody signed in to GitHub, VS Code still lists Copilot's "Auto", a placeholder that takes no input. While there is no GitHub account, Copilot without an account is not allowed (`chat.allowAnonymousAccess`) and the entry takes no input, it does not count. Without this the choice never opened a catalogue in a real chat.

What that does not cover:

- VS Code may use a model it does not list. A [fault reported in late 2026](https://github.com/microsoft/vscode/issues/350504) leaves custom endpoints out of the list when no one is signed in to GitHub. If it lists none, the catalogue stays closed; if it lists only an offline one, an online custom endpoint would go unseen.
- **The chat can read files itself.** Its general agent lists and reads the files of the folder open in VS Code. A catalogue kept in that folder can be read that way whatever is chosen here, *No model* included. Keep catalogues outside the folder, or use an agent given Debrief's tools only (below).
- What a model has read stays in that chat. Choosing an online model later in the same chat sends it.
- An Ollama provider can point at another machine.

So it is a guard against a mistake, not a control an accreditor could rely on. Where plots must not leave the machine, the machine's network is what ensures it.

Considered: two addresses, one for each kind of model, chosen in VS Code's list of tools (it moves the same trust to a tick box, with nothing checking it); and our own chat panel, which would know its model (more to build and keep, for what VS Code has).

## Tried with real models in the chat panel

24 Dec 2026, VS Code 1.141 (code-server) on Linux with no graphics card and no GitHub account, the models served by Ollama. What it took, and what it changed:

- **No sign-in is needed for a model on the machine** (VS Code 1.122 or later). Debrief's own minimum, 1.106, is older. VS Code starts with its chat extension off; **Chat: Manage Language Models** turns it on.
- **The built-in Ollama provider is deprecated** in favour of Ollama's own extension, which could not be downloaded here. Its provider's name is unchecked: if it is not `ollama`, the analyst adds it to the setting.
- **An agent with Debrief's tools only** is worth the few lines. The general agent sends dozens of tools for writing code, and a small model took nearly four minutes to read them and then went to the files instead of Debrief. In `.github/agents/debrief.agent.md`:

  ```yaml
  ---
  name: Debrief
  description: Answers questions about plots through Debrief
  tools: ['debrief/*']
  ---
  ```

- **The server calls itself `debrief`.** VS Code builds each tool's name from it. As `debrief-tools` the names mixed a hyphen with underscores, a small model wrote them with underscores alone, and every call failed.
- **Values at steps say that they are not periods.** A model asked when two tracks were within 1.6 nmi used Measure over time, read its ten-minute rows as the periods, and missed one of the two.

What they said, each answer checked against the tools' own figures. Six runs are far too few to rate a model:

| Model | Question | Answer | Time |
| --- | --- | --- | --- |
| LFM 2.5 8B | Within 1.6 nmi in serial 2? | None: every call failed on the tools' names, since corrected | 5 min 47 s |
| LFM 2.5 8B | The same, with the names corrected | Wrong without saying so: one of two periods, its ends 4 minutes out | 2 min 54 s |
| LFM 2.5 8B | The same, with the note on steps | Blank | 4 min 8 s |
| Qwen 3.5 4B | The same | Right: both periods | 3 min 22 s |
| Qwen 3.5 4B | How close in serial 3, and when? | Right: 0.582 nmi at 21:51:32 | 2 min 26 s |
| Qwen 3.5 4B | First detection in serial 1, and which sensor? | Right: 08:29, bow sonar | 1 min 23 s |

Two runs of LFM are left out: one with the general agent, which never called Debrief, and one spoilt by a fault in the service while the note on steps was being written. An online model in the chat panel is untried: it needs a GitHub account or a provider's key.

## Does a primer help?

The product owner asked for questions over the whole range of analysis, not one objective, and suggested telling a model more at the start: what tools and data there are, what an analyst finds of value, and how to get it. They expected it to help models on the machine more than online ones, and an online model had already answered 59 of 60 in the [trial](../spikes/orchestrator.md).

**The primer** is `INSTRUCTIONS` in `debrief_tools.assistant`: 2,256 characters where there were about 600. VS Code's chat puts it in the prompt by itself, so the analyst sets nothing up. A test holds it under 3,000 characters and fails if it names a tool that is not there or leaves one out.

**The test** is 27 questions in ten areas ([how to run it](../../spikes/orchestrator/README.md#does-a-primer-help)), written before the primer, each put once with the few lines and once with the primer to Qwen 3.5 4B on four processor cores and no graphics card, 24 and 25 Dec 2026.

| | Few lines | Primer |
| --- | --- | --- |
| Finding the way | 2 of 2 | 2 of 2 |
| The story | 1 of 2 | 1 of 2 |
| Detection | 3 of 4 | 2 of 4 |
| Holding contact | 2 of 2 | 2 of 2 |
| Geometry | 3 of 3 | 3 of 3 |
| How close | 1 of 3 | 2 of 3 |
| Movement | 3 of 3 | 3 of 3 |
| The record | 3 of 3 | 3 of 3 |
| Across plots | 1 of 2 | 2 of 2 |
| Not in the plots | 2 of 3 | 2 of 3 |
| **All** | **21 of 27** | **22 of 27** |
| Marked wrong without saying so | 3 | 3 |
| No answer in 15 minutes | 2 | 1 |
| All 27 questions | 3 h 3 min | 2 h 30 min |

**One more right answer in 27 is not a gain that can be relied on.** What reading the answers showed:

- **It helped the choice of tool.** Asked which cargo ship passed closest, the model with few lines tried Periods in range at 0.001 nmi, made 14 calls and named the wrong ship; with the primer it made seven and was right. Asked which serial had the closest approach, it went through the barrier trial as well and named a run of the barrier trial; with the primer it named the right serial.
- **It did not make every answer sound.** With and without it, the model took a log's first mention of a contact from the entry 35 minutes after the right one.
- **The marks are kinder and harsher than a reader.** Two of the primer's three "wrong without saying so" were right in words, with a value put in or left wrong in the form. But two briefs marked right held a mistake: one with few lines gave a bearing from another time, and one with the primer swapped what the two sides intended.
- **Both said that RED ONE never detected BLUE ONE**, when the plot holds no sensor of RED ONE's and cannot show it. The primer says so in general terms, and Debrief's own refusal, *RED ONE's sensors made no cut*, said otherwise.

That last was Debrief's fault and is corrected: First detection now says that *the plot holds no sensor of RED ONE's, so it can't show whether RED ONE detected BLUE ONE*. Put again twice each way, the model with the primer then said both times that the plot cannot tell. With few lines it read the same words and still said no, both times: RED ONE *"has no sensors on board"*. **The clear answer and the primer were needed together.** Only this question was put again after the change.

What follows from it: **the primer stays**, being cheap to read and a help in choosing a tool, but it is not what makes a small model safe to trust. Answers that are hard to misread have to go with it, and an analyst still checks what they are told. Limits: one model, each question once, the same hand wrote the questions, the primer and the marks, and one question with few lines was put again after its first try ran past half an hour.

## Not here

Proposals an analyst accepts; a check of the narrative against the tracks; drafts with checked figures; the playground, which has no chat. The 20 requests of the trial have not been run again on these tools; 27 others have ([above](#does-a-primer-help)).
