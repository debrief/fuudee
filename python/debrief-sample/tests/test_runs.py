"""The barrier trial: 24 simulated runs, imported as a folder (CAP-34 to CAP-39), with
BLUE ONE's sonar cuts for First detection (CAP-42)."""

from __future__ import annotations

from pathlib import Path

from debrief_io import parse_fix, parse_rep
from debrief_io.rep import rep_title
from debrief_io.runs import import_runs
from debrief_kernel.geodesy import TrackPath, range_bearing
from debrief_kernel.time import parse_utc
from debrief_sample.__main__ import main
from debrief_sample.runs import DETECTION_RANGE_NMI, RUN_MINUTES, RUNS, run_text, write_runs
from debrief_stac import Catalogue


def test_every_permutation_is_a_run_of_its_own() -> None:
    variables = {(r.red_course_deg, r.red_speed_kn, r.patrol) for r in RUNS}
    assert len(RUNS) == len(variables) == 24
    assert [r.file_name for r in RUNS][:2] == ["run-01.rep", "run-02.rep"]
    assert RUNS[6].title == "Barrier trial, run 07: RED ONE 200° at 8 kn, BLUE ONE box"


def test_a_run_is_titled_both_platforms_in_time_order_and_no_plotting_line() -> None:
    text = run_text(RUNS[0])
    assert rep_title(text) == RUNS[0].title
    assert ";;MODE:" not in text  # a folder import plots it over the ground
    fixes = [parse_fix(line) for line in text.splitlines() if not line.startswith(";")]
    assert {f.track for f in fixes} == {"BLUE ONE", "RED ONE"}
    assert len(fixes) == 2 * (RUN_MINUTES + 1)
    times = [f.time_ms for f in fixes]
    assert times == sorted(times)


def test_the_same_seed_gives_the_same_files_and_another_differs(tmp_path: Path) -> None:
    first = [p.read_bytes() for p in write_runs(tmp_path / "a")]
    again = [p.read_bytes() for p in write_runs(tmp_path / "b")]
    other = [p.read_bytes() for p in write_runs(tmp_path / "c", seed=7)]
    assert first == again
    assert first != other


def test_the_folder_imports_as_24_titled_plots_and_again_as_none(tmp_path: Path) -> None:
    assert main(["runs", str(tmp_path / "runs")]) == 0
    catalogue = Catalogue.create(tmp_path / "trial", "trial", "Barrier trial", "Runs.")
    report = import_runs(catalogue, tmp_path / "runs")
    assert report.summary().startswith("Imported 24 runs")
    assert not report.failed
    item = dict(report.imported)["run-07.rep"]
    assert catalogue.read_item(item).properties.title == RUNS[6].title
    assert import_runs(catalogue, tmp_path / "runs").summary() == (
        "Imported 0 runs. 24 runs were already in the catalogue."
    )


def test_a_run_gives_its_variables_as_values() -> None:
    """CAP-39: the title's words as ;;VAR: lines, numbers where they are numbers."""
    parsed = parse_rep(run_text(RUNS[6]))
    assert parsed.variables == [("RED course", 200.0), ("RED speed", 8.0), ("BLUE patrol", "box")]
    assert not parsed.variable_problems


def test_blue_ones_sonar_cuts_are_on_red_one_within_its_range(tmp_path: Path) -> None:
    """BLUE ONE's bow sonar holds RED ONE only within the detection range for RED ONE's
    speed, so First detection gives a row for every run, further off when RED is faster."""
    text = run_text(RUNS[6])
    parsed = parse_rep(text)
    assert parsed.sensor_cuts and not parsed.errors
    assert {c.track for c in parsed.sensor_cuts} == {"BLUE ONE"}
    assert {c.sensor for c in parsed.sensor_cuts} == {"Bow sonar"}
    catalogue = Catalogue.create(tmp_path / "trial", "trial", "Barrier trial", "Runs.")
    write_runs(tmp_path / "runs")
    import_runs(catalogue, tmp_path / "runs")
    ranges: dict[float, list[float]] = {4.0: [], 8.0: []}
    for run in RUNS:
        plot = catalogue.read_plot(run.file_name.removesuffix(".rep"))
        tracks = {
            f.properties.name: TrackPath.from_feature(f)
            for f in plot.features
            if str(f.properties.kind) == "track"
        }
        cuts = sorted(
            parse_utc(f.properties.time)
            for f in plot.features
            if str(f.properties.kind) == "sensor_cut"
        )
        assert cuts, run.title
        first = cuts[0]
        reach, _ = range_bearing(
            tracks["BLUE ONE"].position_at(first), tracks["RED ONE"].position_at(first)
        )
        assert reach.value <= DETECTION_RANGE_NMI[run.red_speed_kn] * 1852.0 + 1.0
        ranges[run.red_speed_kn].append(reach.value)
    assert min(ranges[8.0]) > 0 and sum(ranges[8.0]) > 1.3 * sum(ranges[4.0])
