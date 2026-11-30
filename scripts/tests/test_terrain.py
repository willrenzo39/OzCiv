"""Terrain class and features per land hex (PHASES 3.1f, rulings 5 to 8; DESIGN.md §4), on made-up inputs.

Every geometry here is in plain metres with the lattice origin at (0, 0), so a hex's centre is
`hexmath.centre(q, r, W)`. The forest raster of the windowed pass is written in EPSG:9473 itself,
so the move to the hexes' CRS is the identity.
"""

import numpy as np
import pandas as pd
import pytest
import rasterio
import shapely
from rasterio.transform import from_origin
from shapely.geometry import Polygon, box

from ozciv import hexmath as hm
from ozciv import terrain as t

W = 28_000.0
SQ = hm.SQRT3


def identity(x, y):
    return np.asarray(x, dtype=float), np.asarray(y, dtype=float)


# --- the measures (DESIGN.md §4.2) ---


def test_elevation_measures_use_linear_percentiles_per_hex():
    values = np.array([0, 10, 20, 30, 40, 100, 100], dtype=float)
    group = np.array([0, 0, 0, 0, 0, 2, 2])
    high, relief, mean = t.elevation_measures(values, group, 3)
    assert high[0] == pytest.approx(np.percentile([0, 10, 20, 30, 40], 95))  # 38.0
    assert relief[0] == pytest.approx(38.0 - 2.0)
    assert mean[0] == pytest.approx(20.0)
    assert np.isnan(high[1]) and np.isnan(relief[1]) and np.isnan(mean[1])  # a hex with no cell
    assert (high[2], relief[2], mean[2]) == (100.0, 0.0, 100.0)


def test_climate_codes_map_to_terrain_classes():
    codes = np.array([0, 1, 2, 3, 4, 5], dtype=float)
    np.testing.assert_array_equal(
        t.major_classes(codes), [t.TROPICAL, t.TROPICAL, t.SUBTROPICAL, t.DESERT, t.GRASSLAND, t.TEMPERATE]
    )


@pytest.mark.parametrize("bad", [6.0, -1.0, 2.5, np.nan])
def test_a_climate_code_outside_0_to_5_is_an_error(bad):
    with pytest.raises(ValueError, match="code"):
        t.major_classes(np.array([1.0, bad]))


def test_climate_counts_and_the_class_with_most_cells_ties_to_the_lower_index():
    classes = np.array([t.GRASSLAND, t.DESERT, t.GRASSLAND, t.TEMPERATE, t.SUBTROPICAL, t.TEMPERATE, t.SUBTROPICAL])
    group = np.array([0, 0, 0, 1, 1, 1, 1])
    counts = t.climate_counts(classes, group, 2)
    np.testing.assert_array_equal(counts, [[1, 2, 0, 0, 0], [0, 0, 0, 2, 2]])
    np.testing.assert_array_equal(t.climate_class(counts), [t.GRASSLAND, t.SUBTROPICAL])


def test_alpine_replaces_the_climate_class_at_1500_m_or_1200_m_south_of_40s():
    climate = np.full(5, t.TEMPERATE)
    high = np.array([1499.9, 1500.0, 1199.9, 1200.0, 1300.0])
    lat = np.array([-36.0, -36.0, -41.0, -41.0, -39.9])
    np.testing.assert_array_equal(
        t.terrain_class(climate, high, lat), [t.TEMPERATE, t.ALPINE, t.TEMPERATE, t.ALPINE, t.TEMPERATE]
    )


def test_feature_bits():
    relief = np.array([100, 199.9, 200, 499.9, 500, 900, 600, 100])
    mean = np.array([300, 300, 300, 300, 300, 300, -5.0, -4.9])
    forest = np.array([0.35, 0.3499, 0.0, 0.5, 0.0, 0.9, 0.9, 0.0])
    np.testing.assert_array_equal(
        t.feature_bits(relief, mean, forest),
        [t.FOREST, 0, t.HILLS, t.HILLS | t.FOREST, t.MOUNTAINS, t.MOUNTAINS | t.FOREST, t.SALT_LAKE, 0],
    )


