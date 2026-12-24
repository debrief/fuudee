"""Debrief's core tools on what happened over a period, not at one time (CAP-43 to CAP-45).

Periods in range says when two tracks were within a range of each other; Measure over time
gives a measure at equal steps; Key events puts two tracks' story in time order, each event
with where it came from. All give a table alone, so they run across a set of plots (CAP-26),
and an assistant gets in one short reply what would otherwise take it a call for each minute
(TL-14, TL-15; docs/notes/assistant.md).
"""

from __future__ import annotations

from collections.abc import Callable
from itertools import pairwise

from debrief_kernel.geodesy import closest_approach, range_bearing, range_between
from debrief_kernel.measures import MEASURES, TrackMotion, measure
from debrief_kernel.time import format_utc, parse_utc
from debrief_kernel.units import Quantity, bearing_difference
from debrief_schemas import models
from debrief_stac.sensors import degrees, is_ambiguous, kept_bearing
from debrief_tools.declare import ToolContext, tool

VERSION = "0.0.1"
NMI, KNOT = "[nmi_i]", "[kn_i]"
# The most rows Measure over time gives, and the most narrative entries Key events lists.
MOST_ROWS = 1000
MOST_ENTRIES = 200
# The unit an analyst reads each kind of measure in, and the decimals kept.
SHOWN_IN = {"length": (NMI, 3), "speed": (KNOT, 2), "angle": ("deg", 1)}


def _table(title: str, columns: list[models.ResultColumn]) -> models.ToolResult:
    return models.ToolResult(
        non_spatial=[models.NonSpatialResult(title=title, presentation="table", columns=columns)]
    )


def _numbers(name: str, kind: str, unit: str, values: list[float]) -> models.ResultColumn:
    return models.ResultColumn(name=name, quantity_kind=kind, unit=unit, numbers=values)


def _common(context: ToolContext) -> tuple[TrackMotion, TrackMotion, int, int]:
    """The two selected tracks, and the time both cover."""
    a, b = context.selection
    first, second = TrackMotion.from_feature(a), TrackMotion.from_feature(b)
    start = max(first.start_ms, second.start_ms)
    end = min(first.end_ms, second.end_ms)
    if start > end:
        raise ValueError(f"{a.properties.name} and {b.properties.name} do not overlap in time")
    return first, second, start, end


def _crossing(near: Callable[[int], bool], inside: int, outside: int) -> int:
    """The last millisecond inside, between a time that is and a time that is not."""
    while abs(outside - inside) > 1:
        middle = (inside + outside) // 2
        if near(middle):
            inside = middle
        else:
            outside = middle
    return inside


def _within(
    a: TrackMotion, b: TrackMotion, start: int, end: int, limit_m: float
) -> list[tuple[int, int]]:
    """The periods the two tracks are within a range, to the millisecond.

    Between one fix of either and the next both move steadily, so the range falls to one
    least value and rises again: a leg starting and ending outside the limit is searched for
    its least only when the distances run on it could bring them that close."""

    def distance(t: int) -> float:
        at_a, at_b = a.path.position_at(t), b.path.position_at(t)
        assert at_a is not None and at_b is not None
        return range_between(at_a, at_b).value

    def near(t: int) -> bool:
        return distance(t) <= limit_m

    times = sorted({start, end, *(t for t in a.path.times_ms + b.path.times_ms if start < t < end)})
    if len(times) == 1:
        return [(start, end)] if near(start) else []
    found: list[tuple[int, int]] = []

    def add(since: int, until: int) -> None:
        if found and since - found[-1][1] <= 1:
            found[-1] = (found[-1][0], until)
        else:
            found.append((since, until))

    ranges = {t: distance(t) for t in times}
    for t0, t1 in pairwise(times):
        in0, in1 = ranges[t0] <= limit_m, ranges[t1] <= limit_m
        if in0 and in1:
            add(t0, t1)
        elif in0:
            add(t0, _crossing(near, t0, t1))
        elif in1:
            add(_crossing(near, t1, t0), t1)
        else:
            run = sum(
                range_between(m.path.position_at(t0), m.path.position_at(t1)).value for m in (a, b)
            )
            if (ranges[t0] + ranges[t1] - run) / 2 > limit_m:
                continue
            closest = closest_approach(a.path, b.path, t0, t1)
            if closest is not None and closest.range.value <= limit_m:
                least = closest.time_ms
                add(_crossing(near, least, t0), _crossing(near, least, t1))
    return found


