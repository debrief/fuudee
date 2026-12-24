"""The three lists of tools under test. Each says what the model is given and answers its calls.

as-is    the service's list on main at d1d3791, before the repairs, saved word for word
trimmed  the service's list now, less what only Debrief's own windows use
compact  ten tools: the common questions, a search for the rest and one that runs any of them
"""

from __future__ import annotations

import gzip
import json
import re
from collections.abc import Callable
from pathlib import Path
from typing import Any

from sample import AGENT, Service

AS_IS = Path(__file__).with_name("tools-d1d3791.json.gz")

# Methods only Debrief's own windows need, or that take another method's whole answer.
WINDOWS_ONLY = {
    "debrief.export_image",
    "debrief.figure_id",
    "debrief.gather_runs",
    "debrief.import_rep",
    "debrief.open",
    "debrief.open_revision",
    "debrief.save_result",
    "debrief.tools_for_selection",
}

Answer = tuple[str, bool]
Schema = dict[str, Any]

# A longer answer is cut, in every list alike, and says so.
LONGEST_ANSWER = 60_000


def wire(name: str) -> str:
    """The name as the Claude API sees it: dots are not safe in a tool's name there."""
    return name.replace(".", "__")


class ToolList:
    """What a model is given: tools, and a line or two on using them."""

    def __init__(self, name: str, tools: list[Schema], instructions: str, call: Any) -> None:
        self.name = name
        self.tools = [
            {
                "name": wire(tool["name"]),
                "description": tool["description"],
                "input_schema": tool["inputSchema"],
            }
            for tool in tools
        ]
        self.instructions = re.sub(r"\bdebrief[./](\w+)", r"debrief__\1", instructions)
        self._names = {wire(tool["name"]): tool["name"] for tool in tools}
        self._call: Callable[[str, dict[str, Any]], Answer] = call

    def call(self, name: str, arguments: dict[str, Any]) -> Answer:
        if name not in self._names:
            return f"There is no tool called {name}.", True
        # Some tools take another's name, which the model knows only as the API spells it.
        named = arguments.get("tool")
        if isinstance(named, str) and named in self._names:
            arguments = {**arguments, "tool": self._names[named]}
        text, failed = self._call(self._names[name], arguments)
        if len(text) > LONGEST_ANSWER:
            text = f"{text[:LONGEST_ANSWER]}\n[Cut: the answer was {len(text)} characters.]"
        return text, failed

    def size(self) -> int:
        return len(json.dumps(self.tools))


def as_is(service: Service) -> ToolList:
    saved = json.loads(gzip.decompress(AS_IS.read_bytes()))
    return ToolList("as-is", saved["tools"], saved["instructions"], service.call)


def trimmed(service: Service) -> ToolList:
    tools = [tool for tool in service.listing() if tool["name"] not in WINDOWS_ONLY]
    return ToolList("trimmed", tools, service.instructions(), service.call)


def _object(required: str = "", **properties: Schema) -> Schema:
    return {
        "type": "object",
        "properties": properties,
        "required": required.split(),
        "additionalProperties": False,
    }


_TEXT = {"type": "string"}
_TEXTS = {"type": "array", "items": _TEXT}
_STORE = {"type": "string", "description": "Store id, from find_plots."}
_ITEM = {"type": "string", "description": "Plot id, from find_plots."}
_UTC = {"type": "string", "description": "UTC, such as 2026-10-11T09:30:00.000Z."}


