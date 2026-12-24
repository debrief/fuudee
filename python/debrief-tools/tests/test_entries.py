"""One entry point per operation (PAR-15): the tool service and the playground's Python call the
same functions for the tools offered, the tools not available, and undo, redo and go to with a
base, so neither re-filters or re-sequences them."""

import importlib.util
import json
from pathlib import Path

import pytest

from debrief_stac import Base, Conflict
from debrief_tools import Registry
from debrief_tools.entries import move, offered_tools, unavailable_tools

PLAY = Path(__file__).resolve().parents[3] / "vscode" / "play" / "play.py"


def _play():
    spec = importlib.util.spec_from_file_location("play", PLAY)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.fixture
def plot(catalogue):
    """The small imported plot every service test uses (conftest): an item with a history."""
    return catalogue, "serial"


def test_offered_tools_are_the_registrys_rule_in_declared_order():
    registry = Registry.discover(["debrief_tools.core"])
    declarations = {n: t.declaration for n, t in registry.tools.items()}
    # Declared: track_summary, closest_approach, cpa, first_detection (two tracks),
    # range_rings (one track), add_note (any).
    assert list(declarations)[:5] == [
        "core.track_summary",
        "core.closest_approach",
        "core.cpa",
        "core.first_detection",
        "core.range_rings",
    ]
    offered = offered_tools(declarations, ["track", "track"])
    assert offered == [
        "core.track_summary",
        "core.closest_approach",
        "core.cpa",
        "core.first_detection",
        "core.add_note",
        "core.periods_in_range",
        "core.measure_over_time",
        "core.key_events",
    ]
    assert offered_tools(declarations, []) == ["core.add_note"]


def test_unavailable_tools_say_library_tool_and_reason():
    registry = Registry()
    registry.add_library("broken", lambda: (_ for _ in ()).throw(ImportError("no numpy")))
    assert unavailable_tools(registry) == [
        {
            "library": "broken",
            "tool": None,
            "reason": "The library could not be loaded: no numpy",
        }
    ]


def test_move_refuses_a_stale_base_and_goto_needs_a_step(plot):
    catalogue, item = plot
    history = catalogue.history(item)
    head = history.head()
    stale = Base(head.current, "not-the-hash")
    with pytest.raises(Conflict):
        move(history, "undo", stale)
    with pytest.raises(ValueError, match="goto needs the step"):
        move(history, "goto", None, None)
    with pytest.raises(ValueError, match="not one of"):
        move(history, "sideways")


def test_the_playground_calls_the_same_entries(plot, monkeypatch):
    play = _play()
    catalogue, item = plot
    monkeypatch.setattr(play, "catalogue", catalogue)
    listed = json.loads(play.tools())
    names = [t["name"] for t in listed["tools"]]
    assert listed["unavailable"] == unavailable_tools(play.registry)
    declarations = {n: t.declaration for n, t in play.registry.tools.items()}
    for kinds in ([], ["track"], ["track", "track"], ["annotation"]):
        offered = json.loads(play.offered(json.dumps(kinds)))
        assert offered == offered_tools(declarations, kinds)
        assert set(offered) <= set(names)
    head = catalogue.history(item).head()
    # A base that is no longer the plot's: refused, as debrief/undo refuses it.
    stale = json.loads(
        play.move(
            item, json.dumps({"how": "undo", "base": {"current": head.current, "plot_hash": "x"}})
        )
    )
    assert stale["conflict"] is True
    assert json.loads(play.move(item, json.dumps({"how": "redo"})))["error"] == (
        "There is nothing to redo."
    )


def test_the_playground_tags_plots_as_the_service_does(plot, monkeypatch):
    """BRW-19, BRW-21: tags in the item, ignoring case, never a step; a missing plot left out."""
    play = _play()
    catalogue, item = plot
    monkeypatch.setattr(play, "catalogue", catalogue)
    steps = len(catalogue.history(item).steps())
    reply = json.loads(
        play.set_tags(
            json.dumps(
                {
                    "plots": [{"store": "play", "item": item}, {"store": "play", "item": "gone"}],
                    "add": ["Trial K", "cpa"],
                    "remove": [],
                }
            )
        )
    )
    assert reply["changed"] == [{"store": "play", "item": item, "tags": ["Trial K", "cpa"]}]
    assert [p["item"] for p in reply["left_out"]] == ["gone"]
    props = catalogue.read_item(item).properties
    assert props.debrief_tags == ["Trial K", "cpa"]
    assert props.debrief_tags_changed.by == play.YOU.name
    assert len(catalogue.history(item).steps()) == steps
    # The same tag again, in other case: unchanged; a tag too long refused.
    again = {"plots": [{"store": "play", "item": item}], "add": ["CPA"], "remove": []}
    assert json.loads(play.set_tags(json.dumps(again)))["changed"] == []
    long_tag = {"plots": [{"store": "play", "item": item}], "add": ["x" * 41], "remove": []}
    assert "error" in json.loads(play.set_tags(json.dumps(long_tag)))


