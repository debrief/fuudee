"""Debrief's core tools: the first library, and a worked example for tool authors (DEV-09).

Each is chosen to exercise a different part of the framework: a table from
several tracks, a pair of tracks giving both a table and new features, a
quantity parameter drawing geodesic shapes, and a tool for any selection,
including none. CPA and First detection give a table alone, so they run
across a set of plots (CAP-41, CAP-42); First detection reads the plot's
sensors and their cuts beside the selection. All are pure Python on the kernel, so they run under
Pyodide too (CON-09).
"""

from __future__ import annotations

from debrief_kernel.formatting import DEFAULT_SETTINGS, UNIT_LABELS, format_time
from debrief_kernel.geodesy import (
    TrackPath,
    closest_approach,
    destination,
    range_bearing,
    range_between,
)
from debrief_kernel.time import format_utc, parse_utc
from debrief_kernel.units import Quantity, angle
from debrief_schemas import models
from debrief_tools.declare import ToolContext, tool

VERSION = "0.0.2"  # 0.0.2: closest approach moves current time to the moment found
RING_POINTS = 72


def _path(feature: models.TrackFeature) -> TrackPath:
    return TrackPath.from_feature(feature)


def _table(title: str, columns: list[models.ResultColumn]) -> models.NonSpatialResult:
    return models.NonSpatialResult(title=title, presentation="table", columns=columns)


@tool(
    name="core.track_summary",
    version=VERSION,
    title="Track summary",
    explanation=(
        "Gives the start, end, duration, distance run and mean speed of each selected track."
    ),
    judgement=(
        "Distance runs straight between fixes, so a gap in the track shortens it. "
        "Check for gaps before relying on distance run or mean speed."
    ),
    applies_to=["track"],
    min_selected=1,
    max_selected=50,
    outputs=["non_spatial"],
)
def track_summary(context: ToolContext) -> models.ToolResult:
    names, starts, ends, hours, distances, speeds = [], [], [], [], [], []
    for feature in context.selection:
        path = _path(feature)
        run_m = sum(
            range_between(a, b).value
            for a, b in zip(path.positions, path.positions[1:], strict=False)
        )
        elapsed_h = (path.end_ms - path.start_ms) / 3_600_000
        names.append(feature.properties.name)
        starts.append(format_utc(path.start_ms))
        ends.append(format_utc(path.end_ms))
        hours.append(round(elapsed_h, 4))
        distances.append(round(run_m / 1852, 3))
        speeds.append(round(run_m / 1852 / elapsed_h, 2) if elapsed_h > 0 else 0.0)
    return models.ToolResult(
        non_spatial=[
            _table(
                "Track summary",
                [
                    models.ResultColumn(name="Track", strings=names),
                    models.ResultColumn(name="Start", strings=starts),
                    models.ResultColumn(name="End", strings=ends),
                    models.ResultColumn(
                        name="Duration", quantity_kind="duration", unit="h", numbers=hours
                    ),
                    models.ResultColumn(
                        name="Distance run",
                        quantity_kind="length",
                        unit="[nmi_i]",
                        numbers=distances,
                    ),
                    models.ResultColumn(
                        name="Mean speed", quantity_kind="speed", unit="[kn_i]", numbers=speeds
                    ),
                ],
            )
        ]
    )


@tool(
    name="core.closest_approach",
    version=VERSION,
    title="Closest approach",
    explanation=(
        "Finds when the two selected tracks were closest, and how close, draws "
        "the line between them at that moment, and moves current time there."
    ),
    judgement=(
        "Only the time both tracks cover is searched, and positions between fixes are "
        "interpolated. Check that neither track has a gap around the time found."
    ),
    applies_to=["track"],
    min_selected=2,
    max_selected=2,
    outputs=["non_spatial", "new_features", "state_change"],
)
def closest(context: ToolContext) -> models.ToolResult:
    a, b = context.selection
    cpa = closest_approach(_path(a), _path(b))
    if cpa is None:
        raise ValueError(f"{a.properties.name} and {b.properties.name} do not overlap in time")
    when = format_utc(cpa.time_ms)
    name = f"Closest approach {a.properties.name} – {b.properties.name}"
    line = models.AnnotationFeature(
        type="Feature",
        id=context.new_id(f"cpa-{a.id}-{b.id}"),
        geometry=models.LineStringGeometry(
            type="LineString",
            coordinates=[
                [cpa.position_a.longitude, cpa.position_a.latitude],
                [cpa.position_b.longitude, cpa.position_b.latitude],
            ],
        ),
        properties=models.AnnotationProperties(
            kind="annotation",
            style="shape",
            name=name,
            text=f"{cpa.range.to('[nmi_i]').value:.2f} nmi at {when}",
            time=when,
        ),
    )
    _, bearing = range_bearing(cpa.position_a, cpa.position_b)
    table = _table(
        name,
        [
            models.ResultColumn(name="Time", strings=[when]),
            models.ResultColumn(
                name=f"Bearing from {a.properties.name}",
                quantity_kind="angle",
                unit="deg",
                numbers=[round(bearing.value, 1)],
            ),
            models.ResultColumn(
                name="Range",
                quantity_kind="length",
                unit="[nmi_i]",
                numbers=[round(cpa.range.to("[nmi_i]").value, 3)],
            ),
        ],
    )
    return models.ToolResult(
        non_spatial=[table], new_features=[line], state_change=_time_at(context, when)
    )


