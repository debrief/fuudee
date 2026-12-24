# Project documents

Background documents for Debrief v4, first exported from their live Claude Docs on 11 Oct 2026. The files here are the working copies and are kept up to date in pull requests; the linked live docs are older snapshots, no longer updated. When each document changes, and who sees that it has, is in the engineering guide, [Keeping the documents current](engineering.md#9-keeping-the-documents-current). A document added here is added to a table below; CI checks that it is.

| Document | File | Live doc |
| --- | --- | --- |
| Software Requirements Document (SRD) | [srd.md](srd.md) | https://claude.ai/artifact/DCMfz96c7xVJSwvhakBp6z |
| Plot browser requirements (BRW); supplements the SRD | [plot-browser-srd.md](plot-browser-srd.md) | https://claude.ai/artifact/8vMvp2aohhUdpjwP8TSqJg |
| Panel parity requirements (PAR): the playground and VS Code alike; supplements the SRD | [panel-parity-srd.md](panel-parity-srd.md) | none |
| Delivery plan | [delivery-plan.md](delivery-plan.md) | https://claude.ai/artifact/SQpBSFzqENPG6LVJuGtaMb |
| **Current decision log**, from 11 Oct 2026 (delivery decisions, moved out of the plan) | [decision-log-2026-10.md](decision-log-2026-10.md) | none |
| Decision log, 11 Oct 2026 (SRD open issues) | [decision-log-2026-10-11.md](decision-log-2026-10-11.md) | https://claude.ai/artifact/EaKjZB5XQRSHjG69RfrPcj |
| Decision log, 25 Sep 2026 (SRD framing) | [decision-log-2026-09-25.md](decision-log-2026-09-25.md) | https://claude.ai/artifact/HnvbkhCzbzxyuNayHjAvCS |

Requirement identifiers (SUB-, CAP-, TL-, DEV- and so on) used across the codebase refer to the SRD; PAR- and BRW- to its supplements.

How a change is made, so that each kind of thing is added in one place: the [engineering guide](engineering.md). The root `CLAUDE.md` is its short form, read first by agents.

Design notes, each the shape chosen for one mechanism and why:

| Note | File |
| --- | --- |
| Cross-plot runs | [cross-plot-runs.md](notes/cross-plot-runs.md) |
| Studies across simulation runs | [cross-run-studies.md](notes/cross-run-studies.md) |
| Importing a folder of simulation runs | [folder-of-runs.md](notes/folder-of-runs.md) |
| Plot browser: layout and interaction | [plot-browser.md](notes/plot-browser.md) |
| A suggested first guess for a TMA solution | [tma-suggested-first-guess.md](notes/tma-suggested-first-guess.md) |
| Webviews and startup time | [webview-startup.md](notes/webview-startup.md) |
| An assistant that reads plots | [assistant.md](notes/assistant.md) |
| A hosted VS Code for analyst review | [hosted-review.md](notes/hosted-review.md) |

Protocols and checklists:

| Document | File |
| --- | --- |
| Onboarding trial | [onboarding-trial.md](notes/onboarding-trial.md) |
| Playground review: what the playground cannot show | [playground-review.md](notes/playground-review.md) |

Phase 0 spikes, kept as they were reported:

| Spike | File |
| --- | --- |
| LinkML end to end | [linkml.md](spikes/linkml.md) |
| Pyodide | [pyodide.md](spikes/pyodide.md) |
| Tote and TMA latency | [tote-latency.md](spikes/tote-latency.md) |

Later spikes:

| Spike | File |
| --- | --- |
| Can a language model drive Debrief? | [orchestrator.md](spikes/orchestrator.md) |

Reviews:

| Review | File |
| --- | --- |
| Health check before the analysis-tools phase, 7 Nov 2026 | [review-2026-11-07.md](review-2026-11-07.md) |
