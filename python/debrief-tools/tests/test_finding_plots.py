"""How an agent finds a plot and the ids of what it holds, and how much of its context the
list of tools takes (TL-14, TL-15)."""

import json

import pytest
from starlette.testclient import TestClient

from debrief_stac import Catalogue
from debrief_tools.service import METHODS, ToolService, build_app

TOKEN = "t" * 32
PORT = 41002
HEADERS = {"host": f"127.0.0.1:{PORT}", "authorization": f"Bearer {TOKEN}"}
AGENT = {"kind": "software_agent", "name": "probe"}
SERIAL = {"store": "exercise", "item": "serial"}


@pytest.fixture
def client(config_file, worker) -> TestClient:
    app = build_app(ToolService(worker, str(config_file)), TOKEN, PORT)
    return TestClient(app, base_url=f"http://127.0.0.1:{PORT}")


def ask(client, name, arguments):
    """As an agent asks: a tool, through tools/call."""
    body = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": name, "arguments": arguments},
    }
    return client.post("/mcp", json=body, headers=HEADERS).json()["result"]


def listed(client) -> dict[str, dict]:
    body = {"jsonrpc": "2.0", "id": 1, "method": "tools/list"}
    tools = client.post("/mcp", json=body, headers=HEADERS).json()["result"]["tools"]
    return {t["name"]: t for t in tools}


def test_an_agent_goes_from_a_name_to_a_result_with_nothing_else_told_it(client) -> None:
    """The plots, then one plot's tracks by name, then a tool on the ids found."""
    found = ask(client, "debrief.plots", {"text": "nelson blue"})["structuredContent"]
    assert found["matched"] == 1 and found["problems"] == []
    plot = found["plots"][0]
    assert plot["tracks"] == ["NELSON", "BLUE", "LATE"]
    assert plot["start"] == "1995-12-12T05:00:00.000Z"
    where = {"store": plot["store"], "item": plot["item"]}
    held = ask(client, "debrief.describe", where)["structuredContent"]
    ids = {t["name"]: t["id"] for t in held["tracks"]}
    cpa = ask(
        client,
        "core.cpa",
        {**where, "selection": [ids["NELSON"], ids["BLUE"]], "agent": AGENT},
    )
    assert cpa["isError"] is False
    assert cpa["structuredContent"]["result"]["non_spatial"][0]["title"] == "CPA"


def test_plots_are_narrowed_limited_and_counted(client) -> None:
    assert ask(client, "debrief.plots", {"text": "victory"})["structuredContent"] == {
        "plots": [],
        "matched": 0,
        "problems": [],
    }
    assert len(ask(client, "debrief.plots", {"store": "exercise"})["structuredContent"]["plots"])
    for wrong in ({"limit": 0}, {"store": "nowhere"}, {"text": 3}):
        assert ask(client, "debrief.plots", wrong)["isError"], wrong


def test_a_plot_that_cannot_be_read_is_said_and_the_rest_listed(
    client, catalogue: Catalogue
) -> None:
    path = catalogue.store.root / "serial" / "serial.json"
    item = json.loads(path.read_text())
    del item["geometry"], item["properties"]["title"]
    item["properties"]["debrief:tags"] = "not a list"
    path.write_text(json.dumps(item))
    reply = ask(client, "debrief.plots", {})["structuredContent"]
    assert reply["matched"] == 0
    assert len(reply["problems"]) == 1 and "serial" in reply["problems"][0]


def test_a_plot_is_described_without_positions(client) -> None:
    circle = {
        "shape": "circle",
        "name": "Zone",
        "positions": ["50°19.800'N 004°07.200'W"],
        "radius": {"value": 2, "unit": "[nmi_i]"},
    }
    ask(client, "debrief.add_annotation", {**SERIAL, "annotation": circle, "agent": AGENT})
    hide = {**SERIAL, "features": ["track-late"], "hidden": True, "agent": AGENT}
    ask(client, "debrief.set_hidden", hide)
    entry = {"time": "1995-12-12T05:05:00.000Z", "source": "NELSON", "text": "On task."}
    ask(client, "debrief.add_narrative", {**SERIAL, "entry": entry, "agent": AGENT})
    held = ask(client, "debrief.describe", SERIAL)["structuredContent"]
    late = next(t for t in held["tracks"] if t["name"] == "LATE")
    assert late["id"] == "track-late" and late["hidden"] and late["fixes"] == 2
    assert held["start"] == "1995-12-12T05:00:00.000Z"
    assert held["end"] == "1995-12-12T07:10:00.000Z"
    assert [a["name"] for a in held["annotations"]] == ["Zone"]
    assert held["narrative_entries"] == 1
    assert "coordinates" not in json.dumps(held)


def test_a_client_is_told_which_tools_only_read(client) -> None:
    """MCP's readOnlyHint: a client runs these at once and asks about the rest."""
    reads = {n for n, t in listed(client).items() if t["annotations"]["readOnlyHint"]}
    assert {"debrief.plots", "debrief.describe", "debrief.narrative", "core.cpa"} <= reads
    assert "core.closest_approach" not in reads  # draws a line and moves current time
    writes = {m.tool_name for m in METHODS.values() if m.writes}
    elsewhere = {"debrief.import", "debrief.set_tags", "debrief.save_result"}
    assert not reads & (writes | elsewhere | {"debrief.create_catalogue", "debrief.open"})
    # A method that must say who asks writes something, but for gathering runs into one.
    named = {m.tool_name for m in METHODS.values() if m.agent}
    assert named & reads == {"debrief.gather_runs"}


def test_the_list_of_tools_stays_small_enough_for_an_agent(client) -> None:
    """An agent is sent the whole list with every request. It was 335,000 characters, two
    methods holding 64% of it (22 Dec 2026). The three tools on periods took it past 100,000
    (24 Dec 2026); an assistant is given the short list at its own address instead, held to
    12,000 in test_assistant.py."""
    core = {n: t for n, t in listed(client).items() if not n.startswith("lab.")}
    sizes = {
        name: len(json.dumps({k: t[k] for k in ("name", "description", "inputSchema")}))
        for name, t in core.items()
    }
    assert sum(sizes.values()) < 105_000, sum(sizes.values())
    assert max(sizes.values()) < 12_000, max(sizes, key=sizes.get)
    assert "linkml_meta" not in json.dumps(core)


def test_a_parameter_called_title_is_still_offered(client) -> None:
    save = listed(client)["debrief.save_result"]["inputSchema"]
    assert "title" in save["properties"] and "title" not in save
    assert save["properties"]["result"] == {
        "type": "object",
        "description": "The result, as gather_runs answered it.",
    }
