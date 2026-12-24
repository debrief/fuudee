"""A tool run across a set of plots, its results gathered into one (CAP-26, CAP-27, CAP-30).

The tool runs on each plot read-only, as on one plot (run.execute), on the
tracks the analyst named once for the whole set: in each plot, the track of
each name, ignoring case. A plot without one of them, or with two tracks of
one name, is skipped and listed with the reason. Only a tool whose results
are numbers, tables or graphs runs on a set: a set run changes no plot.

Each plot's tables are then gathered into one table per title, a Plot column
first, then a column for each run variable the plots hold (CAP-40), and the
plot itself kept for every row, so an outlier leads straight to
the plot that produced it (CAP-30). The provenance lists every plot of the
set: those that contributed, by their content hash when the tool read them,
and those skipped, failed or not reached because the run was cancelled
(CAP-27). The hosts run one plot at a time, to show progress and stop between
plots (BRW-27); the command line runs several at once (CAP-31, __main__.py).
See docs/notes/cross-plot-runs.md.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from debrief_kernel.time import format_utc, parse_utc
from debrief_schemas import models
from debrief_stac import Catalogue, CatalogueError, HistoryError
from debrief_stac.catalogue import Extent
from debrief_tools.declare import Tool
from debrief_tools.parameters import ParameterError, bind
from debrief_tools.registry import Registry
from debrief_tools.run import ToolRunError, execute

# What a tool may return to run on a set: results, and shared state, which a set run ignores.
SET_OUTPUTS = {"non_spatial", "state_change"}
PLOT_COLUMN = "Plot"


class Skipped(Exception):
    """The tool cannot apply to this plot. The message is for the analyst."""


def runs_on_sets(declaration: models.ToolDeclaration) -> bool:
    """Whether a tool may run on a set: it returns results and changes no plot."""
    outputs = set(map(str, declaration.outputs))
    return "non_spatial" in outputs and outputs <= SET_OUTPUTS


def _set_tool(registry: Registry, name: str) -> Tool:
    tool = registry.tools.get(name)
    if tool is None:
        raise ToolRunError(f"There is no tool called {name}.")
    if not runs_on_sets(tool.declaration):
        raise ToolRunError(
            f"{tool.declaration.title} changes the plot it runs on, so it cannot run on a set "
            "of plots: only tools that give numbers, tables or graphs can. Those are "
            + ", ".join(
                f"{t.declaration.title} ({name})"
                for name, t in registry.tools.items()
                if runs_on_sets(t.declaration)
            )
            + "."
        )
    return tool


def named_tracks(plot: models.DebriefFeatureCollection, names: list[str]) -> list[str]:
    """The ids of the plot's tracks of these names, in their order (ignoring case)."""
    tracks = [f for f in plot.features if str(f.properties.kind) == "track"]
    ids: list[str] = []
    for name in names:
        found = [t for t in tracks if (t.properties.name or "").casefold() == name.casefold()]
        if not found:
            raise Skipped(f"It has no track {name}.")
        if len(found) > 1:
            raise Skipped(f"It has {len(found)} tracks named {name}.")
        ids.append(str(found[0].id))
    return ids


def _details(catalogue: Catalogue, item_id: str) -> tuple[str, list[models.RunVariable] | None]:
    """The plot's title as its catalogue item gives it, as the browser lists it, and its
    run variables (CAP-39)."""
    try:
        props = catalogue.read_item(item_id).properties
    except (CatalogueError, OSError, ValueError):
        return item_id, None
    return props.title or item_id, props.debrief_variables or None


def check_request(
    registry: Registry, tool_name: str, track_names: list[str], supplied: dict[str, Any] | None
) -> Tool:
    """Refuse a run that would fail on every plot alike: no such tool, one that changes plots,
    a track named twice, or parameters the tool refuses."""
    tool = _set_tool(registry, tool_name)
    folded = [n.casefold() for n in track_names]
    if len(set(folded)) != len(folded):
        raise ToolRunError("A track is named more than once.")
    try:
        bind(tool.declaration, supplied)
    except ParameterError as error:
        raise ToolRunError(str(error)) from None
    return tool


