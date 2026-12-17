"""Tags through the tool service (BRW-17 to BRW-22), as the Plot browser and agents use
them: never a step in a plot's history, and a read-only catalogue's plots left out."""

import json
from pathlib import Path

import pytest
from starlette.testclient import TestClient

from debrief_config import add_store, update_config
from debrief_stac import Catalogue
from debrief_tools.service import ToolService, build_app
from debrief_tools.worker import ToolWorker

TOKEN = "t" * 40
PORT = 43210
HEADERS = {"authorization": f"Bearer {TOKEN}", "host": f"127.0.0.1:{PORT}"}
AGENT = {"kind": "person", "name": "analyst"}


@pytest.fixture
def config_file(tmp_path: Path) -> Path:
    """Two catalogues: a study the analyst writes to, and a shared exercise, read-only."""
    path = tmp_path / "config.json"
    for name, title, read_only in (("study", "Study", False), ("castle", "CASTLE 26", True)):
        catalogue = Catalogue.create(tmp_path / name, name, title, "")
        for item in ("run-1", "run-2"):
            catalogue.create_plot(item, item.title())

        def add(c, title=title, location=str(tmp_path / name), read_only=read_only):
            changed, store = add_store(c, title=title, location=location)
            if read_only:
                changed.stores[-1].read_only = True
            return changed

        update_config(add, path)
    return path


@pytest.fixture
def client(config_file: Path, worker: ToolWorker):
    app = build_app(ToolService(worker, str(config_file)), TOKEN, PORT)
    return TestClient(app, base_url=f"http://127.0.0.1:{PORT}")


def rpc(client: TestClient, method: str, params: dict | None = None):
    body = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}}
    return client.post("/mcp", content=json.dumps(body), headers=HEADERS).json()


def stores(client: TestClient) -> dict[str, str]:
    return {s["title"]: s["id"] for s in rpc(client, "debrief/stores")["result"]["stores"]}


def item_tags(tmp_path: Path, catalogue: str, item: str) -> list[str] | None:
    return Catalogue.open(tmp_path / catalogue).read_item(item).properties.debrief_tags


def test_tagging_a_set_tags_the_writable_plots_and_says_which_were_left_out(
    client: TestClient, tmp_path: Path
) -> None:
    ids = stores(client)
    plots = [
        {"store": ids[t], "item": i} for t in ("Study", "CASTLE 26") for i in ("run-1", "run-2")
    ]
    reply = rpc(client, "debrief/set_tags", {"plots": plots, "add": ["Trial K"], "agent": AGENT})
    result = reply["result"]
    assert [(c["item"], c["tags"]) for c in result["changed"]] == [
        ("run-1", ["Trial K"]),
        ("run-2", ["Trial K"]),
    ]
    assert [(o["item"], o["reason"]) for o in result["left_out"]] == [
        ("run-1", "CASTLE 26 is read-only."),
        ("run-2", "CASTLE 26 is read-only."),
    ]
    assert item_tags(tmp_path, "study", "run-1") == ["Trial K"]
    assert item_tags(tmp_path, "castle", "run-1") is None
    history = Catalogue.open(tmp_path / "study").history("run-1").head()
    assert history.latest == 0  # no step: tags are not a revision (BRW-18)


def test_tags_are_removed_ignoring_case_and_a_plot_unchanged_is_not_listed(
    client: TestClient, tmp_path: Path
) -> None:
    study = stores(client)["Study"]
    one = [{"store": study, "item": "run-1"}]
    rpc(client, "debrief/set_tags", {"plots": one, "add": ["Hot", "Trial K"], "agent": AGENT})
    reply = rpc(client, "debrief/set_tags", {"plots": one, "remove": ["hot"], "agent": AGENT})
    assert reply["result"]["changed"] == [{"store": study, "item": "run-1", "tags": ["Trial K"]}]
    again = rpc(client, "debrief/set_tags", {"plots": one, "remove": ["hot"], "agent": AGENT})
    assert again["result"] == {"changed": [], "left_out": []}


def test_a_tag_that_cannot_be_kept_is_refused_before_any_plot_changes(
    client: TestClient, tmp_path: Path
) -> None:
    study = stores(client)["Study"]
    plots = [{"store": study, "item": "run-1"}]
    reply = rpc(
        client, "debrief/set_tags", {"plots": plots, "add": ["ok", "x" * 41], "agent": AGENT}
    )
    assert "at most 40" in reply["error"]["message"]
    assert item_tags(tmp_path, "study", "run-1") is None


def test_tags_need_who_changed_them(client: TestClient) -> None:
    study = stores(client)["Study"]
    reply = rpc(client, "debrief/set_tags", {"plots": [{"store": study, "item": "run-1"}]})
    assert reply["error"]["code"] == -32602


def test_a_plot_that_is_not_there_is_left_out_with_the_reason(client: TestClient) -> None:
    study = stores(client)["Study"]
    plots = [{"store": study, "item": "run-9"}, {"store": "nowhere", "item": "run-1"}]
    result = rpc(client, "debrief/set_tags", {"plots": plots, "add": ["K"], "agent": AGENT})[
        "result"
    ]
    assert result["changed"] == []
    reasons = {o["item"]: o["reason"] for o in result["left_out"]}
    assert "no item 'run-9'" in reasons["run-9"]
    assert "no catalogue 'nowhere'" in reasons["run-1"]


def test_a_rename_merges_across_the_writable_catalogues_and_names_the_read_only(
    client: TestClient, tmp_path: Path
) -> None:
    study = stores(client)["Study"]
    rpc(
        client,
        "debrief/set_tags",
        {"plots": [{"store": study, "item": "run-1"}], "add": ["serial 3"], "agent": AGENT},
    )
    rpc(
        client,
        "debrief/set_tags",
        {
            "plots": [{"store": study, "item": "run-2"}],
            "add": ["Serial3", "serial 3"],
            "agent": AGENT,
        },
    )
    castle = Catalogue.open(tmp_path / "castle")
    castle.change_tags("run-1", lambda t: ["Serial 3"], "a colleague")
    reply = rpc(client, "debrief/rename_tag", {"tag": "Serial 3", "to": "Serial3", "agent": AGENT})
    result = reply["result"]
    assert sorted((c["item"], tuple(c["tags"])) for c in result["changed"]) == [
        ("run-1", ("Serial3",)),
        ("run-2", ("Serial3",)),
    ]
    assert [(o["item"], o["reason"]) for o in result["left_out"]] == [
        ("run-1", "CASTLE 26 is read-only.")
    ]
    removed = rpc(client, "debrief/rename_tag", {"tag": "serial3", "agent": AGENT})["result"]
    assert len(removed["changed"]) == 2 and item_tags(tmp_path, "study", "run-2") is None
