"""What a plot holds, by name and feature id, without positions (TL-14, TL-15): for an
agent, which must turn a track's name into the id other methods take."""

from __future__ import annotations

from debrief_schemas import DebriefFeatureCollection
from debrief_stac import sensors


def describe(plot: DebriefFeatureCollection) -> dict:
    """The plot's tracks, sensors, annotations and named sets, each with its id, and how
    many narrative entries it has."""
    tracks, annotations, narrative, title = [], [], 0, None
    for feature in plot.features:
        props = feature.properties
        kind = str(props.kind)
        if kind == "track":
            entry = {
                "id": feature.id,
                "name": props.name,
                "hidden": bool(props.hidden),
                "fixes": len(props.times),
            }
            if props.style is not None and props.style.colour:
                entry["colour"] = props.style.colour
            if props.times:
                entry |= {"start": props.times[0], "end": props.times[-1]}
            if props.tma is not None:
                entry["solution_of"] = props.tma.contact
            tracks.append(entry)
        elif kind == "annotation":
            entry = {
                "id": feature.id,
                "name": props.name,
                "style": str(props.style),
                "hidden": bool(props.hidden),
            }
            if props.text:
                entry["text"] = props.text
            annotations.append(entry)
        elif kind == "narrative":
            narrative += 1
        elif kind == "plot":
            title = props.title
    out = {
        "tracks": tracks,
        "sensors": sensors.describe(plot),
        "annotations": annotations,
        "named_sets": [s.model_dump(mode="json", exclude_none=True) for s in plot.named_sets or []],
        "narrative_entries": narrative,
    }
    if title:
        out["title"] = title
    if tracks:
        # UTC text in one form (UtcTimestamp), so the earliest sorts first.
        times = [t for t in tracks if "start" in t]
        if times:
            out |= {"start": min(t["start"] for t in times), "end": max(t["end"] for t in times)}
    return out