def test_forest_share_is_dense_cells_over_all_cells():
    np.testing.assert_allclose(t.forest_share(np.array([0, 35, 7]), np.array([10, 100, 7])), [0.0, 0.35, 1.0])


def forest_table():
    return pd.DataFrame(
        {
            "VALUE": ["1", "2", "3", "4", "5", "6", "7"],
            "COUNT": [100, 10, 10, 10, 10, 10, 50],
            "FOR_TYPE": ["Non-forest", "Eucalypt Medium Woodland", "Eucalypt Medium Open", "Eucalypt Tall Closed",
                         "Softwood plantation", "Rainforest", "Acacia"],
            "COVER_CODE": [6, 1, 2, 3, 4, 1, 5],
        }
    )  # fmt: skip


def test_dense_forest_is_open_closed_plantation_or_rainforest_and_woodland_is_not():
    valued, dense = t.forest_lookups(forest_table())
    assert [bool(valued[v - t.INT16_MIN]) for v in (1, 2, 7, 8, -32768)] == [True, True, True, False, False]
    assert [bool(dense[v - t.INT16_MIN]) for v in range(1, 8)] == [False, False, True, True, True, True, False]


# --- which cells count for a hex (DESIGN.md §4.2) ---

#   A (0, 0)   B (1, 0)   D (2, 0)        D is displaced: it is measured at FOOT, its region's place
#       C (0, 1)
CELLS = {"A": (0, 0), "B": (1, 0), "C": (0, 1), "D": (2, 0)}
FOOT = (-200_000.0, 300_000.0)


def hexagons() -> t.Hexagons:
    q = np.array([c[0] for c in CELLS.values()])
    r = np.array([c[1] for c in CELLS.values()])
    moved = np.array([False, False, False, True])
    cx, cy = hm.centre(q.astype(float), r.astype(float), W)
    cx[3], cy[3] = FOOT
    return t.Hexagons(w=W, x0=0.0, y0=0.0, hex=np.array([10, 11, 12, 13]), q=q, r=r, moved=moved, cx=cx, cy=cy)


def test_a_cell_counts_for_the_lattice_hex_its_centre_is_in():
    h = hexagons()
    ax, ay = hm.centre(0, 0, W)
    cxx, cyy = hm.centre(0, 1, W)
    pi, g = h.members(np.array([ax + 100, cxx, ax + 5 * W]), np.array([ay, cyy, ay]))
    assert sorted(zip(pi.tolist(), g.tolist())) == [(0, 0), (1, 2)]


def test_a_displaced_hex_counts_the_cells_of_a_same_size_hexagon_at_its_regions_place():
    h = hexagons()
    dx, dy = hm.centre(2, 0, W)  # where D is drawn
    inside = W / 2 - 1  # just inside the flat side of the footprint
    outside = W / SQ + 1  # just beyond its corner
    x = np.array([dx, FOOT[0] + inside, FOOT[0], FOOT[0]])
    y = np.array([dy, FOOT[1], FOOT[1] + W / SQ - 1, FOOT[1] + outside])
    pi, g = h.members(x, y)
    assert sorted(zip(pi.tolist(), g.tolist())) == [(1, 3), (2, 3)]  # not where it is drawn


def test_a_cell_can_count_for_a_lattice_hex_and_a_displaced_hexs_footprint():
    h = hexagons()
    h.cx[3], h.cy[3] = hm.centre(0, 0, W)  # D's region lies under A
    pi, g = h.members(np.array([100.0]), np.array([0.0]))
    assert sorted(g.tolist()) == [0, 3]


