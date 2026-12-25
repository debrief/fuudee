"""What an assistant is offered at its own address, /assistant: only reading, only the
catalogues allowed, its own token, and answers hard to misread (TL-14, TL-15, CAP-23,
SEC-08; docs/notes/assistant.md)."""

import json
import re
from pathlib import Path

import pytest
from starlette.testclient import TestClient

from debrief_config import add_store, update_config
from debrief_io import import_rep
from debrief_stac import Catalogue
from debrief_tools.entries import _who
from debrief_tools.service import METHODS, ToolService, build_app
from debrief_tools.worker import ToolWorker

TOKEN, ASSISTANT = "t" * 40, "a" * 40
PORT = 43211
URL = f"http://127.0.0.1:{PORT}"


@pytest.fixture
def service(config_file: Path, worker: ToolWorker) -> ToolService:
    return ToolService(worker, str(config_file))


@pytest.fixture
def client(service: ToolService) -> TestClient:
    return TestClient(build_app(service, TOKEN, PORT, ASSISTANT), base_url=URL)


def post(client, method, params=None, path="/assistant", token=ASSISTANT, **headers):
    body = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params or {}}
    return client.post(path, json=body, headers={"authorization": f"Bearer {token}", **headers})


def allow(client, *stores: str) -> None:
    asked = post(client, "debrief/set_assistant", {"stores": list(stores)}, "/mcp", TOKEN)
    assert asked.json()["result"] == {}


def ask(client, name: str, **arguments) -> tuple[bool, str]:
    result = post(client, "tools/call", {"name": name, "arguments": arguments}).json()["result"]
    return result["isError"], result["content"][0]["text"]


def told(client, name: str, **arguments) -> dict:
    failed, text = ask(client, name, **arguments)
    assert not failed, text
    return json.loads(text)


def refused(client, name: str, **arguments) -> str:
    failed, text = ask(client, name, **arguments)
    assert failed, text
    return text


def test_each_token_opens_only_its_own_address(client) -> None:
    for path, token, status in (
        ("/mcp", TOKEN, 200),
        ("/assistant", ASSISTANT, 200),
        ("/mcp", ASSISTANT, 401),
        ("/assistant", TOKEN, 401),
    ):
        assert post(client, "ping", path=path, token=token).status_code == status
    assert post(client, "ping", origin="https://evil.example").status_code == 403
    assert post(client, "ping", host="evil.example").status_code == 403


def test_without_a_token_for_it_there_is_no_address_for_an_assistant(service) -> None:
    client = TestClient(build_app(service, TOKEN, PORT), base_url=URL)
    assert post(client, "ping", token=TOKEN).status_code == 404


def test_nothing_is_read_until_a_catalogue_is_allowed_and_again_once_it_is_not(client) -> None:
    assert "has not let an assistant read" in refused(client, "find_plots")
    allow(client, "exercise")
    assert told(client, "find_plots")["matched"] == 1
    allow(client)
    assert "has not let an assistant read" in refused(client, "describe_plot", plot="serial")


def test_a_catalogue_not_allowed_is_as_if_it_were_not_there(client, config_file, tmp_path) -> None:
    other = Catalogue.create(tmp_path / "other", "other", "Other", "Test")
    (tmp_path / "secret.rep").write_text(
        "951212 050000.000 HIDDEN @C 50 20 00.00 N 004 10 00.00 W 090.0 12.0 0\n"
        "951212 051000.000 HIDDEN @C 50 20 00.00 N 004 06 52.00 W 090.0 12.0 0\n"
    )
    import_rep(other, tmp_path / "secret.rep")
    update_config(
        lambda c: add_store(c, title="Other", location=str(other.store.root))[0], config_file
    )
    allow(client, "exercise")
    assert "HIDDEN" not in json.dumps(told(client, "find_plots"))
    for asked in (
        {"plot": "secret"},
        {"plot": "secret", "catalogue": "Other"},
        {"plot": "serial", "catalogue": "Other"},
    ):
        assert "that an assistant may read" in refused(client, "describe_plot", **asked)
    allow(client, "exercise", "other")
    assert told(client, "describe_plot", plot="secret")["tracks"][0]["name"] == "HIDDEN"


