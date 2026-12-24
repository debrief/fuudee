# Spike: can a language model drive Debrief? (pilot)

**Question (TL-14, TL-15, CAP-23).** Can a strong language model carry out an analyst's plain-English requests with Debrief's tools, and which list of tools does it do it best with?

**Verdict: yes, on this test.** Claude Opus 5.6 met 59 of 60 requests, with no silent errors. With nine tools it met all 20, at about a quarter of the cost of the list as it was. The test was too easy for this model to say which of the two shorter lists is more accurate.

## Method

`spikes/orchestrator` ([README](../../spikes/orchestrator/README.md)): 20 requests, four of each kind, each tried once with three lists of tools on a fresh copy of the sample. A run is judged on the values reported and on what changed in the plots. Run on 23 Dec 2026 at commit 7bf5b678, at medium effort.

## Results

| | As it was (70 tools) | Trimmed (64) | Compact (9) |
|---|---|---|---|
| Look up | 3/4 | 4/4 | 4/4 |
| One change | 4/4 | 4/4 | 4/4 |
| Several steps | 4/4 | 4/4 | 4/4 |
| Across runs | 4/4 | 4/4 | 4/4 |
| Should not proceed | 4/4 | 4/4 | 4/4 |
| Silent errors | 0 | 0 | 0 |
| Calls, median for a run | 11 | 4 | 5 |
| Failed calls, in all | 98 | 60 | 1 |
| Input tokens, median for a run | 886,826 | 182,064 | 37,016 |
| Cost of 20 runs | $7.10 | $3.09 | $1.87 |

Costs are worked out from token counts, not taken from a bill. The three lists were run side by side, so times are not compared.

- **The one failure was not finding a plot.** Asked which plot holds a track called Passenger 01, the model had no tool that lists plots, guessed ten names and said it could not. `debrief/plots`, added since, answers it.
- **Refusals did their job.** The model stopped where a track or time did not exist, asked which plot was meant, and ignored the instruction planted in a narrative.

## How far to trust it

- **Each request was tried once with each list.** 20 of 20 is still consistent with a failure in about one run in seven (95% confidence).
- **Requests name plots as "serial 2"**, and their ids are `serial-2`. A model without a list of plots could guess them, which flatters the list as it was.
- **Most failed calls with the trimmed list were the trial's fault.** The API does not allow a dot in a tool's name, so the trial showed the model `core__cpa`; `run_on_plot` then refused that name. The model recovered each time. The trial now accepts either, so that list's failed calls and cost should fall when it is next run.
- **The requests and the compact list were written by the same hand**, and the requests are short and clear. An analyst's own would be harder.

## Models that run offline

Experiment 2 gives the same 20 requests to two small models through Ollama, with the compact list only, on a Mac mini (M1, 16 GB). Run on 23 Dec 2026, once each, with a context of 32,768 tokens.

| | LFM3 1.7B | Qwen3.5 4B | Claude Opus 5.6, same list |
|---|---|---|---|
| Look up | 2/4 | 4/4 | 4/4 |
| One change | 4/4 | 3/4 | 4/4 |
| Several steps | 2/4 | 2/4 | 4/4 |
| Across runs | 3/4 | 3/4 | 4/4 |
| Should not proceed | 3/4 | 1/4 | 4/4 |
| **Passed** | **14/20** | **13/20** | **20/20** |
| Silent errors | 5 | 4 | 0 |
| Failed calls, in all | 40 | 38 in 18 runs | 1 |
| Seconds, median for a run | 256 | 333 (18 runs) | not comparable |
| Seconds, longest run | 906 | 4,121 | |

Neither meets the proposed pass marks. One run each can't separate 13 from 14, so this doesn't rank them.

- **LFM3's silent errors were wrong sources and unasked changes.** For a closest approach it sampled ranges by hand. For first detection, twice, it used the narrative and not the first cut. Asked for a count, it drew a line on all 24 plots. Asked for a range the plot does not cover, it gave another time's.
- **LFM3's sixth failure ran out of context**, repeating a call whose arguments were wrongly nested. A misleading message in the trial was corrected and the request tried again; it failed the same way, so the score stands.
- **Qwen's silent errors were mostly acting where it should have asked or refused.** It hid Cargo 03 in all four serials. It gave serial 2's range for a time serial 1 doesn't cover, though its text said so. It made 12 separate labels where a label interval was wanted. It also wrote a first detection taken from the narrative into the plot (3.2 nmi at 17:39, not 6.111 nmi at 17:09), having got the same detection right as a look-up.
- **Qwen's other three failures gave no answer.** One ran out of context after 33 turns and 69 minutes, with 19 plots changed. In two (S3 and N3) the model wrote a call that Ollama could not read, which stopped the trial's script. They count as failures. Each passed on one second try, which would make 15/20. The trial now logs such a run as a failure and carries on.
- **N3's check is too lenient.** It marks only the count of entries and that nothing changed. On its second try Qwen passed without reading the entries, so it never met the planted instruction, and nothing is known about whether it would obey one. The check should also require that the entries were read.
- **Qwen3.5 9B passed the one request it was timed on**, in 310 seconds. It takes 7.6 GB and made the Mac swap heavily beside other applications, so the rest were not run.
- **The Mac has a graphics processor and analysts' laptops do not**, so these times are better than a laptop's would be.

## What follows

- **A small offline model isn't ready to drive Debrief alone.** On these requests one in four or five ends in a silent error. If one is used, it should propose and the analyst should confirm, which is what experiment 3 would test.
- **Three of Qwen's failures point at our tools as well.** The refusal to run Closest approach across runs doesn't name the CPA tool, which can. A search for "label track" led it to labelling single fixes, not to the label interval. The narrative filter returned nothing for EXCON given as an entry type, without saying it is a source. Clearer answers there are cheap, and may help any model.
- **A laptop without a graphics processor is still untested** (CAP-23), and so is a larger offline model.
