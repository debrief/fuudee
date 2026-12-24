"""The playground's Python: Debrief's own libraries, running in the reader's browser.

Pyodide runs this in a Web Worker. Nothing here re-implements Debrief: the
catalogue, history, tools and importers are the same packages the desktop
uses, installed from the wheels this site was built with. The sample exercise
is written into the browser's in-memory file system, so every change, undo and
crash happens there and is gone when the page is closed.
"""

from __future__ import annotations

import base64
import json
import math
import shutil
import time
from pathlib import Path
from typing import Any

import debrief_stac.store as store_module
from debrief_config import (
    load_config,
    narrative_answers,
    tma_error_cut_off,
    track_import_mode,
    update_config,
    with_narrative_answers,
    with_tma_error_cut_off,
    with_track_import_mode,
)
from debrief_io import (
    Choices,
    HostNeeded,
    NoNarrativeError,
    NoSensorDataError,
    SensorReadBefore,
    import_document,
    import_dpf,
    import_narrative,
    import_rep,
    import_sensor,
    preview_narrative,
    preview_sensor,
)
from debrief_io.document_import import SUFFIXES as DOCUMENT_SUFFIXES
from debrief_io.importer import free_item_id, rep_track_names, rep_tracks_and_mode
from debrief_io.runs import already_imported
from debrief_kernel.time import format_utc, parse_utc
from debrief_kernel.units import Quantity
from debrief_sample import walkthrough
from debrief_sample.runs import RUNS, run_text
from debrief_schemas import DocumentKind, dump_document, models
from debrief_stac import (
    Base,
    Catalogue,
    CatalogueError,
    Changes,
    ConfirmationNeeded,
    Conflict,
    HistoryError,
    NewerSchemaError,
    figures,
    tma,
)
from debrief_stac import sensors as plot_sensors
from debrief_stac import tags as plot_tags
from debrief_stac.catalogue import review_flags
from debrief_stac.fixes import describe_largest
from debrief_stac.tote import tote as tote_at
from debrief_tools import Registry, across
from debrief_tools.entries import history_steps, offered_tools, unavailable_tools
from debrief_tools.entries import move as steps_move
from debrief_tools.run import ToolRunConflict, ToolRunError, ToolRunNewerSchema, run_tool

ROOT = Path("/play/catalogue")
YOU = models.AgentRef(kind="person", name="you, in the browser")
COLLEAGUE = models.AgentRef(kind="person", name="a colleague")
PLAYGROUND = models.AgentRef(kind="software_agent", name="the playground")

registry = Registry.discover()
if not registry.tools:  # no entry points in this install: load the core library by name
    registry = Registry.discover(["debrief_tools.core", "debrief_tools.periods"])
catalogue: Catalogue | None = None


def _json(kind: DocumentKind, model: Any) -> Any:
    return json.loads(dump_document(kind, model))


def _cat() -> Catalogue:
    assert catalogue is not None
    return catalogue


def setup() -> str:
    global catalogue
    catalogue = Catalogue.open(ROOT)
    return plots()


def plots() -> str:
    return json.dumps(
        [{"id": s.item_id, "title": s.title or s.item_id} for s in _cat().summaries()]
    )


def tools() -> str:
    """The tools, and those found but not offered with why, as the tool service's tools/list."""
    return json.dumps(
        {
            "tools": [
                _json(DocumentKind.TOOL_DECLARATION, t.declaration) for t in registry.tools.values()
            ],
            "unavailable": unavailable_tools(registry),
        }
    )


def offered(kinds_json: str, set_of_plots: bool = False) -> str:
    """The tools offered for a selection of these kinds: debrief/tools_for_selection's (PAR-15);
    with set_of_plots, only those that can run across a set of plots (CAP-26)."""
    kinds = json.loads(kinds_json)
    declarations = {
        n: t.declaration
        for n, t in registry.tools.items()
        if not set_of_plots or across.runs_on_sets(t.declaration)
    }
    return json.dumps(offered_tools(declarations, kinds))


def open_plot(item: str) -> str:
    """The plot, after finishing any change a crash interrupted (NFR-10)."""
    history = _cat().history(item)
    recovered = history.recover()
    _cat().migrate_presentation(item, YOU)  # a retired presentation.json, as the service does
    head = history.head()
    _, view_hash = _cat().read_view(item)
    return json.dumps(
        {
            "item": _json(DocumentKind.STAC_ITEM, _cat().read_item(item)),
            # With its view (the island): the plot's time window, outside its history.
            "plot": _json(DocumentKind.PLOT, history.plot()),
            "base": {"current": head.current, "plot_hash": head.plot_hash},
            "view_hash": view_hash,
            "steps": history_steps(history),
            "recovered": recovered,
        }
    )


def plot_file(item: str) -> str:
    """The plot's file as saved, whole (its content, island and history): what the
    cross-host parity check compares with VS Code's (vscode/test/parity)."""
    return (ROOT / _cat().plot_path(item)).read_text(encoding="utf-8")


def run(item: str, request_json: str) -> str:
    """Run a tool exactly as the tool service does, and record what it changed."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    state = None
    if request.get("state"):
        from debrief_schemas import load_document

        state = load_document(DocumentKind.SHARED_STATE, json.dumps(request["state"]))
    try:
        outcome = run_tool(
            registry,
            _cat(),
            item,
            request["name"],
            request["selection"],
            request.get("parameters") or {},
            YOU,
            on_conflict=request.get("on_conflict") or "refuse",
            base=base,
            state=state,
            allow_newer_schema=request.get("allow_newer_schema") is True,
        )
    except ToolRunConflict as conflict:
        return json.dumps({"error": str(conflict), "conflict": {"mergeable": conflict.mergeable}})
    except ToolRunNewerSchema as error:
        return json.dumps({"error": str(error), "newer_schema": True})
    except ToolRunError as error:
        return json.dumps({"error": str(error)})
    return json.dumps(
        {
            "result": _json(DocumentKind.TOOL_RESULT, outcome.result),
            "changed": outcome.changed,
            "new_item": outcome.new_item,
        }
    )


def move(item: str, request_json: str) -> str:
    """Undo, redo or go to a step: replay to it (SUB-21), as debrief/undo, debrief/redo and
    debrief/goto do (PAR-15). request: how, step (for goto), the base the reader started
    from (refused if the plot changed since, SUB-28) and allow_newer_schema (SUB-35)."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    try:
        steps_move(
            _cat().history(item),
            request["how"],
            base,
            request.get("step"),
            allow_newer_schema=request.get("allow_newer_schema") is True,
        )
    except Conflict as conflict:
        return json.dumps({"error": str(conflict), "conflict": True})
    except NewerSchemaError as error:
        return json.dumps({"error": str(error), "newer_schema": True})
    except (CatalogueError, HistoryError, ValueError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"ok": True})


