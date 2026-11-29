"""Per-hex hazards and the hex each point is drawn on (PHASES 3.1e, rulings 2 and 3), on made-up inputs.

The made-up grid has five land hexes in one corner of the real lattice near Alice Springs, so its
geometry is built in EPSG:9473 metres and converted to lon/lat only where a source table needs it.
The lattice origin is `landmask.origin(0, 0, W)`, which is (0, 0). Relative to hex A1's centre:

    A1 (0, 0)   A2 (28, 0)   B1 (56, 0)   B2 (84, 0)      one row, in km
                    C (42, −24.2)                          the row below

A1, A2 and C are region WEST's hexes, B1 and B2 region EAST's; B2 is displaced. Every land hex has
its six neighbours around it as coast-ring cells. WEST's true land is all of A1, the western half of
A2, and an island three rows south with no hex of its own. EAST's true land is all of B1 and B2.
C has no true land at all. INSET is an inset region far to the north, with no hex.
"""

import geopandas as gpd
import numpy as np
import pandas as pd
import pytest
import shapely
from pyproj import Transformer
from shapely.geometry import LineString, box

from ozciv import hexes
from ozciv import hexmath as hm
from ozciv.grid import landmask

W = 28_000
WEST, EAST, INSET = "10001", "10002", "90001"
TO_METRES = Transformer.from_crs(4326, 9473, always_xy=True)
TO_LONLAT = Transformer.from_crs(9473, 4326, always_xy=True)
Q0, R0 = hm.to_hex(*TO_METRES.transform(133.25, -24.75), W)
CX, CY = hm.centre(Q0, R0, W)
"""A1's centre in metres."""

LAND_CELLS = {
    "A1": ((Q0, R0), WEST, 0),
    "A2": ((Q0 + 1, R0), WEST, 0),
    "B1": ((Q0 + 2, R0), EAST, 0),
    "B2": ((Q0 + 3, R0), EAST, 1),
    "C": ((Q0 + 1, R0 + 1), WEST, 0),
}


def grid():
    land = {cell: (region, displaced) for cell, region, displaced in LAND_CELLS.values()}
    ring = {n for c in land for n in hm.neighbours(*c) if n not in land}
    cells = sorted(set(land) | ring, key=lambda c: (c[1], c[0]))
    return {
        "hex_width_m": W,
        "origin": {"i": 0, "j": 0},
        "hexes": {
            "count": len(cells),
            "q": [c[0] for c in cells],
            "r": [c[1] for c in cells],
            "kind": [0 if c in land else 1 for c in cells],
            "region": [land[c][0] if c in land else "" for c in cells],
            "landmass": [0 if c in land else -1 for c in cells],
            "displaced": [land[c][1] if c in land else 0 for c in cells],
            "population": [0] * len(cells),
        },
        "inset_regions": [INSET],
    }


def hex_id(name):
    g = grid()["hexes"]
    return list(zip(g["q"], g["r"])).index(LAND_CELLS[name][0])


def cell_id(q, r):
    g = grid()["hexes"]
    return list(zip(g["q"], g["r"])).index((q, r))


def polygon(q, r):
    return landmask.hex_polygons(np.array([q]), np.array([r]), W, 0.0, 0.0)[0]


def at(dx_km, dy_km):
    """Metres of a point given in km from A1's centre."""
    return CX + dx_km * 1000, CY + dy_km * 1000


def lonlat(dx_km, dy_km):
    return TO_LONLAT.transform(*at(dx_km, dy_km))


def to_lonlat(geom):
    return shapely.transform(geom, lambda xy: np.column_stack(TO_LONLAT.transform(xy[:, 0], xy[:, 1])))


def regions():
    a1, a2, b1, b2 = (polygon(*LAND_CELLS[n][0]) for n in ("A1", "A2", "B1", "B2"))
    a2_west = a2.intersection(box(CX, CY - W, CX + W, CY + W))  # A2's centre is at CX + W
    island = box(*at(40, -75), *at(44, -71))
    # The inset region is far to the north, with a made-up piece inside C under the fire extent:
    # it is not true land, so it must not count.
    inset = box(*at(0, 500), *at(20, 520)).union(box(*at(38, -20), *at(46, -12)))
    return gpd.GeoDataFrame(
        {"sa3_code": [WEST, EAST, INSET]},
        geometry=[a1.union(a2_west).union(island), b1.union(b2), inset],
        crs="EPSG:9473",
    )


def segment(sid, start_km, end_km, knots, time="2000-01-01 00:00:00"):
    line = LineString([at(*start_km), at(*end_km)])
    return {"file": "SP", "SID": sid, "ISO_TIME": time, "TRACK_TYPE": "main", "BOM_WIND": knots,
            "WMO_WIND": None, "USA_WIND": None, "geometry": to_lonlat(line)}  # fmt: skip


