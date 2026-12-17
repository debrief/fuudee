"""Gathering each plot's results into one table (CAP-27, CAP-30): the edge cases."""

from debrief_schemas import models
from debrief_tools.across import PLOT_COLUMN, describe, gather

AGENT = models.AgentRef(kind="person", name="analyst")
STARTED = "2026-12-16T08:00:00.000Z"
DECLARATION = models.ToolDeclaration.model_validate(
    {
        "name": "lab.range",
        "version": "1.0.0",
        "title": "Range",
        "explanation": "Closest range.",
        "applies_to": ["track", "track"],
        "outputs": ["non_spatial"],
    }
)


def table(title: str, presentation: str, **columns: list) -> models.NonSpatialResult:
    return models.NonSpatialResult(
        title=title,
        presentation=presentation,
        columns=[
            models.ResultColumn(
                name=name,
                numbers=values if isinstance(values[0], float) else None,
                strings=None if isinstance(values[0], float) else values,
                unit="m" if isinstance(values[0], float) else None,
            )
            for name, values in columns.items()
        ],
    )


def run(item: str, *tables: models.NonSpatialResult, outcome: str = "contributed"):
    return models.CrossPlotRun(
        store="s",
        item=item,
        title=item.title(),
        outcome=outcome,
        content_hash="h" if outcome == "contributed" else None,
        result=models.ToolResult(non_spatial=list(tables)) if tables else None,
        reason=None if outcome == "contributed" else "It has no track BLUE.",
    )


def gathered(*runs: models.CrossPlotRun) -> models.CrossPlotResult:
    return gather(DECLARATION, list(runs), ["NELSON", "BLUE"], [], AGENT, STARTED)


def test_a_number_from_each_plot_becomes_a_row_each_in_a_table() -> None:
    result = gathered(
        run("one", table("Range", "number", Range=[1200.0])),
        run("two", table("Range", "number", Range=[800.0])),
    )
    [held] = result.tables
    assert held.table.presentation == "table"
    assert [c.name for c in held.table.columns] == [PLOT_COLUMN, "Range"]
    assert held.table.columns[0].strings == ["One", "Two"]
    assert held.table.columns[1].numbers == [1200.0, 800.0]
    assert held.table.columns[1].unit == "m"
    assert [p.item for p in held.plots] == ["one", "two"]


def test_a_graph_is_gathered_as_a_table_so_the_plot_column_cannot_be_its_x_axis() -> None:
    over_time = table("Range over time", "graph", Time=["t1", "t2"], Range=[1.0, 2.0])
    result = gathered(run("one", over_time))
    assert result.tables[0].table.presentation == "table"
    assert result.tables[0].table.columns[0].strings == ["One", "One"]


def test_a_plot_whose_table_has_other_columns_fails_and_adds_no_rows() -> None:
    result = gathered(
        run("one", table("Range", "table", Range=[1.0])),
        run("two", table("Range", "table", Bearing=[1.0])),
    )
    assert [(p.item, p.outcome) for p in result.plots] == [
        ("one", "contributed"),
        ("two", "failed"),
    ]
    assert "other columns" in result.plots[1].reason
    assert result.plots[1].content_hash is None
    assert result.tables[0].table.columns[0].strings == ["One"]


def test_a_table_with_ragged_columns_fails() -> None:
    result = gathered(run("one", table("Range", "table", Name=["a", "b"], Range=[1.0])))
    assert result.plots[0].outcome == "failed"
    assert result.tables == []


def test_tables_of_different_titles_stay_apart_and_results_are_not_kept_per_plot() -> None:
    result = gathered(
        run("one", table("Range", "table", Range=[1.0]), table("Speed", "table", Speed=[2.0])),
        run("two", outcome="skipped"),
    )
    assert [t.table.title for t in result.tables] == ["Range", "Speed"]
    assert all(p.result is None for p in result.plots)
    assert describe(result) == "Range ran on 1 of 2 plots, 1 skipped."


def varied(item: str, *values: tuple[str, float | str], rows: int = 1) -> models.CrossPlotRun:
    """A run whose plot holds these run variables (CAP-39), giving rows ranges."""
    held = run(item, table("Range", "table", Range=[float(n) for n in range(1, rows + 1)]))
    return held.model_copy(
        update={
            "variables": [
                models.RunVariable(name=n, number=v)
                if isinstance(v, float)
                else models.RunVariable(name=n, text=v)
                for n, v in values
            ]
        }
    )


def test_each_run_variable_is_a_column_after_the_plot_column() -> None:
    result = gathered(
        varied("one", ("RED speed", 4.0), ("BLUE patrol", "box"), rows=2),
        varied("two", ("RED speed", 8.0), ("BLUE patrol", "drifting")),
    )
    columns = result.tables[0].table.columns
    assert [c.name for c in columns] == [PLOT_COLUMN, "RED speed", "BLUE patrol", "Range"]
    assert columns[1].numbers == [4.0, 4.0, 8.0]
    assert columns[2].strings == ["box", "box", "drifting"]
    # The runs listed keep their variables, so a saved result says which run was which.
    assert [v.name for v in result.plots[0].variables] == ["RED speed", "BLUE patrol"]


def test_a_variable_some_plots_lack_or_hold_as_text_is_a_column_of_text() -> None:
    result = gathered(
        varied("one", ("RED speed", 4.0), ("Sea state", 3.0)),
        varied("two", ("red SPEED", "fast")),
    )
    columns = {c.name: c for c in result.tables[0].table.columns}
    assert columns["RED speed"].strings == ["4", "fast"]
    assert columns["Sea state"].strings == ["3", ""]


def test_variables_of_plots_that_did_not_contribute_add_no_column() -> None:
    skipped = varied("two", ("Sea state", 3.0)).model_copy(
        update={"outcome": "skipped", "result": None, "content_hash": None}
    )
    result = gathered(varied("one", ("RED speed", 4.0)), skipped)
    assert [c.name for c in result.tables[0].table.columns] == [PLOT_COLUMN, "RED speed", "Range"]


def test_without_variables_the_table_is_as_before() -> None:
    result = gathered(run("one", table("Range", "table", Range=[1.0])))
    assert [c.name for c in result.tables[0].table.columns] == [PLOT_COLUMN, "Range"]
