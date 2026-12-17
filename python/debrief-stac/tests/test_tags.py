"""Tags (BRW-17 to BRW-22, BRW-42): short labels kept in the plot's STAC item, matched
ignoring case, changed without a revision or a step in the plot's history."""

from pathlib import Path

import pytest

from debrief_schemas import models
from debrief_stac import Catalogue, CatalogueError
from debrief_stac.tags import TagError, clean, rename, retag


@pytest.fixture
def catalogue(tmp_path: Path) -> Catalogue:
    catalogue = Catalogue.create(tmp_path, "trial-k", "Trial K", "")
    catalogue.create_plot("run-1", "Run 1")
    return catalogue


def test_a_tag_is_kept_with_single_spaces_and_none_at_either_end() -> None:
    assert clean("  Trial   K ") == "Trial K"
    with pytest.raises(TagError, match="at least one"):
        clean("   ")
    with pytest.raises(TagError, match="at most 40"):
        clean("x" * 41)


def test_tags_are_added_and_removed_ignoring_case() -> None:
    assert retag(["Trial K"], add=["trial k", "Run 3"]) == ["Trial K", "Run 3"]
    assert retag(["Trial K", "Run 3"], remove=["TRIAL K"]) == ["Run 3"]
    assert retag(["Run 3"], add=["Hot"], remove=["hot"]) == ["Run 3"]


def test_a_rename_merges_into_a_tag_held_already() -> None:
    assert rename(["serial 3", "Hot"], "Serial 3", "Serial3") == ["Serial3", "Hot"]
    assert rename(["Serial3", "serial 3"], "serial 3", "serial3") == ["serial3"]
    assert rename(["Hot", "Cold"], "hot", None) == ["Cold"]


def test_changing_tags_is_not_a_revision_and_records_who(catalogue: Catalogue) -> None:
    before = catalogue.read_item("run-1").properties
    steps = catalogue.history("run-1").head().latest
    kept = catalogue.change_tags("run-1", lambda t: retag(t, add=["Trial K"]), "Ian")
    assert kept == ["Trial K"]
    after = catalogue.read_item("run-1").properties
    assert after.debrief_tags == ["Trial K"]
    assert after.debrief_tags_changed is not None and after.debrief_tags_changed.by == "Ian"
    assert after.debrief_revision == before.debrief_revision
    assert catalogue.history("run-1").head().latest == steps


def test_an_unchanged_set_of_tags_writes_nothing(catalogue: Catalogue) -> None:
    catalogue.change_tags("run-1", lambda t: retag(t, add=["Trial K"]), "Ian")
    assert catalogue.change_tags("run-1", lambda t: retag(t, add=["TRIAL K"]), "Bo") is None
    assert catalogue.read_item("run-1").properties.debrief_tags_changed.by == "Ian"


def test_removing_the_last_tag_leaves_none(catalogue: Catalogue) -> None:
    catalogue.change_tags("run-1", lambda t: retag(t, add=["Trial K"]), "Ian")
    assert catalogue.change_tags("run-1", lambda t: retag(t, remove=["trial k"]), "Ian") == []
    assert catalogue.read_item("run-1").properties.debrief_tags is None


def test_a_tag_change_keeps_what_others_wrote_to_the_item(catalogue: Catalogue) -> None:
    """The item is read again when the tags are written (BRW-20): a change made since
    the browser read it (here, another tag and a title) is kept."""
    catalogue.change_tags("run-1", lambda t: retag(t, add=["Theirs"]), "Bo")
    item = catalogue.read_item("run-1")
    item.properties.title = "Run 1, retitled"
    catalogue._write_item(item)
    catalogue.change_tags("run-1", lambda t: retag(t, add=["Mine"]), "Ian")
    props = catalogue.read_item("run-1").properties
    assert props.debrief_tags == ["Theirs", "Mine"] and props.title == "Run 1, retitled"


def test_a_tag_refused_reaches_the_analyst_and_writes_nothing(catalogue: Catalogue) -> None:
    with pytest.raises(CatalogueError, match="at least one"):
        catalogue.change_tags("run-1", lambda t: retag(t, add=[" "]), "Ian")
    assert catalogue.read_item("run-1").properties.debrief_tags is None


def test_tags_survive_a_change_to_the_plot(catalogue: Catalogue) -> None:
    """A step rewrites the item's derived fields; the tags stay."""
    catalogue.change_tags("run-1", lambda t: retag(t, add=["Trial K"]), "Ian")
    steps = catalogue.history("run-1").head().latest
    catalogue._add_plot_feature("run-1", models.AgentRef(kind="person", name="Ian"))
    assert catalogue.history("run-1").head().latest == steps + 1
    assert catalogue.read_item("run-1").properties.debrief_tags == ["Trial K"]
