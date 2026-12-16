"""Importing a folder of simulation runs: one REP file per run, one plot per file (EXT-01).

A simulation of one scenario with its variables permuted writes a REP file for
each permutation. Importing them one by one is slow, so a folder is imported in
one go: every REP file in it (not its subfolders), each as a plot of its own,
titled by its ';;TITLE:' line or else its file name. The analyst says once how
the tracks are plotted, over the ground or by dead reckoning, for every run.

A file already in the catalogue, the same bytes as a source of any item there,
is not imported again, so a folder can be imported again after more runs are
added, or after an import was stopped, and only the new runs come in. A file
that cannot be imported is listed with why, and the rest go on. Each file is
imported whole or not at all (store_import), so stopping between files, or
during one, leaves the catalogue with whole plots only.

The hosts run the loop themselves, a file at a time through debrief/import,
so they can show progress and stop (webview/panels/flows/importruns.ts); the
command line runs import_runs. Both find what is already there with
already_imported.
"""

from __future__ import annotations

import io
from collections.abc import Callable, Iterable
from dataclasses import dataclass, field
from pathlib import Path

from debrief_io.importer import Clock, Modes, free_item_id, import_rep, wall_clock
from debrief_schemas import models
from debrief_stac import Catalogue
from debrief_stac.hashing import content_hash

RUN_SUFFIXES = (".rep",)


def run_files(folder: Path) -> list[Path]:
    """The REP files directly in a folder, by name, so runs import in a steady order."""
    return sorted(
        (p for p in Path(folder).iterdir() if p.is_file() and p.suffix.lower() in RUN_SUFFIXES),
        key=lambda p: p.name.lower(),
    )


def source_items(catalogue: Catalogue) -> dict[str, str]:
    """Each source's content hash, to the item that holds it."""
    found: dict[str, str] = {}
    for item_id in catalogue.item_ids():
        for asset in catalogue.read_item(item_id).assets.values():
            if asset.debrief_asset_kind == "source" and asset.debrief_content_hash:
                found.setdefault(asset.debrief_content_hash, item_id)
    return found


def already_imported(catalogue: Catalogue, contents: Iterable[bytes]) -> list[str | None]:
    """For each file's bytes, the item that already holds it as a source, or None."""
    held = source_items(catalogue)
    return [held.get(content_hash(io.BytesIO(data))) for data in contents]


@dataclass
class RunsReport:
    imported: list[tuple[str, str]] = field(default_factory=list)  # (file name, item)
    already: list[tuple[str, str]] = field(default_factory=list)  # (file name, item holding it)
    failed: list[tuple[str, str]] = field(default_factory=list)  # (file name, why)
    not_reached: list[str] = field(default_factory=list)  # file names, when stopped
    # What each imported run did not bring in, by file name, so nothing is dropped silently.
    omitted: dict[str, list[str]] = field(default_factory=dict)

    def summary(self) -> str:
        return runs_summary(
            len(self.imported), len(self.already), len(self.failed), len(self.not_reached)
        )


def _count(n: int, one: str, many: str) -> str:
    return f"{n} {one if n == 1 else many}"


def runs_summary(imported: int, already: int, failed: int, not_reached: int) -> str:
    """The words both the command line and the hosts' flow say at the end."""
    parts = [f"Imported {_count(imported, 'run', 'runs')}."]
    if already:
        parts.append(f"{_count(already, 'run was', 'runs were')} already in the catalogue.")
    if failed:
        parts.append(f"{_count(failed, 'file', 'files')} could not be imported.")
    if not_reached:
        parts.append(f"Stopped before {_count(not_reached, 'run', 'runs')}.")
    return " ".join(parts)


def import_runs(
    catalogue: Catalogue,
    folder: Path,
    *,
    modes: Modes = None,
    agent: models.AgentRef | None = None,
    clock: Clock = wall_clock,
    progress: Callable[[int, int, str], None] | None = None,
    stop: Callable[[], bool] = lambda: False,
) -> RunsReport:
    """Import every REP file in a folder as a plot of its own, skipping those already in
    the catalogue. progress is told (number, of, file name) before each; stop is asked
    before each, and the runs not reached are listed."""
    report = RunsReport()
    files = run_files(folder)
    held = already_imported(catalogue, (p.read_bytes() for p in files))
    todo = []
    for path, item in zip(files, held, strict=True):
        if item is None:
            todo.append(path)
        else:
            report.already.append((path.name, item))
    for number, path in enumerate(todo, start=1):
        if stop():
            report.not_reached = [p.name for p in todo[number - 1 :]]
            break
        if progress:
            progress(number, len(todo), path.name)
        try:
            done = import_rep(
                catalogue,
                path,
                item_id=free_item_id(path.name, catalogue.item_ids()),
                agent=agent,
                clock=clock,
                modes=modes,
            )
        except KeyboardInterrupt:
            # The run being imported was rolled back whole (store_import).
            report.not_reached = [p.name for p in todo[number - 1 :]]
            break
        except Exception as error:  # noqa: BLE001 - listed with why; the other runs go on
            report.failed.append((path.name, str(error)))
            continue
        report.imported.append((path.name, done.item_id))
        if done.omitted:
            report.omitted[path.name] = done.omitted
    return report
