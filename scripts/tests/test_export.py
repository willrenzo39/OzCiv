"""The export module's functions, on made-up inputs (PHASES 3.3b, acceptance 9 and 11).

The checks on the committed site files are in `test_site_files.py`.
"""

import json
import math
from pathlib import Path

import jsonschema
import pytest

from ozciv import export, hexes

REPO = Path(__file__).resolve().parents[2]


# --- how a number is written ---


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        (3, 3),
        (3.0, 3),
        (1_234_567.0, 1_234_567),
        (2.5, 2.5),
        (0.123456789, 0.123457),
        (1_234_567.8, 1_234_570),
        (float("nan"), None),
        (None, None),
        (True, True),
        (False, False),
    ],
)
def test_number(value, expected):
    got = export.number(value)
    assert got == expected and type(got) is type(expected)


def test_number_handles_numpy_values():
    import numpy as np

    assert type(export.number(np.int64(4))) is int
    assert export.number(np.float64(678.9637)) == 678.964
    assert export.number(np.bool_(True)) is True


# --- schemas and writing (acceptance 9) ---


def _hexes_doc() -> dict:
    return {
        "version": 1,
        "widthKm": 28,
        "count": 1,
        "q": [0],
        "r": [0],
        "kind": [0],
        "region": [0],
        "landmass": [0],
        "pop": [10],
        "displaced": [0],
        "hazard": {"cyclones": [0], "blackSummer": [0]},
    }


def _points_doc() -> dict:
    return {
        "version": 1,
        "count": 1,
        "points": [{"id": "power-1", "kind": "power_station", "name": "A", "hex": 0, "region": "10102", "group": "wind", "mw": 5}],
    }


def _map_doc() -> dict:
    return {
        "version": 1,
        "hexAreaKm2": 678.96,
        "landmasses": ["Mainland"],
        "cities": [
            {
                "id": "a",
                "name": "A",
                "shortName": "A",
                "regions": ["10102"],
                "hexes": 1,
                "trueAreaHexes": 0.5,
                "factor": 2,
                "enlarged": True,
                "population": 10,
            }
        ],
        "insets": [{"region": "90101", "hex": 1, "shortName": "X", "truly": "truly far"}],
    }


DOCS = {"hexes": _hexes_doc, "points": _points_doc, "map": _map_doc}


@pytest.mark.parametrize("name", list(DOCS))
def test_a_made_up_document_validates(name):
    export.validate(name, DOCS[name]())


@pytest.mark.parametrize(
    ("name", "spoil"),
    [
        ("hexes", lambda d: d.update(terrain=[0])),
        ("hexes", lambda d: d["hazard"].update(drawn=[0])),
        ("points", lambda d: d["points"][0].update(colour="red")),
        ("map", lambda d: d["cities"][0].update(capital=True)),
        ("map", lambda d: d["insets"][0].update(lon=1.0)),
    ],
)
def test_an_extra_key_fails(name, spoil):
    doc = DOCS[name]()
    spoil(doc)
    with pytest.raises(jsonschema.ValidationError):
        export.validate(name, doc)


@pytest.mark.parametrize(
    ("name", "spoil"),
    [
        ("hexes", lambda d: d.pop("pop")),
        ("hexes", lambda d: d["hazard"].pop("blackSummer")),
        ("points", lambda d: d.pop("points")),
        ("map", lambda d: d.pop("landmasses")),
        ("map", lambda d: d["cities"][0].pop("regions")),
    ],
)
def test_a_missing_array_fails(name, spoil):
    doc = DOCS[name]()
    spoil(doc)
    with pytest.raises(jsonschema.ValidationError):
        export.validate(name, doc)


def test_a_point_kind_must_be_known():
    doc = _points_doc()
    doc["points"][0]["kind"] = "airport"
    with pytest.raises(jsonschema.ValidationError):
        export.validate("points", doc)


def test_an_array_of_the_wrong_length_fails():
    doc = _hexes_doc()
    doc["pop"] = [10, 20]
    with pytest.raises(ValueError, match="pop"):
        export.validate("hexes", doc)