def test_the_playground_renames_and_removes_a_tag_across_its_catalogue(plot, monkeypatch):
    """BRW-22: every plot holding the tag, ignoring case; renamed to one held, the two merge;
    left out, the tag is removed. Not a revision (BRW-18)."""
    play = _play()
    catalogue, item = plot
    monkeypatch.setattr(play, "catalogue", catalogue)
    steps = len(catalogue.history(item).steps())
    add = {"plots": [{"store": "play", "item": item}], "add": ["serial3", "CPA"], "remove": []}
    play.set_tags(json.dumps(add))
    reply = json.loads(play.rename_tag(json.dumps({"tag": "SERIAL3", "to": "cpa"})))
    assert reply["changed"] == [{"store": "play", "item": item, "tags": ["cpa"]}]
    reply = json.loads(play.rename_tag(json.dumps({"tag": "cpa"})))
    assert reply["changed"] == [{"store": "play", "item": item, "tags": []}]
    assert not catalogue.read_item(item).properties.debrief_tags
    assert len(catalogue.history(item).steps()) == steps
    assert "error" in json.loads(play.rename_tag(json.dumps({"tag": "cpa", "to": "x" * 41})))


def test_the_playground_reads_a_plots_features_for_the_browsers_sketch(plot, monkeypatch):
    """BRW-07: the tracks' positions from the plot file; a plot not there says why."""
    play = _play()
    catalogue, item = plot
    monkeypatch.setattr(play, "catalogue", catalogue)
    features = json.loads(play.plot_features(item))["features"]
    tracks = [f for f in features if f["properties"].get("kind") == "track"]
    assert tracks and all(f["geometry"]["coordinates"] for f in tracks)
    assert "error" in json.loads(play.plot_features("gone"))


def test_the_playground_runs_a_tool_across_plots_as_the_service_does(plot, monkeypatch):
    """CAP-26, CAP-27, CAP-30: one plot run read-only through across.run_on_plot, then gathered."""
    play = _play()
    catalogue, item = plot
    monkeypatch.setattr(play, "catalogue", catalogue)
    assert json.loads(play.offered(json.dumps(["track", "track"]), True)) == [
        "core.track_summary",
        "core.cpa",
        "core.first_detection",
        "core.periods_in_range",
        "core.measure_over_time",
        "core.key_events",
    ]
    steps = len(catalogue.history(item).steps())
    request = {"store": "play", "item": item, "tool": "core.track_summary", "parameters": []}
    ran = json.loads(play.run_on_plot(json.dumps({**request, "track_names": ["nelson", "BLUE"]})))
    assert ran["run"]["outcome"] == "contributed"
    assert ran["run"]["content_hash"]
    missing = json.loads(play.run_on_plot(json.dumps({**request, "track_names": ["GONE"]})))
    assert missing["run"]["outcome"] == "skipped"
    refused = json.loads(
        play.run_on_plot(
            json.dumps({**request, "tool": "core.range_rings", "track_names": ["NELSON"]})
        )
    )
    assert "error" in refused
    assert len(catalogue.history(item).steps()) == steps  # nothing written
    gathered = json.loads(
        play.gather_runs(
            json.dumps(
                {
                    "tool": "core.track_summary",
                    "track_names": ["NELSON", "BLUE"],
                    "runs": [ran["run"], missing["run"]],
                    "started": "2026-12-16T08:00:00.000Z",
                }
            )
        )
    )["result"]
    assert [p["outcome"] for p in gathered["plots"]] == ["contributed", "skipped"]
    assert gathered["tables"][0]["table"]["columns"][0]["name"] == "Plot"
    # both runs above are of the one plot, which a saved result may not list twice
    once = json.loads(
        play.gather_runs(
            json.dumps(
                {
                    "tool": "core.track_summary",
                    "track_names": ["NELSON", "BLUE"],
                    "runs": [ran["run"]],
                    "started": "2026-12-16T08:00:00.000Z",
                }
            )
        )
    )["result"]
    saved = json.loads(play.save_result(json.dumps({"result": once})))
    assert saved["title"] == "Track summary, 1 of 1 plots"
    assert json.loads(play.read_result(saved["item"]))["result"]["plots"] == once["plots"]
    assert "error" in json.loads(play.save_result(json.dumps({"result": gathered})))
    assert saved["item"] not in catalogue.plot_ids()
