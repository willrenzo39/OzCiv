"""The export module's terrain file, on made-up inputs (PHASES 3.3e, rulings 1, 2 and acceptance 5).

The checks on the committed `terrain.v1.json` are in `test_site_files.py`.
"""

import copy

import jsonschema
import pandas as pd
import pytest

from ozciv import export

# hex 0 land, 1 sea, 2 land, 3 sea wonder, 4 inset (Christmas Island)
_HEX = {"count": 5, "kind": [0, 1, 0, 2, 3], "region": [0, -1, 1, -1, 2]}
_CODES = ["10101", "10102", "90101"]
_FRAME = pd.DataFrame({"hex": [2, 0], "terrain": [5, 0], "feature": [4, 9]})


def _doc() -> dict:
    return export.terrain_doc(_HEX, _FRAME, _CODES)


def test_land_hexes_take_terrain_and_others_minus_one():
    doc = _doc()
    assert doc == {"version": 1, "count": 5, "terrain": [0, -1, 5, -1, 2], "feature": [9, 0, 4, 0, 1]}


def test_the_four_inset_hexes_are_ruling_2s():
    assert export.INSET_TERRAIN == {"10803": (3, 5), "90101": (2, 1), "90102": (2, 0), "90104": (3, 0)}


def test_frame_and_land_hexes_must_agree():
    with pytest.raises(ValueError, match="land"):
        export.terrain_doc(_HEX, _FRAME.iloc[:1], _CODES)


def test_an_inset_without_a_ruling_stops():
    with pytest.raises(ValueError, match="10102"):
        export.terrain_doc(_HEX | {"region": [0, -1, 1, -1, 1]}, _FRAME, _CODES)


def test_the_schema_validates_the_doc():
    export.validate("terrain", _doc())


def test_an_array_one_short_fails():
    doc = _doc()
    doc["feature"] = doc["feature"][:-1]
    with pytest.raises(ValueError, match="feature"):
        export.validate("terrain", doc)


def test_a_terrain_of_6_fails():
    doc = copy.deepcopy(_doc())
    doc["terrain"][0] = 6
    with pytest.raises(jsonschema.ValidationError):
        export.validate("terrain", doc)


def test_a_feature_above_15_fails():
    doc = copy.deepcopy(_doc())
    doc["feature"][0] = 16
    with pytest.raises(jsonschema.ValidationError):
        export.validate("terrain", doc)


def test_terrain_is_a_site_file():
    assert "terrain.v1.json" in export.SITE_FILES