def test_write_refuses_a_nan_and_writes_nothing(tmp_path):
    doc = _points_doc()
    doc["points"][0]["mw"] = math.nan
    path = tmp_path / "points.v1.json"
    with pytest.raises(ValueError):
        export.write(path, doc)
    assert not path.exists()


def test_write_validates_before_writing(tmp_path):
    doc = _map_doc()
    doc["extra"] = 1
    path = tmp_path / "map.v1.json"
    with pytest.raises(jsonschema.ValidationError):
        export.write(path, doc)
    assert not path.exists()


def test_write_writes_sorted_compact_utf8_and_one_newline(tmp_path):
    doc = _map_doc()
    doc["insets"][0]["truly"] = "truly 1,500 km north-west — of the mainland"
    path = tmp_path / "map.v1.json"
    export.write(path, doc)
    data = path.read_bytes()
    assert data.endswith(b"}\n") and not data.endswith(b"\n\n")
    assert data.startswith(b'{"cities":[{"enlarged":true,')
    assert "—".encode() in data
    assert b": " not in data and b", " not in data.replace(b"1,500", b"")
    assert json.loads(data) == doc


# --- the inset rules (acceptance 11) ---


def _grid(cells: list[tuple[int, int]]) -> dict:
    return {"hexes": {"q": [q for q, _ in cells], "r": [r for _, r in cells]}}


GRID = _grid([(0, 0), (1, 0), (0, 1)])


def test_insets_clear_of_the_grid_pass():
    export.check_insets(GRID, {"90101": (10, 0), "90102": (-10, 0)}, [(20, 20)])


def test_an_inset_on_a_grid_cell_stops_the_build():
    with pytest.raises(ValueError, match="90101"):
        export.check_insets(GRID, {"90101": (1, 0)}, [])


def test_an_inset_three_steps_from_the_grid_stops_the_build():
    # (4, 0) is 3 steps from (1, 0); (5, 0) is 4.
    export.check_insets(GRID, {"90101": (5, 0)}, [])
    with pytest.raises(ValueError, match="90101"):
        export.check_insets(GRID, {"90101": (4, 0)}, [])


def test_two_insets_three_steps_apart_stop_the_build():
    export.check_insets(GRID, {"90101": (20, 0), "90102": (24, 0)}, [])
    with pytest.raises(ValueError, match="90101.*90102|90102.*90101"):
        export.check_insets(GRID, {"90101": (20, 0), "90102": (23, 0)}, [])


def test_an_inset_on_a_sea_wonders_cell_stops_the_build():
    with pytest.raises(ValueError, match="sea wonder"):
        export.check_insets(GRID, {"90101": (20, 0)}, [(20, 0)])


def test_an_insets_cell_is_found_in_epsg_9473_with_the_grids_origin():
    grid = json.loads((REPO / "data" / "frozen" / "grid.v1.json").read_text(encoding="utf-8"))
    lattice = hexes.Lattice.of(grid)
    assert export.inset_cell(152.606, -34.537, lattice) == (-14, 162)  # Lord Howe Island, ruling 4


# --- the site shows what the audit wrote (ruling 2) ---


def test_the_region_table_must_match_the_committed_one(tmp_path):
    path = tmp_path / "region_metrics.csv"
    path.write_bytes(b"code,population\n10102,1.0\n")
    assert export.check_region_table("code,population\n10102,1.0\n", path) == []
    failures = export.check_region_table("code,population\n10102,2.0\n", path)
    assert len(failures) == 1 and "run `ozciv audit` and commit its reports first" in failures[0]


def test_build_writes_no_file_when_the_region_table_differs(tmp_path):
    committed = tmp_path / "region_metrics.csv"
    committed.write_bytes(b"code,population\n10102,1.0\n")
    inputs = export.Inputs({}, None, None, None, {}, None, None, "code,population\n10102,2.0\n")  # type: ignore[arg-type]
    out = tmp_path / "out"
    failures = export.build_from(inputs, out, report_table=committed)
    assert failures and "ozciv audit" in failures[0]
    assert not out.exists()