def test_an_assistant_has_none_of_the_services_methods_and_only_tools_that_read(client) -> None:
    allow(client, "exercise")
    tools = post(client, "tools/list").json()["result"]["tools"]
    assert {t["name"] for t in tools} >= {
        "find_plots",
        "describe_plot",
        "measures_at",
        "narrative",
        "cpa",
        "key_events",
        "periods_in_range",
        "measure_over_time",
    }
    assert all(t["annotations"]["readOnlyHint"] for t in tools)
    assert not {t["name"] for t in tools} & {"range_rings", "add_note", "closest_approach"}
    for method in METHODS:
        if method.startswith("debrief/"):
            assert post(client, method).json()["error"]["code"] == -32601, method
    assert "There is no tool" in refused(client, "debrief.set_colour")


def test_reading_leaves_the_plot_as_it_was(client, catalogue) -> None:
    allow(client, "exercise")
    before = {p: p.read_bytes() for p in catalogue.store.root.rglob("*") if p.is_file()}
    told(client, "key_events", plot="serial", tracks=["NELSON", "BLUE"])
    told(client, "describe_plot", plot="serial")
    after = {p: p.read_bytes() for p in catalogue.store.root.rglob("*") if p.is_file()}
    assert after == before


def test_a_tools_name_has_no_hyphen_for_a_model_to_miscopy(client) -> None:
    answer = post(client, "initialize", {"protocolVersion": "2025-06-18"}).json()["result"]
    names = [t["name"] for t in post(client, "tools/list").json()["result"]["tools"]]
    assert answer["serverInfo"]["name"] == "debrief"
    assert not [name for name in names if "-" in name]


def test_the_list_of_tools_is_short(client) -> None:
    """Sent with every request, and a small model on a laptop reads it slowly."""
    tools = post(client, "tools/list").json()["result"]["tools"]
    core = [t for t in tools if not t["name"].startswith("lab_")]
    assert len(json.dumps(core)) < 12_000


def test_what_a_model_is_told_first_names_every_tool_and_no_other(client) -> None:
    """It is read before every question, so it is short; a tool renamed is renamed there."""
    answer = post(client, "initialize", {"protocolVersion": "2025-06-18"}).json()["result"]
    primer = answer["instructions"]
    tools = post(client, "tools/list").json()["result"]["tools"]
    names = {t["name"] for t in tools if not t["name"].startswith("lab_")}
    assert {name for name in names if not re.search(rf"\b{name}\b", primer)} == set()
    assert set(re.findall(r"\b[a-z]+(?:_[a-z]+)+\b", primer)) <= names
    assert len(primer) < 3_000


def test_values_at_steps_say_that_they_are_not_periods(client) -> None:
    allow(client, "exercise")
    asked = {"tracks": ["NELSON", "BLUE"], "measure": "range"}
    one = told(client, "measure_over_time", plot="serial", **asked)
    assert "use periods_in_range" in one["note"]
    assert told(client, "measure_over_time", **asked)["note"] == one["note"]
    assert "note" not in told(client, "cpa", plot="serial", tracks=["NELSON", "BLUE"])


