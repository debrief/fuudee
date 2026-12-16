"""Command line: import a folder of simulation runs into a catalogue, one plot per REP file.

python -m debrief_io import-runs FOLDER --catalogue CATALOGUE [--mode otg|dr]

Each run's tracks are plotted as its ;;MODE: line says (before its first position),
and over the ground without one; --mode overrides every file.

Runs already in the catalogue are skipped, so the same folder can be imported
again once more runs are in it. Ctrl+C stops after the run being imported is
taken back; the runs imported before it stay.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from debrief_io.runs import import_runs
from debrief_schemas import models
from debrief_stac import Catalogue, CatalogueError


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m debrief_io", description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    runs = commands.add_parser(
        "import-runs", help="import every REP file in a folder, one plot per file"
    )
    runs.add_argument("folder", type=Path, help="the folder of REP files, one per run")
    runs.add_argument(
        "--catalogue", type=Path, required=True, help="the catalogue folder to import into"
    )
    runs.add_argument(
        "--mode",
        choices=("otg", "dr"),
        default=None,
        help="plot every track over the ground (otg) or by dead reckoning (dr), whatever "
        "the files say; without it, each file's ;;MODE: line says, else over the ground",
    )
    args = parser.parse_args(argv)
    if not args.folder.is_dir():
        parser.error(f"{args.folder} is not a folder")
    try:
        catalogue = Catalogue.open(args.catalogue)
    except CatalogueError as error:
        parser.error(str(error))

    def progress(number: int, of: int, name: str) -> None:
        print(f"Importing {number} of {of}: {name}", flush=True)

    report = import_runs(
        catalogue,
        args.folder,
        modes=args.mode,
        agent=models.AgentRef(kind="person", name="analyst"),
        progress=progress,
    )
    for name, why in report.failed:
        print(f"{name} could not be imported: {why}", file=sys.stderr)
    for name in report.omitted:
        print(f"{name}: some content was not imported; the plot's history lists it.")
    print(report.summary())
    return 1 if report.failed else 0


if __name__ == "__main__":
    sys.exit(main())
