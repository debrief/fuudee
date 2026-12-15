"""Tags: short labels analysts give plots, to group and gather them (BRW-17 to BRW-22).

Tags are held in the plot's STAC item (`debrief:tags`) and shared through the catalogue.
They are catalogue metadata, not content: changing them is not a revision, flags no
product and is not a step in the plot's history (BRW-18, CAP-12 as amended). So they are
changed here, as a list of words, and written by `Catalogue.change_tags`, which re-reads
the item under its lock and changes only its tags (BRW-20).

Tags match ignoring case (BRW-19): a tag already held keeps its spelling when the same
tag is added in other letters.
"""

from __future__ import annotations

import re
from collections.abc import Iterable

from debrief_stac.errors import DomainError

# The longest tag, as the schema's pattern allows (stac.yaml, StacItemProperties).
LONGEST = 40


class TagError(DomainError):
    """A tag that cannot be kept, said for the analyst."""


def clean(tag: str) -> str:
    """The tag as kept: runs of spaces made one, none at either end. Refused when empty
    or longer than LONGEST characters."""
    kept = re.sub(r"\s+", " ", tag).strip()
    if not kept:
        raise TagError("A tag needs at least one letter or number.")
    if len(kept) > LONGEST:
        raise TagError(f"A tag is at most {LONGEST} characters: {kept[:LONGEST]}… is longer.")
    return kept


def _key(tag: str) -> str:
    return clean(tag).casefold()


def retag(tags: Iterable[str], add: Iterable[str] = (), remove: Iterable[str] = ()) -> list[str]:
    """The tags with those named removed and those named added, ignoring case: a tag
    added that is held already keeps the spelling it has; one both added and removed is
    removed. In the order held, the new ones after."""
    gone = {_key(t) for t in remove}
    kept = [t for t in tags if t.casefold() not in gone]
    held = {t.casefold() for t in kept}
    for tag in add:
        tag = clean(tag)
        if tag.casefold() not in held and tag.casefold() not in gone:
            kept.append(tag)
            held.add(tag.casefold())
    return kept


def rename(tags: Iterable[str], old: str, new: str | None) -> list[str]:
    """The tags with `old` renamed `new`, ignoring case; `new` held already, the two are
    merged, spelt as `new` (BRW-22). None, `old` is removed."""
    old_key = _key(old)
    if new is None:
        return [t for t in tags if t.casefold() != old_key]
    new = clean(new)
    out: list[str] = []
    for tag in tags:
        tag = new if tag.casefold() in (old_key, new.casefold()) else tag
        if tag.casefold() not in {t.casefold() for t in out}:
            out.append(tag)
    return out


__all__ = ["LONGEST", "TagError", "clean", "rename", "retag"]
