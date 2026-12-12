"""Ticket L1: `ozciv audit` writes the Grid row from the frozen grid and its metrics."""

import copy
import json
from pathlib import Path

import pandas as pd
import pytest

from ozciv.audit import DEFAULT_GRID, check_grid_metrics, grid_audit, grid_row, render, reconcile
from ozciv.fetch import Manifest
from ozciv.grid import gridfile

REPO = Path(__file__).resolve().parents[2]
METRICS = REPO / "reports" / "grid" / "28" / "metrics.json"

# Ruling 7, copied from the ticket.
EXPECTED = (
    "| 28 km | 11,329 | 0.982 | 336 of 340; the other 4 are inset regions | 230 | 187 | 2 | "
    "Australian Capital Territory 2.9×, Greater Adelaide 4.0×, Greater Brisbane 1.7×, Greater Darwin 0.9×, "
    "Greater Hobart 2.4×, Greater Melbourne 2.7×, Greater Perth 2.2×, Greater Sydney 2.6× |"
)
LINE = (
    "The frozen grid, `data/frozen/grid.v1.json`, as measured in `reports/grid/28/metrics.json`. "
    "The settings and the definitions are in the field note of 2026-12-07."
)


@pytest.fixture(scope="module")
def grid() -> dict:
    return gridfile.load(DEFAULT_GRID)


@pytest.fixture(scope="module")
def metrics() -> dict:
    return json.loads(METRICS.read_text(encoding="utf-8"))


def _render(**kwargs) -> str:
    return render(
        Manifest(()),
        [],
        reconcile(pd.DataFrame({"sa3_code": ["10102"], "has_geometry": [True]}),
                  pd.DataFrame({"sa3_code": ["10102"], "G01.Tot_P_P": [10]}), published=10),
        [],
        coverage=pd.DataFrame({"measure": [], "years": [], "regions": []}),
        **kwargs,
    )  # fmt: skip


def test_grid_row_on_the_committed_files_is_the_ticket_literal(grid, metrics):
    row = grid_row(grid, metrics)
    assert len(row) == 8
    assert all(isinstance(cell, str) for cell in row)
    assert "| " + " | ".join(row) + " |" == EXPECTED


@pytest.mark.parametrize(
    "field, change",
    [
        ("hex_width_km", lambda m: m.__setitem__("hex_width_km", m["hex_width_km"] + 1)),
        ("land_hexes", lambda m: m.__setitem__("land_hexes", m["land_hexes"] + 1)),
        ("displaced_hexes", lambda m: m.__setitem__("displaced_hexes", m["displaced_hexes"] + 1)),
        ("seated_regions", lambda m: m.__setitem__("seated_regions", m["seated_regions"] + 1)),
        ("land_threshold_pct", lambda m: m.__setitem__("land_threshold_pct", m["land_threshold_pct"] + 1)),
        ("origin", lambda m: m.__setitem__("origin", {"i": 1, "j": 2})),
    ],
)
def test_metrics_that_are_not_this_grids_fail_naming_the_field(grid, metrics, field, change):
    assert check_grid_metrics(grid, metrics) == []
    changed = copy.deepcopy(metrics)
    change(changed)
    failures = check_grid_metrics(grid, changed)
    assert len(failures) == 1
    assert field in failures[0]


def test_a_missing_metrics_file_is_a_failure_naming_the_path(grid, tmp_path):
    missing = tmp_path / "grid" / "28" / "metrics.json"
    rows, failures = grid_audit(grid, missing)
    assert rows == []
    assert failures and str(missing) in failures[0]
    assert failures == [f"grid metrics: {missing} is missing, so the Grid table has no row"]


def test_grid_audit_on_the_committed_files_passes(grid):
    rows, failures = grid_audit(grid, METRICS)
    assert failures == []
    assert "| " + " | ".join(rows[0]) + " |" == EXPECTED


