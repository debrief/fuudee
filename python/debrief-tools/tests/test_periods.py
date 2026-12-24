"""What happened over a period: Periods in range, Measure over time, Key events (CAP-43 to
CAP-45). NELSON and BLUE cross at 90° on steady courses at 12 kn, so what each tool should
say is worked out here by hand or from the kernel."""

import pytest

from debrief_kernel.geodesy import range_between
from debrief_kernel.measures import TrackMotion
from debrief_kernel.time import parse_utc
from debrief_kernel.units import Quantity
from debrief_schemas import models
from debrief_stac import Catalogue
from debrief_tools import ToolContext
from debrief_tools.periods import key_events, measure_over_time, periods_in_range

NMI = "[nmi_i]"
T = "1995-12-12T{}.000Z"


@pytest.fixture
def plot(catalogue: Catalogue) -> models.DebriefFeatureCollection:
    return catalogue.read_plot("serial")


def _context(plot, names, **parameters) -> ToolContext:
    by_name = {f.properties.name: f for f in plot.features if str(f.properties.kind) == "track"}
    return ToolContext(plot=plot, selection=[by_name[n] for n in names], parameters=parameters)


def _rows(result: models.ToolResult) -> list[tuple]:
    (table,) = result.non_spatial
    return list(zip(*[c.numbers or c.strings or [] for c in table.columns], strict=True))


def _within(plot, limit: float) -> list[tuple]:
    limit_nmi = Quantity(limit, NMI)
    return _rows(periods_in_range(_context(plot, ["NELSON", "BLUE"], limit=limit_nmi)))


def _apart_nmi(plot, at_ms: int) -> float:
    a, b = (TrackMotion.from_feature(t) for t in _context(plot, ["NELSON", "BLUE"]).selection)
    return range_between(a.path.position_at(at_ms), b.path.position_at(at_ms)).to(NMI).value


def test_a_period_starts_and_ends_where_the_range_crosses_the_limit(plot) -> None:
    [(*_, least, _)] = _within(plot, 5.0)
    limit = least + 0.1  # crossed both ways before either track ends
    [(start, end, minutes, closest, when)] = _within(plot, limit)
    first, last = parse_utc(start), parse_utc(end)
    for edge, outside in ((first, first - 1), (last, last + 1)):
        assert _apart_nmi(plot, edge) <= limit < _apart_nmi(plot, outside)
    assert minutes == round((last - first) / 60000, 1)
    assert start < when < end and closest == least


def test_a_period_between_two_fixes_is_found_and_never_close_is_no_rows(plot) -> None:
    """The closest, near 05:13, is between fixes ten minutes apart, both ends farther off."""
    [(_, _, _, closest, when)] = _within(plot, 5.0)
    assert not when.endswith("0:00.000Z")
    [(start, end, *_)] = _within(plot, closest + 0.01)
    assert T.format("05:10:00") < start < when < end < T.format("05:20:00")
    assert _within(plot, closest - 0.01) == []


def test_always_within_is_one_period_over_the_time_both_cover(plot) -> None:
    [(start, end, minutes, *_)] = _within(plot, 50.0)
    assert (start, end, minutes) == (T.format("05:00:00"), T.format("05:20:00"), 20.0)


def test_tracks_that_do_not_overlap_are_refused(plot) -> None:
    for tool, more in (
        (periods_in_range, {"limit": Quantity(2, NMI)}),
        (measure_over_time, {"measure": "range", "every": Quantity(1, "min")}),
    ):
        context = _context(plot, ["NELSON", "LATE"], start=None, end=None, **more)
        with pytest.raises(ValueError, match="do not overlap in time"):
            tool(context)


def _measure(plot, names, measure, every=10.0, start=None, end=None) -> models.ToolResult:
    asked = {"measure": measure, "every": Quantity(every, "min"), "start": start, "end": end}
    return measure_over_time(_context(plot, names, **asked))


def test_a_measure_between_two_tracks_is_from_the_first(plot) -> None:
    rows = _rows(_measure(plot, ["NELSON", "BLUE"], "range"))
    assert [r[0] for r in rows] == [T.format(t) for t in ("05:00:00", "05:10:00", "05:20:00")]
    for time, value in rows:
        assert value == pytest.approx(_apart_nmi(plot, parse_utc(time)), abs=0.001)
    out = _rows(_measure(plot, ["NELSON", "BLUE"], "bearing"))[0][1]
    back = _rows(_measure(plot, ["BLUE", "NELSON"], "bearing"))[0][1]
    assert abs(out - back) == pytest.approx(180, abs=0.2)


def test_a_measure_of_each_track_has_a_column_each_in_its_unit(plot) -> None:
    result = _measure(plot, ["NELSON", "BLUE"], "speed", every=20)
    columns = result.non_spatial[0].columns
    assert [c.name for c in columns][1:] == ["Spd, NELSON", "Spd, BLUE"]
    assert {str(c.unit) for c in columns[1:]} == {"[kn_i]"}
    assert _rows(result)[0][1:] == (12.0, 12.0)


def test_a_period_asked_for_is_kept_to_and_one_outside_is_refused(plot) -> None:
    start, end = parse_utc(T.format("05:05:00")), parse_utc(T.format("05:07:00"))
    rows = _rows(_measure(plot, ["NELSON"], "course", every=1, start=start, end=end))
    assert [r[0][11:16] for r in rows] == ["05:05", "05:06", "05:07"]
    with pytest.raises(ValueError, match="cover .* only"):
        _measure(plot, ["NELSON"], "course", start=end, end=start)