def run_on_plot(
    registry: Registry,
    catalogue: Catalogue,
    store_id: str,
    item_id: str,
    tool_name: str,
    track_names: list[str],
    supplied: dict[str, Any] | None,
) -> models.CrossPlotRun:
    """Run a tool read-only on one plot of a set, on the tracks of these names. Nothing is written.

    Raises ToolRunError only for a request no plot could run (check_request); what
    becomes of this plot, skipped or failed, is in the answer.
    """
    tool = check_request(registry, tool_name, track_names, supplied)

    def ended(outcome: str, reason: str, title: str | None = None) -> models.CrossPlotRun:
        return models.CrossPlotRun(
            store=store_id, item=item_id, title=title, outcome=outcome, reason=reason
        )

    try:
        history = catalogue.history(item_id)
        base = history.base()
        plot = history.plot()
    except (HistoryError, OSError, ValueError) as error:
        return ended("failed", f"Its plot could not be read: {error}")
    title, variables = _details(catalogue, item_id)

    def listed(outcome: str, reason: str) -> models.CrossPlotRun:
        return ended(outcome, reason, title).model_copy(update={"variables": variables})

    try:
        selection = named_tracks(plot, track_names)
    except Skipped as skipped:
        return listed("skipped", str(skipped))
    try:
        result, _ = execute(tool, plot, selection, supplied)
    except ToolRunError as error:
        return listed("failed", str(error))
    if not result.non_spatial:
        return listed("failed", f"{tool.declaration.title} gave no result for it.")
    return models.CrossPlotRun(
        store=store_id,
        item=item_id,
        title=title,
        outcome="contributed",
        content_hash=base.plot_hash,
        variables=variables,
        result=result,
    )


@dataclass
class _Gathering:
    template: models.NonSpatialResult
    columns: list[list[Any]]
    plot_names: list[str]
    plots: list[models.PlotInStore]
    variables: list[dict[str, float | str]]  # each row's plot's run variables, by name


def _values(run: models.CrossPlotRun) -> dict[str, float | str]:
    return {v.name: v.number if v.number is not None else v.text or "" for v in run.variables or []}


def variable_columns(
    names: list[str], rows: list[dict[str, float | str]]
) -> list[models.ResultColumn]:
    """A column for each run variable (CAP-40): numbers where every row's plot holds a
    number, otherwise text, empty for a plot without it. A name is matched ignoring case."""
    columns = []
    for name in names:
        values = [
            next((v for k, v in row.items() if k.casefold() == name.casefold()), None)
            for row in rows
        ]
        if all(isinstance(v, float) for v in values):
            columns.append(models.ResultColumn(name=name, numbers=values))
        else:
            columns.append(
                models.ResultColumn(
                    name=name, strings=["" if v is None else _text(v) for v in values]
                )
            )
    return columns


def _text(value: float | str) -> str:
    return f"{value:g}" if isinstance(value, float) else value


def _shape(table: models.NonSpatialResult) -> list[tuple[str, bool, str | None, str | None]]:
    return [
        (c.name, c.numbers is not None, str(c.quantity_kind) if c.quantity_kind else None, c.unit)
        for c in table.columns
    ]


def _rows(table: models.NonSpatialResult) -> int:
    return max(
        (len(c.numbers if c.numbers is not None else c.strings or []) for c in table.columns),
        default=0,
    )


def _unlike(run: models.CrossPlotRun, gathering: dict[str, _Gathering]) -> str | None:
    """Why this plot's tables cannot join those gathered so far, or None."""
    for table in run.result.non_spatial if run.result and run.result.non_spatial else []:
        held = gathering.get(table.title)
        if held and _shape(held.template) != _shape(table):
            return f"Its table {table.title} has other columns or units than the other plots'."
        if (
            len(
                {
                    len(c.numbers if c.numbers is not None else c.strings or [])
                    for c in table.columns
                }
            )
            > 1
        ):
            return f"Its table {table.title} has columns of different lengths."
    return None


def gather(
    declaration: models.ToolDeclaration,
    runs: list[models.CrossPlotRun],
    track_names: list[str],
    parameters: list[models.ParameterValue],
    agent: models.AgentRef,
    started: str,
) -> models.CrossPlotResult:
    """Each plot's results gathered into one table per title, a Plot column first (CAP-30),
    with every plot of the set and what became of it (CAP-27)."""
    gathering: dict[str, _Gathering] = {}
    listed: list[models.CrossPlotRun] = []
    names: list[str] = []  # the contributing plots' run variables, in the order first met
    for run in runs:
        problem = _unlike(run, gathering) if str(run.outcome) == "contributed" else None
        if problem:
            run = run.model_copy(
                update={"outcome": "failed", "reason": problem, "content_hash": None}
            )
        if str(run.outcome) == "contributed" and run.result:
            name = run.title or run.item
            for table in run.result.non_spatial or []:
                held = gathering.setdefault(
                    table.title, _Gathering(table, [[] for _ in table.columns], [], [], [])
                )
                rows = _rows(table)
                for values, column in zip(held.columns, table.columns, strict=True):
                    values.extend(
                        column.numbers if column.numbers is not None else column.strings or []
                    )
                held.plot_names.extend([name] * rows)
                held.plots.extend([models.PlotInStore(store=run.store, item=run.item)] * rows)
                held.variables.extend([_values(run)] * rows)
            for variable in run.variables or []:
                if variable.name.casefold() not in {n.casefold() for n in names}:
                    names.append(variable.name)
        listed.append(run.model_copy(update={"result": None}))
    tables = []
    for title, held in gathering.items():
        columns = [
            models.ResultColumn(name=PLOT_COLUMN, strings=held.plot_names),
            *variable_columns(names, held.variables),
        ]
        for template, values in zip(held.template.columns, held.columns, strict=True):
            numeric = template.numbers is not None
            columns.append(
                template.model_copy(
                    update={
                        "numbers": values if numeric else None,
                        "strings": None if numeric else values,
                    }
                )
            )
        # Always a table: a number becomes a row per plot, and a graph plots its first
        # column against the rest, which the Plot column would break.
        tables.append(
            models.CrossPlotTable(
                table=models.NonSpatialResult(title=title, presentation="table", columns=columns),
                plots=held.plots,
            )
        )
    return models.CrossPlotResult(
        tool=declaration.name,
        tool_title=declaration.title,
        tool_version=declaration.version,
        track_names=track_names,
        parameters=parameters,
        agent=agent,
        started=started,
        ended=format_utc(int(time.time() * 1000)),
        tables=tables,
        plots=listed,
    )