def test_a_track_goes_by_name_or_id_and_a_wrong_one_is_refused_with_the_nearest(client) -> None:
    allow(client, "exercise")
    at = {"plot": "serial", "time": "1995-12-12T05:10:00Z"}
    by_name = told(client, "measures_at", **at, primary="nelson", others=["Blue"])
    by_id = told(client, "measures_at", **at, primary="track-nelson", others=["track-blue"])
    assert by_name == by_id
    assert by_name["primary"] == {
        "track": "NELSON",
        "course_deg": 90.0,
        "speed_kn": 12.0,
        "depth_m": 0.0,
    }
    (blue,) = by_name["others"]
    assert 1.0 < blue["range_nmi"] < 2.0 and blue["course_deg"] == 180.0
    wrong = refused(client, "measures_at", **at, primary="NELSN", others=["BLUE"])
    assert wrong == "There is no track 'NELSN' in serial. Nearest: NELSON."
    unlike = refused(client, "cpa", plot="serial", tracks=["NELSON", "Q"])
    assert unlike.endswith("There are: NELSON, BLUE, LATE.")


def test_a_time_a_track_does_not_cover_is_refused_never_blank(client) -> None:
    allow(client, "exercise")
    asked = {"plot": "serial", "primary": "NELSON", "others": ["LATE"]}
    said = refused(client, "measures_at", **asked, time="1995-12-12T05:10:00Z")
    assert said.startswith("LATE has no position at 1995-12-12T05:10:00Z: it covers ")
    for wrong in ("05:10", "1995-12-12", "noon"):
        assert "must be a date and time" in refused(client, "measures_at", **asked, time=wrong)


def test_settings_are_flat_in_an_analysts_units(client) -> None:
    allow(client, "exercise")
    where = {"plot": "serial", "tracks": ["NELSON", "BLUE"]}
    near = told(client, "periods_in_range", **where, limit_nmi=2)["tables"][0]
    assert near["columns"][2:4] == ["Duration (min)", "Closest (nmi)"] and len(near["rows"]) == 1
    never = told(client, "periods_in_range", **where, limit_nmi=0.01)["tables"][0]
    assert never["rows"] == [] and never["note"].startswith("None")
    assert "has no limit" in refused(client, "periods_in_range", **where, limit=2)
    assert "must be a number" in refused(client, "periods_in_range", **where, limit_nmi="2 nmi")
    assert "needs 2 tracks, not 1" in refused(client, "cpa", plot="serial", tracks=["BLUE"])


def test_with_no_plot_named_a_tool_runs_on_every_plot_and_says_which_it_left_out(
    client, catalogue, tmp_path
) -> None:
    (tmp_path / "alone.rep").write_text(
        "951212 050000.000 NELSON @C 50 20 00.00 N 004 10 00.00 W 090.0 12.0 0\n"
        "951212 051000.000 NELSON @C 50 20 00.00 N 004 06 52.00 W 090.0 12.0 0\n"
    )
    import_rep(catalogue, tmp_path / "alone.rep")
    allow(client, "exercise")
    across = told(client, "cpa", tracks=["NELSON", "BLUE"])
    assert [r["plot"] for r in across["results"]] == ["serial"]
    assert [p["plot"] for p in across["left_out"]] == ["alone"] and across["left_out"][0]["why"]


def test_a_source_given_as_a_type_of_entry_is_said_to_be_one(client) -> None:
    allow(client, "exercise")
    agent = {"kind": "person", "name": "analyst"}
    entry = {"time": "1995-12-12T05:05:00.000Z", "source": "EXCON", "text": "Serial started"}
    where = {"store": "exercise", "item": "serial", "agent": agent, "entry": entry}
    added = post(client, "debrief/add_narrative", where, "/mcp", TOKEN).json()
    assert "result" in added, added
    said = refused(client, "narrative", plot="serial", type="excon")
    assert said == "excon is a source, not a type: ask again with source 'excon'."
    read = told(client, "narrative", plot="serial", source="excon")
    assert [e["text"] for e in read["written_at_the_time"]] == ["Serial started"]


def test_history_names_the_model_beside_the_program() -> None:
    from debrief_schemas import models

    agent = models.AgentRef(kind="software_agent", name="Planner", model="small-4b")
    assert _who(agent) == "Planner (small-4b)"
    assert _who(models.AgentRef(kind="person", name="analyst")) == "analyst"
