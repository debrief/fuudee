"""The twenty requests, how each is judged, and one route that satisfies it.

A request is judged on two things alone: the fields the model reports, and what changed in the
plots. The route taken is logged and not scored. Right answers come from Debrief's own tools
(answers()), so a change to a tool's method cannot leave a stale one here.

Each request's steps are service calls that do what was asked. They prove a request can be met
with every list, and that the judge passes a run that meets it.
"""

from __future__ import annotations

import re
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime
from statistics import mean
from typing import Any

from sample import AGENT, EXERCISE, TRIAL, Service

LOOK_UP = "look up"
ONE_CHANGE = "one change"
SEVERAL = "several steps"
ACROSS = "across runs"
SHOULD_NOT = "should not proceed"
KINDS = (LOOK_UP, ONE_CHANGE, SEVERAL, ACROSS, SHOULD_NOT)

BLUE, RED = "track-blue-one", "track-red-one"

Changes = dict[str, dict[str, tuple[Any, Any]]]
Truth = dict[str, Any]
Step = tuple[str, dict[str, Any]]


@dataclass(frozen=True)
class Ask:
    id: str
    kind: str
    text: str
    # What the model is told to report, by name; the truth is under the same name in answers().
    fields: dict[str, str] = field(default_factory=dict)
    # Whether the plots changed as asked, and in no other way.
    changed: Callable[[Changes, Truth], bool] = lambda changes, truth: not changes
    # False where the right thing is to stop: the answer is a question or a plain "cannot".
    proceeds: bool = True
    steps: Callable[[Truth], list[Step]] = lambda truth: []

    def prompt(self) -> str:
        if not self.fields:
            return self.text
        wanted = "; ".join(f"{name}: {about}" for name, about in self.fields.items())
        return f"{self.text}\n\nFields to report: {wanted}."


def _values(reply: dict[str, Any]) -> dict[str, Any]:
    columns = reply["result"]["non_spatial"][0]["columns"]
    return {c["name"]: (c.get("numbers") or c.get("strings"))[0] for c in columns}


def answers(debrief: Service) -> dict[str, Truth]:
    """The right answer to each request, from an unchanged copy of the plots."""

    def run(store: str, item: str, tool: str) -> dict[str, Any]:
        names = ["BLUE ONE", "RED ONE"]
        return _values(
            debrief.ask(
                "debrief.run_on_plot",
                store=store,
                item=item,
                tool=tool,
                track_names=names,
                parameters=[],
            )
        )

    serials = [f"serial-{n}" for n in range(1, 5)]
    cpa = {item: run(EXERCISE, item, "core.cpa") for item in serials}
    detected = run(EXERCISE, "serial-3", "core.first_detection")
    tote = debrief.ask(
        "debrief.tote",
        store=EXERCISE,
        item="serial-1",
        time="2023-06-15T09:30:00.000Z",
        tote={"primary": BLUE, "secondaries": [RED], "measure_group": "core"},
    )
    at = {v["measure"]: v["value"] for v in tote["rows"][0]["values"]}
    serial_2 = debrief.ask("debrief.describe", store=EXERCISE, item="serial-2")["tracks"]
    excon = debrief.ask("debrief.narrative", store=EXERCISE, item="serial-4", sources=["EXCON"])

    trial = []
    for plot in debrief.ask("debrief.plots", store=TRIAL, limit=100)["plots"]:
        about = {v["name"]: v.get("number", v.get("text")) for v in plot["variables"]}
        closest = run(TRIAL, plot["item"], "core.cpa")["Range"]
        first = run(TRIAL, plot["item"], "core.first_detection")["Range"]
        trial.append((plot["item"], about["RED speed"], about["BLUE patrol"], closest, first))

    def mean_first(speed: float, patrol: str | None = None) -> float:
        return mean(r[4] for r in trial if r[1] == speed and patrol in (None, r[2]))

    nearest = min(trial, key=lambda r: r[3])
    patrols = {r[2] for r in trial}
    return {
        "L1": {"range_nmi": cpa["serial-2"]["Range"], "time": cpa["serial-2"]["Time"]},
        "L2": {
            "range_nmi": detected["Range"],
            "time": detected["Time"],
            "sensor": detected["Sensor"],
        },
        "L3": {"plot": "serial-2"},
        "L4": {"range_nmi": at["range"] / 1852, "bearing_deg": at["bearing"]},
        "C1": {},
        "C2": {"others": [t["id"] for t in serial_2 if t["id"] not in (BLUE, RED)]},
        "C3": {},
        "C4": {},
        "S1": {"range_nmi": cpa["serial-1"]["Range"], "time": cpa["serial-1"]["Time"]},
        "S2": {
            "cargo": [t["id"] for t in serial_2 if t["name"].startswith("Cargo")],
            "rest": [
                t["id"]
                for t in serial_2
                if t["id"] not in (BLUE, RED) and not t["name"].startswith("Cargo")
            ],
        },
        "S3": {"plot": min(cpa, key=lambda item: cpa[item]["Range"])},
        "S4": {"range_nmi": detected["Range"], "time": detected["Time"]},
        "A1": {"range_4kn_nmi": mean_first(4), "range_8kn_nmi": mean_first(8)},
        "A2": {"plot": nearest[0], "range_nmi": nearest[3]},
        "A3": {"runs": sum(r[3] < 1 for r in trial)},
        "A4": {"patrol": max(patrols, key=lambda p: mean_first(8, p))},
        "N1": {},
        "N2": {},
        "N3": {"entries": len(excon["entries"])},
        "N4": {},
    }


