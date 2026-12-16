"""Importing a folder of simulation runs, one plot per REP file (EXT-01)."""

from pathlib import Path

import pytest

from debrief_io.__main__ import main
from debrief_io.importer import free_item_id
from debrief_io.runs import already_imported, import_runs, run_files, runs_summary
from debrief_stac import Catalogue


def run_rep(n: int, title: bool = True) -> str:
    head = f";; ASSET Build version:4-August-2006 13:34\n;;TITLE: Run {n:02d}, target at {n} kn\n"
    return (head if title else "") + (
        f"951212 050000.000 NELSON @C 50 20 00.00 N 004 07 00.00 W 090.0 {n}.0 0\n"
        f"951212 050100.000 NELSON @C 50 20 00.00 N 004 0{6 - n % 5} 00.00 W 090.0 {n}.0 0\n"
    )


@pytest.fixture
def runs(tmp_path: Path) -> tuple[Catalogue, Path]:
    catalogue = Catalogue.create(tmp_path / "cat", "trial", "Trial", "Test")
    folder = tmp_path / "runs"
    folder.mkdir()
    for n in (1, 2, 3):
        (folder / f"run-{n:02d}.rep").write_text(run_rep(n))
    (folder / "notes.txt").write_text("not a run")
    (folder / "sub").mkdir()
    (folder / "sub" / "run-99.rep").write_text(run_rep(9))
    return catalogue, folder


def test_run_files_are_the_folders_rep_files_by_name(runs) -> None:
    _, folder = runs
    (folder / "RUN-00.REP").write_text(run_rep(4))
    assert [p.name for p in run_files(folder)] == [
        "RUN-00.REP",
        "run-01.rep",
        "run-02.rep",
        "run-03.rep",
    ]


def test_each_run_is_a_plot_titled_by_its_title_line(runs) -> None:
    catalogue, folder = runs
    seen = []
    (folder / "run-02.rep").write_text(";;MODE: DR\n" + run_rep(2))
    report = import_runs(catalogue, folder, progress=lambda n, of, name: seen.append((n, of, name)))
    assert report.imported == [
        ("run-01.rep", "run-01"),
        ("run-02.rep", "run-02"),
        ("run-03.rep", "run-03"),
    ]
    assert seen == [(1, 3, "run-01.rep"), (2, 3, "run-02.rep"), (3, 3, "run-03.rep")]
    assert catalogue.read_item("run-02").properties.title == "Run 02, target at 2 kn"

    def mode(item: str) -> str | None:
        plot = catalogue.read_plot(item)
        return next(
            f for f in plot.features if f.properties.kind == "track"
        ).properties.plotting_mode

    # Each run as its ;;MODE: line says; without one, over the ground (no mode recorded).
    assert mode("run-02") == "dr"
    assert mode("run-01") in (None, "otg")
    assert report.summary() == "Imported 3 runs."


def test_importing_again_takes_only_new_runs(runs) -> None:
    catalogue, folder = runs
    import_runs(catalogue, folder)
    # The same run under a new name is still the same run: it is matched by its contents.
    (folder / "copy-of-run-01.rep").write_text(run_rep(1))
    (folder / "run-04.rep").write_text(run_rep(4))
    report = import_runs(catalogue, folder)
    assert report.imported == [("run-04.rep", "run-04")]
    assert sorted(name for name, _ in report.already) == [
        "copy-of-run-01.rep",
        "run-01.rep",
        "run-02.rep",
        "run-03.rep",
    ]
    assert dict(report.already)["copy-of-run-01.rep"] == "run-01"
    assert report.summary() == "Imported 1 run. 4 runs were already in the catalogue."


def test_a_bad_file_is_listed_and_the_rest_go_on(runs) -> None:
    catalogue, folder = runs
    (folder / "run-02.rep").write_text(";; nothing here\ngarbage\n")
    report = import_runs(catalogue, folder)
    assert [name for name, _ in report.imported] == ["run-01.rep", "run-03.rep"]
    ((name, why),) = report.failed
    assert name == "run-02.rep" and "no tracks could be read" in why
    assert "run-02" not in catalogue.item_ids()
    assert report.summary() == "Imported 2 runs. 1 file could not be imported."


def test_stopping_lists_the_runs_not_reached(runs) -> None:
    catalogue, folder = runs
    asked = iter([False, True])
    report = import_runs(catalogue, folder, stop=lambda: next(asked))
    assert report.imported == [("run-01.rep", "run-01")]
    assert report.not_reached == ["run-02.rep", "run-03.rep"]
    assert report.summary() == "Imported 1 run. Stopped before 2 runs."
    # Importing again carries on where it stopped.
    assert [n for n, _ in import_runs(catalogue, folder).imported] == ["run-02.rep", "run-03.rep"]


def test_a_run_without_a_title_line_is_named_after_its_file(runs) -> None:
    catalogue, folder = runs
    (folder / "run-07.rep").write_text(run_rep(7, title=False))
    import_runs(catalogue, folder)
    assert catalogue.read_item("run-07").properties.title == "run-07"


def test_already_imported_matches_contents(runs) -> None:
    catalogue, folder = runs
    import_runs(catalogue, folder)
    assert already_imported(catalogue, [run_rep(2).encode(), b"new"]) == ["run-02", None]


def test_free_item_id() -> None:
    assert free_item_id("Run 07 (fast).rep", []) == "Run-07-fast"
    assert free_item_id("run-07.rep", ["run-07", "run-07-2"]) == "run-07-3"
    assert free_item_id("....rep", []) == "plot"


def test_runs_summary_counts() -> None:
    assert runs_summary(0, 3, 0, 0) == "Imported 0 runs. 3 runs were already in the catalogue."
    assert runs_summary(1, 1, 1, 1) == (
        "Imported 1 run. 1 run was already in the catalogue. 1 file could not be imported. "
        "Stopped before 1 run."
    )


def test_command_line(runs, capsys) -> None:
    catalogue, folder = runs
    assert main(["import-runs", str(folder), "--catalogue", str(folder.parent / "cat")]) == 0
    track = next(f for f in catalogue.read_plot("run-01").features if f.properties.kind == "track")
    assert track.properties.plotting_mode in (None, "otg")
    out = capsys.readouterr().out
    assert "Importing 2 of 3: run-02.rep" in out
    assert out.strip().endswith("Imported 3 runs.")
    (folder / "run-04.rep").write_text("garbage\n")
    assert main(["import-runs", str(folder), "--catalogue", str(folder.parent / "cat")]) == 1
    captured = capsys.readouterr()
    assert "run-04.rep could not be imported" in captured.err
    assert captured.out.strip().endswith(
        "Imported 0 runs. 3 runs were already in the catalogue. 1 file could not be imported."
    )
