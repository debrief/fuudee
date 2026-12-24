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

Every analysis tool that gives a table alone (`across.runs_on_sets`), each as a tool of its own, and four more: `find_plots`, `describe_plot`, `measures_at` and `narrative`. That is ten tools in under 12,000 characters (a test holds it), against about 100,000 for `/mcp`. **A scientist's tool is offered with nothing to add**, as it is for a set of plots.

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

What that does not cover:

- VS Code may use a model it does not list. A [fault reported in late 2026](https://github.com/microsoft/vscode/issues/350504) leaves custom endpoints out of the list when no one is signed in to GitHub. If it lists none, the catalogue stays closed; if it lists only an offline one, an online custom endpoint would go unseen.
- What a model has read stays in that chat. Choosing an online model later in the same chat sends it.
- An Ollama provider can point at another machine.

So it is a guard against a mistake, not a control an accreditor could rely on. Where plots must not leave the machine, the machine's network is what ensures it.

Considered: two addresses, one for each kind of model, chosen in VS Code's list of tools (it moves the same trust to a tick box, with nothing checking it); and our own chat panel, which would know its model (more to build and keep, for what VS Code has).

## Not here

Proposals an analyst accepts; a check of the narrative against the tracks; drafts with checked figures; the playground, which has no chat. The 20 requests of the trial have not been run again on these tools.
