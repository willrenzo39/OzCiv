"""Land mask on made-up geometry (PHASES 2.1, rulings 5–9). No data files, no network."""

import json
import math

import numpy as np
import pytest
import shapely
from shapely.geometry import Point, box

from ozciv import hexmath as hm
from ozciv.grid import landmask as lm

W = 10.0

# Two touching regions make the "mainland", a separate square is "Tasmania", and a tiny islet
# is too small to pass the land rule.
REGIONS = [
    box(0, 0, 100, 80),
    box(100, 0, 140, 80),
    box(200, 0, 240, 40),
    box(300, 0, 304, 4),
]


@pytest.fixture(scope="module")
def land():
    return lm.true_land(REGIONS, max_vertices=8)


def test_subdivide_partitions_a_geometry_into_small_pieces():
    star = Point(0, 0).buffer(100, quad_segs=64)  # 257 vertices
    pieces = lm.subdivide(star, max_vertices=20)
    assert len(pieces) > 1
    assert all(shapely.get_num_coordinates(p) <= 20 for p in pieces)
    assert sum(p.area for p in pieces) == pytest.approx(star.area)
    assert shapely.union_all(pieces).symmetric_difference(star).area == pytest.approx(0, abs=1e-6)


def test_true_land_is_the_union_split_into_landmasses_largest_first(land):
    assert land.area == pytest.approx(sum(p.area for p in REGIONS))
    assert [round(c.area) for c in land.components] == [11200, 1600, 16]
    # every piece knows its region and its landmass
    assert sum(land.pieces_area()) == pytest.approx(land.area)
    for region, comp in [(0, 0), (1, 0), (2, 1), (3, 2)]:
        mask = land.piece_region == region
        assert mask.any()
        assert set(land.piece_landmass[mask]) == {comp}


def test_cell_land_area_is_the_true_land_inside_each_cell(land):
    cells = lm.lattice_cells(land, W, 0.0, 0.0)
    overlap = lm.overlaps(land, cells.polygons)
    per_cell = np.bincount(overlap.cell, weights=overlap.area, minlength=len(cells.q))
    for k in range(len(cells.q)):
        expected = cells.polygons[k].intersection(shapely.union_all(REGIONS)).area
        assert per_cell[k] == pytest.approx(expected, abs=1e-9)
    # a hex well inside the mainland is all land
    k = next(k for k in range(len(cells.q)) if cells.polygons[k].within(REGIONS[0]))
    assert per_cell[k] == pytest.approx(hm.area(W))


def test_pick_origin_keeps_the_highest_overlap_and_breaks_ties_by_i_plus_j_then_j():
    scores = {(i, j): 0.5 for i in range(8) for j in range(8)}
    assert lm.pick_origin(scores) == (0, 0)
    scores[(3, 4)] = scores[(4, 3)] = scores[(2, 5)] = 0.9
    assert lm.pick_origin(scores) == (4, 3)
    scores[(7, 7)] = 0.95
    assert lm.pick_origin(scores) == (7, 7)


def test_pick_threshold_is_closest_to_true_area_with_ties_towards_40():
    true_area = 1000.0
    areas = {t: 1000.0 + (t - 44) ** 2 for t in range(35, 51)}
    assert lm.pick_threshold(areas, true_area) == 44
    areas = {t: 1100.0 for t in range(35, 51)}
    assert lm.pick_threshold(areas, true_area) == 40
    areas = {t: 1100.0 for t in range(35, 51)}
    areas[38] = areas[42] = 1050.0
    assert lm.pick_threshold(areas, true_area) == 38  # equally close to 40: the lower one


def test_build_runs_origin_then_threshold_then_overrides(land):
    mask = lm.build(land, W, overrides=[])
    assert 0 <= mask.i < 8 and 0 <= mask.j < 8
    assert 35 <= mask.threshold <= 50
    x0, y0 = W / 8 * mask.i, math.sqrt(3) / 2 * W / 8 * mask.j
    assert (mask.x0, mask.y0) == pytest.approx((x0, y0))
    # every land hex passes the land rule at the chosen threshold
    land_cells = mask.kind == lm.LAND
    frac = mask.land_area[land_cells] / hm.area(W)
    assert (frac >= mask.threshold / 100).all()
    # and every cell that passes it is land
    cells = lm.lattice_cells(land, W, mask.x0, mask.y0)
    ov = lm.overlaps(land, cells.polygons)
    per_cell = np.bincount(ov.cell, weights=ov.area, minlength=len(cells.q))
    passing = {(int(q), int(r)) for q, r, a in zip(cells.q, cells.r, per_cell) if a / hm.area(W) >= mask.threshold / 100}
    assert passing == set(zip(mask.q[land_cells].tolist(), mask.r[land_cells].tolist()))


