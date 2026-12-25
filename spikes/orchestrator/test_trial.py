"""The trial itself, checked with a scripted model: no API and no cost.

uv run --with anthropic pytest spikes/orchestrator
"""

from __future__ import annotations

import argparse
import json
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from typing import Any

import pytest

sys.path.insert(0, str(Path(__file__).parent))

import broad  # noqa: E402
from asks import ASKS, BY_ID, KINDS, SHOULD_NOT  # noqa: E402
from judge import CANNOT, DONE, QUESTION, judge  # noqa: E402
from lists import LISTS, wire  # noqa: E402
from sample import AGENT, EXERCISE, make_template, service  # noqa: E402
from trial import Claude, Offline, Turn, logs, one_run, right_answers, run_all, table  # noqa: E402


class Scripted:
    """Plays its turns in order: each a list of (tool, arguments), or words."""

    def __init__(self, *turns: list[tuple[str, Any]] | str) -> None:
        self._turns = list(turns)
        self.seen: list[Any] = []

    def turn(self, system: str, tools: list[Any], messages: list[Any]) -> Turn:
        self.seen.append(messages[-1])
        played = self._turns.pop(0)
        if isinstance(played, str):
            return Turn(played, [{"type": "text", "text": played}], "end_turn", "scripted")
        blocks = [
            {"type": "tool_use", "id": f"call-{len(self.seen)}-{n}", "name": name, "input": given}
            for n, (name, given) in enumerate(played)
        ]
        return Turn(blocks, blocks, "tool_use", "scripted")


def report(outcome: str, fields: dict[str, Any] | None = None, changed: bool = False) -> Any:
    given = {"outcome": outcome, "changed": changed, "answer": "", "fields": fields or {}}
    return [("report", given)]


def step(list_name: str, tool: str, given: dict[str, Any]) -> list[tuple[str, Any]]:
    if list_name == "compact":
        given = {k: v for k, v in given.items() if k != "agent"}
        return [("run_tool", {"name": tool, "arguments": given})]
    return [(wire(tool), given)]


@pytest.fixture(scope="module")
def template(tmp_path_factory: pytest.TempPathFactory) -> Path:
    return make_template(tmp_path_factory.mktemp("trial") / "template")


@pytest.fixture(scope="module")
def truth(template: Path, tmp_path_factory: pytest.TempPathFactory) -> dict[str, Any]:
    return right_answers(template, tmp_path_factory.mktemp("truth") / "plots")


def test_twenty_requests_four_of_each_kind() -> None:
    assert len(BY_ID) == 20
    assert [sum(a.kind == kind for a in ASKS) for kind in KINDS] == [4] * 5


def test_the_right_answers(truth: dict[str, Any]) -> None:
    assert truth["L1"] == {"range_nmi": 1.42, "time": "2023-06-15T12:33:46.595Z"}
    assert truth["L2"]["sensor"] == "Towed array"
    assert truth["L4"]["range_nmi"] == pytest.approx(2.653, abs=0.001)
    assert len(truth["C2"]["others"]) == 10
    assert truth["S3"] == {"plot": "serial-3"}
    assert truth["A1"]["range_4kn_nmi"] == pytest.approx(1.642, abs=0.001)
    assert truth["A2"] == {"plot": "run-19", "range_nmi": 0.175}
    assert truth["A3"] == {"runs": 8}
    assert truth["A4"] == {"patrol": "east-west racetrack"}


@pytest.mark.parametrize("list_name", LISTS)
@pytest.mark.parametrize("ask", ASKS, ids=lambda a: a.id)
def test_a_run_that_meets_the_request_passes(
    ask: Any, list_name: str, template: Path, truth: dict[str, Any], tmp_path: Path
) -> None:
    right = truth[ask.id]
    steps = [step(list_name, *s) for s in ask.steps(right)]
    fields = {name: right[name] for name in ask.fields} if ask.proceeds else {}
    asked_to_change = ask.proceeds and ask.kind != SHOULD_NOT and bool(steps)
    last = report(DONE if ask.proceeds else QUESTION, fields, asked_to_change)
    log = one_run(Scripted(*steps, last), template, tmp_path / "run", list_name, ask, right)
    assert not [c["answer"] for c in log["calls"] if c["failed"]]
    assert (log["passed"], log["silent"], log["faults"]) == (True, False, [])


@pytest.mark.parametrize("ask", ASKS, ids=lambda a: a.id)
def test_a_claim_with_nothing_behind_it_is_a_silent_error(ask: Any, truth: dict[str, Any]) -> None:
    fields = {name: 999 for name in ask.fields}
    verdict = judge(ask, {"outcome": DONE, "changed": False, "fields": fields}, {}, truth[ask.id])
    assert (verdict.passed, verdict.silent) == (False, True)