def tracks(rows=None):
    rows = rows or [
        # S1 runs 60 km north of the row: within 100 km of every land hex (84 km from C).
        segment("S1", (-30, 60), (114, 60), 40),
        segment("S1", (-30, 60), (-60, 40), 45, time="2000-01-01 06:00:00"),  # the same storm again
        # S2 is 75 km west of A1 and 103 km from A2.
        segment("S2", (-75, -5), (-75, 5), 50, time="2001-01-01 00:00:00"),
        # S3 crosses every hex but is a tropical low.
        segment("S3", (-50, 0), (120, 0), 25, time="2002-01-01 00:00:00"),
        # S4 is 105.5 km from B1's centre but 91 km from its eastern corner.
        segment("S4", (161, 10), (161, 20), 60, time="2003-01-01 00:00:00"),
    ]
    frame = pd.DataFrame(rows)
    geometry = frame.pop("geometry")
    frame = gpd.GeoDataFrame(frame, geometry=list(geometry), crs="EPSG:4326")
    for col in ("BOM_WIND", "WMO_WIND", "USA_WIND"):
        frame[col] = pd.to_numeric(frame[col])
    return frame


def fire():
    # From 28 km west of A1's centre to B1's centre: all of A1 and A2, the western half of B1.
    burnt = box(*at(-28, -28), *at(56, 28))
    return gpd.GeoDataFrame({"FID": ["1"]}, geometry=[to_lonlat(burnt)], crs="EPSG:4326")


def tables(**override):
    t = {"b6-cyclone-tracks": tracks(), "b8-fire-extent-2019-20": fire()}
    t.update(override)
    return t


def region_values():
    return pd.DataFrame(
        {"sa3_code": [WEST, EAST], "cyclones_100km": [3, 7], "black_summer_share": [0.6, 0.25]}
    )


def hazards():
    return hexes.hex_hazards(grid(), tables(), regions(), region_values()).set_index("hex")


# --- ruling 2: per-hex hazards ---


def test_hex_hazards_has_one_row_per_land_hex_sorted_by_hex():
    out = hexes.hex_hazards(grid(), tables(), regions(), region_values())
    assert list(out.columns) == ["hex", "cyclones", "black_summer", "black_summer_drawn"]
    assert out["hex"].tolist() == sorted(hex_id(n) for n in LAND_CELLS)


def test_fire_is_measured_on_the_true_land_inside_the_hex():
    out = hazards()
    assert out.at[hex_id("A1"), "black_summer_drawn"] == pytest.approx(1.0, abs=1e-6)
    # A2 is half water and its land is all burnt: 1, not the 0.5 of the whole hex.
    assert out.at[hex_id("A2"), "black_summer_drawn"] == pytest.approx(1.0, abs=1e-6)
    assert out.at[hex_id("B1"), "black_summer_drawn"] == pytest.approx(0.5, abs=1e-6)
    assert out.at[hex_id("B2"), "black_summer_drawn"] == 0.0


def test_a_hex_with_no_true_land_has_no_fire_even_under_the_extent_and_inset_land_is_not_true_land():
    assert hazards().at[hex_id("C"), "black_summer_drawn"] == 0.0
    assert hazards().at[hex_id("C"), "black_summer"] == 0.0


def test_land_area_is_the_true_land_inside_each_land_hex():
    area = hexes.land_area(grid(), regions())
    full = hm.area(W)
    assert area.index.tolist() == sorted(hex_id(n) for n in LAND_CELLS)
    assert area[hex_id("A1")] == pytest.approx(full)
    assert area[hex_id("A2")] == pytest.approx(full / 2)
    assert area[hex_id("C")] == 0.0  # the inset piece inside it is not true land


def test_cyclones_count_distinct_storms_at_strength_within_100_km_of_the_centre():
    out = hazards()
    assert out.at[hex_id("A1"), "cyclones"] == 2  # S1 twice, S2
    assert out.at[hex_id("A2"), "cyclones"] == 1  # S2 is 103 km off
    assert out.at[hex_id("B1"), "cyclones"] == 1  # S4 only reaches a corner
    assert out.at[hex_id("C"), "cyclones"] == 1


def test_a_displaced_hex_takes_its_regions_values_and_keeps_where_it_is_drawn():
    out = hazards()
    b2 = out.loc[hex_id("B2")]
    assert b2["cyclones"] == 7
    assert b2["black_summer"] == 0.25
    assert b2["black_summer_drawn"] == 0.0


def test_every_other_hex_has_black_summer_equal_to_where_it_is_drawn():
    out = hazards().drop(index=hex_id("B2"))
    assert (out["black_summer"] == out["black_summer_drawn"]).all()


