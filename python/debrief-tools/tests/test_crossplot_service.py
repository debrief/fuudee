"""Cross-plot runs through the tool service (CAP-26, CAP-27, CAP-30), as the Plot browser
runs them: plot by plot, read-only, on tracks named once for the set, then gathered."""

import json
from pathlib import Path

import pytest
from starlette.testclient import TestClient

from debrief_config import add_store, update_config
from debrief_io import import_rep
from debrief_stac import Catalogue
from debrief_tools.service import ToolService, build_app
from debrief_tools.worker import ToolWorker

from .conftest import REP

TOKEN = "t" * 40
PORT = 43210
HEADERS = {"authorization": f"Bearer {TOKEN}", "host": f"127.0.0.1:{PORT}"}
AGENT = {"kind": "person", "name": "analyst"}
STARTED = "2026-12-16T08:00:00.000Z"
NO_BLUE = "\n".join(line for line in REP.splitlines() if " BLUE " not in line) + "\n"


@pytest.fixture
def config_file(tmp_path: Path) -> Path:
    """Three runs of a trial: two with NELSON and BLUE, one with no BLUE, each with its
    speed as a run variable (CAP-39)."""
    catalogue = Catalogue.create(tmp_path / "trial", "trial", "Trial K", "")
    for item, text in (("run-1", REP), ("run-2", REP), ("run-3", NO_BLUE)):
        text = f";;VAR: Speed={item[-1]}\n{text}"
        source = tmp_path / f"{item}.rep"
        source.write_text(text)
        import_rep(catalogue, source, item_id=item, title=item.replace("-", " ").title())
    path = tmp_path / "config.json"
    update_config(
        lambda c: add_store(c, title="Trial K", location=str(catalogue.store.root))[0], path
    )
    return path


@pytest.fixture
def client(config_file: Path, worker: ToolWorker):
    app = build_app(ToolService(worker, str(config_file)), TOKEN, PORT)
    return TestClient(app, base_url=f"http://127.0.0.1:{PORT}")


def rpc(client: TestClient, method: str, params: dict | None = None):
    body = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}}
    return client.post("/mcp", content=json.dumps(body), headers=HEADERS).json()


def store_id(client: TestClient) -> str:
    return rpc(client, "debrief/stores")["result"]["stores"][0]["id"]


def run_set(client: TestClient, tool: str, names: list[str], items: list[str]) -> list[dict]:
    store = store_id(client)
    return [
        rpc(
            client,
            "debrief/run_on_plot",
            {"store": store, "item": i, "tool": tool, "track_names": names},
        )["result"]
        for i in items
    ]


def test_only_tools_that_change_no_plot_are_offered_for_a_set(client: TestClient) -> None:
    for_one = rpc(client, "debrief/tools_for_selection", {"kinds": ["track", "track"]})["result"][
        "tools"
    ]
    for_set = rpc(
        client, "debrief/tools_for_selection", {"kinds": ["track", "track"], "set_of_plots": True}
    )["result"]["tools"]
    assert "core.closest_approach" in for_one and "core.track_summary" in for_set
    # Closest approach draws a line on the plot: it cannot run on a set.
    assert "core.closest_approach" not in for_set
    assert set(for_set) <= set(for_one)


def test_a_plot_runs_read_only_on_the_tracks_named_and_says_its_content_hash(
    client: TestClient, tmp_path: Path
) -> None:
    before = Catalogue.open(tmp_path / "trial").history("run-1").head()
    [run] = run_set(client, "core.track_summary", ["blue", "NELSON"], ["run-1"])
    assert run["outcome"] == "contributed"
    assert run["title"] == "Run 1"
    assert run["content_hash"] == before.plot_hash
    [table] = run["result"]["non_spatial"]
    assert table["columns"][0]["strings"] == ["BLUE", "NELSON"]  # in the order named
    assert Catalogue.open(tmp_path / "trial").history("run-1").head() == before  # nothing written


def test_a_plot_without_a_named_track_is_skipped_with_the_reason(client: TestClient) -> None:
    [run] = run_set(client, "core.track_summary", ["NELSON", "BLUE"], ["run-3"])
    assert run["outcome"] == "skipped"
    assert run["reason"] == "It has no track BLUE."
    assert "content_hash" not in run and "result" not in run