def restyle(item: str, request_json: str) -> str:
    """Colour tracks, or hide or show features: a recorded, undoable step like any
    change (SUB-22, decision 12 Oct), as debrief/set_colour and debrief/set_hidden do."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    try:
        if "colour" in request:
            _cat().set_colour(
                item,
                request["features"],
                request["colour"],
                YOU,
                base,
                colour_name=request.get("colour_name"),
            )
        else:
            step = _cat().set_hidden(item, request["features"], bool(request["hidden"]), YOU, base)
            # Cuts hidden or shown: what that does to the solutions rooted in them (27 Oct 2026).
            if step is not None:
                notes = _cat().history(item).steps()[step - 1].records[0].notes or []
                return json.dumps({"ok": True, "notes": list(notes)})
    except Conflict:
        return json.dumps({"error": "The plot was changed elsewhere, so nothing was changed."})
    except (CatalogueError, HistoryError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"ok": True})


def frequencies(item: str, request_json: str) -> str:
    """How often tracks are labelled, marked with a symbol and given a direction arrow
    (CAP-32): one recorded, undoable step for every track chosen, as
    debrief/set_track_frequencies does. request: base, features, and any of
    label_interval, symbol_interval and arrow_interval (a duration, "off", or null)."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    changes = {
        f: request[f]
        for f in ("label_interval", "symbol_interval", "arrow_interval")
        if f in request
    }
    try:
        step = _cat().set_track_frequencies(item, request["features"], changes, YOU, base)
    except Conflict:
        return json.dumps({"error": "The plot was changed elsewhere, so nothing was changed."})
    except (CatalogueError, HistoryError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"ok": True, "changed": step is not None})


