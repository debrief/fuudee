# Asking an assistant

How an analyst lets an assistant, such as VS Code's chat, read plots, and what it may do.

## Requirements cited

| SRD | Requirement |
| --- | --- |
| CAP-46 | An assistant reads the catalogues the analyst opens to it, and no others, and changes nothing. |
| CAP-23 | A change asked for in plain English is confirmed before it is made. Not built yet, so an assistant makes none. |
| CAP-22 | The analyst chooses the side of an ambiguous bearing. |
| SEC-08 | Each program that uses the tool service has a token. |

## Model

1. **Nothing is open to begin with.** **Debrief: Let an assistant read catalogues…**, in the Command Palette, lists the catalogues, each with what it allows now.
2. **The analyst chooses for one catalogue**: *No model*, *Offline models only* or *Any model*. Beside *Any model* it says that what an online model reads leaves the machine.
3. **Debrief says what that comes to.** A catalogue for offline models may be closed for now, and the message names the model that closes it: "VS Code also offers …, not known to run offline".
4. **The assistant asks by name**, and is answered in nautical miles, knots, degrees and UTC. A name that fits nothing is refused with the nearest, and never answered with blanks.
5. **The analyst can close it at any time**, by the same command. What was already read stays in that chat.

*Offline models only* guards against a mistake. VS Code doesn't tell Debrief which model asks, so the catalogue is open only while every model VS Code lists comes from a provider in the setting **Debrief › Assistant: Offline Providers**. Copilot's "Auto", which VS Code lists even when no one is signed in, does not count until someone is. Where plots must not leave the machine, its network is what ensures it.

*The choice covers what is read through Debrief.* VS Code's general agent can also read the files of the folder that is open. Keep a catalogue outside that folder if an assistant must not read it.

```mermaid
sequenceDiagram
    actor Analyst
    participant Host as Extension host
    participant Service as Tool service
    participant Chat as VS Code's chat
    Analyst->>Host: Let an assistant read catalogues…
    Host->>Service: debrief/set_assistant (catalogues open now)
    Host-->>Chat: Debrief's address for assistants, and its token
    Analyst->>Chat: When were they within 2 nmi?
    Chat->>Service: periods_in_range (plot and tracks by name)
    Service-->>Chat: a table, or a refusal with the nearest names
    Chat-->>Analyst: the answer
    Note over Host,Service: a model not known to run offline appears
    Host->>Service: debrief/set_assistant (offline-only catalogues closed)
```

**Keyboard:** the command is a pair of lists; ↑ and ↓ move, Enter chooses, Esc leaves things as they were.

**Not in the playground**, which has no chat. The tools an assistant uses are in its Tools view.

## Reference implementation

- **The choice and what it comes to:** `vscode/src/assistant.ts`, `vscode/src/features/assistant.ts`.
- **What an assistant is offered:** `debrief_tools.assistant`.