def test_cells_outside_true_land_do_not_count_and_an_empty_hex_takes_the_nearest_cell():
    h = hexagons()
    ax, ay = hm.centre(0, 0, W)
    bx, by = hm.centre(1, 0, W)
    land = box(ax - 5_000, ay - 5_000, ax + 5_000, ay + 5_000)  # true land only around A's centre
    shapely.prepare(land)
    x = np.array([ax, bx, bx + 2_000, FOOT[0] + 40_000, hm.centre(0, 1, W)[0] + 10_000])
    y = np.array([ay, by, by, FOOT[1], hm.centre(0, 1, W)[1]])
    pi, g = t.cell_members(h, land, x, y)
    got = sorted(zip(g.tolist(), pi.tolist()))
    # A keeps its one cell on land. B and C have cells but none on land, so each takes the cell
    # nearest its centre. D has no cell at all and takes the nearest cell, on land or not.
    assert got == [(0, 0), (1, 1), (2, 4), (3, 3)]


def test_nearest_cell_ties_go_to_the_lower_index():
    assert t.nearest_cell(0.0, 0.0, np.array([5.0, -3.0, 3.0]), np.array([0.0, 0.0, 0.0])) == 1


def test_hexagons_of_a_grid_measure_a_displaced_hex_at_its_regions_centroid():
    import geopandas as gpd

    q, r = [0, 1, 2, 3], [0, 0, 0, 0]
    grid = {
        "hex_width_m": int(W),
        "origin": {"i": 0, "j": 0},
        "hexes": {"q": q, "r": r, "kind": [0, 0, 1, 0], "region": ["A", "B", "", "U"], "displaced": [0, 1, 0, 1]},
        "inset_regions": [],
    }
    square = box(100_000, 100_000, 140_000, 140_000)
    # A U shape whose centroid falls in its gap, so its representative point is used.
    u = Polygon([(0, 0), (90, 0), (90, 90), (60, 90), (60, 30), (30, 30), (30, 90), (0, 90)])
    u = shapely.affinity.scale(u, 1000, 1000, origin=(0, 0))
    regions = gpd.GeoDataFrame({"sa3_code": ["A", "B", "U"]}, geometry=[square, square, u], crs="EPSG:9473")
    h = t.Hexagons.of(grid, regions)
    assert h.hex.tolist() == [0, 1, 3]  # land hexes only
    assert h.moved.tolist() == [False, True, True]
    assert (h.cx[0], h.cy[0]) == pytest.approx(hm.centre(0, 0, W))
    assert (h.cx[1], h.cy[1]) == pytest.approx((120_000, 120_000))
    rep = u.representative_point()
    assert not u.contains(u.centroid)
    assert (h.cx[2], h.cy[2]) == pytest.approx((rep.x, rep.y))


# --- the forest raster, read in windows (rulings 6 and 7) ---


def write_forest(path, values: np.ndarray, west: float, north: float, step: float = 1_000.0):
    with rasterio.open(
        path, "w", driver="GTiff", width=values.shape[1], height=values.shape[0], count=1,
        dtype="int16", nodata=-32768, crs="EPSG:9473", transform=from_origin(west, north, step, step),
    ) as ds:  # fmt: skip
        ds.write(values.astype(np.int16), 1)


def test_count_window_counts_dense_and_valued_cells_whose_centres_are_on_land_per_hex():
    h = hexagons()
    valued, dense = t.forest_lookups(forest_table())
    # A 3-by-3 window of 1 km cells centred on A's centre.
    transform = from_origin(-1_500.0, 1_500.0, 1_000.0, 1_000.0)
    values = np.array([[3, 3, 2], [1, 6, 8], [-32768, 4, 5]], dtype=np.int16)
    inside = np.ones((3, 3), dtype=bool)
    inside[0, 0] = False  # one dense cell off true land
    dense_n, total_n = t.count_window(values, inside, transform, valued, dense, h, identity)
    # Counted: 3, 2, 1, 6, 4, 5 (8 is not in the table, −32768 has no value).
    assert total_n.tolist() == [6, 0, 0, 0]
    assert dense_n.tolist() == [4, 0, 0, 0]  # 3, 6, 4, 5


