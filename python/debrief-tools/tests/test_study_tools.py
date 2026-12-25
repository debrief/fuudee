"""The tools for studies across runs (CAP-41, CAP-42): a table alone, so they run on sets."""

from pathlib import Path

import pytest

from debrief_io import import_rep
from debrief_schemas import models
from debrief_stac import Catalogue
from debrief_tools import Registry, ToolRunError, run_tool
from debrief_tools.across import runs_on_sets

from .conftest import REP

REGISTRY = Registry.discover()
ANALYST = models.AgentRef(kind="person", name="analyst")
# NELSON's bow sonar: a cut before BLUE's track starts, which does not count, then two
# while both are tracked; the earlier of those is the first detection.
SENSORS = """\
;SENSOR: 951212 044500.000 NELSON @C NULL 010.0 NULL "Bow sonar" early
;SENSOR: 951212 051500.000 NELSON @C NULL 047.5 NULL "Bow sonar" later
;SENSOR: 951212 050500.000 NELSON @C NULL 045.0 NULL "Bow sonar" first
"""


def run(catalogue: Catalogue, item: str, name: str, selection: list[str]):
    return run_tool(REGISTRY, catalogue, item, name, selection, None, ANALYST)


@pytest.fixture
def sonar(tmp_path: Path) -> Catalogue:
    catalogue = Catalogue.create(tmp_path / "cat", "ex", "Exercise", "")
    source = tmp_path / "run.rep"
    source.write_text(REP + SENSORS)
    import_rep(catalogue, source, item_id="run")
    return catalogue


def ids(catalogue: Catalogue, item: str) -> dict[str, str]:
    return {
        f.properties.name: f.id
        for f in catalogue.read_plot(item).features
        if str(f.properties.kind) == "track"
    }


def table(outcome) -> dict[str, models.ResultColumn]:
    (result,) = outcome.result.non_spatial
    return {c.name: c for c in result.columns}


@pytest.mark.parametrize("name", ["core.cpa", "core.first_detection"])
def test_both_run_on_sets_and_closest_approach_still_does_not(name: str) -> None:
    assert runs_on_sets(REGISTRY.tools[name].declaration)
    assert not runs_on_sets(REGISTRY.tools["core.closest_approach"].declaration)


def test_cpa_gives_closest_approachs_numbers_and_changes_nothing(sonar: Catalogue) -> None:
    track = ids(sonar, "run")
    pair = [track["NELSON"], track["BLUE"]]
    before = sonar.read_plot("run")
    outcome = run(sonar, "run", "core.cpa", pair)
    assert not outcome.changed and outcome.result.state_change is None
    assert sonar.read_plot("run") == before
    columns = table(outcome)
    (reference,) = run(sonar, "run", "core.closest_approach", pair).result.non_spatial
    by_name = {c.name: c for c in reference.columns}
    assert columns["Time"].strings == by_name["Time"].strings
    assert columns["Range"].numbers == by_name["Range"].numbers
    assert columns["Bearing from first track"].numbers == by_name["Bearing from NELSON"].numbers


def test_cpa_of_tracks_that_never_overlap_fails_saying_so(sonar: Catalogue) -> None:
    track = ids(sonar, "run")
    with pytest.raises(ToolRunError, match="do not overlap in time"):
        run(sonar, "run", "core.cpa", [track["NELSON"], track["LATE"]])


def test_first_detection_is_the_first_cut_while_both_are_tracked(sonar: Catalogue) -> None:
    track = ids(sonar, "run")
    columns = table(run(sonar, "run", "core.first_detection", [track["NELSON"], track["BLUE"]]))
    assert columns["Time"].strings == ["1995-12-12T05:05:00.000Z"]
    assert columns["Sensor"].strings == ["Bow sonar"]
    assert columns["Bearing"].numbers == [45.0]
    # At 05:05 BLUE is 2 nmi north of NELSON and about 2.2 nmi east, interpolated.
    assert columns["True bearing"].numbers[0] == pytest.approx(47.7, abs=0.5)
    assert columns["Range"].numbers[0] == pytest.approx(2.96, abs=0.05)
    assert columns["Range"].unit == "[nmi_i]"


def test_first_detection_by_a_track_with_no_sensor_says_it_is_not_known(sonar: Catalogue) -> None:
    track = ids(sonar, "run")
    # Whether BLUE detected NELSON is not in the plot. "Made no cut" was read as "never detected".
    with pytest.raises(ToolRunError, match="can't show whether BLUE detected NELSON"):
        run(sonar, "run", "core.first_detection", [track["BLUE"], track["NELSON"]])


def test_first_detection_with_a_sensor_but_no_cut_in_the_time_says_so(tmp_path: Path) -> None:
    catalogue = Catalogue.create(tmp_path / "cat", "ex", "Exercise", "")
    source = tmp_path / "run.rep"
    source.write_text(REP + SENSORS.splitlines()[0] + "\n")  # before BLUE's track starts
    import_rep(catalogue, source, item_id="run")
    track = ids(catalogue, "run")
    with pytest.raises(ToolRunError, match="NELSON's sensors made no cut while BLUE was tracked"):
        run(catalogue, "run", "core.first_detection", [track["NELSON"], track["BLUE"]])