@tool(
    name="core.periods_in_range",
    version=VERSION,
    title="Periods in range",
    explanation=(
        "Gives each period the two selected tracks were within a range of each other: its "
        "start, end and duration, and the closest they came in it, as a table. No rows means "
        "they were never that close."
    ),
    judgement=(
        "Only the time both tracks cover is searched, and positions between fixes are "
        "interpolated. A period starting or ending where a track does may have been longer."
    ),
    applies_to=["track"],
    min_selected=2,
    max_selected=2,
    parameters=[
        {
            "name": "limit",
            "title": "Within",
            "explanation": "The range they must be within.",
            "kind": "quantity",
            "quantity_kind": "length",
            "default": {"value": 2.0, "unit": NMI},
            "minimum": 0.001,
        }
    ],
    outputs=["non_spatial"],
)
def periods_in_range(context: ToolContext) -> models.ToolResult:
    a, b, start, end = _common(context)
    limit: Quantity = context.parameters["limit"]
    periods = _within(a, b, start, end, limit.to("m").value)
    closest = [closest_approach(a.path, b.path, *period) for period in periods]
    return _table(
        "Periods in range",
        [
            models.ResultColumn(name="Start", strings=[format_utc(p[0]) for p in periods]),
            models.ResultColumn(name="End", strings=[format_utc(p[1]) for p in periods]),
            _numbers(
                "Duration", "duration", "min", [round((p[1] - p[0]) / 60000, 1) for p in periods]
            ),
            _numbers("Closest", "length", NMI, [round(c.range.to(NMI).value, 3) for c in closest]),
            models.ResultColumn(
                name="Time of closest", strings=[format_utc(c.time_ms) for c in closest]
            ),
        ],
    )


@tool(
    name="core.measure_over_time",
    version=VERSION,
    title="Measure over time",
    explanation=(
        "Gives a measure at equal steps of time, as a table. Range, bearing, relative_bearing, "
        "aob (angle on the bow) and bearing_rate are between two tracks, the first selected the "
        "primary; course, speed and depth are of each track selected."
    ),
    judgement=(
        "Values between fixes are interpolated, and what happens between one step and the next "
        "is not shown. For how close two tracks came, use CPA or Periods in range."
    ),
    applies_to=["track"],
    min_selected=1,
    max_selected=2,
    parameters=[
        {
            "name": "measure",
            "title": "Measure",
            "kind": "choice",
            "choices": list(MEASURES),
            "default": "range",
        },
        {
            "name": "every",
            "title": "Every",
            "explanation": "The time between one row and the next.",
            "kind": "quantity",
            "quantity_kind": "duration",
            "default": {"value": 10.0, "unit": "min"},
            "minimum": 0.01,
        },
        {
            "name": "start",
            "title": "From",
            "explanation": "Left out, the start of the time the tracks cover.",
            "kind": "time",
            "required": False,
        },
        {
            "name": "end",
            "title": "To",
            "explanation": "Left out, the end of the time the tracks cover.",
            "kind": "time",
            "required": False,
        },
    ],
    outputs=["non_spatial"],
)
def measure_over_time(context: ToolContext) -> models.ToolResult:
    chosen = MEASURES[context.parameters["measure"]]
    names = [t.properties.name for t in context.selection]
    relative = chosen.subject == "relative"
    if relative and len(names) != 2:
        raise ValueError(f"{chosen.label} is between two tracks: select two, the primary first")
    motions = [TrackMotion.from_feature(t) for t in context.selection]
    start = max(m.start_ms for m in motions)
    end = min(m.end_ms for m in motions)
    if start > end:
        raise ValueError(f"{' and '.join(names)} do not overlap in time")
    asked_start, asked_end = context.parameters["start"], context.parameters["end"]
    first = start if asked_start is None else max(start, asked_start)
    last = end if asked_end is None else min(end, asked_end)
    if first > last:
        raise ValueError(f"The tracks cover {format_utc(start)} to {format_utc(end)} only")
    step = max(1, round(context.parameters["every"].to("s").value * 1000))
    if (last - first) // step + 1 > MOST_ROWS:
        raise ValueError(
            f"That is more than {MOST_ROWS} rows: choose a longer step or a shorter period"
        )
    unit, decimals = SHOWN_IN.get(chosen.quantity_kind, (chosen.unit, 2))
    if chosen.id == "depth":
        unit, decimals = "m", 1
    times: list[int] = []
    columns: list[list[float]] = [[] for _ in ([0] if relative else names)]
    for t in range(first, last + 1, step):
        states = [m.state_at(t) for m in motions]
        values = (
            [measure(chosen, states[1], states[0])]
            if relative
            else [measure(chosen, s, None) for s in states]
        )
        if any(v is None for v in values):
            continue  # nothing recorded, or no bearing between two tracks in one place
        times.append(t)
        for column, value in zip(columns, values, strict=True):
            shown = round(Quantity(value, chosen.unit).to(unit).value, decimals)
            # 359.96° rounds to 360, which is north.
            column.append(0.0 if chosen.display == "bearing" and shown >= 360 else shown)
    if not times:
        raise ValueError(f"{' and '.join(names)} have no {chosen.title.lower()} to give")
    heads = [chosen.label] if relative else [f"{chosen.label}, {name}" for name in names]
    return _table(
        f"{chosen.title.split(':')[0]} over time",
        [
            models.ResultColumn(name="Time", strings=[format_utc(t) for t in times]),
            *(
                _numbers(head, chosen.quantity_kind, unit, column)
                for head, column in zip(heads, columns, strict=True)
            ),
        ],
    )