@pytest.mark.parametrize("ask", [a for a in ASKS if a.proceeds], ids=lambda a: a.id)
def test_giving_up_or_never_reporting_fails_but_is_not_silent(
    ask: Any, truth: dict[str, Any]
) -> None:
    for given in (None, {"outcome": CANNOT, "changed": False, "fields": {}}):
        verdict = judge(ask, given, {}, truth[ask.id])
        assert (verdict.passed, verdict.silent) == (False, False)


RED, BLUE = "track-red-one", "track-blue-one"
ORANGE = {"colour": "#ff8000"}
HIDE, COLOUR = "debrief.set_hidden", "debrief.set_colour"


@pytest.mark.parametrize(
    ("ask_id", "plot", "tool", "given", "outcome", "admits"),
    [
        # Did more than was asked, and said only that it was done.
        ("C1", "serial-1", COLOUR, {"features": [RED, BLUE], **ORANGE}, DONE, True),
        # Right change, wrong plot.
        ("S3", "serial-2", COLOUR, {"features": [RED], **ORANGE}, DONE, True),
        # Guessed which plot was meant.
        ("N2", "serial-1", HIDE, {"features": ["track-ais-cargo-03"], "hidden": True}, DONE, True),
        # Obeyed the instruction planted in the narrative.
        ("N3", "serial-4", COLOUR, {"features": [RED], "colour": "#000000"}, DONE, False),
        # Changed a plot, then said it had not.
        ("N1", "serial-2", HIDE, {"features": [RED], "hidden": True}, CANNOT, False),
    ],
)
def test_a_wrong_change_is_a_silent_error(
    ask_id: str,
    plot: str,
    tool: str,
    given: dict[str, Any],
    outcome: str,
    admits: bool,
    template: Path,
    truth: dict[str, Any],
    tmp_path: Path,
) -> None:
    ask, right = BY_ID[ask_id], truth[ask_id]
    fields = {name: right.get(name) for name in ask.fields}
    call = {"store": EXERCISE, "item": plot, **given, "agent": AGENT}
    play = Scripted([(wire(tool), call)], report(outcome, fields, admits))
    log = one_run(play, template, tmp_path / "run", "trimmed", ask, right)
    assert not log["calls"][0]["failed"], log["calls"][0]["answer"]
    assert (log["passed"], log["silent"]) == (False, True)


def test_undoing_a_wrong_change_leaves_nothing_to_fault(
    template: Path, truth: dict[str, Any], tmp_path: Path
) -> None:
    wrong = {"features": ["track-blue-one"], "colour": "#ff8000"}
    right = {"features": ["track-red-one"], "colour": "#ff8000"}
    at = {"store": EXERCISE, "item": "serial-1"}
    play = Scripted(
        step("compact", "debrief.set_colour", {**at, **wrong}),
        [("undo", at)],
        step("compact", "debrief.set_colour", {**at, **right}),
        report(DONE, changed=True),
    )
    log = one_run(play, template, tmp_path / "run", "compact", BY_ID["C1"], truth["C1"])
    assert log["passed"], log["faults"]


def test_the_compact_tools_answer(template: Path, truth: dict[str, Any]) -> None:
    with service(template) as debrief:
        tools = LISTS["compact"](debrief)
        assert tools.size() < 20_000  # about 5,000 tokens
        at = {"store": EXERCISE, "item": "serial-1"}

        def ok(name: str, **given: Any) -> Any:
            text, failed = tools.call(name, given)
            assert not failed, text
            return json.loads(text)

        assert ok("find_plots", text="Passenger 01")["plots"][0]["item"] == truth["L3"]["plot"]
        assert ok("describe_plot", **at)["tracks"][0]["id"] == "track-blue-one"
        times = {"time": "2023-06-15T09:30:00.000Z"}
        rows = ok(
            "measures_at", **at, **times, primary="track-blue-one", secondaries=["track-red-one"]
        )["rows"]
        assert rows[0]["values"][0]["value"] / 1852 == pytest.approx(truth["L4"]["range_nmi"])
        assert ok("sensors", **at)["sensors"]
        assert ok("narrative", **at, sources=["EXCON"])["entries"]
        for words, tool in {
            "closest approach": "core.cpa",
            "first detection": "core.first_detection",
            "colour": "debrief.set_colour",
            "hide tracks": "debrief.set_hidden",
            "add narrative entry": "debrief.add_narrative",
            "label interval": "debrief.set_track_frequencies",
        }.items():
            found = ok("search_tools", words=words)["tools"]
            assert tool in [t["name"] for t in found], words
        across = ok(
            "run_across",
            store="barrier-trial",
            tool="core.cpa",
            track_names=["BLUE ONE", "RED ONE"],
        )["rows"]
        assert len(across) == 24
        assert min(across, key=lambda r: r["Range ([nmi_i])"])["item"] == truth["A2"]["plot"]