def describe(result: models.CrossPlotResult) -> str:
    """What became of the set, in a line for the analyst."""
    counts: dict[str, int] = {}
    for run in result.plots:
        counts[str(run.outcome)] = counts.get(str(run.outcome), 0) + 1
    total = len(result.plots)
    said = [f"{result.tool_title} ran on {counts.get('contributed', 0)} of {total} plots"]
    for outcome, words in (
        ("skipped", "skipped"),
        ("failed", "failed"),
        ("not_reached", "not reached"),
    ):
        if counts.get(outcome):
            said.append(f"{counts[outcome]} {words}")
    return ", ".join(said) + "."


def default_title(result: models.CrossPlotResult) -> str:
    """A saved result's title when the analyst gives none: the tool, and how many plots."""
    ran = sum(1 for run in result.plots if str(run.outcome) == "contributed")
    return f"{result.tool_title}, {ran} of {len(result.plots)} plots"


def parents_of(
    result: models.CrossPlotResult, catalogues: dict[str, Catalogue]
) -> tuple[list[models.ItemRef], Extent]:
    """Each plot that contributed, by its catalogue's own id and the content hash it ran at
    (CAP-27, SUB-23), and the extent they cover together, for the result's item. A plot in
    a store not given is named by its store id."""
    parents: list[models.ItemRef] = []
    boxes: list[tuple[float, float, float, float]] = []
    starts: list[int] = []
    ends: list[int] = []
    for run in result.plots:
        if str(run.outcome) != "contributed" or not run.content_hash:
            continue
        catalogue = catalogues.get(run.store)
        parents.append(
            models.ItemRef(
                catalogue=catalogue.id if catalogue else run.store,
                item=run.item,
                title=run.title,
                revision=run.content_hash,
            )
        )
        if catalogue is None:
            continue
        try:
            item = catalogue.read_item(run.item)
        except (CatalogueError, OSError, ValueError):
            continue
        props = item.properties
        if item.bbox:
            boxes.append(tuple(item.bbox))
        start = props.start_datetime or props.datetime
        end = props.end_datetime or props.datetime
        if start and end:
            starts.append(parse_utc(start))
            ends.append(parse_utc(end))
    bbox = (
        (
            min(b[0] for b in boxes),
            min(b[1] for b in boxes),
            max(b[2] for b in boxes),
            max(b[3] for b in boxes),
        )
        if boxes
        else None
    )
    return parents, Extent(bbox, min(starts) if starts else None, max(ends) if ends else None)


def save(
    result: models.CrossPlotResult,
    stores: list[models.KnownStore],
    target: Catalogue,
    title: str | None,
    *,
    allow_newer_schema: bool = False,
) -> tuple[models.StacItem, str]:
    """Save a gathered result in a catalogue as an item of its own (CAP-26), its parents the
    plots that contributed at the revisions they ran at (SUB-23, CAP-27), read through the
    configured stores. The service and the command line both save through this.

    Raises CatalogueError when no plot contributed, or the catalogue refuses the item.
    """
    catalogues: dict[str, Catalogue] = {}
    for known in stores:
        if any(run.store == known.id for run in result.plots):
            try:
                catalogues[known.id] = Catalogue.open(Path(known.location))
            except (CatalogueError, OSError, ValueError):
                continue  # named by its store id, its extent left out
    parents, extent = parents_of(result, catalogues)
    if not parents:
        raise CatalogueError("No plot contributed to this result, so it is not saved.")
    title = (title or "").strip() or default_title(result)
    item = target.save_result(result, title, parents, extent, allow_newer_schema=allow_newer_schema)
    return item, title