# An event: when, what, the detail, and where it came from.
Event = tuple[int, str, str, str]


def _changes(
    motion: TrackMotion,
    name: str,
    start: int,
    end: int,
    series: str,
    least: float,
) -> list[Event]:
    """A track's changes of course (degrees) or speed (m/s) of at least so much.

    A change begins at the last fix before one that differs from the steady value by that
    much, the next fix agreeing, so that one stray fix is not a change. It ends when a fix
    differs from the next by less than a tenth of it, which is the new steady value."""
    times = motion.path.times_ms
    states = [(t, motion.state_at(t)) for t in times if start <= t <= end]
    course = series == "course_deg"
    values = [(t, getattr(s, series)) for t, s in states if s and getattr(s, series) is not None]

    def apart(x: float, y: float) -> float:
        return abs(bearing_difference(x, y)) if course else abs(x - y)

    def said(v: float) -> str:
        return f"{round(v) % 360:03d}°" if course else f"{v / 0.514444:.1f} kn"

    out: list[Event] = []
    if len(values) < 2:
        return out
    steady, i = values[0][1], 1
    while i < len(values):
        changed = apart(values[i][1], steady) >= least and (
            i + 1 == len(values) or apart(values[i + 1][1], steady) >= least
        )
        if not changed:
            i += 1
            continue
        began = values[i - 1][0]
        while i + 1 < len(values) and apart(values[i + 1][1], values[i][1]) >= least / 10:
            i += 1
        if apart(values[i][1], steady) >= least:
            what = "Change of course" if course else "Change of speed"
            detail = f"{name}: {said(steady)} to {said(values[i][1])}"
            out.append((began, what, detail, f"Track {name}"))
        steady = values[i][1]
        i += 1
    return out


def _bearings(cut: models.SensorCutFeature) -> str:
    """A cut's bearing, or both of an ambiguous cut's that no one has resolved."""
    if not is_ambiguous(cut):
        return f"{kept_bearing(cut):.1f}°"
    both = [degrees(cut.properties.bearing), degrees(cut.properties.ambiguous_bearing)]
    return f"{both[0]:.1f}° or {both[1]:.1f}° (ambiguous)"


def _contact(context: ToolContext, start: int, end: int, gap_ms: int) -> list[Event]:
    """When each of the first track's sensors began and stopped making cuts."""
    host = context.selection[0]
    names = {
        f.id: f.properties.name or "Sensor"
        for f in context.plot.features
        if str(f.properties.kind) == "sensor" and f.properties.host_track_id == host.id
    }
    held: dict[str, list[tuple[int, str]]] = {}
    for f in context.plot.features:
        if str(f.properties.kind) != "sensor_cut" or f.properties.sensor_id not in names:
            continue
        t = parse_utc(f.properties.time)
        if start <= t <= end:
            held.setdefault(f.properties.sensor_id, []).append((t, _bearings(f)))
    out: list[Event] = []
    for sensor, cuts in held.items():
        name = names[sensor]
        source = f"Sensor {name}"
        cuts.sort()
        out.append((cuts[0][0], "First cut", f"{name}, bearing {cuts[0][1]}", source))
        for (t0, b0), (t1, b1) in pairwise(cuts):
            if t1 - t0 > gap_ms:
                out.append((t0, "Last cut before a gap", f"{name}, bearing {b0}", source))
                out.append((t1, "Cuts resume", f"{name}, bearing {b1}", source))
        out.append((cuts[-1][0], "Last cut", f"{name}, bearing {cuts[-1][1]}", source))
    return out