def test_a_request_no_plot_could_run_is_refused(client: TestClient) -> None:
    store = store_id(client)
    asked = {"store": store, "item": "run-1", "track_names": ["NELSON", "BLUE"]}
    changes = rpc(client, "debrief/run_on_plot", {**asked, "tool": "core.closest_approach"})
    assert "cannot run on a set" in changes["error"]["message"]
    twice = rpc(
        client,
        "debrief/run_on_plot",
        {**asked, "tool": "core.track_summary", "track_names": ["BLUE", "blue"]},
    )
    assert twice["error"]["message"] == "A track is named more than once."
    unknown = rpc(client, "debrief/run_on_plot", {**asked, "tool": "core.nothing"})
    assert unknown["error"]["message"] == "There is no tool called core.nothing."


def test_a_crashing_tool_fails_its_plot_and_the_set_carries_on(client: TestClient) -> None:
    [crashed] = run_set(client, "lab.crash", [], ["run-1"])
    assert crashed["outcome"] == "failed"
    assert crashed["reason"] == "The tool stopped unexpectedly."
    [summary] = run_set(client, "core.track_summary", ["NELSON"], ["run-2"])
    assert summary["outcome"] == "contributed"


def test_the_runs_are_gathered_into_one_table_each_row_naming_its_plot(client: TestClient) -> None:
    runs = run_set(client, "core.track_summary", ["NELSON", "BLUE"], ["run-1", "run-2", "run-3"])
    store = runs[0]["store"]
    runs.append({"store": store, "item": "run-4", "outcome": "not_reached"})
    reply = rpc(
        client,
        "debrief/gather_runs",
        {
            "tool": "core.track_summary",
            "track_names": ["NELSON", "BLUE"],
            "runs": runs,
            "started": STARTED,
            "agent": AGENT,
        },
    )
    assert "result" in reply, reply
    result = reply["result"]
    assert result["tool_title"] == "Track summary"
    assert result["agent"] == AGENT and result["started"] == STARTED
    [gathered] = result["tables"]
    columns = gathered["table"]["columns"]
    assert [c["name"] for c in columns[:4]] == ["Plot", "Speed", "Track", "Start"]
    assert columns[0]["strings"] == ["Run 1", "Run 1", "Run 2", "Run 2"]
    # Each row's run variables, from its plot's item (CAP-40).
    assert columns[1]["numbers"] == [1.0, 1.0, 2.0, 2.0]
    assert columns[2]["strings"] == ["NELSON", "BLUE", "NELSON", "BLUE"]
    # Each row leads to its plot (CAP-30).
    assert [p["item"] for p in gathered["plots"]] == ["run-1", "run-1", "run-2", "run-2"]
    # Every plot of the set, and what became of it, without its result (CAP-27).
    assert [(p["item"], p["outcome"]) for p in result["plots"]] == [
        ("run-1", "contributed"),
        ("run-2", "contributed"),
        ("run-3", "skipped"),
        ("run-4", "not_reached"),
    ]
    assert all("result" not in p for p in result["plots"])
    assert result["plots"][2]["variables"] == [{"name": "Speed", "number": 3.0}]
    assert result["plots"][0]["content_hash"]


def test_gathering_needs_an_agent_and_runs(client: TestClient) -> None:
    asked = {"tool": "core.track_summary", "track_names": [], "started": STARTED}
    assert (
        "agent" in rpc(client, "debrief/gather_runs", {**asked, "runs": [{}]})["error"]["message"]
    )
    no_runs = rpc(client, "debrief/gather_runs", {**asked, "runs": [], "agent": AGENT})
    assert no_runs["error"]["message"] == "gather_runs needs runs, one for each plot of the set"