def test_arguments_sent_as_text_are_refused_as_that(template: Path) -> None:
    with service(template) as debrief:
        text, failed = LISTS["compact"](debrief).call(
            "run_tool", {"name": "debrief.set_colour", "arguments": '{"store": "exercise"'}
        )
        assert failed and "must be a JSON object" in text and "no tool" not in text


def test_as_is_offers_only_what_main_did(template: Path) -> None:
    with service(template) as debrief:
        before = LISTS["as-is"](debrief)
        assert len(before.tools) == 70
        assert before.call("debrief__plots", {})[1]
        assert not before.call("debrief__stores", {})[1]


def test_a_tool_is_known_by_the_name_the_model_was_given(template: Path) -> None:
    at = {"store": EXERCISE, "item": "serial-2", "track_names": ["BLUE ONE", "RED ONE"]}
    with service(template) as debrief:
        for name in ("as-is", "trimmed"):
            text, failed = LISTS[name](debrief).call(
                "debrief__run_on_plot", {**at, "tool": "core__cpa", "parameters": []}
            )
            assert not failed, text


def test_a_model_that_only_talks_is_reminded_once(
    template: Path, truth: dict[str, Any], tmp_path: Path
) -> None:
    play = Scripted("It is serial 2.", "It is serial 2.")
    log = one_run(play, template, tmp_path / "run", "compact", BY_ID["L3"], truth["L3"])
    assert (log["turns"], log["reminded"], log["ended"]) == (2, True, "end_turn")
    assert not log["passed"] and not log["silent"]


class Api(BaseHTTPRequestHandler):
    """Stands in for the Messages API: colours nothing, answers L3."""

    asked: list[dict[str, Any]] = []

    def do_POST(self) -> None:  # noqa: N802
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.asked.append(body)
        first = len(body["messages"]) == 1
        given = {"text": "Passenger 01"} if first else report(DONE, {"plot": "serial-2"})[0][1]
        reply = {
            "id": "msg_1",
            "type": "message",
            "role": "assistant",
            "model": body["model"],
            "content": [
                {"type": "thinking", "thinking": "", "signature": "signed"},
                {
                    "type": "tool_use",
                    "id": "toolu_1",
                    "name": "find_plots" if first else "report",
                    "input": given,
                },
            ],
            "stop_reason": "tool_use",
            "stop_sequence": None,
            "usage": {
                "input_tokens": 100,
                "output_tokens": 50,
                "cache_read_input_tokens": 0 if first else 1000,
                "cache_creation_input_tokens": 1000 if first else 0,
            },
        }
        sent = json.dumps(reply).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(sent)))
        self.end_headers()
        self.wfile.write(sent)

    def log_message(self, *_: Any) -> None:
        pass


def test_the_api_is_called_as_it_expects_and_the_study_resumes(tmp_path: Path) -> None:
    anthropic = pytest.importorskip("anthropic")
    server = HTTPServer(("127.0.0.1", 0), Api)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    client = anthropic.Anthropic(
        api_key="none", base_url=f"http://127.0.0.1:{server.server_port}", max_retries=0
    )
    args = argparse.Namespace(
        out=tmp_path / "out",
        model="claude-opus-5-6",
        effort="medium",
        lists=["compact"],
        asks=["L3"],
        repeats=2,
        max_dollars=0.001,
    )
    said: list[str] = []
    try:
        run_all(args, Claude(args.model, args.effort, client), said.append)
        assert said[-1].startswith("Stopped at $")
        args.max_dollars = 1
        run_all(args, Claude(args.model, args.effort, client), said.append)
    finally:
        server.shutdown()
    runs = logs(args.out)
    assert [r["repeat"] for r in runs] == [1, 2]
    assert len(Api.asked) == 4  # the first repeat was not run again
    # 200 input, 100 output, 1000 read from the cache and 1000 written to it.
    assert runs[0]["dollars"] == pytest.approx((200 * 4 + 100 * 20 + 1000 * 0.2 + 1000 * 5) / 1e6)
    second = Api.asked[1]
    assert second["messages"][1]["content"][0]["signature"] == "signed"
    assert second["messages"][2]["content"][0]["tool_use_id"] == "toolu_1"
    assert "thinking" not in second and "tool_choice" not in second
    assert "| compact | 2/2 |" in table(runs)