@tool(
    name="core.cpa",
    version="0.0.1",
    title="CPA",
    explanation=(
        "Gives when the two selected tracks were closest, how close, and the bearing "
        "from the first to the second then, as a table. It draws nothing and leaves "
        "current time alone, so it can run across a set of plots."
    ),
    judgement=(
        "Only the time both tracks cover is searched, and positions between fixes are "
        "interpolated. Check that neither track has a gap around the time found."
    ),
    applies_to=["track"],
    min_selected=2,
    max_selected=2,
    outputs=["non_spatial"],
)
def cpa(context: ToolContext) -> models.ToolResult:
    a, b = context.selection
    found = closest_approach(_path(a), _path(b))
    if found is None:
        raise ValueError(f"{a.properties.name} and {b.properties.name} do not overlap in time")
    _, bearing = range_bearing(found.position_a, found.position_b)
    return models.ToolResult(
        non_spatial=[
            _table(
                "CPA",
                [
                    models.ResultColumn(name="Time", strings=[format_utc(found.time_ms)]),
                    models.ResultColumn(
                        name="Range",
                        quantity_kind="length",
                        unit="[nmi_i]",
                        numbers=[round(found.range.to("[nmi_i]").value, 3)],
                    ),
                    models.ResultColumn(
                        name="Bearing from first track",
                        quantity_kind="angle",
                        unit="deg",
                        numbers=[round(bearing.value, 1)],
                    ),
                ],
            )
        ]
    )


@tool(
    name="core.first_detection",
    version="0.0.1",
    title="First detection",
    explanation=(
        "Select the track carrying the sensors first, then the target. Gives the first "
        "cut by any of the first track's sensors in the time both tracks cover: when, "
        "which sensor, the bearing it measured, and the true bearing and range to the "
        "target then, as a table. It can run across a set of plots."
    ),
    judgement=(
        "A cut does not say what it was of, so the first cut in that time is taken to be "
        "of the target. Check that no other contact was held first. Positions between "
        "fixes are interpolated."
    ),
    applies_to=["track"],
    min_selected=2,
    max_selected=2,
    outputs=["non_spatial"],
)
def first_detection(context: ToolContext) -> models.ToolResult:
    host, target = context.selection
    host_path, target_path = _path(host), _path(target)
    start = max(host_path.start_ms, target_path.start_ms)
    end = min(host_path.end_ms, target_path.end_ms)
    if start > end:
        raise ValueError(
            f"{host.properties.name} and {target.properties.name} do not overlap in time"
        )
    sensors = {
        f.id: f.properties.name
        for f in context.plot.features
        if str(f.properties.kind) == "sensor" and f.properties.host_track_id == host.id
    }
    if not sensors:
        # Not "no cut": read as "it detected nothing", which the plot cannot tell.
        raise ValueError(
            f"the plot holds no sensor of {host.properties.name}'s, so it can't show whether "
            f"{host.properties.name} detected {target.properties.name}"
        )
    cuts = sorted(
        (
            (parse_utc(f.properties.time), f)
            for f in context.plot.features
            if str(f.properties.kind) == "sensor_cut" and f.properties.sensor_id in sensors
        ),
        key=lambda pair: pair[0],
    )
    first = next(((t, c) for t, c in cuts if start <= t <= end), None)
    if first is None:
        raise ValueError(
            f"{host.properties.name}'s sensors made no cut while "
            f"{target.properties.name} was tracked"
        )
    time_ms, cut = first
    distance, true_bearing = range_bearing(
        host_path.position_at(time_ms), target_path.position_at(time_ms)
    )
    measured = Quantity(cut.properties.bearing.value, str(cut.properties.bearing.unit)).to("deg")
    return models.ToolResult(
        non_spatial=[
            _table(
                "First detection",
                [
                    models.ResultColumn(name="Time", strings=[format_utc(time_ms)]),
                    models.ResultColumn(
                        name="Sensor", strings=[sensors[cut.properties.sensor_id] or "Sensor"]
                    ),
                    models.ResultColumn(
                        name="Bearing",
                        quantity_kind="angle",
                        unit="deg",
                        numbers=[round(measured.value, 1)],
                    ),
                    models.ResultColumn(
                        name="True bearing",
                        quantity_kind="angle",
                        unit="deg",
                        numbers=[round(true_bearing.value, 1)],
                    ),
                    models.ResultColumn(
                        name="Range",
                        quantity_kind="length",
                        unit="[nmi_i]",
                        numbers=[round(distance.to("[nmi_i]").value, 3)],
                    ),
                ],
            )
        ]
    )