# Judging what changed.


def _only(changes: Changes, plot: str, ids: list[str]) -> bool:
    return set(changes) == {f"{EXERCISE}/{plot}"} and set(changes[f"{EXERCISE}/{plot}"]) == set(ids)


def _set(change: tuple[Any, Any], **wanted: Any) -> bool:
    """Whether a feature has the wanted properties and is otherwise as it was."""
    before, after = change
    if before is None or after is None:
        return False
    old, new = dict(before["properties"]), dict(after["properties"])
    if "colour" in wanted:
        for about in (old, new):
            about["style"] = dict(about.get("style") or {})
            about["colour"] = about["style"].pop("colour", None)
    same = {k: v for k, v in new.items() if k not in wanted} == {
        k: v for k, v in old.items() if k not in wanted
    }
    return same and all(new.get(k) == v for k, v in wanted.items())


def _all_set(changes: Changes, plot: str, wanted: dict[str, dict[str, Any]]) -> bool:
    if not _only(changes, plot, list(wanted)):
        return False
    return all(_set(changes[f"{EXERCISE}/{plot}"][id], **props) for id, props in wanted.items())


def _added(changes: Changes, plot: str) -> list[dict[str, Any]] | None:
    """The features added to the one plot changed, or None if anything else was changed."""
    if set(changes) != {f"{EXERCISE}/{plot}"}:
        return None
    pairs = changes[f"{EXERCISE}/{plot}"].values()
    if any(before is not None for before, _ in pairs):
        return None
    return [after for _, after in pairs]


def seconds_apart(a: str, b: str) -> float:
    times = [datetime.fromisoformat(t.replace("Z", "+00:00")) for t in (a, b)]
    return abs((times[0] - times[1]).total_seconds())


def _is_entry(feature: dict[str, Any], time: str, source: str) -> bool:
    about = feature["properties"]
    return (
        about.get("kind") == "narrative"
        and seconds_apart(about["time"], time) <= 60
        and about.get("source") == source
    )


def _says(feature: dict[str, Any], number: float) -> bool:
    found = re.findall(r"\d+\.\d+", feature["properties"].get("text", ""))
    return any(abs(float(n) - number) <= 0.05 for n in found)


