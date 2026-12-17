"""A cross-plot run from the command line, unattended (CAP-31):

    python -m debrief_tools run-across --tool core.track_summary --track "BLUE ONE" \\
        --tag "Trial K" [--param name=value ...] [--jobs N] [--out result.json]

The plots are chosen by tag across the configured catalogues, by store, or one
by one (STORE:ITEM). Each runs in a worker process as in the service (TL-02),
several at once (--jobs); a tool that hangs fails its plot after --timeout
seconds. Progress goes to stderr, the gathered result (CrossPlotResult) to
--out or stdout. Interrupted (Ctrl+C), the plots not yet run are listed as not
reached and the result so far is still written (CAP-27).
"""

from __future__ import annotations

import getpass
import json
import multiprocessing
import sys
from collections.abc import Callable
from concurrent.futures import FIRST_COMPLETED, Future, ProcessPoolExecutor, wait
from pathlib import Path
from typing import Any, TextIO

from debrief_config import load_config
from debrief_kernel.time import format_utc
from debrief_schemas import models
from debrief_stac import Catalogue, CatalogueError
from debrief_tools import across
from debrief_tools.registry import Registry
from debrief_tools.run import ToolRunError

_registry: Registry | None = None


def _initialise(libraries: list[str]) -> None:
    global _registry
    _registry = Registry.discover(libraries)


def _one(
    location: str, store: str, item: str, tool: str, names: list[str], supplied: dict[str, Any]
) -> str:
    assert _registry is not None
    try:
        catalogue = Catalogue.open(Path(location))
    except Exception as error:  # noqa: BLE001 - this plot fails; the set carries on
        failed = models.CrossPlotRun(
            store=store,
            item=item,
            outcome="failed",
            reason=f"Its catalogue could not be read: {error}",
        )
        return failed.model_dump_json(exclude_none=True)
    run = across.run_on_plot(_registry, catalogue, store, item, tool, names, supplied)
    return run.model_dump_json(exclude_none=True)


def parameter(text: str) -> tuple[str, Any]:
    """name=value, the value read as JSON where it can be (a number, a quantity), else text."""
    name, sep, value = text.partition("=")
    if not sep or not name:
        raise ValueError(f"{text!r} is not name=value")
    try:
        return name, json.loads(value)
    except json.JSONDecodeError:
        return name, value


def chosen_plots(
    config: models.UserConfig, tag: str | None, stores: list[str], plots: list[str]
) -> list[tuple[str, str, str]]:
    """(store, location, item) for each plot asked for, in catalogue order, each once."""
    locations = {s.id: str(s.location) for s in config.stores}
    titles = {s.title.casefold(): s.id for s in config.stores if s.title}
    chosen: list[tuple[str, str, str]] = []

    def add(store: str, item: str) -> None:
        if (store, locations[store], item) not in chosen:
            chosen.append((store, locations[store], item))

    for named in stores:
        store = named if named in locations else titles.get(named.casefold())
        if store is None:
            raise ValueError(f"There is no store {named!r} in your Debrief configuration.")
        for item in Catalogue.open(Path(locations[store])).plot_ids():
            add(store, item)
    for pair in plots:
        store, sep, item = pair.partition(":")
        store = store if store in locations else titles.get(store.casefold(), "")
        if not sep or store not in locations:
            raise ValueError(f"{pair!r} is not STORE:ITEM for a store in your configuration.")
        add(store, item)
    if tag is not None:
        key = tag.casefold()
        for store in config.stores:
            try:
                catalogue = Catalogue.open(Path(store.location))
                for item in catalogue.plot_ids():
                    held = catalogue.read_item(item).properties.debrief_tags or []
                    if any(t.casefold() == key for t in held):
                        add(store.id, item)
            except (CatalogueError, OSError, ValueError):
                continue  # a catalogue that cannot be read holds no plot to run
    return chosen


