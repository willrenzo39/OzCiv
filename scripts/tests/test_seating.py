"""Seating on made-up geometry (PHASES 2.1, rulings 10–15). No data files, no network."""

import itertools
import random

import numpy as np
import pytest
from shapely.geometry import Polygon, box

from ozciv.grid import seating as st
from ozciv.grid.inputs import PopulationGrid

W = 10.0


# ── population-weighted centres (ruling 10) ────────────────────────────────────────────────


def test_population_centre_is_the_weighted_mean_of_grid_cells_inside_the_region():
    regions = [box(0, 0, 10, 10), box(10, 0, 20, 10)]
    grid = PopulationGrid(np.array([1.0, 3.0, 15.0]), np.array([1.0, 5.0, 5.0]), np.array([1.0, 3.0, 7.0]))
    pts = st.assign_points(regions, grid)
    assert pts.tolist() == [0, 0, 1]
    cx, cy = st.population_centres(regions, grid, pts)
    assert (cx[0], cy[0]) == pytest.approx(((1 * 1 + 3 * 3) / 4, (1 * 1 + 3 * 5) / 4))
    assert (cx[1], cy[1]) == pytest.approx((15.0, 5.0))


def test_a_region_with_no_grid_population_uses_its_centroid_or_a_point_inside():
    square = box(0, 0, 10, 10)
    # a thin U shape whose centroid falls in the gap, outside the polygon
    u_shape = Polygon([(20, 0), (50, 0), (50, 30), (45, 30), (45, 5), (25, 5), (25, 30), (20, 30)])
    assert not u_shape.contains(u_shape.centroid)
    grid = PopulationGrid(np.array([]), np.array([]), np.array([]))
    pts = st.assign_points([square, u_shape], grid)
    cx, cy = st.population_centres([square, u_shape], grid, pts)
    assert (cx[0], cy[0]) == pytest.approx((5.0, 5.0))
    rep = u_shape.representative_point()
    assert (cx[1], cy[1]) == pytest.approx((rep.x, rep.y))


def test_a_grid_cell_centre_on_a_shared_border_counts_for_the_lower_code():
    regions = [box(0, 0, 10, 10), box(10, 0, 20, 10)]
    grid = PopulationGrid(np.array([10.0, 30.0]), np.array([5.0, 5.0]), np.array([2.0, 1.0]))
    assert st.assign_points(regions, grid).tolist() == [0, -1]


# ── cost and candidates (ruling 10; PLAN §5.4) ─────────────────────────────────────────────


def test_cost_terms_follow_plan_5_4():
    weights = st.parse_weights(st.COST_WEIGHTS)
    # a hex wholly inside its region costs nothing
    assert st.cost(a=5.0, land=5.0, d=0.0, dc=0.0, w=W, weights=weights) == 0
    c = st.cost(a=2.0, land=8.0, d=15.0, dc=30.0, w=W, weights=weights)
    assert c == pytest.approx((1 - 2 / 8) + (15 / 10) ** 2 + 0.0005 * (30 / 10) ** 2)
    # a forced-land hex has no true land: the first term is 1
    assert st.cost(a=0.0, land=0.0, d=0.0, dc=0.0, w=W, weights=weights) == pytest.approx(1.0)


def test_weights_are_kept_as_decimal_strings():
    assert st.COST_WEIGHTS == {"overlap": "1", "distance": "1", "centre": "0.0005"}


def test_a_region_is_offered_a_hex_within_eight_hex_widths_of_its_centre():
    centres_x = np.array([0.0, 0.0])
    centres_y = np.array([0.0, 0.0])
    near = box(79, -1, 81, 1)  # 79 from the centre: offered
    far = box(81, -1, 83, 1)  # 81 from the centre: not offered
    pairs = st.offered(centres_x, centres_y, [near, far], W)
    assert sorted(set(pairs.region.tolist())) == [0]
    assert pairs.distance.min() == pytest.approx(79.0)


def test_integer_cost_scales_and_adds_the_rank_tie_break():
    cost = np.array([0.0, 0.123456, 1.5])
    region = np.array([2, 0, 1])
    k = 10 * 3 + 1
    out = st.integer_costs(cost, region, n_land=10, n_regions=3)
    assert out.tolist() == [0 * k + 2, 1235 * k + 0, 15000 * k + 1]
    assert out.dtype == np.int64