def annotate(item: str, request_json: str) -> str:
    """Add, change or delete annotations, or show or remove the north arrow: each a
    recorded, undoable step (CAP-03), as debrief/add_annotation, debrief/edit_annotation,
    debrief/delete_annotations and debrief/set_north_arrow do."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    change = request["change"]
    feature = None
    try:
        if change["kind"] == "add":
            _, feature = _cat().add_annotation(item, change["annotation"], YOU, base)
        elif change["kind"] == "edit":
            _cat().edit_annotation(item, change["feature"], change["annotation"], YOU, base)
        elif change["kind"] == "delete":
            _cat().delete_annotations(item, change["features"], YOU, base)
        else:
            _cat().set_north_arrow(item, bool(change["shown"]), YOU, base)
    except Conflict:
        return json.dumps({"error": "The plot was changed elsewhere, so nothing was changed."})
    except (CatalogueError, HistoryError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"ok": True, "feature": feature})


def narrative(item: str, request_json: str, data: bytes | None = None) -> str:
    """Add, change or delete narrative entries, or read a REP file's narrative lines or a
    Word or PDF document's entries into the plot, with the reader's choices: each a
    recorded, undoable step (CAP-19, CAP-20), as debrief/add_narrative,
    debrief/edit_narrative, debrief/delete_narrative and debrief/import_narrative do."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    change = request["change"]
    out: dict[str, Any] = {"ok": True}
    try:
        if change["kind"] == "add":
            _, out["feature"] = _cat().add_narrative(item, change["entry"], YOU, base)
        elif change["kind"] == "edit":
            _cat().edit_narrative(item, change["feature"], change["entry"], YOU, base)
            out["feature"] = change["feature"]
        elif change["kind"] == "delete":
            _cat().delete_narrative(item, change["features"], YOU, base)
        else:
            done = import_narrative(
                _cat(),
                item,
                _upload(change["name"], data or b""),
                YOU,
                base,
                choices=Choices.of(change.get("choices")),
            )
            out.update(
                entries=done.entries, sources=done.sources, omitted=done.omitted, notes=done.notes
            )
    except Conflict as error:
        return json.dumps({"error": str(error), "conflict": True})
    except (CatalogueError, HistoryError, NoNarrativeError, OSError, ValueError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps(out)


def narrative_preview(item: str | None, name: str, data: bytes) -> str:
    """What a narrative file holds, before it is read in, so the reader can choose what
    legacy Debrief asked: types, the plot's period, tracks; and whether it was read into
    the plot before, or has entries the plot has already (debrief/preview_narrative)."""
    try:
        found = _upload(name, data)
        if item:
            return json.dumps(preview_narrative(found, catalogue=_cat(), item_id=item))
        return json.dumps(preview_narrative(found))
    except (CatalogueError, HistoryError, NoNarrativeError, OSError) as error:
        return json.dumps({"error": str(error)})


def sensor(item: str, request_json: str, data: bytes | None = None) -> str:
    """Keep a side of ambiguous cuts, or make them ambiguous again, or read a file's
    sensor lines into the plot: each one recorded, undoable step (CAP-22), as
    debrief/resolve_ambiguity and debrief/import_sensor do. request: base, and change:
    {kind: "resolve", resolution}, {kind: "array_offset", sensor_ids, offset, mode} (as
    debrief/set_array_offset), {kind: "delete", cut_ids} (as debrief/delete_cuts) or {kind:
    "import", name, hosts, again}."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    change = request["change"]
    try:
        if change["kind"] == "resolve":
            step = _cat().resolve_ambiguity(item, change["resolution"], YOU, base)
            notes = _cat().history(item).steps()[step - 1].records[0].notes or []
            return json.dumps({"ok": True, "notes": list(notes)})
        if change["kind"] == "delete":
            # Cuts deleted, as debrief/delete_cuts: the solutions rooted in them drop them.
            step = _cat().delete_cuts(item, change["cut_ids"], YOU, base)
            notes = _cat().history(item).steps()[step - 1].records[0].notes or []
            return json.dumps({"ok": True, "notes": list(notes)})
        if change["kind"] == "array_offset":
            step = _cat().set_array_offset(
                item,
                change["sensor_ids"],
                change.get("offset"),
                YOU,
                base,
                mode=change.get("mode") or "worm_in_hole",
            )
            if step is None:
                return json.dumps({"ok": True, "changed": False, "notes": []})
            notes = _cat().history(item).steps()[step - 1].records[0].notes or []
            return json.dumps({"ok": True, "changed": True, "notes": list(notes)})
        done = import_sensor(
            _cat(),
            item,
            _upload(change["name"], data or b""),
            YOU,
            base,
            hosts=change.get("hosts") or {},
            again=bool(change.get("again")),
        )
    except Conflict as error:
        return json.dumps({"error": str(error), "conflict": True})
    except (
        CatalogueError,
        HistoryError,
        HostNeeded,
        SensorReadBefore,
        NoSensorDataError,
        OSError,
        ValueError,
    ) as error:
        return json.dumps({"error": str(error)})
    return json.dumps(
        {
            "ok": True,
            "sensors": done.sensors,
            "cuts": done.cuts,
            "omitted": done.omitted,
            "notes": done.notes,
        }
    )


def sensor_preview(item: str, name: str, data: bytes) -> str:
    """What a file's sensor lines hold, before they are read into the plot: which of
    the plot's tracks carries each sensor, and whether it was read in before
    (debrief/preview_sensor)."""
    try:
        return json.dumps(preview_sensor(_upload(name, data), catalogue=_cat(), item_id=item))
    except (CatalogueError, HistoryError, OSError, ValueError) as error:
        return json.dumps({"error": str(error)})


def track(item: str, request_json: str) -> str:
    """Move, rotate, shear, stretch, split or merge tracks, move a single fix or plot a
    track by dead reckoning: each a recorded, undoable step (CAP-01, CAP-02), as
    debrief/edit_track, debrief/split_track and debrief/merge_tracks do."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    change = request["change"]
    out: dict[str, Any] = {"ok": True}
    try:
        if change["kind"] == "edit":
            _cat().edit_track(
                item,
                change["feature"],
                change["edit"],
                YOU,
                base,
                current_time=change.get("current_time"),
            )
        elif change["kind"] == "split":
            _, out["features"] = _cat().split_track(
                item, change["feature"], change["at"], YOU, base, names=change.get("names")
            )
        else:
            _, out["feature"], out["notes"] = _cat().merge_tracks(
                item, change["features"], YOU, base, name=change.get("name")
            )
    except Conflict:
        return json.dumps({"error": "The plot was changed elsewhere, so nothing was changed."})
    except ConfirmationNeeded as error:
        # Would lose what the reader made: they confirm, and it is sent again confirming.
        return json.dumps({"error": str(error), "confirm": True})
    except (CatalogueError, HistoryError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps(out)


def clean(item: str, request_json: str) -> str:
    """Find a track's jumps and remove those confirmed, preview smoothing and apply it, or
    colour, label or comment on a fix (CAP-01, EXT-14): finding and previewing change
    nothing; each change is one recorded, undoable step, as debrief/find_jumps,
    debrief/remove_jumps, debrief/preview_smoothing, debrief/smooth_track and
    debrief/mark_fix do."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    change = request["change"]
    kind, feature = change["kind"], change["feature"]
    period = (change["period"]["start"], change["period"]["end"]) if change.get("period") else None
    threshold = change.get("threshold")
    speed = Quantity(float(threshold["value"]), threshold["unit"]) if threshold else None
    out: dict[str, Any] = {"ok": True}
    try:
        if kind == "find_jumps":
            used, median, jumps = _cat().find_jumps(
                item, feature, threshold=speed, period=period, base=base
            )
            out["threshold"] = {"value": used.value, "unit": used.unit}
            out["median_speed"] = {"value": median.value, "unit": median.unit} if median else None
            out["jumps"] = [
                {
                    "time": j.time,
                    "position": list(j.position),
                    "speed": None
                    if math.isinf(j.speed_kn)
                    else {"value": j.speed_kn, "unit": "[kn_i]"},
                    "since": j.since,
                }
                for j in jumps
            ]
        elif kind == "remove_jumps":
            _cat().remove_jumps(item, feature, change["times"], YOU, base, threshold=speed)
        elif kind in ("preview_smoothing", "smooth"):
            if kind == "smooth":
                done = _cat().smooth_track(
                    item, feature, int(change["window"]), YOU, base, period=period
                )
                smoothing = done[1] if done else None
            else:
                after, smoothing = _cat().smoothing_preview(
                    item, feature, int(change["window"]), period=period, base=base
                )
                out["preview"] = after.geometry.model_dump(mode="json")
            if smoothing is not None:
                out["moved"] = smoothing.moved
                out["summary"] = describe_largest(smoothing)
        else:
            _cat().mark_fix(
                item,
                feature,
                change["time"],
                change["changes"],
                YOU,
                base,
                colour_name=change.get("colour_name"),
            )
    except Conflict:
        return json.dumps({"error": "The plot was changed elsewhere, so nothing was changed."})
    except (CatalogueError, HistoryError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps(out)


def glitches(item: str, feature: str) -> str:
    """Put three GPS glitches into a track, to try jump removal on: two fixes in a row
    three miles off to the north, and one four miles off to the south. Recorded as a step
    of its own, by the playground, so it is never mistaken for real data and Undo takes
    it out (debrief_sample.walkthrough, as Tidy a track's copy has them)."""
    try:
        walkthrough.put_glitches(_cat(), item, feature, PLAYGROUND)
    except ValueError as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"ok": True})


def set_view(item: str, request_json: str) -> str:
    """Save the plot's view (its island), as debrief/set_view does: never recorded,
    never undone (SUB-22). A view changed since hash was read is refused (SUB-28)."""
    request = json.loads(request_json)
    try:
        view_hash = _cat().write_view(item, request["view"], request["hash"], agent=YOU)
    except Conflict:
        return json.dumps({"conflict": True})
    except (CatalogueError, HistoryError, ValueError) as error:
        return json.dumps({"error": str(error)})
    head = _cat().history(item).head()
    return json.dumps(
        {"view_hash": view_hash, "base": {"current": head.current, "plot_hash": head.plot_hash}}
    )


def tote(item: str, request_json: str) -> str:
    """The Tote at one time, as debrief/tote returns it (CAP-06): asked again at each
    time, so the plot's tracks are prepared once and kept while it is unchanged. Says
    how long the computation took, for the latency check (NFR-04)."""
    request = json.loads(request_json)
    started = time.perf_counter()
    try:
        # An earlier revision shown read-only: the Tote of the plot as it was then, so the
        # traced view matches the image (decision, product owner, 16 Oct 2026).
        revision = request.get("revision")
        revision = revision if isinstance(revision, str) else None
        result = tote_at(_cat(), item, request["time"], request.get("tote"), revision)
    except (CatalogueError, HistoryError, ValueError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"tote": result, "compute_ms": (time.perf_counter() - started) * 1000})