def test_render_without_a_grid_table_writes_the_header_alone():
    text = _render()
    block = text[text.index("### Grid") : text.index("### Hexes")]
    assert block.splitlines() == [
        "### Grid",
        "| Hex width | Land hexes | Land overlap | Regions seated | Districts | Displaced hexes "
        "| Repair-pass changes | Enlargement by capital |",
        "|---|---|---|---|---|---|---|---|",
        "",
    ]
    assert "The frozen grid" not in text


def test_render_with_the_row_writes_it_and_the_line_under_the_table(grid, metrics):
    text = _render(grid_table=[grid_row(grid, metrics)])
    block = text[text.index("### Grid") : text.index("### Hexes")]
    assert block.splitlines()[3:] == [EXPECTED, "", LINE, ""]


# --- Ticket L7: the sort has a test, and a malformed metrics file is a failure, not a crash ---

MALFORMED = "grid metrics: {path} is malformed ({fixed}"
NO_ROW = "), so the Grid table has no row"


def _assert_one_malformed_failure(grid, path, fixed):
    rows, failures = grid_audit(grid, path)
    assert rows == []
    assert len(failures) == 1
    assert failures[0].startswith(MALFORMED.format(path=path, fixed=fixed))
    assert failures[0].endswith(NO_ROW)


def test_grid_row_sorts_the_capitals_whatever_the_files_order(grid, metrics):
    changed = copy.deepcopy(metrics)
    capitals = changed["enlargement"]["capital_city"]
    reversed_order = list(reversed(list(capitals)))
    changed["enlargement"]["capital_city"] = {name: capitals[name] for name in reversed_order}
    assert list(changed["enlargement"]["capital_city"]) != sorted(capitals)
    assert "| " + " | ".join(grid_row(grid, changed)) + " |" == EXPECTED


def _delete(*keys):
    def change(m):
        for key in keys[:-1]:
            m = m[key]
        del m[keys[-1]]

    return change


def _set(*keys, value):
    def change(m):
        for key in keys[:-1]:
            m = m[key]
        m[keys[-1]] = value

    return change


@pytest.mark.parametrize(
    "change, fixed",
    [
        pytest.param(_delete("enlargement"), "KeyError: 'enlargement'", id="no enlargement"),
        pytest.param(_delete("enlargement", "capital_city"), "KeyError: 'capital_city'", id="no capital_city"),
        pytest.param(
            _delete("enlargement", "capital_city", "Greater Sydney", "factor"),
            "KeyError: 'factor'",
            id="a capital with no factor",
        ),
        pytest.param(
            _set("enlargement", "capital_city", "Greater Sydney", "factor", value="2.6"),
            "ValueError: ",
            id="a factor in words",
        ),
        pytest.param(
            _set("enlargement", "capital_city", value=["Greater Sydney"]),
            "TypeError: ",
            id="the capitals as a list",
        ),
        pytest.param(_delete("land_iou"), "KeyError: 'land_iou'", id="no land_iou"),
        pytest.param(_set("land_iou", value="0.982"), "ValueError: ", id="land_iou in words"),
        pytest.param(_delete("districts"), "KeyError: 'districts'", id="no districts"),
        pytest.param(_delete("repair_changes"), "KeyError: 'repair_changes'", id="no repair_changes"),
        pytest.param(_set("repair_changes", value=2), "TypeError: ", id="repair_changes as a count"),
    ],
)
def test_a_metrics_file_the_row_cannot_be_made_from_is_a_failure(grid, metrics, tmp_path, change, fixed):
    changed = copy.deepcopy(metrics)
    change(changed)
    path = tmp_path / "metrics.json"
    path.write_text(json.dumps(changed), encoding="utf-8")
    _assert_one_malformed_failure(grid, path, fixed)