def test_one_track_for_a_range_and_too_many_rows_are_refused(plot) -> None:
    with pytest.raises(ValueError, match="between two tracks"):
        _measure(plot, ["NELSON"], "range")
    with pytest.raises(ValueError, match="more than 1000 rows"):
        _measure(plot, ["NELSON"], "course", every=0.01)


EVENTS = {
    "course_change": Quantity(20, "deg"),
    "speed_change": Quantity(2, "[kn_i]"),
    "gap": Quantity(5, "min"),
    "narrative": True,
}


def _events(plot, **asked) -> list[tuple]:
    return _rows(key_events(_context(plot, ["NELSON", "BLUE"], **{**EVENTS, **asked})))


def test_key_events_are_in_time_order_each_with_its_source(plot) -> None:
    rows = _events(plot)
    assert [r[0] for r in rows] == sorted(r[0] for r in rows)
    assert [r[1] for r in rows] == ["Both tracked from", "Closest approach", "Both tracked until"]
    assert all(r[3] == "Tracks NELSON and BLUE" for r in rows)
    [(*_, closest, when)] = _within(plot, 5.0)
    assert rows[1][0] == when and f"BLUE {closest:.2f} nmi from NELSON" in rows[1][2]


STEERED = """\
951212 050000.000 NELSON @C 50 20 00.00 N 004 10 00.00 W 350.0 12.0 0
951212 050100.000 NELSON @C 50 20 12.00 N 004 10 00.00 W 350.0 12.0 0
951212 050200.000 NELSON @C 50 20 24.00 N 004 10 00.00 W 090.0 12.0 0
951212 050300.000 NELSON @C 50 20 36.00 N 004 10 00.00 W 350.0 12.0 0
951212 050400.000 NELSON @C 50 20 48.00 N 004 10 00.00 W 350.0 12.0 0
951212 050500.000 NELSON @C 50 21 00.00 N 004 10 00.00 W 005.0 12.0 0
951212 050600.000 NELSON @C 50 21 12.00 N 004 10 00.00 W 020.0 12.0 0
951212 050700.000 NELSON @C 50 21 24.00 N 004 10 00.00 W 020.0 16.0 0
951212 050800.000 NELSON @C 50 21 36.00 N 004 10 00.00 W 020.0 16.0 0
951212 050000.000 BLUE @A 50 30 00.00 N 004 05 00.00 W 180.0 12.0 0
951212 050800.000 BLUE @A 50 28 24.00 N 004 05 00.00 W 180.0 12.0 0
;NARRATIVE: 951212 050330.000 NELSON Steering 020 shortly
"""


def test_changes_are_timed_at_the_fix_before_and_one_stray_fix_is_none(tmp_path) -> None:
    from debrief_io import import_rep

    catalogue = Catalogue.create(tmp_path / "steered", "st", "Steered", "Test")
    (tmp_path / "steered.rep").write_text(STEERED)
    import_rep(catalogue, tmp_path / "steered.rep")
    plot = catalogue.read_plot("steered")
    rows = _events(plot)
    # Through north is 30°, not 330°, and the stray 090 at 05:02 is not a change. The turn is
    # timed at the last fix still within 20° of the old course.
    assert [r for r in rows if r[1].startswith("Change")] == [
        (T.format("05:05:00"), "Change of course", "NELSON: 350° to 020°", "Track NELSON"),
        (T.format("05:06:00"), "Change of speed", "NELSON: 12.0 kn to 16.0 kn", "Track NELSON"),
    ]
    wrote = [r for r in rows if r[1].startswith("Narrative")]
    assert wrote == [
        (T.format("05:03:30"), "Narrative", "Steering 020 shortly", "Narrative, NELSON")
    ]
    assert not [r for r in _events(plot, narrative=False) if r[1].startswith("Narrative")]


def test_an_ambiguous_cut_is_given_both_ways_and_a_gap_is_said(catalogue, tmp_path) -> None:
    """Which side a cut is of is the analyst's to say (CAP-22): neither is given alone."""
    from debrief_io import import_sensor

    dsf = tmp_path / "ta.dsf"
    dsf.write_text(
        "".join(
            f";SENSOR2: 951212 05{m:02}00 nelson @A NULL {45 + m}.0 {135 - m}.0 NULL NULL TA x\n"
            for m in (1, 2, 12)
        )
    )
    import_sensor(catalogue, "serial", dsf, models.AgentRef(kind="person", name="analyst"))
    rows = _events(catalogue.read_plot("serial"))
    cuts = [(r[0][11:16], r[1], r[2]) for r in rows if r[3] == "Sensor TA"]
    assert cuts == [
        ("05:01", "First cut", "TA, bearing 46.0° or 134.0° (ambiguous)"),
        ("05:02", "Last cut before a gap", "TA, bearing 47.0° or 133.0° (ambiguous)"),
        ("05:12", "Cuts resume", "TA, bearing 57.0° or 123.0° (ambiguous)"),
        ("05:12", "Last cut", "TA, bearing 57.0° or 123.0° (ambiguous)"),
    ]