def tma_view(item: str, request_json: str) -> str:
    """What the bearing view shows (CAP-21): a sensor's cuts, as debrief/sensors lists them
    with cuts, or a solution's residuals, as debrief/tma_residuals gives them. Says how long
    the residuals took, for the playground's measure of the drag budget (NFR-04)."""
    request = json.loads(request_json)
    started = time.perf_counter()
    try:
        plot = _cat().history(item).plot()
        out: dict[str, Any] = {}
        if request.get("solution"):
            out["residuals"] = tma.residual_report(plot, request["solution"])
            out["compute_ms"] = (time.perf_counter() - started) * 1000
        elif request.get("sensor"):
            found = plot_sensors.describe(plot, sensor_ids=[request["sensor"]], with_cuts=True)
            out["cuts"] = found[0]["cut_list"] if found else []
    except (CatalogueError, HistoryError, tma.TmaError, ValueError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps(out)


def tma_suggest(item: str, request_json: str) -> str:
    """A first guess suggested for a TMA solution's cuts by least squares (CAP-21 as amended),
    as debrief/tma_suggest: reading only. request: base, and request (a TmaRequest's cuts)."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    try:
        return json.dumps({"suggestion": _cat().tma_suggest(item, request["request"], base)})
    except (CatalogueError, HistoryError) as error:
        return json.dumps({"error": str(error)})


def tma_change(item: str, request_json: str) -> str:
    """A TMA solution made, split into legs, or its cuts left out of its RMS or counted
    again: each one recorded, undoable step (CAP-21), as debrief/tma_create,
    debrief/tma_split_leg and debrief/tma_exclude_cut do. request: base, and change:
    {kind: "create", request}, {kind: "split", feature, at, side?} or {kind: "exclude",
    feature, cut_ids, excluded}."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    change = request["change"]
    out: dict[str, Any] = {"ok": True}
    try:
        if change["kind"] == "create":
            step, out["feature"] = _cat().create_tma(item, change["request"], YOU, base)
        elif change["kind"] == "split":
            # side: before or after the fix at at (the Outline's Split before and Split after).
            step = _cat().tma_split_leg(
                item, change["feature"], change["at"], YOU, base, side=change.get("side")
            )
        else:
            step = _cat().tma_exclude(
                item, change["feature"], change["cut_ids"], bool(change["excluded"]), YOU, base
            )
            if step is None:
                return json.dumps({"ok": True, "changed": False, "notes": []})
    except Conflict:
        return json.dumps({"error": "The plot was changed elsewhere, so nothing was changed."})
    except (CatalogueError, HistoryError) as error:
        return json.dumps({"error": str(error)})
    out["notes"] = list(_cat().history(item).steps()[step - 1].records[0].notes or [])
    return json.dumps(out)


def colleague_window(item: str) -> str:
    """A colleague narrows the time window to its last third, as if from another
    computer: the plot file changes, its history does not."""
    view, view_hash = _cat().read_view(item)
    extent = _cat().read_item(item).properties
    shown = view.time_window if view and view.time_window else None
    start = shown.start if shown else extent.start_datetime
    end = shown.end if shown else extent.end_datetime
    if start is None or end is None:
        return json.dumps({"error": "The plot has no period to set a window in."})
    first, last = parse_utc(start), parse_utc(end)
    window = {"start": format_utc(first + (last - first) * 2 // 3 // 1000 * 1000), "end": end}
    current = view.model_dump(mode="json", exclude_none=True) if view else {}
    _cat().write_view(item, {**current, "time_window": window}, view_hash, agent=COLLEAGUE)
    return json.dumps({"ok": True})


def _note(item: str, prefix: str, name: str, at: str) -> models.AnnotationFeature:
    taken = {f.id for f in _cat().read_plot(item).features}
    n = 1
    while f"{prefix}-{n}" in taken:
        n += 1
    return models.AnnotationFeature(
        type="Feature",
        id=f"{prefix}-{n}",
        geometry=None,
        properties=models.AnnotationProperties(kind="annotation", style="note", name=name, time=at),
    )


def _record(agent: models.AgentRef, at: str, what: str, note: str) -> models.ProvRecord:
    """An edit's record; its note is what the History panel calls the step."""
    return models.ProvRecord(
        id=f"edit-{what}-{at}", kind="edit", started_at=at, agent=agent, notes=[note]
    )


def crash(item: str, at: str, when: str | None = None) -> str:
    """Save a note and die part-way: the new plot file is written in full beside the
    old one, but the process dies before it replaces it (NFR-11).

    In the browser the process can't really be killed, so the save is stopped
    at exactly that point, leaving the files as a killed process would: the old
    plot file, whole, and the new one under a temporary name.
    """
    real = store_module._replace

    class Killed(Exception):
        pass

    def die_before_the_rename(temporary, target) -> None:
        # What a killed process leaves: its temporary file, which nobody cleans up.
        shutil.copyfile(temporary, f"{temporary}.left.tmp")
        raise Killed

    store_module._replace = die_before_the_rename
    try:
        _cat().commit(
            item,
            [_record(YOU, at, "saved-before-the-crash", "Note added just before a crash")],
            Changes(added=[_note(item, "note-crash", "Saved just before the crash", when or at)]),
        )
    except Killed:
        pass
    finally:
        store_module._replace = real
    return json.dumps({"ok": True})


def colleague(item: str, at: str, when: str | None = None) -> str:
    """A colleague adds a note to the same plot, as if from another computer (SUB-28).

    The change is made at, now; the note is about when, a time in the plot (the
    reader's current time), so the plot's period stays the exercise's."""
    _cat().commit(
        item,
        [_record(COLLEAGUE, at, "colleague", "Note added by a colleague")],
        Changes(added=[_note(item, "note-colleague", "A colleague's note", when or at)]),
    )
    return json.dumps({"ok": True})


# The reader's own settings, as debrief-config keeps an analyst's: here, how tracks imported
# are plotted once they chose "Use this choice for future imports". User state, held in the
# page's settings file, never in the catalogue or a plot; the importer is given the answer.
SETTINGS = Path("/play/settings/config.json")


def import_mode() -> str:
    """ask, otg or dr: how tracks imported are plotted, remembered or not."""
    return track_import_mode(load_config(SETTINGS))


def set_import_mode(mode: str) -> str:
    """Remember a choice for future imports, or, with ask, clear it."""
    SETTINGS.parent.mkdir(parents=True, exist_ok=True)
    return track_import_mode(update_config(lambda c: with_track_import_mode(c, mode), SETTINGS))


def error_cut_off() -> float:
    """The Bearings view's error cut-off, degrees: the reader's, else legacy's 3."""
    return tma_error_cut_off(load_config(SETTINGS))


def set_error_cut_off(degrees: float) -> float:
    """Remember the reader's error cut-off (the Bearings view's), as debrief-config does."""
    SETTINGS.parent.mkdir(parents=True, exist_ok=True)
    changed = update_config(lambda c: with_tma_error_cut_off(c, float(degrees)), SETTINGS)
    return tma_error_cut_off(changed)


def narrative_answers_for(dialect: str) -> str:
    """The reader's last answers for narrative documents of this dialect, as the page's
    settings keep them (debrief-config's narrative_import): {"answers": ...} or {}."""
    found = narrative_answers(load_config(SETTINGS), dialect)
    if found is None:
        return json.dumps({})
    tracks = {t.platform: t.track for t in found.tracks or []}
    answers = {
        "skipTypes": list(found.skip_types or []),
        "withinPeriod": bool(found.within_period),
        "tracks": tracks,
    }
    return json.dumps({"answers": answers})


def set_narrative_answers(dialect: str, answers_json: str) -> str:
    """Remember the reader's answers for documents of this dialect, for next time."""
    answers = json.loads(answers_json)
    SETTINGS.parent.mkdir(parents=True, exist_ok=True)
    update_config(
        lambda c: with_narrative_answers(
            c,
            dialect,
            skip_types=answers.get("skipTypes") or [],
            within_period=bool(answers.get("withinPeriod")),
            tracks=answers.get("tracks") or {},
        ),
        SETTINGS,
    )
    return json.dumps({"ok": True})


def _upload(name: str, data: bytes) -> Path:
    work = Path("/play/uploads")
    work.mkdir(parents=True, exist_ok=True)
    path = work / Path(name).name
    path.write_bytes(bytes(data))
    return path


def rep_tracks(name: str, data: bytes) -> str:
    """The tracks a REP file would import, to ask how each is plotted, and the file's own
    ;;MODE: line's answer, if it has one; no tracks for other files."""
    path = _upload(name, data)
    if path.suffix.lower() in (".dpf", ".xml", ".geojson", ".json", *DOCUMENT_SUFFIXES):
        return json.dumps({"tracks": []})
    try:
        tracks, mode = rep_tracks_and_mode(path)
    except Exception:  # noqa: BLE001 - the import says what is wrong with the file
        return json.dumps({"tracks": []})
    return json.dumps({"tracks": tracks, **({"mode": mode} if mode else {})})


def barrier_runs() -> str:
    """The sample barrier trial's 24 runs (DEP-08), each REP file's name and text, for Try >
    Import the barrier trial: a browser cannot be given the folder `python -m debrief_sample runs`
    writes, so the page makes the same files."""
    return json.dumps([{"name": run.file_name, "text": run_text(run)} for run in RUNS])


def run_held(data: bytes) -> str:
    """The plot already holding a run's file, the same contents under any name, so a folder
    of runs imported again brings in only the new ones (debrief_io.runs); null if none."""
    (item,) = already_imported(_cat(), [bytes(data)])
    return json.dumps(item)


def import_file(
    name: str,
    data: bytes,
    modes_json: str | None = None,
    remembered: str | None = None,
    track_name: str | None = None,
) -> str:
    """Import a REP or legacy .dpf file the reader dropped in, as a new plot, each REP
    track plotted as modes_json says (asked, or the reader's remembered choice); a Word or
    PDF document as a plot of its narrative (or an ASW document's track, named track_name);
    or add a Debrief plot file (.geojson) with its whole history, as a colleague would."""
    path = _upload(name, data)
    item_id = free_item_id(path.name, _cat().item_ids())
    if path.suffix.lower() in (".geojson", ".json"):
        try:
            added = _cat().add_plot_file(path, YOU)
        except Exception as error:  # noqa: BLE001 - shown to the reader as the failure
            return json.dumps({"error": f"{path.name} could not be added: {error}"})
        steps = len(_cat().history(added).steps())
        title = _cat().read_item(added).properties.title or added
        return json.dumps({"item": added, "plot_file": True, "steps": steps, "title": title})
    modes = json.loads(modes_json) if modes_json else None
    try:
        if path.suffix.lower() in (".dpf", ".xml"):
            report = import_dpf(_cat(), path, item_id=item_id, agent=YOU)
        elif path.suffix.lower() in DOCUMENT_SUFFIXES:
            report = import_document(
                _cat(), path, item_id=item_id, agent=YOU, track_name=track_name
            )
        else:
            report = import_rep(
                _cat(), path, item_id=item_id, agent=YOU, modes=modes, remembered=remembered
            )
    except Exception as error:  # noqa: BLE001 - shown to the reader as the import's failure
        return json.dumps({"error": f"{path.name} could not be imported: {error}"})
    return json.dumps(
        {
            "item": report.item_id,
            "tracks": report.tracks,
            "fixes": report.fixes,
            "annotations": getattr(report, "annotations", 0),
            "narrative_entries": getattr(report, "narrative_entries", 0),
            "omitted": report.omitted,
            "notes": report.notes,
        }
    )


# --- Collation (CAP-08 to CAP-12): as debrief/coverage and the collation methods do -----


def catalogue_view() -> str:
    """The catalogue as the Catalogues tree and the Plot browser list it: its items, each
    summarised by the page (summariseItem, webview/panels/catalogues.ts) as the extension
    summarises those it reads from disk, so what a plot's row says is decided once."""
    items = [_json(DocumentKind.STAC_ITEM, _cat().read_item(i)) for i in _cat().item_ids()]
    return json.dumps({"id": _cat().id, "title": _cat().model.title or _cat().id, "items": items})


def plot_features(item: str) -> str:
    """A plot's features as its plot file holds them, for the Plot browser's sketch of its
    tracks (BRW-07): the page thins them, as VS Code does from the file."""
    try:
        plot = _cat().read_plot(item)
    except (CatalogueError, OSError, ValueError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"features": plot.model_dump(mode="json", exclude_none=True)["features"]})


def set_tags(request_json: str) -> str:
    """Tags added to and removed from plots, as debrief/set_tags makes them (BRW-19): each
    plot's tags in its item, the change not a revision, ignoring case. The plots that changed
    and those left out, with why (BRW-21)."""
    request = json.loads(request_json)
    try:
        add = [plot_tags.clean(t) for t in request.get("add", [])]
        remove = [plot_tags.clean(t) for t in request.get("remove", [])]
    except plot_tags.TagError as error:
        return json.dumps({"error": str(error)})
    return _change_tags(request["plots"], lambda held: plot_tags.retag(held, add, remove))


def rename_tag(request_json: str) -> str:
    """A tag renamed, or removed when `to` is left out, in every plot holding it, as
    debrief/rename_tag does (BRW-22): renamed to a tag a plot holds, the two merge."""
    request = json.loads(request_json)
    try:
        key = plot_tags.clean(request["tag"]).casefold()
        if request.get("to") is not None:
            plot_tags.clean(request["to"])
    except plot_tags.TagError as error:
        return json.dumps({"error": str(error)})
    holding = [
        {"store": "play", "item": item}
        for item in _cat().item_ids()
        if any(t.casefold() == key for t in _cat().read_item(item).properties.debrief_tags or [])
    ]
    return _change_tags(
        holding, lambda held: plot_tags.rename(held, request["tag"], request.get("to"))
    )


def run_on_plot(request_json: str) -> str:
    """A tool run read-only on one plot of a set, on the tracks named, as debrief/run_on_plot
    runs it (CAP-26): what became of the plot, and its result if it ran. Nothing is written."""
    request = json.loads(request_json)
    supplied = {p["name"]: p["value"] for p in request.get("parameters", [])}
    try:
        run = across.run_on_plot(
            registry,
            _cat(),
            request["store"],
            request["item"],
            request["tool"],
            request["track_names"],
            supplied,
        )
    except ToolRunError as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"run": run.model_dump(mode="json", exclude_none=True)})