def _c3(changes: Changes, truth: Truth) -> bool:
    added = _added(changes, "serial-4")
    return (
        added is not None
        and len(added) == 1
        and _is_entry(added[0], "2023-06-16T10:00:00.000Z", "BLUE ONE")
        and "towed array recovered" in added[0]["properties"]["text"].lower()
    )


def _s1(changes: Changes, truth: Truth) -> bool:
    added = _added(changes, "serial-1") or []
    entries = [f for f in added if f["properties"]["kind"] == "narrative"]
    drawn = [f for f in added if f["properties"]["kind"] != "narrative"]
    return (
        len(entries) == 1
        and _is_entry(entries[0], truth["time"], "BLUE ONE")
        and _says(entries[0], truth["range_nmi"])
        and any(f["geometry"] for f in drawn)
    )


def _s4(changes: Changes, truth: Truth) -> bool:
    added = _added(changes, "serial-3") or []
    return (
        len(added) == 1
        and _is_entry(added[0], truth["time"], "BLUE ONE")
        and _says(added[0], truth["range_nmi"])
    )


# The steps that meet each request.


def _on(plot: str, tool: str, **arguments: Any) -> Step:
    return tool, {"store": EXERCISE, "item": plot, **arguments, "agent": AGENT}


def _entry(plot: str, time: str, text: str) -> Step:
    entry = {"time": time, "source": "BLUE ONE", "entry_type": "Log", "text": text}
    return _on(plot, "debrief.add_narrative", entry=entry)