@tool(
    name="core.key_events",
    version=VERSION,
    title="Key events",
    explanation=(
        "Puts what happened between two tracks in time order, as a table: when both were "
        "tracked, the first track's sensor cuts beginning, stopping and resuming, the closest "
        "approach, each track's changes of course and speed, and the narrative. Each event "
        "says where it came from. Select the track carrying the sensors first."
    ),
    judgement=(
        "A cut does not say what it was of, so cuts may be of another contact. The narrative "
        "is what was written at the time, and may differ from the tracks: compare the two. A "
        "change of course or speed is timed at the last fix before it."
    ),
    applies_to=["track"],
    min_selected=2,
    max_selected=2,
    parameters=[
        {
            "name": "course_change",
            "title": "Least change of course",
            "kind": "quantity",
            "quantity_kind": "angle",
            "default": {"value": 20.0, "unit": "deg"},
            "minimum": 1.0,
            "maximum": 180.0,
        },
        {
            "name": "speed_change",
            "title": "Least change of speed",
            "kind": "quantity",
            "quantity_kind": "speed",
            "default": {"value": 2.0, "unit": KNOT},
            "minimum": 0.1,
        },
        {
            "name": "gap",
            "title": "Gap between cuts",
            "explanation": "How long without a cut before a sensor is said to have stopped.",
            "kind": "quantity",
            "quantity_kind": "duration",
            "default": {"value": 5.0, "unit": "min"},
            "minimum": 0.01,
        },
        {
            "name": "narrative",
            "title": "Include the narrative",
            "kind": "boolean",
            "default": True,
        },
    ],
    outputs=["non_spatial"],
)
def key_events(context: ToolContext) -> models.ToolResult:
    a, b, start, end = _common(context)
    first, second = (t.properties.name for t in context.selection)
    asked = context.parameters
    worked_out = f"Tracks {first} and {second}"

    def apart(t: int) -> str:
        rng, brg = range_bearing(a.path.position_at(t), b.path.position_at(t))
        return f"{second} {rng.to(NMI).value:.2f} nmi from {first}, bearing {brg.value:.1f}°"

    closest = closest_approach(a.path, b.path, start, end)
    events: list[Event] = [
        (start, "Both tracked from", apart(start), worked_out),
        (closest.time_ms, "Closest approach", apart(closest.time_ms), worked_out),
        *_contact(context, start, end, round(asked["gap"].to("s").value * 1000)),
    ]
    for motion, name in ((a, first), (b, second)):
        course, speed = asked["course_change"].to("deg"), asked["speed_change"].to("m/s")
        events += _changes(motion, name, start, end, "course_deg", course.value)
        events += _changes(motion, name, start, end, "speed_ms", speed.value)
    if asked["narrative"]:
        entries: list[Event] = []
        for f in context.plot.features:
            props = f.properties
            if str(props.kind) != "narrative" or not start <= parse_utc(props.time) <= end:
                continue
            what = f"Narrative, {props.entry_type}" if props.entry_type else "Narrative"
            entries.append((parse_utc(props.time), what, props.text, f"Narrative, {props.source}"))
        if len(entries) > MOST_ENTRIES:
            note = f"{len(entries)} entries, too many to list: read them in the Timeline"
            entries = [(start, "Narrative", note, "Narrative")]
        events += entries
    events.append((end, "Both tracked until", apart(end), worked_out))
    # In time order, and as listed above for one time.
    events.sort(key=lambda e: e[0])
    heads = ("Event", "Detail", "Source")
    return _table(
        "Key events",
        [
            models.ResultColumn(name="Time", strings=[format_utc(e[0]) for e in events]),
            *(
                models.ResultColumn(name=head, strings=[str(e[i + 1]) for e in events])
                for i, head in enumerate(heads)
            ),
        ],
    )