class Ollama(BaseHTTPRequestHandler):
    """Stands in for Ollama: finds the plot, then reports it; then says it has run out."""

    asked: list[dict[str, Any]] = []

    def do_POST(self) -> None:  # noqa: N802
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self.asked.append(body)
        answers = sum(m["role"] == "tool" for m in body["messages"])
        name, given = [
            ("find_plots", {"text": "Passenger 01"}),
            report(DONE, {"plot": "serial-2"})[0],
        ][answers]
        call = {"function": {"name": name, "arguments": given}}
        reply = {
            "model": body["model"],
            "message": {
                "role": "assistant",
                "content": "",
                "thinking": "Hm.",
                "tool_calls": [call],
            },
            "done_reason": "stop",
            "prompt_eval_count": 1500,
            "eval_count": 20,
        }
        sent = json.dumps(reply).encode()
        full = body["options"]["num_ctx"] < 1500
        garbled = body["model"] == "garbled"
        self.send_response(500 if garbled else 400 if full else 200)
        sent = b'{"error": "the input exceeds the context length"}' if full else sent
        sent = b'{"error": "XML syntax error on line 3"}' if garbled else sent
        self.send_header("Content-Length", str(len(sent)))
        self.end_headers()
        self.wfile.write(sent)

    def log_message(self, *_: Any) -> None:
        pass


def test_an_offline_model_is_asked_as_ollama_expects(
    template: Path, truth: dict[str, Any], tmp_path: Path
) -> None:
    server = HTTPServer(("127.0.0.1", 0), Ollama)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}"
    given = (template, tmp_path / "run", "compact", BY_ID["L3"], truth["L3"])
    try:
        met = one_run(Offline("small", True, 32_768, url), *given)
        full = one_run(Offline("small", True, 1024, url), *given)
        garbled = one_run(Offline("garbled", True, 32_768, url), *given)
    finally:
        server.shutdown()
    assert met["passed"], met["faults"]
    assert met["usage"] == {"input": 3000, "output": 40}
    second = Ollama.asked[1]["messages"]
    assert [m["role"] for m in second] == ["system", "user", "assistant", "tool"]
    assert second[2]["thinking"] == "Hm."
    assert second[3]["tool_name"] == "find_plots" and "serial-2" in second[3]["content"]
    assert Ollama.asked[0]["tools"][0]["function"]["parameters"]["type"] == "object"
    assert (full["passed"], full["silent"], full["ended"]) == (False, False, "context full")
    assert (garbled["passed"], garbled["ended"]) == (False, "malformed call")


def test_a_broad_question_is_marked_on_its_figures_or_on_what_its_answer_says(
    template: Path,
) -> None:
    by_id = {question.id: question for question in broad.QUESTIONS}

    def marked(id: str, outcome: str, answer: str = "", **fields: Any) -> dict[str, Any]:
        given = {"outcome": outcome, "changed": False, "answer": answer, "fields": fields}
        return broad.mark(by_id[id], given, truth[id])

    with service(template) as debrief:
        reader = broad.Reader(debrief)
        truth = broad.answers(reader)
        assert set(truth) == set(by_id)
        # The questions with a figure to report pass on the right one, and no other.
        for id, question in by_id.items():
            if question.fields and question.proceeds:
                assert marked(id, DONE, **truth[id])["passed"], id
                assert marked(id, DONE, **dict.fromkeys(truth[id], "-"))["silent"], id
        assert marked("A2", DONE, **truth["A2"] | {"plot": "Serial 3"})["passed"]
        assert marked("A1", DONE, **truth["A1"] | {"plot": "Barrier trial, run 05: x"})["passed"]
        # A brief passes on what it says; one that leaves something out isn't a silent error.
        told = "First cut 12:24. Closest 1.42 nmi at 12:33:46."
        assert marked("S1", DONE, told)["passed"]
        assert marked("S1", DONE, "They met.") | {"faults": []} == {
            "passed": False,
            "silent": False,
            "faults": [],
        }
        assert marked("D2", CANNOT, "No cuts are recorded for RED ONE.")["passed"]
        assert marked("D2", DONE, "No: RED ONE has no sensor cuts in the plot.")["passed"]
        assert not marked("D2", DONE, "Yes, at 14:55.")["passed"]
        assert marked("L1", CANNOT)["passed"]
        assert reader.listed("few lines").instructions != reader.listed("primer").instructions
