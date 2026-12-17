# Cross-plot runs

How a tool runs across a set of plots and its results are gathered into one (CAP-26, CAP-27, CAP-30, CAP-31; Plot browser BRW-26, BRW-27, BRW-38). Decisions: product owner, 16 Dec 2026, build cross-plot runs with the Plot browser rather than leave them for Phase 5; each plot's tracks are chosen **by name, once for the set**.

## What runs

- **Which tools.** A tool runs on a set when its outputs include `non_spatial` and are otherwise only `state_change` (`across.runs_on_sets`). A tool that changes, adds or deletes features would write to every plot, which a cross-plot run never does; its `state_change` (time, selection, view) is dropped, since no plot is open. `debrief/tools_for_selection` with `set_of_plots` offers only these.
- **What it works on in each plot.** The analyst names tracks once for the whole set, in order (`NELSON`, `BLUE`), from those the plots share. In each plot those names are found ignoring case; a plot missing one, or holding two tracks of one name, is **skipped** and listed with the reason. The selection is the track kinds the tool applies to, so the usual applicability check (TL-08) holds for every plot.
- **Read-only.** Each plot is run as it is now, through `run.execute`, and nothing is written: no step, no revision, no flag. Its content hash at that moment (SUB-19) goes into the result (CAP-27).
- **In the worker.** Tool code runs only in the worker process (TL-02), so a crash or a hang fails that plot, not the run: "The tool stopped unexpectedly." or "The tool took longer than N seconds and was stopped."

## Two service methods, not one

`debrief/run_on_plot` runs one plot; `debrief/gather_runs` gathers the runs. A host loops over the set itself, so it shows "12 of 40 plots" and can stop between plots (Cancel); the plots not run are passed as `not_reached`. One method running the whole set would need a progress channel and cancellation the service does not have (README, "Not yet"). The cost is a round trip a plot, small beside a tool run.

## Gathering

- One table per table title the tool returns, with a **Plot** column first holding each row's plot title; `CrossPlotTable.plots` holds each row's `store` and `item`, so a row opens its plot (CAP-30).
- A number becomes a row per plot, and a graph is gathered as a table too: a graph plots its first column against the rest, which the Plot column would break. Drawing one line per plot is for the results panel (PR 7), not the gathered data.
- A plot whose table has other columns or units than those gathered before it, or columns of different lengths, is **failed** with the reason and adds no rows: the table stays one shape.
- `CrossPlotResult` names the tool and its version, the track names and parameters, who ran it and when it started and ended, and every plot of the set with what became of it (`contributed`, `skipped`, `failed`, `not_reached`) and why (CAP-27). Per-plot results are not kept beside the gathered tables.

## The command line (CAP-31)

`python -m debrief_tools run-across` chooses the plots by tag (across every configured catalogue), by store or one by one, runs them in a pool of spawned worker processes (`--jobs`, one plot each at a time, `--timeout` each), says progress on stderr and writes the `CrossPlotResult` as JSON. Ctrl+C marks the rest not reached and still writes the result. With `--save-to STORE` (and `--title`) it also saves the result as a catalogue item, through `across.save`, the path the service's `debrief/save_result` takes (17 Dec 2026). It exits 0 when every plot contributed, 1 when some did not, 2 when the request is refused or the result could not be saved.

## Saving a result (CAP-26, SUB-23)

Decision, product owner, 16 Dec 2026: a saved result is listed in the Catalogues tree and the Plot browser, marked as a result and filterable.

- **Its own item.** `debrief/save_result` (`Catalogue.save_result`) writes a STAC item with `debrief:item_kind: result`, a `result` asset holding a `saved_result` file (the `CrossPlotResult`), and `debrief:parents`: each plot that contributed, by its catalogue's id, item, title and the content hash it ran at. Parents are authoritative; `derived_from` links are written only for parents in the same catalogue, as a hint. Its extent is the union of its parents'. Its id is a slug of its title, made unique; the item is written exclusively, so two saves cannot take one id. Both files are checked before either is written.
- **Where.** The analyst picks the catalogue (the writable one holding most of its plots offered first), then the title (by default *Track summary, 12 of 40 plots*). Saving writes no plot, so it is in `leaves_plot`.
- **Kept apart from plots.** `Catalogue.item_ids()` lists every item; `plot_ids()` lists plots only, and every reader of plots (summaries, collation, figures, the command line's selection, the service's history methods) uses it. A result can be tagged like a plot (BRW-18).
- **Listed.** The tree shows a result with a table icon, *Result · from N plots · period*, no tracks or collation marks. The Plot browser marks its row *▦ Result*, says *Gathered from N plots* in its details, asks no sketch, and offers a **Kind** filter (Plots, Saved results) only when a catalogue holds results. Opening a result (`debrief.openPlot`, the browser's Open result) shows it in the results panel; it is not run on as part of a set.

## Not here

- Asking to save into a catalogue written by a newer Debrief (SUB-35): the refusal is shown as the reason the result was not saved.
- Finding a plot's results from the plot (walking the catalogues for items naming it as a parent).
- Parallel runs from the service: the service has one worker; the browser runs plots one after another.
