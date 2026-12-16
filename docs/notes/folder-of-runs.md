# Importing a folder of simulation runs

15 Dec 2026. Requirements: SRD CAP-34 to CAP-38, EXT-01. Decisions: [decision log](../decision-log-2026-10.md#decisions-on-importing-simulation-runs-december-2026).

## The need

Community T (SRD §3) simulates one scenario many times with its variables permuted, often over a weekend. Each run writes a REP file. Before this change an analyst imported them one at a time, answering the OTG or DR question for every track of every file, and every plot was titled by its file name.

## What was built

- **A title line.** `;;TITLE: <text>` in a REP file titles the plot (`debrief_io.rep.title_line`, `rep_title`). It is a comment to legacy Debrief, which reads `;;` lines silently. A new record type, `;TITLE:`, was rejected because legacy Debrief reports *Line type not recognised* for each file. Treating the first `;;` comment as the title was rejected too, because 22 of the 85 sample REP files start with the ASSET simulator's build stamp.
- **A plotting line** (16 Dec 2026). `;;MODE: DR` or `;;MODE: OTG` before the first position says how every track in the file is plotted (`debrief_io.rep.mode_line`, `RepFile.mode`). Asking once per folder still meant a question for every import, and these analysts nearly always plot over the ground, so the folder import asks nothing: the file says, or it is over the ground. It must come before the first position so a reader (person or parser) knows the mode before reading any fix. The host's explicit answer still wins, so an agent or `--mode` can override a folder. The same day the product owner extended this to single files, so the per-track question, its remembered choice and **Ask again** went; the configuration's `track_import_mode` field is left for a schema pull request of its own.
- **One folder, one plot per file** (`debrief_io.runs`): `run_files` (REP files directly in the folder, by name), `already_imported` (by content hash against every item's source assets), `import_runs` (the command line's loop), `runs_summary` (the words, mirrored in TypeScript's `runsSummary`).
- **Shared item ids.** `debrief_io.importer.free_item_id` replaces three copies of the "file stem, then -2, -3" rule: in `import_rep`, the tool service's `debrief/import` and the playground's `import_file`. This follows rule 4: the third copy builds the mechanism.
- **The hosts' flow** (`vscode/webview/panels/flows/importruns.ts`): choose the runs, then import one run at a time through `debrief/import` with progress and Stop. VS Code lists a folder's runs with `debrief/folder_runs`. The playground cannot read a folder, so it takes REP files chosen together and asks `run_held` in `play.py` for each one.

## Why the hosts run the loop

Progress and cancel for long work belong to the long-running operations model, which is still Phase 2 (`site/docs/guides/interaction-models/long-running-operations.md`). Building that model for one importer would put a mechanism ahead of its second user (CAP-26 composite runs). The host instead calls the existing single-file import once per run, so:

- progress is the host's own (VS Code's progress notification, the playground's note), and Stop is checked between runs;
- each run is atomic already (`store_import` writes nothing until the plot is valid and removes a half-written item), so stopping never leaves half a plot;
- resuming needs no state: a run already imported is recognised by its contents.

The cost is one service round trip per run, small beside parsing. When CAP-26 brings the long-running model, this flow should move onto it. The `progress` method on `RunsHost` is the shape that model will need from a host.

## Not done

- **Run variables** (the permuted values as typed properties on each item, for filtering and sorting in the plot browser): deferred by the product owner until the analysts' own files are seen.
- **Composite analysis across the runs** (CAP-26, CAP-27, the plot browser's composite runs): not built. The imported runs are ordinary plots, ready for it.