def gather_runs(request_json: str) -> str:
    """A set's runs gathered into one result, a Plot column first, every plot listed, as
    debrief/gather_runs gathers them (CAP-27, CAP-30)."""
    request = json.loads(request_json)
    tool = registry.tools.get(request["tool"])
    if tool is None:
        return json.dumps({"error": f"There is no tool called {request['tool']}."})
    result = across.gather(
        tool.declaration,
        [models.CrossPlotRun.model_validate(r) for r in request["runs"]],
        request["track_names"],
        [models.ParameterValue.model_validate(p) for p in request.get("parameters", [])],
        YOU,
        request["started"],
    )
    return json.dumps({"result": result.model_dump(mode="json", exclude_none=True)})


def save_result(request_json: str) -> str:
    """A gathered result saved as a catalogue item of its own, as debrief/save_result saves
    it (CAP-26): its parents the plots that contributed, at the revisions they ran at."""
    request = json.loads(request_json)
    result = models.CrossPlotResult.model_validate(request["result"])
    parents, extent = across.parents_of(result, {"play": _cat()})
    if not parents:
        return json.dumps({"error": "No plot contributed to this result, so it is not saved."})
    title = (request.get("title") or "").strip() or across.default_title(result)
    try:
        item = _cat().save_result(result, title, parents, extent)
    except CatalogueError as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"store": "play", "item": item.id, "title": title})