def test_cells_are_sorted_by_r_then_q_and_the_coast_ring_touches_land(land):
    mask = lm.build(land, W, overrides=[])
    keys = list(zip(mask.r.tolist(), mask.q.tolist()))
    assert keys == sorted(keys)
    land_set = {(q, r) for q, r, k in zip(mask.q, mask.r, mask.kind) if k == lm.LAND}
    ring = {(q, r) for q, r, k in zip(mask.q, mask.r, mask.kind) if k == lm.COAST}
    expected_ring = {n for c in land_set for n in hm.neighbours(*c) if n not in land_set}
    assert ring == expected_ring
    assert (mask.landmass[mask.kind == lm.COAST] == -1).all()


def test_landmass_ids_largest_first_and_only_landmasses_with_hexes(land):
    mask = lm.build(land, W, overrides=[])
    assert [m.id for m in mask.landmasses] == [0, 1]
    assert [round(m.area) for m in mask.landmasses] == [11200, 1600]
    assert set(mask.landmass[mask.kind == lm.LAND].tolist()) == {0, 1}
    # the islet owns no hex, so it is reported as unplaced
    assert [round(c.area) for c in mask.unplaced] == [16]


def test_a_hex_goes_to_the_landmass_supplying_most_of_its_land():
    # two islands split by a 1-unit channel; the cell straddling it goes to the bigger share
    regions = [box(0, 0, 50, 50), box(51, 0, 100, 50)]
    land = lm.true_land(regions, max_vertices=8)
    mask = lm.build(land, W, overrides=[])
    cells = lm.lattice_cells(land, W, mask.x0, mask.y0)
    ov = lm.overlaps(land, cells.polygons)
    key = {(int(q), int(r)): k for k, (q, r) in enumerate(zip(cells.q, cells.r))}
    for q, r, lmid, kind in zip(mask.q, mask.r, mask.landmass, mask.kind):
        if kind != lm.LAND:
            continue
        sel = ov.cell == key[(int(q), int(r))]
        by_comp = np.bincount(land.piece_landmass[ov.piece[sel]], weights=ov.area[sel], minlength=2)
        assert lmid == int(np.argmax(by_comp))


def test_forced_land_and_forced_water(land):
    base = lm.build(land, W, overrides=[])
    sea = (170.0, 20.0)  # in the channel between the mainland and "Tasmania"
    lake = (50.0, 40.0)  # deep inside the mainland
    mask = lm.build(land, W, overrides=[lm.Override(*sea, "land", "test"), lm.Override(*lake, "water", "test")])
    assert (mask.i, mask.j, mask.threshold) == (base.i, base.j, base.threshold)
    sq, sr = hm.to_hex(*sea, W, mask.x0, mask.y0)
    lq, lr = hm.to_hex(*lake, W, mask.x0, mask.y0)
    kind = {(int(q), int(r)): (int(k), int(m)) for q, r, k, m in zip(mask.q, mask.r, mask.kind, mask.landmass)}
    assert kind[(sq, sr)][0] == lm.LAND
    # a forced-land hex with no land in it takes the nearest landmass: x=170 is 30 from both, but
    # the forced hex centre decides; check against the true distances
    cx, cy = hm.centre(sq, sr, W, mask.x0, mask.y0)
    d = [land.components[c].distance(Point(cx, cy)) for c in (0, 1)]
    assert kind[(sq, sr)][1] == int(np.argmin(d))
    assert (lq, lr) not in kind or kind[(lq, lr)][0] != lm.LAND


def test_conflicting_overrides_on_one_cell_are_an_error(land):
    with pytest.raises(ValueError, match="both"):
        lm.build(land, W, overrides=[lm.Override(50, 40, "land", "a"), lm.Override(50.1, 40, "water", "b")])


def test_load_overrides_reads_points_and_enforces_the_cap(tmp_path):
    path = tmp_path / "overrides.json"
    path.write_text(json.dumps([{"lon": 133.0, "lat": -25.0, "force": "land", "reason": "test"}]))
    (ov,) = lm.load_overrides(path)
    assert ov.force == "land" and ov.reason == "test"
    assert -1_000_000 < ov.x < 1_000_000 and -3_500_000 < ov.y < -2_000_000  # central Australia in Albers
    path.write_text(json.dumps([{"lon": 133.0, "lat": -25.0, "force": "land", "reason": "x"}] * 26))
    with pytest.raises(ValueError, match="25"):
        lm.load_overrides(path)
    path.write_text(json.dumps([{"lon": 133.0, "lat": -25.0, "force": "sky", "reason": "x"}]))
    with pytest.raises(ValueError, match="force"):
        lm.load_overrides(path)


def test_the_committed_overrides_file_loads_and_every_override_has_a_reason():
    raw = json.loads(lm.OVERRIDES_PATH.read_text())
    assert isinstance(raw, list) and 1 <= len(raw) <= 25
    for item in raw:
        assert item["force"] in ("land", "water")
        assert isinstance(item["reason"], str) and item["reason"].strip()
    assert len(lm.load_overrides(lm.OVERRIDES_PATH)) == len(raw)