def test_a_gathered_result_is_saved_as_an_item_whose_parents_are_the_plots_that_ran(
    client: TestClient, tmp_path: Path
) -> None:
    """CAP-26, CAP-27, SUB-23: its own item, never a plot, its parents at their revisions."""
    runs = run_set(client, "core.track_summary", ["NELSON", "BLUE"], ["run-1", "run-3"])
    gathered = rpc(
        client,
        "debrief/gather_runs",
        {
            "tool": "core.track_summary",
            "track_names": ["NELSON", "BLUE"],
            "runs": runs,
            "started": STARTED,
            "agent": AGENT,
        },
    )["result"]
    store = runs[0]["store"]
    saved = rpc(client, "debrief/save_result", {"store": store, "result": gathered, "agent": AGENT})
    assert saved["result"] == {
        "store": store,
        "item": "track-summary-1-of-2-plots",
        "title": "Track summary, 1 of 2 plots",
    }
    trial = Catalogue.open(tmp_path / "trial")
    item = trial.read_item("track-summary-1-of-2-plots")
    [parent] = item.properties.debrief_parents
    assert (parent.catalogue, parent.item) == ("trial", "run-1")
    assert parent.revision == runs[0]["content_hash"]
    assert item.bbox == trial.read_item("run-1").bbox
    assert trial.read_result(item.id).model_dump(mode="json", exclude_none=True) == gathered
    assert "track-summary-1-of-2-plots" not in trial.plot_ids()
    # Never opened as a plot.
    opened = rpc(client, "debrief/open", {"store": store, "item": item.id})
    assert "There is no plot" in opened["error"]["message"]
    # A result no plot contributed to is not saved.
    nothing = {**gathered, "plots": [{**runs[1], "result": None}]}
    nothing["plots"][0].pop("result")
    refused = rpc(
        client, "debrief/save_result", {"store": store, "result": nothing, "agent": AGENT}
    )
    assert refused["error"]["message"] == "No plot contributed to this result, so it is not saved."


def test_the_command_line_runs_a_tagged_set_unattended_several_at_once(
    config_file: Path, tmp_path: Path
) -> None:
    """CAP-31: chosen by tag, run in worker processes two at a time, written to a file."""
    import argparse
    import io

    from debrief_tools import unattended

    trial = Catalogue.open(tmp_path / "trial")
    for item in ("run-1", "run-3"):
        trial.change_tags(item, lambda held: [*held, "Trial K"], "analyst")
    out = tmp_path / "result.json"
    args = argparse.Namespace(
        tool="core.track_summary",
        track=["NELSON", "BLUE"],
        tag="trial k",
        store=[],
        plot=[],
        param=[],
        jobs=2,
        timeout=60.0,
        out=str(out),
        config=str(config_file),
        agent="tester",
        library=[],
        save_to=None,
        title=None,
    )
    err = io.StringIO()
    assert unattended.main(args, err=err) == 1  # run-3 has no BLUE: not every plot contributed
    result = json.loads(out.read_text())
    assert [(p["item"], p["outcome"]) for p in result["plots"]] == [
        ("run-1", "contributed"),
        ("run-3", "skipped"),
    ]
    assert result["agent"] == {"kind": "person", "name": "tester"}
    assert "2 of 2 plots" in err.getvalue()
    assert "Track summary ran on 1 of 2 plots, 1 skipped." in err.getvalue()


def test_the_command_line_refuses_what_no_plot_could_run(config_file: Path) -> None:
    import argparse
    import io

    from debrief_tools import unattended

    args = argparse.Namespace(
        tool="core.closest_approach",
        track=["NELSON", "BLUE"],
        tag=None,
        store=["Trial K"],
        plot=[],
        param=[],
        jobs=1,
        timeout=60.0,
        out=None,
        config=str(config_file),
        agent=None,
        library=[],
        save_to=None,
        title=None,
    )
    err = io.StringIO()
    assert unattended.main(args, err=err) == 2
    assert "cannot run on a set" in err.getvalue()


def test_the_command_line_saves_the_result_as_an_item_when_asked(config_file: Path) -> None:
    """CAP-26, CAP-31: --save-to saves through the same path as the results panel."""
    import argparse
    import io

    from debrief_config import load_config
    from debrief_tools import unattended

    store = load_config(config_file).stores[0]
    args = argparse.Namespace(
        tool="core.cpa",
        track=["NELSON", "BLUE"],
        tag=None,
        store=[store.id],
        plot=[],
        param=[],
        jobs=1,
        timeout=60.0,
        out=None,
        config=str(config_file),
        agent="tester",
        library=[],
        save_to=store.id,
        title="CPA by speed",
    )
    out, err = io.StringIO(), io.StringIO()
    assert unattended.main(args, out=out, err=err) == 1  # run-3 has no BLUE
    assert out.getvalue() == ""  # saved, so not printed as well
    assert "Saved as 'CPA by speed' (cpa-by-speed) in Trial K." in err.getvalue()
    trial = Catalogue.open(Path(store.location))
    item = trial.read_item("cpa-by-speed")
    assert str(item.properties.debrief_item_kind) == "result"
    assert [p.item for p in item.properties.debrief_parents] == ["run-1", "run-2"]

    args.save_to = "nowhere"
    assert unattended.main(args, out=out, err=err) == 2
    assert "There is no writable store 'nowhere'" in err.getvalue()