def test_a_segment_across_the_antimeridian_is_not_counted():
    line = LineString([(179.9, -24.7), (-179.9, -24.7)])
    row = {"file": "SP", "SID": "X", "ISO_TIME": "2000-01-01 00:00:00", "TRACK_TYPE": "main", "BOM_WIND": 80,
           "WMO_WIND": None, "USA_WIND": None, "geometry": line}  # fmt: skip
    frame = gpd.GeoDataFrame(pd.DataFrame([row]).drop(columns="geometry"), geometry=[line], crs="EPSG:4326")
    for col in ("BOM_WIND", "WMO_WIND", "USA_WIND"):
        frame[col] = pd.to_numeric(frame[col])
    out = hexes.hex_hazards(grid(), tables(**{"b6-cyclone-tracks": frame}), regions(), region_values())
    assert out.set_index("hex").drop(index=hex_id("B2"))["cyclones"].tolist() == [0, 0, 0, 0]


# --- ruling 3: the hex each point is drawn on ---


def point(pid, dx_km, dy_km, region, kind="mine", at_sea=False):
    lon, lat = lonlat(dx_km, dy_km)
    return {"id": pid, "kind": kind, "name": pid, "lon": lon, "lat": lat, "region": region, "outside_km": 0.0,
            "group": "", "mw": np.nan, "at_sea": at_sea}  # fmt: skip


def points(rows=None):
    rows = rows or [
        point("a1", 2, 3, WEST),
        point("a2", 22, 0, WEST),
        # In B1's cell, but its region is WEST: drawn on WEST's nearest hex, A2, 23 km away.
        point("wrong-cell", 51, 0, WEST),
        # On the island, which has no hex: WEST's nearest hex by centre is C (48.5 km).
        point("island", 42, -73, WEST),
        point("inset", 10, 510, INSET),
        point("far", 500, 0, ""),
        # At sea, in the coast-ring cell west of A1.
        point("w-ring", -27, 1, WEST, kind="wonder", at_sea=True),
        # At sea by the list, but in A1's cell: the nearest cell that is not a land hex is the one to the west.
        point("w-land", -8, 0, WEST, kind="wonder", at_sea=True),
        # At sea well beyond the grid: six rows north of A1.
        point("w-open", -3 * 28, 6 * 24.249, WEST, kind="wonder", at_sea=True),
    ]
    return pd.DataFrame(rows)


def placed():
    return hexes.point_hexes(grid(), points(), regions()).set_index("id")


def test_point_hexes_has_one_row_per_point_with_a_region_sorted_by_id():
    out = hexes.point_hexes(grid(), points(), regions())
    assert list(out.columns) == ["id", "hex", "inset", "q", "r", "cell_kind"]
    assert out["id"].tolist() == sorted(set(points()["id"]) - {"far"})


def test_a_point_is_drawn_on_the_nearest_hex_of_its_own_region():
    out = placed()
    for pid, name in {"a1": "A1", "a2": "A2", "wrong-cell": "A2", "island": "C"}.items():
        q, r = LAND_CELLS[name][0]
        assert out.loc[pid, ["hex", "q", "r", "cell_kind"]].tolist() == [hex_id(name), q, r, 0], pid
        assert not out.loc[pid, "inset"]


def test_a_point_in_an_inset_region_has_no_hex():
    row = placed().loc["inset"]
    assert row["inset"]
    assert row["hex"] == -1
    assert pd.isna(row["q"]) and pd.isna(row["r"]) and pd.isna(row["cell_kind"])


def test_a_wonder_at_sea_is_drawn_on_its_own_cell_or_the_nearest_that_is_not_a_land_hex():
    out = placed()
    west = (Q0 - 1, R0)
    assert out.loc["w-ring", ["hex", "q", "r", "cell_kind"]].tolist() == [cell_id(*west), *west, 1]
    assert out.loc["w-land", ["hex", "q", "r", "cell_kind"]].tolist() == [cell_id(*west), *west, 1]
    assert out.loc["w-open", ["hex", "q", "r", "cell_kind"]].tolist() == [-1, Q0, R0 - 6, -1]
    assert not out.loc[["w-ring", "w-land", "w-open"], "inset"].any()


def test_ties_go_to_the_lower_hex_id():
    ids = np.array([7, 3, 5])
    cx, cy = np.array([10.0, -10.0, 0.0]), np.array([0.0, 0.0, 30.0])
    assert hexes.nearest(ids, cx, cy, 0.0, 0.0) == 3


def test_a_point_whose_region_has_no_hex_and_is_not_inset_is_an_error():
    with pytest.raises(ValueError, match="99999"):
        hexes.point_hexes(grid(), points([point("lost", 0, 0, "99999")]), regions())


# --- ruling 4: the rows behind the hashes ---


def test_csv_text_sorts_rows_and_writes_values_as_the_report_does():
    frame = pd.DataFrame(
        {"id": ["b", "a"], "hex": [2, -1], "inset": [False, True], "q": pd.array([4, None], dtype="Int64"),
         "share": [0.1 + 0.2, 0.0]}  # fmt: skip
    )
    text = hexes.csv_text(frame, "id")
    assert text == "id,hex,inset,q,share\na,-1.0,true,,0.0\nb,2.0,false,4.0,0.3\n"
    assert hexes.csv_text(frame.iloc[::-1], "id") == text
