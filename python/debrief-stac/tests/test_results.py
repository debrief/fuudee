"""Saved cross-plot results (CAP-26, CAP-27, SUB-23): an item of their own, with a result
asset and their parents, kept apart from the plots every reader of plots walks."""

import json
from pathlib import Path

import pytest

from debrief_schemas import models
from debrief_stac import Catalogue, CatalogueError
from debrief_stac.catalogue import Extent

HASH = "sha256:" + "1" * 64


def _result() -> models.CrossPlotResult:
    return models.CrossPlotResult(
        tool="core.track_summary",
        tool_title="Track summary",
        tool_version="0.0.2",
        track_names=["NELSON"],
        parameters=[],
        agent=models.AgentRef(kind="person", name="analyst"),
        started="2026-12-16T08:00:00.000Z",
        ended="2026-12-16T08:00:01.000Z",
        tables=[
            models.CrossPlotTable(
                table=models.NonSpatialResult(
                    title="Track summary",
                    presentation="table",
                    columns=[models.ResultColumn(name="Plot", strings=["Run 1"])],
                ),
                plots=[models.PlotInStore(store="trial", item="run-1")],
            )
        ],
        plots=[
            models.CrossPlotRun(
                store="trial", item="run-1", title="Run 1", outcome="contributed", content_hash=HASH
            )
        ],
    )


@pytest.fixture
def catalogue(tmp_path: Path) -> Catalogue:
    catalogue = Catalogue.create(tmp_path, "trial-k", "Trial K", "")
    catalogue.create_plot("run-1", "Run 1")
    return catalogue


def _save(catalogue: Catalogue, title: str = "Track summary, 1 of 1 plots") -> models.StacItem:
    parents = [
        models.ItemRef(catalogue="trial-k", item="run-1", title="Run 1", revision=HASH),
        models.ItemRef(catalogue="elsewhere", item="run-9", title="Run 9", revision=HASH),
    ]
    extent = Extent((-5.0, 50.0, -4.0, 51.0), 1_700_000_000_000, 1_700_000_360_000)
    return catalogue.save_result(_result(), title, parents, extent)


def test_a_result_is_its_own_item_with_its_parents_and_never_a_plot(catalogue: Catalogue) -> None:
    item = _save(catalogue)
    props = item.properties
    assert item.id == "track-summary-1-of-1-plots"
    assert props.debrief_item_kind == "result"
    assert [(p.catalogue, p.item) for p in props.debrief_parents] == [
        ("trial-k", "run-1"),
        ("elsewhere", "run-9"),
    ]
    assert item.bbox == [-5.0, 50.0, -4.0, 51.0]
    # Linked to the parent in this catalogue as a hint only (SUB-23).
    derived = [link.href for link in item.links if link.rel == "derived_from"]
    assert derived == ["../run-1/run-1.json"]
    assert set(catalogue.item_ids()) == {"run-1", item.id}
    assert catalogue.plot_ids() == ["run-1"]
    assert [s.item_id for s in catalogue.summaries()] == ["run-1"]
    assert catalogue.read_result(item.id) == _result()


def test_a_second_result_of_the_same_title_gets_its_own_id(catalogue: Catalogue) -> None:
    first, second = _save(catalogue), _save(catalogue)
    assert second.id == f"{first.id}-2"


def test_a_result_can_be_tagged_and_is_never_read_as_a_plot(catalogue: Catalogue) -> None:
    item = _save(catalogue)
    assert catalogue.change_tags(item.id, lambda held: [*held, "Trial K"], "analyst") == ["Trial K"]
    with pytest.raises(CatalogueError, match="not a saved result"):
        catalogue.read_result("run-1")


def test_a_result_needs_its_parents(catalogue: Catalogue) -> None:
    extent = Extent(None, None, None)
    with pytest.raises(CatalogueError, match="with the plots it came from"):
        catalogue.save_result(_result(), "Nothing", [], extent)


def test_the_result_file_records_its_schema_version(catalogue: Catalogue) -> None:
    item = _save(catalogue)
    saved = json.loads((catalogue.store.root / item.id / f"{item.id}.result.json").read_text())
    assert saved["schema_version"] == item.properties.debrief_schema_version


def test_a_result_the_schema_refuses_is_not_saved_and_leaves_nothing(catalogue: Catalogue) -> None:
    twice = _result().model_copy(update={"plots": [*_result().plots, *_result().plots]})
    parents = [models.ItemRef(catalogue="trial-k", item="run-1", title="Run 1", revision=HASH)]
    with pytest.raises(CatalogueError, match="cannot be saved: plot trial/run-1 is listed twice"):
        catalogue.save_result(twice, "Twice", parents, Extent(None, None, None))
    assert catalogue.item_ids() == ["run-1"]
    assert not (catalogue.store.root / "twice").exists()
