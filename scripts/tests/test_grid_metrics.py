"""Metric definitions of PHASES 2.1 on made-up inputs."""

import numpy as np
import pytest
from shapely.geometry import box

from ozciv.grid import metrics as gm

W = 10.0


def test_order_kept_compares_each_axis_and_skips_close_pairs():
    city = ["c", "c", "c", None]
    # true centres: 0 west of 1 by 20; 0 and 1 within 3 north-south (skipped); 2 far north
    cx = np.array([0.0, 20.0, 10.0, 0.0])
    cy = np.array([0.0, 3.0, 50.0, 0.0])
    # seats: 0 east of 1 (order flipped), 2 still north of both; 2 shares x with 0 (counts as not kept)
    sx = np.array([30.0, 10.0, 30.0, 0.0])
    sy = np.array([0.0, 0.0, 40.0, 0.0])
    share, n = gm.order_kept(city, cx, cy, sx, sy, W)
    # pairs (0,1): x compared, flipped; y skipped. (0,2): x 0 vs 10 → seats 30 vs 30 equal, not kept;
    # y kept. (1,2): x 20 vs 10 → seats 10 vs 30 flipped; y kept. Region 3 is not in a city.
    assert n == 5
    assert share == pytest.approx(2 / 5)


def test_adjacent_within_two_counts_territory_steps():
    q = np.array([0, 1, 2, 3, 4])
    r = np.zeros(5, dtype=np.int64)
    assign = np.array([0, 1, 1, 2, 3])
    pairs = [(0, 1), (0, 2), (0, 3), (1, 3)]
    # 0–1 touch (1 step); 0–2 are three steps apart; 0–3 four steps; 1–3 two steps
    assert gm.adjacent_within_two(pairs, q, r, assign) == pytest.approx(2 / 4)


def test_touching_pairs_finds_regions_within_100_m():
    regions = [box(0, 0, 1000, 1000), box(1000, 0, 2000, 1000), box(2050, 0, 3000, 1000), box(3200, 0, 4000, 1000)]
    pieces = np.array(regions, dtype=object)
    assert gm.touching_pairs(pieces, np.arange(4)) == [(0, 1), (1, 2)]


def test_distance_summary_reports_median_and_95th_percentile():
    out = gm.distance_summary([0.0, 1.0, 2.0, 3.0, 4.0])
    assert out == {"median": 2.0, "p95": pytest.approx(3.8), "count": 5}


def test_round_floats_rounds_to_six_places_everywhere():
    assert gm.round_floats({"a": [1.23456789, {"b": 2.0000001}], "c": 3}) == {"a": [1.234568, {"b": 2.0}], "c": 3}


def test_a_split_territory_is_excused_only_when_listed_and_its_extra_pieces_touch_nobody():
    # region 0: piece {0} touches region 1; piece {3} sits alone, cut off by sea cells
    q = np.array([0, 1, 3])
    r = np.zeros(3, dtype=np.int64)
    lmass = np.zeros(3, dtype=np.int64)
    assign = np.array([0, 1, 0])
    assert gm.unexcused_splits(q, r, lmass, assign, split_by_water={0}) == []
    assert gm.unexcused_splits(q, r, lmass, assign, split_by_water=set()) == [0]
    # both pieces of region 0 touch region 1: no excuse, even if listed
    q = np.array([0, 1, 2])
    assign = np.array([0, 1, 0])
    assert gm.unexcused_splits(q, r, lmass, assign, split_by_water={0}) == [0]