# ── the solve (ruling 11) ──────────────────────────────────────────────────────────────────


def _brute_force(n_hex, n_reg, cost):
    best = None
    for assign in itertools.product(range(n_reg), repeat=n_hex):
        if set(assign) != set(range(n_reg)):
            continue
        total = sum(cost[h][r] for h, r in enumerate(assign))
        if best is None or total < best:
            best = total
    return best


@pytest.mark.parametrize("seed", range(6))
def test_solve_finds_the_cheapest_assignment_that_seats_every_region(seed):
    rng = random.Random(seed)
    n_hex, n_reg = 6, 3
    cost = [[rng.randint(0, 9) for _ in range(n_reg)] for _ in range(n_hex)]
    # make one region expensive everywhere so a greedy assignment would leave it empty
    for h in range(n_hex):
        cost[h][2] += 20
    hexes = np.repeat(np.arange(n_hex), n_reg)
    regions = np.tile(np.arange(n_reg), n_hex)
    icost = np.array([cost[h][r] for h, r in zip(hexes, regions)], dtype=np.int64)
    assign = st.solve(n_hex, n_reg, hexes, regions, icost)
    assert set(assign.tolist()) == {0, 1, 2}
    assert sum(cost[h][assign[h]] for h in range(n_hex)) == _brute_force(n_hex, n_reg, cost)


def test_solve_does_not_depend_on_the_order_of_the_input_rows():
    rng = random.Random(42)
    n_hex, n_reg = 30, 8
    rows = [(h, r, rng.randint(0, 5)) for h in range(n_hex) for r in range(n_reg) if rng.random() < 0.6 or r == h % n_reg]
    hexes, regions, cost = (np.array(c, dtype=np.int64) for c in zip(*rows))
    first = st.solve(n_hex, n_reg, hexes, regions, cost)
    for _ in range(5):
        perm = np.array(rng.sample(range(len(rows)), len(rows)))
        again = st.solve(n_hex, n_reg, hexes[perm], regions[perm], cost[perm])
        assert again.tolist() == first.tolist()


def test_a_region_with_no_candidate_hex_is_an_error_that_names_it():
    hexes = np.array([0, 1])
    regions = np.array([0, 0])
    with pytest.raises(st.SeatingError, match="11702"):
        st.solve(2, 2, hexes, regions, np.array([1, 1]), codes=["10102", "11702"])


# ── seat hex (ruling 12) ───────────────────────────────────────────────────────────────────


def test_seat_hex_is_the_territory_hex_nearest_the_population_centre_ties_lowest_id():
    hx = np.array([0.0, 10.0, 20.0, 0.0])
    hy = np.array([0.0, 0.0, 0.0, 50.0])
    assign = np.array([0, 0, 1, 1])
    seat = st.seat_hexes(assign, hx, hy, np.array([9.0, 5.0]), np.array([0.0, 0.0]), n_regions=2)
    assert seat.tolist() == [1, 2]
    # equidistant from hexes 0 and 1: the lower id wins
    seat = st.seat_hexes(assign, hx, hy, np.array([5.0, 0.0]), np.array([0.0, 0.0]), n_regions=2)
    assert seat[0] == 0


# ── repair pass (ruling 13) ────────────────────────────────────────────────────────────────


def _row(n, landmass=0):
    q = np.arange(n)
    return q, np.zeros(n, dtype=np.int64), np.full(n, landmass)


def test_a_stray_hex_goes_to_the_neighbour_sharing_most_edges():
    # region 0: seat at hex 0, and hex 3 cut off by region 1
    q, r, lmass = _row(5)
    assign = np.array([0, 1, 1, 0, 1])
    out = st.repair(q, r, lmass, assign, seat=np.array([0, 1]), codes=["a", "b"])
    assert out.assign.tolist() == [0, 1, 1, 1, 1]
    assert [(c.hex, c.from_region, c.to_region) for c in out.changes] == [(3, 0, 1)]
    assert out.split_by_water == []