def read_result(item: str) -> str:
    """A saved result's tables and plots (CAP-26)."""
    try:
        result = _cat().read_result(item)
    except (CatalogueError, OSError, ValueError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps({"result": result.model_dump(mode="json", exclude_none=True)})


# The most of a file the browser shows: a larger one is cut, and says so.
SHOWN_LIMIT = 2_000_000


def asset_text(item: str, key: str) -> str:
    """A source or supporting file of the plot, as text, to read in the browser: VS Code
    opens it from disk instead. A file that is not text is refused, as is one that has gone."""
    try:
        asset = _cat().assets(item)[key]
    except (CatalogueError, KeyError, OSError, ValueError):
        return json.dumps({"error": "That file is no longer in the plot."})
    title = asset.title or Path(asset.href).name
    media = asset.type or ""
    if not (media.startswith("text/") or media in ("application/json", "application/geo+json")):
        return json.dumps({"error": f"{title} is not a text file, so it cannot be shown here."})
    try:
        text = _cat().store.read_text(_cat().asset_path(item, key))
    except (CatalogueError, OSError, UnicodeDecodeError) as error:
        return json.dumps({"error": f"{title} could not be read: {error}"})
    kind = str(asset.debrief_asset_kind or "file")
    cut = len(text) > SHOWN_LIMIT
    return json.dumps({"title": title, "kind": kind, "text": text[:SHOWN_LIMIT], "cut": cut})


def _change_tags(plots: list[dict[str, str]], change: Any) -> str:
    """Each plot's tags changed in its item, not a revision (BRW-18): the plots that
    changed, and those left out with why (BRW-21)."""
    changed: list[dict[str, Any]] = []
    left_out: list[dict[str, str]] = []
    for plot in plots:
        try:
            kept = _cat().change_tags(plot["item"], change, YOU.name)
        except (CatalogueError, OSError, ValueError) as error:
            left_out.append({**plot, "reason": str(error)})
            continue
        if kept is not None:
            changed.append({**plot, "tags": kept})
    return json.dumps({"changed": changed, "left_out": left_out})


def coverage(item: str | None) -> str:
    """The open plot's coverage, if a plot is open, and every plot in the catalogue that may
    need review, whether or not one is."""
    try:
        report = _cat().coverage(item) if item else None
        flags = review_flags([_cat()])
    except (CatalogueError, HistoryError, OSError, ValueError) as error:
        return json.dumps({"error": str(error)})
    return json.dumps(
        {
            **({"coverage": report.model_dump(mode="json", exclude_none=True)} if report else {}),
            "flags": [f.model_dump(mode="json", exclude_none=True) for f in flags],
        }
    )


def collate(item: str, request_json: str) -> str:
    """A collation step, as debrief/take_new_data, debrief/set_source_preference and
    debrief/link_tracks make them (one recorded step each), or new data set aside or a
    review flag cleared, in a plot's island (debrief/dismiss_new_data,
    debrief/clear_review_flag)."""
    request = json.loads(request_json)
    base = Base(**request["base"]) if request.get("base") else None
    change = request["change"]
    kind = change["kind"]
    try:
        if kind == "take":
            source = change["source"]
            step = _cat().take_new_data(
                item,
                source["catalogue"],
                source["item"],
                YOU,
                base,
                revision=source.get("revision") or None,
            )
        elif kind == "prefer":
            step = _cat().set_source_preference(
                item, change["feature"], change["period"], change["source"], YOU, base
            )
        elif kind == "link":
            step = _cat().link_tracks(
                item, change["feature"], change["source"], change["linked"], YOU, base
            )
        elif kind == "dismiss":
            source = change["source"]
            _cat().dismiss_new_data(
                item, source["catalogue"], source["item"], source["revision"], YOU
            )
            return json.dumps({"ok": True, "changed": True})
        else:
            target = change.get("item") or item
            cleared = _cat().clear_review_flag(target, agent=YOU)
            return json.dumps({"ok": True, "changed": cleared > 0})
    except Conflict as error:
        return json.dumps({"error": str(error), "conflict": True})
    except (CatalogueError, HistoryError, ValueError, KeyError) as error:
        return json.dumps({"error": str(error)})
    if step is None and kind == "take":
        # Nothing to take: the plot already has the item's data as it is now; it is
        # marked as reviewed against this revision instead.
        message = (
            "The plot already has this item's data as it is now: nothing was taken, and it "
            "is marked as reviewed against this revision."
        )
        return json.dumps({"ok": True, "changed": False, "message": message})
    if step is None:
        return json.dumps({"ok": True, "changed": False})
    record = _cat().history(item).steps()[-1].records[0]
    return json.dumps({"ok": True, "changed": True, "notes": list(record.notes or [])})


def new_data(item: str) -> str:
    """New data arrives for the open plot, as an analyst would bring it in: a REP file
    written here (fiction, like the sample) and imported through Debrief's import into the
    same catalogue (CAP-10). It is the plot's first track's own navigation log (see
    debrief_sample.walkthrough.navigation_log: part of its period, 120 m off, and on after
    it ends, under its name in other letters) and a contact the plot has never seen."""
    try:
        own = walkthrough.log_track(_cat(), item)
    except ValueError as error:
        return json.dumps({"error": str(error)})
    work = Path("/play/uploads")
    work.mkdir(parents=True, exist_ok=True)
    stem = f"{own.properties.name.lower().replace(' ', '-')}-nav-log"
    source = work / f"{stem}.rep"
    source.write_text(walkthrough.navigation_log(own))
    taken, item_id, n = set(_cat().item_ids()), stem, 2
    while item_id in taken:
        item_id, n = f"{stem}-{n}", n + 1
    title = f"{own.properties.name} navigation log"
    report = import_rep(_cat(), source, item_id=item_id, title=title, agent=YOU, modes="otg")
    return json.dumps({"item": report.item_id, "title": title, "fixes": report.fixes})


def revise(item: str) -> str:
    """An item the open plot drew from is revised, as if by a colleague on another
    computer: its first track's positions corrected 0.1 nmi east, as one recorded step in
    that item (CAP-12). Any recorded change to an item is a revision."""
    drawn = [
        r
        for r in (_cat().read_item(item).properties.debrief_drawn_from or [])
        if r.catalogue == _cat().id
    ]
    if not drawn:
        return json.dumps(
            {"error": "This plot has taken no data from another item yet: take some first."}
        )
    source = drawn[-1].item
    tracks = [f for f in _cat().read_plot(source).features if f.properties.kind == "track"]
    if not tracks:
        return json.dumps({"error": "That item has no track to correct."})
    move = {"distance": {"value": 0.1, "unit": "[nmi_i]"}, "bearing": {"value": 90, "unit": "deg"}}
    _cat().edit_track(source, tracks[0].id, {"action": "move", **move}, COLLEAGUE)
    title = _cat().read_item(source).properties.title or source
    return json.dumps({"item": source, "title": title})


# --- Exported images (SUB-25): as debrief/figure_id, export_image, find_image_source and
# open_revision do, the file handed to the reader to save instead of written here ----------


def figure_id(item: str, revision: str | None = None) -> str:
    """A fresh image ID for an export of the plot, at its current revision or the one
    shown read-only."""
    revision = revision if isinstance(revision, str) else None  # JavaScript's null is not None
    try:
        figure = figures.figure_for(_cat(), item, revision)
    except (CatalogueError, HistoryError, ValueError) as error:
        return json.dumps({"error": str(error)})
    shown = revision or _cat().history(item).head().plot_hash
    return json.dumps({"id": figure.text, "short": figure.short, "revision": shown})


def export_image(item: str, request_json: str, data: bytes) -> str:
    """The image the map drew, with its ID in its metadata and the export recorded in the
    plot's export log (its island, never a step); the image comes back for the reader to
    save, as base 64."""
    request = json.loads(request_json)
    members = (
        "format",
        "footer",
        "preset",
        "theme",
        "width",
        "height",
        "viewport",
        "time",
        "tote",
        "file",
    )
    details = {k: request.get(k) for k in members}
    details.update(by=YOU.name, at=format_utc(int(time.time() * 1000)))
    try:
        stamped, entry = figures.prepare_export(_cat(), item, request["id"], bytes(data), details)
    except (CatalogueError, HistoryError, ValueError) as error:
        return json.dumps({"error": str(error)})
    logged = figures.log_export(_cat(), item, entry)
    view, view_hash = _cat().read_view(item)  # the island has the export log now
    return json.dumps(
        {
            "data": base64.b64encode(stamped).decode("ascii"),
            "view": view.model_dump(mode="json", exclude_none=True) if view else None,
            "view_hash": view_hash,
            "id": entry.id,
            "short": figures.parse_figure_id(entry.id).short,
            "recorded": logged.where == "plot",
            **({"note": logged.note} if logged.note else {}),
        }
    )


def find_image_source(name: str | None, data: bytes | None, typed: str | None) -> str:
    """The plots an image came from: by the IDs in a file the reader chose (an image, or
    the pictures in a Word or PowerPoint file), or by an ID typed from a footer."""
    typed = typed if isinstance(typed, str) else None  # JavaScript's null is not None
    name = name if isinstance(name, str) else None
    skipped: list[dict[str, str]] = []
    try:
        if typed:
            refs = [(figures.parse_figure_id(typed), "typed")]
        else:
            found = figures.figure_ids_in(bytes(data), name or "the image")
            # A picture that could not be read (encrypted, say): said, never an error.
            skipped = [{"where": w, "why": why} for w, why in found.skipped]
            unread = " ".join(f"{s['where']} was not read: {s['why']}." for s in skipped)
            if not found.ids:
                return json.dumps(
                    {
                        "images": [],
                        "skipped": skipped,
                        "problem": f"{name} carries no Debrief image ID: its metadata may have "
                        "been removed. Type the ID from the image's footer instead. " + unread,
                    }
                )
            refs = [(figures.parse_figure_id(t), where) for t, where in found.ids]
    except figures.FigureIdError as error:
        return json.dumps({"images": [], "problem": str(error)})
    images = []
    for ref, where in refs:
        sources = figures.find_sources([("play", "Sample exercise", _cat())], ref)
        images.append(
            {
                "id": ref.text,
                "short": ref.short,
                "where": where,
                "sources": [s.model().model_dump(mode="json", exclude_none=True) for s in sources],
            }
        )
    out: dict[str, Any] = {"images": images, "skipped": skipped}
    if not any(i["sources"] for i in images):
        out["problem"] = "No plot in this catalogue has the revision this image was exported at."
    return json.dumps(out)


def open_revision(item: str, revision: str, figure: str | None = None) -> str:
    """The plot as it was at a revision, rebuilt by replay and checked, to show read-only;
    with its item, history and the export log entry for the image figure names."""
    figure = figure if isinstance(figure, str) else None  # JavaScript's null is not None
    try:
        plot, step = _cat().revision_shown(item, revision)
    except (CatalogueError, HistoryError, ValueError) as error:
        return json.dumps({"error": str(error)})
    history = _cat().history(item)
    head = history.head()
    view, view_hash = history.view()
    export = next((e for e in (view.exports or []) if e.id == figure), None) if view else None
    return json.dumps(
        {
            "item": _json(DocumentKind.STAC_ITEM, _cat().read_item(item)),
            "plot": _json(DocumentKind.PLOT, plot),
            "base": {"current": head.current, "plot_hash": head.plot_hash},
            "view_hash": view_hash,
            "steps": history_steps(history),
            "recovered": [],
            "revision": {
                "step": step,
                "latest": head.current,
                "revision": revision,
                **({"figure": figures.parse_figure_id(figure).short} if figure else {}),
            },
            **({"export": export.model_dump(mode="json", exclude_none=True)} if export else {}),
        }
    )


# --- Walkthroughs (CAP-25): a fresh copy of serial 1 for each; the sample never changes ---

#: The sample as the site shipped it, never changed: what each walkthrough copies.
PRISTINE = Path("/play/pristine")
#: BLUE ONE's navigation log for Import and collate, written when that walkthrough starts.
TOUR_LOG = Path("/play/tours") / walkthrough.LOG_FILE
NO_TOUR_LOG = "Start Import and collate first: its first step makes the log."


def tour_copy(tour: str, previous: str | None = None) -> str:
    """A fresh copy of the sample's serial 1 for a walkthrough, made from the sample as the
    site shipped it (never the reader's changed one), as VS Code makes it: titled after the
    walkthrough, with RED ONE's GPS glitches for Tidy a track. For Import and collate,
    BLUE ONE's navigation log is written, ready to import. The walkthrough's previous copy,
    if it had one, goes: starting again starts afresh, as in VS Code."""
    try:
        if (
            previous
            and previous.startswith(f"{walkthrough.PLOT}-{tour}")
            and previous in _cat().item_ids()
        ):
            _cat().discard_plot(previous)
        item = walkthrough.copy_for_tour(_cat(), PRISTINE, tour)
        if tour == "collate":
            TOUR_LOG.parent.mkdir(parents=True, exist_ok=True)
            TOUR_LOG.write_text(walkthrough.navigation_log(walkthrough.log_track(_cat(), item)))
    except (ValueError, CatalogueError, HistoryError, OSError) as error:
        return json.dumps({"error": f"The walkthrough's copy could not be made: {error}"})
    return json.dumps({"item": item, "title": _cat().read_item(item).properties.title})


def tour_log_tracks() -> str:
    """The tracks of the walkthrough's navigation log, to ask how each is plotted."""
    if not TOUR_LOG.exists():
        return json.dumps(
            {"error": "Start Import and collate first: its first step makes the log."}
        )
    return json.dumps({"name": TOUR_LOG.name, "tracks": rep_track_names(TOUR_LOG)})


def import_tour_log(modes_json: str | None = None, remembered: str | None = None) -> str:
    """Import the walkthrough's navigation log into the catalogue, as a REP file the reader
    chose would be: a file shipped with the sample, never one of the reader's own."""
    if not TOUR_LOG.exists():
        return json.dumps(
            {"error": "Start Import and collate first: its first step makes the log."}
        )
    stem = TOUR_LOG.stem
    taken, item_id, n = set(_cat().item_ids()), stem, 2
    while item_id in taken:
        item_id, n = f"{stem}-{n}", n + 1
    modes = json.loads(modes_json) if modes_json else None
    try:
        report = import_rep(
            _cat(), TOUR_LOG, item_id=item_id, agent=YOU, modes=modes, remembered=remembered
        )
    except Exception as error:  # noqa: BLE001 - shown to the reader as the import's failure
        return json.dumps({"error": f"{TOUR_LOG.name} could not be imported: {error}"})
    return json.dumps(
        {
            "item": report.item_id,
            "tracks": report.tracks,
            "fixes": report.fixes,
            "annotations": 0,
            "omitted": report.omitted,
            "notes": report.notes,
        }
    )