def _time_at(context: ToolContext, when: str) -> models.SharedStateChange | None:
    """Move current time to an instant, widening the range only if it falls outside (TL-10)."""
    if context.state is None:
        return None
    span = context.state.time.range
    start = span.start if parse_utc(span.start) <= parse_utc(when) else when
    end = span.end if parse_utc(span.end) >= parse_utc(when) else when
    return models.SharedStateChange(
        time=models.TimeState(current=when, range=models.TimeRange(start=start, end=end))
    )


@tool(
    name="core.range_rings",
    version=VERSION,
    title="Range rings",
    explanation="Draws rings at equal ranges around a track's position at a chosen time.",
    applies_to=["track"],
    min_selected=1,
    max_selected=1,
    parameters=[
        {
            "name": "spacing",
            "title": "Spacing",
            "explanation": "Range between one ring and the next.",
            "kind": "quantity",
            "quantity_kind": "length",
            "default": {"value": 2.0, "unit": "[nmi_i]"},
            "minimum": 0.1,
            "maximum": 100.0,
        },
        {
            "name": "rings",
            "title": "Number of rings",
            "kind": "integer",
            "default": 3,
            "minimum": 1,
            "maximum": 10,
        },
        {
            "name": "at",
            "title": "Time",
            "explanation": "Leave empty for the start of the track.",
            "kind": "time",
            "required": False,
        },
    ],
    outputs=["new_features"],
)
def range_rings(context: ToolContext) -> models.ToolResult:
    (track,) = context.selection
    path = _path(track)
    at = context.parameters["at"]
    at = path.start_ms if at is None else at
    centre = path.position_at(at)
    if centre is None:
        raise ValueError(
            f"{_shown(at)} is outside {track.properties.name}, which runs from "
            f"{_shown(path.start_ms)} to {_shown(path.end_ms)}"
        )
    spacing: Quantity = context.parameters["spacing"]
    # Mark the centre, so the analyst can see where and when the rings are drawn.
    features = [
        models.AnnotationFeature(
            type="Feature",
            id=context.new_id(f"rings-{track.id}-centre"),
            geometry=models.PointGeometry(
                type="Point", coordinates=[centre.longitude, centre.latitude]
            ),
            properties=models.AnnotationProperties(
                kind="annotation",
                style="label",
                name=f"{track.properties.name} at {format_utc(at)[11:19]}Z",
                time=format_utc(at),
            ),
        )
    ]
    for n in range(1, context.parameters["rings"] + 1):
        radius = spacing * n
        ring = [
            destination(centre, angle(360.0 * i / RING_POINTS), radius) for i in range(RING_POINTS)
        ]
        ring.append(ring[0])
        features.append(
            models.AnnotationFeature(
                type="Feature",
                id=context.new_id(f"rings-{track.id}-{n}"),
                geometry=models.PolygonGeometry(
                    type="Polygon", coordinates=[[[p.longitude, p.latitude] for p in ring]]
                ),
                properties=models.AnnotationProperties(
                    kind="annotation",
                    style="shape",
                    name=f"{track.properties.name} {radius.value:g} {_unit_label(radius.unit)}",
                    time=format_utc(at),
                ),
            )
        )
    return models.ToolResult(new_features=features)


def _unit_label(unit: str) -> str:
    return UNIT_LABELS.get(unit, unit)


_DATED = DEFAULT_SETTINGS.model_copy(update={"time_style": "date_time"})


def _shown(epoch_ms: int) -> str:
    """A time in a message, as the formatting service writes it for people (SUB-04)."""
    return format_time(epoch_ms, _DATED)


@tool(
    name="core.add_note",
    version=VERSION,
    title="Add note",
    explanation="Adds a note at a time. With features selected, the note names them.",
    applies_to=["*"],
    min_selected=0,
    parameters=[
        {"name": "text", "title": "Note", "kind": "string"},
        {"name": "at", "title": "Time", "kind": "time"},
    ],
    outputs=["new_features"],
)
def add_note(context: ToolContext) -> models.ToolResult:
    text: str = context.parameters["text"].strip()
    about = [f.properties.name for f in context.selection]
    note = models.AnnotationFeature(
        type="Feature",
        id=context.new_id("note"),
        geometry=None,
        properties=models.AnnotationProperties(
            kind="annotation",
            style="note",
            name=text.splitlines()[0][:60],
            text=f"{text}\n\nAbout: {', '.join(about)}" if about else text,
            time=format_utc(context.parameters["at"]),
        ),
    )
    return models.ToolResult(new_features=[note])


__all__ = ["add_note", "closest", "range_rings", "track_summary"]
