"""Hex maths: pointy-top axial lattice, q to the east and r to the south (PHASES 2.1, ruling 4)."""

import math
import random

import pytest

from ozciv import hexmath as hm

W = 40_000.0
X0, Y0 = 12_345.0, -6_789.0


def _sample(n=500, seed=7):
    rng = random.Random(seed)
    return [(rng.randint(-200, 200), rng.randint(-200, 200)) for _ in range(n)]


def test_centre_follows_ruling_4():
    assert hm.centre(0, 0, W, X0, Y0) == (X0, Y0)
    x, y = hm.centre(2, 1, W, X0, Y0)
    assert x == pytest.approx(X0 + W * 2.5)
    assert y == pytest.approx(Y0 - W * math.sqrt(3) / 2)


def test_q_grows_east_and_r_grows_south():
    x0, y0 = hm.centre(0, 0, W)
    xq, _ = hm.centre(1, 0, W)
    _, yr = hm.centre(0, 1, W)
    assert xq > x0
    assert yr < y0


def test_centre_and_to_hex_round_trip():
    for q, r in _sample():
        x, y = hm.centre(q, r, W, X0, Y0)
        assert hm.to_hex(x, y, W, X0, Y0) == (q, r)


def test_points_inside_the_inner_circle_land_in_their_hex():
    rng = random.Random(11)
    for q, r in _sample(300):
        cx, cy = hm.centre(q, r, W, X0, Y0)
        angle = rng.uniform(0, 2 * math.pi)
        radius = rng.uniform(0, W / 2 * 0.999)
        x, y = cx + radius * math.cos(angle), cy + radius * math.sin(angle)
        assert hm.to_hex(x, y, W, X0, Y0) == (q, r)


def test_to_hex_works_on_arrays():
    import numpy as np

    cells = _sample(50)
    q = np.array([c[0] for c in cells])
    r = np.array([c[1] for c in cells])
    x, y = hm.centre(q, r, W, X0, Y0)
    qq, rr = hm.to_hex(x, y, W, X0, Y0)
    assert (qq == q).all() and (rr == r).all()


def test_every_neighbour_is_one_hex_width_away():
    for q, r in _sample(100):
        cx, cy = hm.centre(q, r, W)
        nbrs = hm.neighbours(q, r)
        assert len(set(nbrs)) == 6
        for nq, nr in nbrs:
            nx, ny = hm.centre(nq, nr, W)
            assert math.hypot(nx - cx, ny - cy) == pytest.approx(W)
            assert hm.distance((q, r), (nq, nr)) == 1


def test_neighbour_directions_go_counter_clockwise_from_east():
    angles = []
    for dq, dr in hm.DIRECTIONS:
        x, y = hm.centre(dq, dr, W)
        angles.append(round(math.degrees(math.atan2(y, x)) % 360))
    assert angles == [0, 60, 120, 180, 240, 300]


def test_distance_counts_hex_steps():
    assert hm.distance((0, 0), (0, 0)) == 0
    assert hm.distance((0, 0), (3, 0)) == 3
    assert hm.distance((0, 0), (2, -4)) == 4
    assert hm.distance((-1, 2), (2, -1)) == 3
    for a in _sample(50, seed=3):
        for b in _sample(5, seed=4):
            assert hm.distance(a, b) == hm.distance(b, a)


def test_corners_are_on_the_circumcircle_and_the_area_matches():
    for q, r in _sample(50):
        cx, cy = hm.centre(q, r, W, X0, Y0)
        pts = hm.corners(q, r, W, X0, Y0)
        assert len(pts) == 6
        for x, y in pts:
            assert math.hypot(x - cx, y - cy) == pytest.approx(W / math.sqrt(3))
        # shoelace: counter-clockwise ring, area 0.866 W²
        area = sum(pts[k][0] * pts[(k + 1) % 6][1] - pts[(k + 1) % 6][0] * pts[k][1] for k in range(6)) / 2
        assert area == pytest.approx(hm.area(W))
    assert hm.area(W) == pytest.approx(0.8660254 * W * W)


def test_a_hex_and_its_neighbour_share_the_same_edge():
    for q, r in _sample(50):
        for k, (dq, dr) in enumerate(hm.DIRECTIONS):
            a = hm.edge(q, r, k, W, X0, Y0)
            b = hm.edge(q + dq, r + dr, (k + 3) % 6, W, X0, Y0)
            assert a[0] == pytest.approx(b[1])
            assert a[1] == pytest.approx(b[0])


def test_edge_mask_sets_a_bit_for_each_neighbour_that_differs():
    owner = {(0, 0): "a", (1, 0): "a", (0, 1): "b"}
    mask = hm.edge_mask(0, 0, lambda q, r: owner.get((q, r)) != "a")
    # east (bit 0) is the same region; south-east (bit 5) differs; the other four are empty
    assert mask == 0b111110
    assert hm.edge_mask(0, 0, lambda q, r: False) == 0