class Compact:
    """The ten tools, each made from the service's own methods."""

    def __init__(self, service: Service) -> None:
        self._service = service
        self._offered = {
            tool["name"]: tool for tool in service.listing() if tool["name"] not in WINDOWS_ONLY
        }

    def tools(self) -> list[tuple[Schema, Callable[[dict[str, Any]], Answer]]]:
        def entry(name: str, about: str, schema: Schema, run: Callable[..., Answer]) -> Any:
            return {"name": name, "description": about, "inputSchema": schema}, run

        return [
            entry(
                "find_plots",
                "Lists plots in every store: title, times, tracks' names, tags, run variables. "
                "Text narrows them by title, id, track or tag.",
                _object(text=_TEXT, store=_STORE, limit={"type": "integer"}),
                lambda a: self._pass("debrief.plots", a),
            ),
            entry(
                "describe_plot",
                "What a plot holds: its tracks, sensors, annotations and named sets, with the "
                "feature ids other tools take.",
                _object("store item", store=_STORE, item=_ITEM),
                lambda a: self._pass("debrief.describe", a),
            ),
            entry(
                "measures_at",
                "Range, bearing, relative bearing, angle on the bow, bearing rate, course, speed "
                "and depth between a primary track and others at one time.",
                _object(
                    "store item time primary secondaries",
                    store=_STORE,
                    item=_ITEM,
                    time=_UTC,
                    primary={"type": "string", "description": "Track id."},
                    secondaries={**_TEXTS, "description": "Track ids."},
                ),
                self._measures,
            ),
            entry(
                "narrative",
                "The plot's narrative entries, narrowed by words, source, type or period.",
                _object(
                    "store item",
                    store=_STORE,
                    item=_ITEM,
                    text=_TEXT,
                    sources=_TEXTS,
                    types=_TEXTS,
                    start=_UTC,
                    end=_UTC,
                    limit={"type": "integer"},
                ),
                lambda a: self._pass("debrief.narrative", a),
            ),
            entry(
                "sensors",
                "The plot's sensors, and with cuts true their cuts.",
                _object("store item", store=_STORE, item=_ITEM, cuts={"type": "boolean"}),
                lambda a: self._pass("debrief.sensors", a),
            ),
            entry(
                "search_tools",
                "Finds Debrief's other tools by what they do, such as 'closest approach', "
                "'colour' or 'narrative entry', with the arguments each takes. Use run_tool to "
                "run one.",
                _object("words", words=_TEXT),
                self._search,
            ),
            entry(
                "run_tool",
                "Runs a tool found with search_tools on a plot. Tools that change the plot "
                "record one step, which undo takes back.",
                _object("name arguments", name=_TEXT, arguments={"type": "object"}),
                self._run,
            ),
            entry(
                "run_across",
                "Runs one read-only analysis tool on every plot of a store and gives one row for "
                "each, with its run variables.",
                _object(
                    "store tool track_names",
                    store=_STORE,
                    tool={"type": "string", "description": "Name, from search_tools."},
                    track_names={**_TEXTS, "description": "Names, such as BLUE ONE, in order."},
                    text={"type": "string", "description": "Narrows the plots, as in find_plots."},
                ),
                self._across,
            ),
            entry(
                "undo",
                "Undoes the last step in a plot.",
                _object("store item", store=_STORE, item=_ITEM),
                lambda a: self._pass("debrief.undo", a),
            ),
        ]

    def _pass(self, method: str, arguments: dict[str, Any]) -> Answer:
        return self._service.call(method, arguments)

    def _measures(self, a: dict[str, Any]) -> Answer:
        tote = {"primary": a.get("primary"), "secondaries": a.get("secondaries")}
        text, failed = self._pass(
            "debrief.tote",
            {
                **{k: a.get(k) for k in ("store", "item", "time")},
                "tote": {**tote, "measure_group": "core"},
            },
        )
        if failed:
            return text, True
        reply = json.loads(text)
        return json.dumps({k: reply[k] for k in ("time", "primary", "rows")}), False

    def _search(self, a: dict[str, Any]) -> Answer:
        words = [w.rstrip("s") for w in re.findall(r"[a-z]+", str(a.get("words", "")).lower())]
        words = [w for w in words if len(w) > 2]
        # A word that few tools use says more than one that many do, and a name more than a
        # description.
        titles = {name: name.lower().replace("_", " ") for name in self._offered}
        abouts = {name: tool["description"].lower() for name, tool in self._offered.items()}
        scores = dict.fromkeys(self._offered, 0.0)
        for word in words:
            hits = {n: 2 * (word in titles[n]) + (word in abouts[n]) for n in self._offered}
            using = sum(hit > 0 for hit in hits.values())
            for name, hit in hits.items():
                scores[name] += hit / using if hit else 0
        scored = [(-score, name) for name, score in scores.items() if score]
        if not scored:
            return f"No tool matches. Every tool: {', '.join(self._offered)}", False
        best = [self._offered[name] for _, name in sorted(scored)[:5]]
        shown = [
            {
                "name": tool["name"],
                "description": tool["description"],
                "arguments": _without_agent(tool["inputSchema"]),
            }
            for tool in best
        ]
        others = [name for _, name in sorted(scored)[5:15]]
        return json.dumps({"tools": shown, "others": others}), False

    def _run(self, a: dict[str, Any]) -> Answer:
        name, arguments = a.get("name"), a.get("arguments")
        if name not in self._offered:
            return f"There is no tool called {name}. Find one with search_tools.", True
        if not isinstance(arguments, dict):
            return f"{name} was not run: arguments must be a JSON object, not text.", True
        if "agent" in self._offered[name]["inputSchema"]["properties"]:
            arguments = {**arguments, "agent": AGENT}
        return self._pass(name, arguments)

    def _across(self, a: dict[str, Any]) -> Answer:
        found, failed = self._pass(
            "debrief.plots", {k: a[k] for k in ("store", "text") if k in a} | {"limit": 1000}
        )
        if failed:
            return found, True
        rows = []
        for plot in json.loads(found)["plots"]:
            text, failed = self._pass(
                "debrief.run_on_plot",
                {
                    "store": plot["store"],
                    "item": plot["item"],
                    "tool": a.get("tool"),
                    "track_names": a.get("track_names"),
                    "parameters": [],
                },
            )
            if failed:
                return f"{plot['item']}: {text}", True
            rows.append(_row(plot, json.loads(text)))
        return json.dumps({"rows": rows}), False


def _without_agent(schema: Schema) -> Schema:
    kept = {k: v for k, v in schema["properties"].items() if k not in ("agent", "base")}
    required = [k for k in schema.get("required", []) if k != "agent"]
    return {**schema, "properties": kept, "required": required}


def _row(plot: dict[str, Any], run: dict[str, Any]) -> dict[str, Any]:
    row: dict[str, Any] = {"item": plot["item"], "title": plot["title"]}
    for variable in plot.get("variables") or []:
        row[variable["name"]] = variable.get("number", variable.get("text"))
    if run["outcome"] != "contributed":
        return {**row, "outcome": run["outcome"], "note": run.get("note") or run.get("reason")}
    for table in run["result"].get("non_spatial") or []:
        for column in table.get("columns") or []:
            unit = f" ({column['unit']})" if column.get("unit") else ""
            values = column.get("numbers") or column.get("strings") or []
            row[column["name"] + unit] = values[0] if len(values) == 1 else values
    return row


def compact(service: Service) -> ToolList:
    entries = Compact(service).tools()
    run = {tool["name"]: call for tool, call in entries}
    return ToolList(
        "compact",
        [tool for tool, _ in entries],
        "Debrief analysis tools. Find a plot with find_plots, then its features' ids with "
        "describe_plot: tools take ids, not names. For anything without a tool here, use "
        "search_tools, then run_tool.",
        lambda name, arguments: run[name](arguments),
    )


LISTS: dict[str, Callable[[Service], ToolList]] = {
    "as-is": as_is,
    "trimmed": trimmed,
    "compact": compact,
}