def test_stray_hexes_with_no_other_neighbour_wait_for_a_later_round():
    # [a a b a]: region 0 has its seat at hex 3, so hexes 0 and 1 are a stray piece; hex 0 only
    # touches hex 1 at first, so it moves in round 2, after hex 1 has gone to region 1.
    q, r, lmass = _row(4)
    assign = np.array([0, 0, 1, 0])
    out = st.repair(q, r, lmass, assign, seat=np.array([3, 2]), codes=["a", "b"])
    assert out.assign.tolist() == [1, 1, 1, 0]
    assert [(c.hex, c.round) for c in out.changes] == [(1, 1), (0, 2)]


def test_one_piece_per_landmass_is_kept_without_repair():
    q = np.array([0, 1, 5, 6])
    r = np.zeros(4, dtype=np.int64)
    lmass = np.array([0, 0, 1, 1])
    assign = np.array([0, 1, 0, 1])
    out = st.repair(q, r, lmass, assign, seat=np.array([0, 1]), codes=["a", "b"])
    assert out.changes == [] and out.split_by_water == []


def test_hexes_on_different_landmasses_never_count_as_touching():
    q, r, _ = _row(3)
    lmass = np.array([0, 1, 1])
    assign = np.array([0, 0, 1])
    # hex 1 is region 0's only hex on landmass 1, so it is kept even though it touches hex 0
    out = st.repair(q, r, lmass, assign, seat=np.array([0, 2]), codes=["a", "b"])
    assert out.changes == []


def test_without_a_seat_on_the_landmass_the_largest_piece_is_kept():
    # landmass 1 holds region 0's pieces {2,3} and {5}; its seat is on landmass 0
    q = np.array([0, 1, 10, 11, 12, 13])
    r = np.zeros(6, dtype=np.int64)
    lmass = np.array([0, 0, 1, 1, 1, 1])
    assign = np.array([0, 1, 0, 0, 1, 0])
    out = st.repair(q, r, lmass, assign, seat=np.array([0, 1]), codes=["a", "b"])
    assert out.assign.tolist() == [0, 1, 0, 0, 1, 1]


def test_a_region_alone_on_a_landmass_with_two_pieces_is_split_by_water():
    q = np.array([0, 1, 10, 12])  # hexes 2 and 3 do not touch
    r = np.zeros(4, dtype=np.int64)
    lmass = np.array([0, 0, 1, 1])
    assign = np.array([0, 1, 0, 0])
    out = st.repair(q, r, lmass, assign, seat=np.array([0, 1]), codes=["a", "b"])
    assert out.changes == []
    assert out.split_by_water == ["a"]


def test_a_piece_cut_off_by_sea_cells_on_a_shared_landmass_is_split_by_water():
    # Ruling 13 as amended: region 0 has its seat piece and an isolated hex on landmass 0, where
    # region 1 also lives. Sea cells cut the isolated hex off, so it is kept, not a failure.
    q = np.array([0, 1, 10])
    r = np.zeros(3, dtype=np.int64)
    lmass = np.zeros(3, dtype=np.int64)
    assign = np.array([0, 1, 0])
    out = st.repair(q, r, lmass, assign, seat=np.array([0, 1]), codes=["a", "b"])
    assert out.assign.tolist() == [0, 1, 0]
    assert out.changes == []
    assert out.split_by_water == ["a"]


def test_a_cut_off_piece_beside_a_repaired_one_is_kept_while_the_other_is_repaired():
    # Region 0 (seat at hex 0) has two strays on the shared landmass: hex 3 sits between two
    # region-1 hexes and is repaired; hexes 6–7 touch nobody and stay as split by water.
    q = np.array([0, 1, 2, 3, 4, 10, 11])
    r = np.zeros(7, dtype=np.int64)
    lmass = np.zeros(7, dtype=np.int64)
    assign = np.array([0, 1, 1, 0, 1, 0, 0])
    out = st.repair(q, r, lmass, assign, seat=np.array([0, 1]), codes=["a", "b"])
    assert out.assign.tolist() == [0, 1, 1, 1, 1, 0, 0]
    assert [(c.hex, c.to_region) for c in out.changes] == [(3, 1)]
    assert out.split_by_water == ["a"]
    assert out.assign[0] == 0  # the seat hex stayed


