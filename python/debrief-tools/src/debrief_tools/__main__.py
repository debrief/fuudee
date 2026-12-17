"""python -m debrief_tools serve [--port N] [--library MODULE ...] | list | methods | rpc-types
| run-across --tool NAME --track NAME ... (--tag TAG | --store STORE | --plot STORE:ITEM) ..."""

from __future__ import annotations

import argparse
import json
import logging
import os
import sys

from debrief_schemas import DocumentKind, dump_document
from debrief_tools import diagnostics, unattended
from debrief_tools.methods import rpc_types, table
from debrief_tools.registry import Registry
from debrief_tools.service import METHODS, serve


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m debrief_tools")
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("serve", "list"):
        command = commands.add_parser(name)
        command.add_argument("--library", action="append", default=[], help="extra tool module")
    # The README's method table, printed from the service's registry.
    commands.add_parser("methods")
    # The extension's types for each method (vscode/src/generated/rpc.ts), from the registry.
    commands.add_parser("rpc-types")
    # A tool across a set of plots, unattended (CAP-31): unattended.py.
    across = commands.add_parser("run-across", help="run a tool across a set of plots")
    across.add_argument("--tool", required=True, help="the tool's name, as list prints it")
    across.add_argument("--track", action="append", default=[], help="a track's name, in order")
    across.add_argument("--tag", help="every plot holding this tag, in every catalogue")
    across.add_argument("--store", action="append", default=[], help="every plot of a store")
    across.add_argument("--plot", action="append", default=[], help="one plot, STORE:ITEM")
    across.add_argument("--param", action="append", default=[], help="a parameter, name=value")
    across.add_argument("--jobs", type=int, default=os.cpu_count() or 1, help="plots at once")
    across.add_argument("--timeout", type=float, default=120.0, help="seconds per plot")
    across.add_argument("--out", help="write the result here, not to stdout")
    across.add_argument("--save-to", help="also save the result as an item in this store (CAP-26)")
    across.add_argument("--title", help="the saved result's title")
    across.add_argument("--config", help="the Debrief configuration to read")
    across.add_argument("--agent", help="who is running it, for the provenance")
    across.add_argument("--library", action="append", default=[], help="extra tool module")
    commands.choices["serve"].add_argument("--port", type=int, default=0)
    commands.choices["serve"].add_argument(
        "--timeout", type=float, default=120.0, help="seconds before a tool call is stopped"
    )
    args = parser.parse_args()
    if args.command == "serve":
        diagnostics.configure("tools")  # redacted, to a local file and stderr (NFR-14)
        serve(args.port, args.library, args.timeout)
        return
    if args.command == "run-across":
        sys.exit(unattended.main(args))
    if args.command == "methods":
        print(table(METHODS), end="")
        return
    if args.command == "rpc-types":
        print(rpc_types(METHODS), end="")
        return
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    registry = Registry.discover(args.library)
    for tool in registry.tools.values():
        print(dump_document(DocumentKind.TOOL_DECLARATION, tool.declaration))
    for problem in registry.unavailable:
        print(json.dumps({"unavailable": problem.__dict__}))


if __name__ == "__main__":
    main()