def test_the_windowed_pass_marks_a_cell_only_when_its_centre_is_on_land(tmp_path):
    h = hexagons()
    valued, dense = t.forest_lookups(forest_table())
    path = tmp_path / "f.tif"
    values = np.full((10, 10), 3, dtype=np.int16)  # every cell dense
    write_forest(path, values, west=-5_000.0, north=5_000.0)
    # Land covers x < 0.4 km: the column of cells centred at x = 0.5 km is touched but its centre is off land.
    land = np.array([box(-5_000, -5_000, 400, 5_000)], dtype=object)
    for rows in (3, 10):  # the window size does not change the counts
        dense_n, total_n = t.forest_counts(path, valued, dense, land, h, identity, rows_per_window=rows)
        assert total_n[0] == 50  # columns centred at −4.5 … −0.5 km, ten rows, all inside A
        assert dense_n[0] == total_n[0]
        assert total_n[1:].tolist() == [0, 0, 0]


def test_a_hex_with_no_forest_cell_takes_the_nearest_valued_cell(tmp_path):
    valued, dense = t.forest_lookups(forest_table())
    path = tmp_path / "f.tif"
    values = np.full((20, 20), -32768, dtype=np.int16)
    values[2, 17] = 1  # not dense, farther
    values[15, 4] = 6  # rainforest, nearer to the point (−5.5 km, −5.5 km)
    write_forest(path, values, west=-10_000.0, north=10_000.0)
    assert t.forest_nearest(path, valued, dense, -5_500.0, -5_500.0, identity, identity) is True
    assert t.forest_nearest(path, valued, dense, 7_500.0, 7_500.0, identity, identity) is False


# --- the cache (ruling 7) ---


def test_the_cache_name_changes_with_each_of_its_four_inputs(tmp_path):
    base = t.forest_cache_path(tmp_path, "a" * 64, "b" * 64, "c" * 64, 1)
    others = [
        t.forest_cache_path(tmp_path, "d" * 64, "b" * 64, "c" * 64, 1),
        t.forest_cache_path(tmp_path, "a" * 64, "d" * 64, "c" * 64, 1),
        t.forest_cache_path(tmp_path, "a" * 64, "b" * 64, "d" * 64, 1),
        t.forest_cache_path(tmp_path, "a" * 64, "b" * 64, "c" * 64, 2),
    ]
    assert len({base, *others}) == 5
    assert base.parent == tmp_path


def test_counts_are_computed_once_then_read_from_the_cache(tmp_path):
    path = tmp_path / "terrain" / "counts.csv"
    calls = []

    def compute():
        calls.append(1)
        return np.array([3, 0]), np.array([10, 4])

    first = t.cached_forest_counts(path, np.array([5, 9]), compute)
    second = t.cached_forest_counts(path, np.array([5, 9]), compute)
    assert calls == [1]
    assert first[2] is False and second[2] is True
    for a, b in zip(first[:2], second[:2], strict=True):
        np.testing.assert_array_equal(a, b)


def test_a_cache_for_other_hexes_is_an_error(tmp_path):
    path = tmp_path / "counts.csv"
    t.cached_forest_counts(path, np.array([5, 9]), lambda: (np.array([3, 0]), np.array([10, 4])))
    with pytest.raises(ValueError, match="cache"):
        t.cached_forest_counts(path, np.array([5, 8]), lambda: (np.array([0, 0]), np.array([1, 1])))


def test_assemble_gives_one_row_per_hex_with_the_ruled_columns():
    frame = t.assemble(
        hex_ids=np.array([7, 3]),
        elevation=(np.array([1600.0, 100.0]), np.array([600.0, 50.0]), np.array([900.0, -10.0])),
        climate=np.array([[0, 0, 0, 0, 9], [5, 1, 0, 0, 0]]),
        forest=(np.array([40, 0]), np.array([100, 10])),
        lat=np.array([-36.4, -28.4]),
    )
    assert list(frame.columns) == t.COLUMNS
    assert frame["hex"].tolist() == [3, 7]
    assert frame["terrain"].tolist() == [t.DESERT, t.ALPINE]
    assert frame["feature"].tolist() == [t.SALT_LAKE, t.MOUNTAINS | t.FOREST]
    assert frame["cells_temperate"].tolist() == [0, 9]
