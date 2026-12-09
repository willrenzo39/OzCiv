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