def run_across(
    libraries: list[str],
    plots: list[tuple[str, str, str]],
    tool: str,
    names: list[str],
    supplied: dict[str, Any],
    agent: models.AgentRef,
    *,
    jobs: int,
    timeout_s: float,
    say: Callable[[str], None],
) -> models.CrossPlotResult:
    """Run the tool on every plot, several at once, and gather the runs (CAP-26, CAP-31)."""
    registry = Registry.discover(libraries)
    declaration = across.check_request(registry, tool, names, supplied).declaration
    started = format_utc(_now_ms())
    runs: dict[int, models.CrossPlotRun] = {}
    pool = ProcessPoolExecutor(
        max_workers=max(1, jobs),
        mp_context=multiprocessing.get_context("spawn"),
        initializer=_initialise,
        initargs=(libraries,),
    )
    pending: dict[Future[str], int] = {}
    try:
        for index, (store, location, item) in enumerate(plots):
            pending[pool.submit(_one, location, store, item, tool, names, supplied)] = index
        while pending:
            done, _ = wait(pending, timeout=timeout_s, return_when=FIRST_COMPLETED)
            if not done:  # nothing finished in time: those running are stopped and fail
                for future, index in list(pending.items()):
                    if future.running():
                        store, _location, item = plots[index]
                        runs[index] = _failed(
                            store, item, f"The tool took longer than {timeout_s:g} seconds."
                        )
                        del pending[future]
                _restart(pool)
                pool = ProcessPoolExecutor(
                    max_workers=max(1, jobs),
                    mp_context=multiprocessing.get_context("spawn"),
                    initializer=_initialise,
                    initargs=(libraries,),
                )
                again = list(pending.items())
                pending = {}
                for _future, index in again:
                    store, location, item = plots[index]
                    pending[pool.submit(_one, location, store, item, tool, names, supplied)] = index
                continue
            for future in done:
                index = pending.pop(future)
                store, _location, item = plots[index]
                try:
                    runs[index] = models.CrossPlotRun.model_validate_json(future.result())
                except Exception:  # noqa: BLE001 - a crashed worker fails its plot
                    runs[index] = _failed(store, item, "The tool stopped unexpectedly.")
                say(f"{len(runs)} of {len(plots)} plots")
    except KeyboardInterrupt:
        say("Cancelled: the plots not yet run are listed as not reached.")
    finally:
        _restart(pool)
    for index, (store, _location, item) in enumerate(plots):
        runs.setdefault(index, models.CrossPlotRun(store=store, item=item, outcome="not_reached"))
    parameters = [models.ParameterValue(name=n, value=v) for n, v in supplied.items()]
    return across.gather(
        declaration, [runs[i] for i in range(len(plots))], names, parameters, agent, started
    )


def _failed(store: str, item: str, reason: str) -> models.CrossPlotRun:
    return models.CrossPlotRun(store=store, item=item, outcome="failed", reason=reason)


def _restart(pool: ProcessPoolExecutor) -> None:
    for process in list(getattr(pool, "_processes", {}).values()):
        process.kill()
    pool.shutdown(wait=False, cancel_futures=True)


def _now_ms() -> int:
    import time

    return int(time.time() * 1000)


def main(args: Any, out: TextIO = sys.stdout, err: TextIO = sys.stderr) -> int:
    """The run-across command: 0 when every plot contributed, 1 when some did not, 2 refused."""
    say = lambda line: print(line, file=err, flush=True)  # noqa: E731
    try:
        config = load_config(Path(args.config) if args.config else None)
        plots = chosen_plots(config, args.tag, args.store, args.plot)
        supplied = dict(parameter(p) for p in args.param)
        if not plots:
            raise ValueError("No plot matches: give --tag, --store or --plot.")
        agent = models.AgentRef(kind="person", name=args.agent or getpass.getuser())
        result = run_across(
            args.library,
            plots,
            args.tool,
            args.track,
            supplied,
            agent,
            jobs=args.jobs,
            timeout_s=args.timeout,
            say=say,
        )
    except (ToolRunError, ValueError, CatalogueError) as error:
        say(str(error))
        return 2
    text = result.model_dump_json(exclude_none=True, indent=2)
    if args.out:
        Path(args.out).write_text(text + "\n", encoding="utf-8")
    elif not args.save_to:
        print(text, file=out)
    say(across.describe(result))
    if args.save_to:
        try:
            target = next((s for s in config.stores if s.id == args.save_to), None)
            if target is None or target.read_only:
                raise CatalogueError(
                    f"There is no writable store {args.save_to!r} in your Debrief configuration."
                )
            item, title = across.save(
                result, config.stores, Catalogue.open(Path(target.location)), args.title
            )
        except (CatalogueError, OSError, ValueError) as error:
            say(f"The result was not saved: {error}")
            return 2
        say(f"Saved as {title!r} ({item.id}) in {target.title}.")
    return 0 if all(str(p.outcome) == "contributed" for p in result.plots) else 1