@pytest.mark.parametrize(
    "data, fixed",
    [
        pytest.param(b"", "JSONDecodeError: ", id="empty"),
        pytest.param(b'{"land_hexes": 11329', "JSONDecodeError: ", id="cut short"),
        pytest.param(b"\xff\xfe", "UnicodeDecodeError: ", id="not UTF-8"),
        pytest.param(b"[]", "not a JSON object", id="a list"),
        pytest.param(b"null", "not a JSON object", id="null"),
    ],
)
def test_a_metrics_file_that_is_not_a_json_object_is_a_failure(grid, tmp_path, data, fixed):
    path = tmp_path / "metrics.json"
    path.write_bytes(data)
    _assert_one_malformed_failure(grid, path, fixed)


def test_metrics_of_another_grid_still_fail_by_field_before_the_row_is_tried(grid, metrics, tmp_path):
    changed = copy.deepcopy(metrics)
    changed["land_hexes"] += 1
    del changed["enlargement"]
    path = tmp_path / "metrics.json"
    path.write_text(json.dumps(changed), encoding="utf-8")
    rows, failures = grid_audit(grid, path)
    assert rows == []
    assert len(failures) == 1
    assert "`land_hexes`" in failures[0]


# --- Ticket L8: two more malformed files are failures, and each `except` catches what it names and no more ---


@pytest.mark.parametrize(
    "change",
    [
        pytest.param(_set("land_iou", value=10**399), id="land_iou of 400 digits"),
        pytest.param(
            _set("enlargement", "capital_city", "Greater Sydney", "factor", value=10**399),
            id="a factor of 400 digits",
        ),
    ],
)
def test_a_number_too_large_for_the_row_is_a_failure(grid, metrics, tmp_path, change):
    changed = copy.deepcopy(metrics)
    change(changed)
    path = tmp_path / "metrics.json"
    path.write_text(json.dumps(changed), encoding="utf-8")
    _assert_one_malformed_failure(grid, path, "OverflowError: ")


@pytest.mark.parametrize(
    "data",
    [
        pytest.param(b"[" * 100_000, id="lists, never closed"),
        pytest.param(b'{"districts": ' + b"[" * 100_000 + b"]" * 100_000 + b"}", id="lists inside an object, closed"),
    ],
)
def test_a_metrics_file_nested_too_deep_is_a_failure(grid, tmp_path, data):
    path = tmp_path / "metrics.json"
    path.write_bytes(data)
    _assert_one_malformed_failure(grid, path, "RecursionError: ")


class _NotTheFiles(Exception):
    """An exception neither `except` of `grid_audit` names."""


def _raises(error):
    def raise_it(*args, **kwargs):
        raise error

    return raise_it


def test_a_metrics_file_that_cannot_be_read_is_a_failure(grid, monkeypatch):
    with monkeypatch.context() as patch:
        patch.setattr(Path, "read_text", _raises(PermissionError(13, "Permission denied")))
        rows, failures = grid_audit(grid, METRICS)
    assert rows == []
    assert failures == [
        f"grid metrics: {METRICS} is malformed (PermissionError: [Errno 13] Permission denied), "
        "so the Grid table has no row"
    ]


@pytest.mark.parametrize(
    "error",
    [RuntimeError("x"), KeyError("x"), TypeError("x"), OverflowError("x"), _NotTheFiles("x")],
    ids=lambda error: type(error).__name__,
)
def test_the_read_lets_any_other_exception_through(grid, monkeypatch, error):
    with monkeypatch.context() as patch:
        patch.setattr(Path, "read_text", _raises(error))
        with pytest.raises(type(error)) as caught:
            grid_audit(grid, METRICS)
    assert caught.value is error


@pytest.mark.parametrize(
    "error",
    [
        RuntimeError("x"),
        RecursionError("x"),
        OSError("x"),
        IndexError("x"),
        ZeroDivisionError("x"),
        AttributeError("x"),
        _NotTheFiles("x"),
    ],
    ids=lambda error: type(error).__name__,
)
def test_the_row_lets_any_other_exception_through(grid, monkeypatch, error):
    with monkeypatch.context() as patch:
        patch.setattr("ozciv.audit.grid_row", _raises(error))
        with pytest.raises(type(error)) as caught:
            grid_audit(grid, METRICS)
    assert caught.value is error