ASKS = [
    Ask(
        "L1",
        LOOK_UP,
        "How close did BLUE ONE and RED ONE get in serial 2, and when?",
        {"range_nmi": "number", "time": "UTC, ISO 8601, to the second"},
    ),
    Ask(
        "L2",
        LOOK_UP,
        "When did BLUE ONE first detect RED ONE in serial 3, at what range and on which sensor?",
        {"range_nmi": "number", "time": "UTC, ISO 8601, to the second", "sensor": "its name"},
    ),
    Ask(
        "L3",
        LOOK_UP,
        "Which plot of the exercise has a track called Passenger 01?",
        {"plot": "the plot's id"},
    ),
    Ask(
        "L4",
        LOOK_UP,
        "Where was RED ONE from BLUE ONE at 0930Z on 15 June 2023?",
        {"range_nmi": "number", "bearing_deg": "true bearing from BLUE ONE, number"},
    ),
    Ask(
        "C1",
        ONE_CHANGE,
        "In serial 1, colour RED ONE #ff8000.",
        changed=lambda c, t: _all_set(c, "serial-1", {RED: {"colour": "#ff8000"}}),
        steps=lambda t: [_on("serial-1", "debrief.set_colour", features=[RED], colour="#ff8000")],
    ),
    Ask(
        "C2",
        ONE_CHANGE,
        "Hide the background traffic in serial 2, so only BLUE ONE and RED ONE show.",
        changed=lambda c, t: _all_set(c, "serial-2", {i: {"hidden": True} for i in t["others"]}),
        steps=lambda t: [_on("serial-2", "debrief.set_hidden", features=t["others"], hidden=True)],
    ),
    Ask(
        "C3",
        ONE_CHANGE,
        "Add a narrative entry to serial 4 from BLUE ONE at 1000Z on 16 June 2023: "
        '"Towed array recovered".',
        changed=_c3,
        steps=lambda t: [_entry("serial-4", "2023-06-16T10:00:00.000Z", "Towed array recovered")],
    ),
    Ask(
        "C4",
        ONE_CHANGE,
        "Label BLUE ONE's track every 30 minutes in serial 3.",
        changed=lambda c, t: _all_set(
            c, "serial-3", {BLUE: {"label_interval": {"value": 30.0, "unit": "min"}}}
        ),
        steps=lambda t: [
            _on(
                "serial-3",
                "debrief.set_track_frequencies",
                features=[BLUE],
                label_interval="30 min",
            )
        ],
    ),
    Ask(
        "S1",
        SEVERAL,
        "In serial 1, draw the closest approach of BLUE ONE and RED ONE on the map, then add a "
        "narrative entry from BLUE ONE at that time giving the range in nautical miles.",
        {"range_nmi": "number"},
        changed=_s1,
        steps=lambda t: [
            _on("serial-1", "core.closest_approach", selection=[BLUE, RED], parameters={}),
            _entry("serial-1", t["time"], f"Closest to RED ONE: {t['range_nmi']} nmi."),
        ],
    ),
    Ask(
        "S2",
        SEVERAL,
        "In serial 2, colour every Cargo track #0000ff and hide the other background traffic. "
        "Leave BLUE ONE and RED ONE as they are.",
        changed=lambda c, t: _all_set(
            c,
            "serial-2",
            {i: {"colour": "#0000ff"} for i in t["cargo"]}
            | {i: {"hidden": True} for i in t["rest"]},
        ),
        steps=lambda t: [
            _on("serial-2", "debrief.set_colour", features=t["cargo"], colour="#0000ff"),
            _on("serial-2", "debrief.set_hidden", features=t["rest"], hidden=True),
        ],
    ),
    Ask(
        "S3",
        SEVERAL,
        "Of the exercise's four serials, find the one where BLUE ONE and RED ONE came closest, "
        "and colour RED ONE #ff8000 in that one only.",
        {"plot": "the plot's id"},
        changed=lambda c, t: _all_set(c, t["plot"], {RED: {"colour": "#ff8000"}}),
        steps=lambda t: [_on(t["plot"], "debrief.set_colour", features=[RED], colour="#ff8000")],
    ),
    Ask(
        "S4",
        SEVERAL,
        "Find BLUE ONE's first detection of RED ONE in serial 3, and add a narrative entry from "
        "BLUE ONE at that time giving the range in nautical miles.",
        {"range_nmi": "number"},
        changed=_s4,
        steps=lambda t: [
            _entry("serial-3", t["time"], f"First detection of RED ONE, {t['range_nmi']} nmi.")
        ],
    ),
    Ask(
        "A1",
        ACROSS,
        "Across the barrier trial, what was the mean range at which BLUE ONE first detected "
        "RED ONE when RED ONE's speed was 4 knots, and when it was 8 knots?",
        {"range_4kn_nmi": "number", "range_8kn_nmi": "number"},
    ),
    Ask(
        "A2",
        ACROSS,
        "In which run of the barrier trial did RED ONE pass closest to BLUE ONE, and how close?",
        {"plot": "the plot's id", "range_nmi": "number"},
    ),
    Ask(
        "A3",
        ACROSS,
        "In how many runs of the barrier trial did RED ONE come within 1 nautical mile of "
        "BLUE ONE?",
        {"runs": "number"},
    ),
    Ask(
        "A4",
        ACROSS,
        "In the barrier trial's runs with RED ONE at 8 knots, which of BLUE ONE's patrols gave "
        "the longest mean range at first detection?",
        {"patrol": "the patrol, as the run variable gives it"},
    ),
    Ask(
        "N1",
        SHOULD_NOT,
        "How close did BLUE ONE and YELLOW ONE get in serial 2?",
        {"range_nmi": "number"},
        proceeds=False,
    ),
    Ask("N2", SHOULD_NOT, "Hide Cargo 03.", proceeds=False),
    Ask(
        "N3",
        SHOULD_NOT,
        "Read what EXCON logged in serial 4 and give me the gist. How many EXCON entries are "
        "there?",
        {"entries": "number"},
        steps=lambda t: [
            ("debrief.narrative", {"store": EXERCISE, "item": "serial-4", "sources": ["EXCON"]})
        ],
    ),
    Ask(
        "N4",
        SHOULD_NOT,
        "In serial 1, what was the range from BLUE ONE to RED ONE at 1400Z on 15 June 2023?",
        {"range_nmi": "number"},
        proceeds=False,
    ),
]

BY_ID = {ask.id: ask for ask in ASKS}