def test_a_leftover_stray_that_touches_another_region_is_a_bug():
    # After the rounds stop no leftover stray can touch another region; the check still exits.
    nbrs = [[1], [0], []]
    assign = np.array([0, 1, 0])
    split, touching = st.classify_leftovers([0, 2], assign, nbrs)
    assert split == {0} and touching == [0]
    with pytest.raises(st.RepairError, match="a"):
        st.check_leftovers([0, 2], assign, nbrs, ["a", "b"], np.array([5, 5, 5]), np.zeros(3, dtype=np.int64))


def test_repair_never_moves_a_seat_hex_and_ties_go_to_the_lowest_code():
    # hex 2 at (1,0) is region 0's stray; it touches regions 1, 2 and 3 once each, so region 1
    # (the lowest code) wins. Region 0's seat is hex 4, far away.
    q = np.array([0, 2, 1, 1, 5])
    r = np.array([0, 0, 0, 1, 0])
    lmass = np.zeros(5, dtype=np.int64)
    assign = np.array([1, 2, 0, 3, 0])
    out = st.repair(q, r, lmass, assign, seat=np.array([4, 0, 1, 3]), codes=["a", "b", "c", "d"])
    moved = {c.hex: c.to_region for c in out.changes}
    assert moved == {2: 1}
    assert out.assign[4] == 0  # the seat hex stayed


# ── displaced hexes and population per hex (rulings 14–15) ────────────────────────────────


def test_population_per_hex_sums_to_the_region_and_splits_by_grid_population():
    # region 0: hexes 0,1,2 with grid population 1:3:0 and hex 2 displaced; P = 100
    assign = np.array([0, 0, 0, 1])
    displaced = np.array([0, 0, 1, 0])
    grid_pop = {(0, 0): 1.0, (1, 0): 3.0}
    pop = st.hex_population(assign, displaced, np.array([100, 7]), grid_pop, n_regions=2)
    # displaced hex gets 100/3 = 33.33; the other 66.67 splits 1:3 → 16.67, 50.0
    assert pop.tolist() == [17, 50, 33, 7]
    assert pop[:3].sum() == 100


def test_population_splits_equally_when_no_grid_population_is_under_the_territory():
    assign = np.array([0, 0, 0])
    displaced = np.array([0, 0, 0])
    pop = st.hex_population(assign, displaced, np.array([10]), {}, n_regions=1)
    # 3.33 each; the one spare person goes to the lowest hex id
    assert pop.tolist() == [4, 3, 3]


def test_displaced_means_no_land_shared_with_the_region():
    overlap_hex = np.array([0, 1, 1])
    overlap_region = np.array([0, 0, 1])
    overlap_area = np.array([5.0, 2.0, 3.0])
    assign = np.array([0, 1, 1])
    out = st.displaced_flags(assign, overlap_hex, overlap_region, overlap_area)
    assert out.tolist() == [0, 0, 1]


def test_big_cost_is_the_proven_bound_when_the_solver_accepts_it():
    assert st.big_cost(max_arc=10, n_reg=3, n_nodes=100) == 41


def test_big_cost_is_capped_at_what_the_solver_accepts():
    n_nodes = 12_000
    assert st.big_cost(max_arc=10**13, n_reg=336, n_nodes=n_nodes) == st.INT64_MAX // (3 * n_nodes)
    with pytest.raises(st.SeatingError, match="solver"):
        st.big_cost(max_arc=10**15, n_reg=336, n_nodes=n_nodes)


def test_solve_at_real_scale_with_large_costs():
    # 11,000 hexes and 336 regions with costs near 10¹³, as at a 28 km width: the provable big cost
    # would overflow the solver's range, so the capped one must still seat every region.
    n_hex, n_reg = 11_000, 336
    h = np.repeat(np.arange(n_hex), 2)
    reg = np.empty_like(h)
    reg[0::2] = np.arange(n_hex) % n_reg
    reg[1::2] = (np.arange(n_hex) + 1) % n_reg
    rng = np.random.default_rng(5)
    cost = 10**13 + rng.integers(0, 10**12, size=len(h))
    assign = st.solve(n_hex, n_reg, h, reg, cost)
    assert set(assign.tolist()) == set(range(n_reg))


def test_cost_capped_says_when_the_solver_cap_replaces_the_proven_bound():
    assert not st.cost_capped(max_arc=10, n_reg=3, n_nodes=100)
    assert st.cost_capped(max_arc=10**13, n_reg=336, n_nodes=12_000)
