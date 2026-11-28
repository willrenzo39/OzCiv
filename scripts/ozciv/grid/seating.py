"""Seating: which region owns each land hex (PLAN §5.4–5.5; PHASES 2.1, rulings 10–15).

One min-cost flow over the whole map gives every land hex exactly one region and every seated
region at least one hex. A repair pass then makes each territory one piece per landmass. Seat
hexes are worked out from the solve, before the repair pass; displaced flags and population per
hex from the repaired result.
"""

from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass
from decimal import Decimal

import numpy as np
import shapely

from ozciv import hexmath as hm
from ozciv.grid.inputs import PopulationGrid

COST_WEIGHTS = {"overlap": "1", "distance": "1", "centre": "0.0005"}
"""PLAN §5.4: cost = overlap·(1 − a/land) + distance·(d/W)² + centre·(d_centre/W)². Kept as
decimal strings so the grid file stays byte-identical between runs."""
OFFER_RADIUS = 8
"""A region is offered a hex when its polygon is within this many hex widths of the hex centre."""
COST_SCALE = 10_000
INT64_MAX = 2**63 - 1
SOLVER_COST_FACTOR = 3
"""OR-Tools min-cost flow returns BAD_COST_RANGE once the largest |arc cost| times the number of
nodes passes about INT64_MAX / 2.4 (measured on ortools 9.15, 2026-11-28). Arc costs are kept under
INT64_MAX / (3 × nodes)."""


class SeatingError(RuntimeError):
    pass


class RepairError(RuntimeError):
    def __init__(self, message: str, hexes: tuple[int, ...] = ()):
        super().__init__(message)
        self.hexes = hexes
        """Local ids of the stray hexes left over, when that is the failure."""


# ── population-weighted centres ────────────────────────────────────────────────────────────


def assign_points(geoms, grid: PopulationGrid, geom_region=None) -> np.ndarray:
    """The region each grid-cell centre falls in, or −1. `geoms` may be the regions themselves or
    pieces of them, with `geom_region` giving each piece's region. A centre on a shared border
    counts for the region with the lower code (the lower index)."""
    geoms = np.asarray(list(geoms), dtype=object)
    geom_region = np.arange(len(geoms)) if geom_region is None else np.asarray(geom_region)
    out = np.full(len(grid.x), np.iinfo(np.int64).max, dtype=np.int64)
    if len(grid.x):
        points = shapely.points(grid.x, grid.y)
        pt, g = shapely.STRtree(geoms).query(points, predicate="intersects")
        np.minimum.at(out, pt, geom_region[g])
    out[out == np.iinfo(np.int64).max] = -1
    return out


def population_centres(regions, grid: PopulationGrid, point_region: np.ndarray):
    """Population-weighted centre per region; the centroid (or a point inside, if the centroid
    falls outside) when the region has no grid population (ruling 10)."""
    regions = list(regions)
    n = len(regions)
    inside = point_region >= 0
    idx = point_region[inside]
    weight = np.bincount(idx, weights=grid.value[inside], minlength=n)
    sx = np.bincount(idx, weights=grid.value[inside] * grid.x[inside], minlength=n)
    sy = np.bincount(idx, weights=grid.value[inside] * grid.y[inside], minlength=n)
    cx, cy = np.zeros(n), np.zeros(n)
    for k, geom in enumerate(regions):
        if weight[k] > 0:
            cx[k], cy[k] = sx[k] / weight[k], sy[k] / weight[k]
        else:
            p = geom.centroid
            if not geom.contains(p):
                p = geom.representative_point()
            cx[k], cy[k] = p.x, p.y
    return cx, cy


# ── cost and candidates ────────────────────────────────────────────────────────────────────


def parse_weights(weights: dict[str, str]) -> tuple[float, float, float]:
    return tuple(float(Decimal(weights[k])) for k in ("overlap", "distance", "centre"))


def cost(a, land, d, dc, w: float, weights: tuple[float, float, float]):
    """cost(h, r) of PLAN §5.4. When the hex has no true land (a forced-land hex) the first term
    is 1."""
    a, land = np.asarray(a, dtype=float), np.asarray(land, dtype=float)
    share = np.divide(a, land, out=np.zeros_like(a), where=land > 0)
    first = np.clip(1.0 - share, 0.0, 1.0)
    w_overlap, w_distance, w_centre = weights
    out = w_overlap * first + w_distance * (np.asarray(d) / w) ** 2 + w_centre * (np.asarray(dc) / w) ** 2
    return out if out.ndim else float(out)


@dataclass
class Pairs:
    hex: np.ndarray
    region: np.ndarray
    distance: np.ndarray
    """Distance from the hex centre to the region's polygon; zero when inside."""


def offered(hx: np.ndarray, hy: np.ndarray, geoms, w: float, geom_region=None) -> Pairs:
    """Every (hex, region) pair where the region is within `OFFER_RADIUS` hex widths of the hex
    centre, with that distance. Sorted by hex, then region."""
    geoms = np.asarray(list(geoms), dtype=object)
    geom_region = np.arange(len(geoms)) if geom_region is None else np.asarray(geom_region)
    points = shapely.points(hx, hy)
    radius = OFFER_RADIUS * w
    h, g = shapely.STRtree(geoms).query(points, predicate="dwithin", distance=radius)
    dist = shapely.distance(points[h], geoms[g])
    region = geom_region[g]
    n_reg = int(geom_region.max()) + 1
    key = h.astype(np.int64) * n_reg + region
    ukey, inverse = np.unique(key, return_inverse=True)
    best = np.full(len(ukey), np.inf)
    np.minimum.at(best, inverse, dist)
    keep = best <= radius
    ukey, best = ukey[keep], best[keep]
    return Pairs(ukey // n_reg, ukey % n_reg, best)


def integer_costs(cost_values: np.ndarray, region: np.ndarray, n_land: int, n_regions: int) -> np.ndarray:
    """round(cost × 10⁴) × K + rank, with K = land hexes × regions + 1 (ruling 11)."""
    k = n_land * n_regions + 1
    scaled = np.rint(np.asarray(cost_values, dtype=float) * COST_SCALE).astype(np.int64)
    return scaled * k + np.asarray(region, dtype=np.int64)


# ── the solve ──────────────────────────────────────────────────────────────────────────────


def solve(n_hex: int, n_reg: int, hexes, regions, costs, codes: list[str] | None = None) -> np.ndarray:
    """Min-cost flow (ruling 11). Each hex supplies one unit; hex→region arcs have capacity 1 and
    the integer cost; each region drains to the sink through one capacity-1 arc with a large
    negative cost and one uncapped arc of cost 0. Returns the region of each hex."""
    from ortools.graph.python import min_cost_flow

    hexes = np.asarray(hexes, dtype=np.int64)
    regions = np.asarray(regions, dtype=np.int64)
    costs = np.asarray(costs, dtype=np.int64)
    codes = codes or [str(k) for k in range(n_reg)]

    unseated = sorted(set(range(n_reg)) - set(regions.tolist()))
    if unseated:
        raise SeatingError("no candidate hex for seated region(s): " + ", ".join(codes[k] for k in unseated))
    hexless = sorted(set(range(n_hex)) - set(hexes.tolist()))
    if hexless:
        raise SeatingError(f"{len(hexless)} land hex(es) have no candidate region, first id {hexless[0]}")

    order = np.lexsort((regions, hexes))  # hexes by id, then regions by code
    h, r, c = hexes[order], regions[order], costs[order]
    if len(h) > 1 and ((np.diff(h) == 0) & (np.diff(r) == 0)).any():
        raise SeatingError("duplicate (hex, region) candidate")
    if (c < 0).any():
        raise SeatingError("arc costs must not be negative")

    sink = n_hex + n_reg
    max_arc = int(c.max()) if len(c) else 0
    big = big_cost(max_arc, n_reg, sink + 1)
    worst = n_hex * max_arc + n_reg * big
    if worst > INT64_MAX:
        raise SeatingError(f"largest possible total cost {worst} does not fit in a signed 64-bit integer")

    reg_nodes = n_hex + np.arange(n_reg, dtype=np.int64)
    tails = np.concatenate([h, reg_nodes, reg_nodes])
    heads = np.concatenate([n_hex + r, np.full(n_reg, sink), np.full(n_reg, sink)])
    caps = np.concatenate([np.ones(len(h)), np.ones(n_reg), np.full(n_reg, n_hex)]).astype(np.int64)
    arc_costs = np.concatenate([c, np.full(n_reg, -big), np.zeros(n_reg)]).astype(np.int64)

    flow = min_cost_flow.SimpleMinCostFlow()
    arcs = flow.add_arcs_with_capacity_and_unit_cost(tails, heads, caps, arc_costs)
    supplies = np.zeros(sink + 1, dtype=np.int64)
    supplies[:n_hex] = 1
    supplies[sink] = -n_hex
    flow.set_nodes_supplies(np.arange(sink + 1), supplies)
    status = flow.solve()
    if status != flow.OPTIMAL:
        raise SeatingError(f"min-cost flow did not solve: status {status}")

    flows = flow.flows(arcs)
    mandatory = flows[len(h) : len(h) + n_reg]
    empty = np.flatnonzero(mandatory != 1)
    if len(empty):
        raise SeatingError("seated region(s) left with no hex: " + ", ".join(codes[k] for k in empty))
    used = flows[: len(h)] == 1
    assign = np.full(n_hex, -1, dtype=np.int64)
    assign[h[used]] = r[used]
    if (assign < 0).any():
        raise SeatingError("a land hex was left without a region")
    return assign


def big_cost(max_arc: int, n_reg: int, n_nodes: int) -> int:
    """The large negative cost on each region's capacity-1 arc, as a positive number.

    (n_reg + 1) × max_arc + 1 is provably enough: any cycle that seats one more region crosses at
    most n_reg + 1 hex→region arcs forwards. When that is more than OR-Tools accepts, the largest
    accepted cost is used instead; `solve` then asserts that every region's capacity-1 arc is used,
    and when it is, the solution is still the exact optimum with every region seated (every such
    flow pays the same n_reg × big)."""
    cap = solver_cap(n_nodes)
    if max_arc >= cap:
        raise SeatingError(f"largest arc cost {max_arc} is beyond what the solver accepts for {n_nodes} nodes")
    return min((n_reg + 1) * max(max_arc, 1) + 1, cap)


def solver_cap(n_nodes: int) -> int:
    return INT64_MAX // (SOLVER_COST_FACTOR * n_nodes)


def cost_capped(max_arc: int, n_reg: int, n_nodes: int) -> bool:
    """Whether `big_cost` falls back to the solver's cap instead of the provable bound."""
    return (n_reg + 1) * max(max_arc, 1) + 1 > solver_cap(n_nodes)


# ── seat hex ───────────────────────────────────────────────────────────────────────────────


def seat_hexes(assign, hx, hy, cx, cy, n_regions: int) -> np.ndarray:
    """The territory hex whose centre is nearest the population-weighted centre; ties to the
    lowest hex id (ruling 12)."""
    seat = np.full(n_regions, -1, dtype=np.int64)
    best = np.full(n_regions, np.inf)
    for h, reg in enumerate(assign):
        d = float(np.hypot(hx[h] - cx[reg], hy[h] - cy[reg]))
        if d < best[reg]:
            best[reg], seat[reg] = d, h
    return seat


# ── repair pass ────────────────────────────────────────────────────────────────────────────


@dataclass(frozen=True)
class Change:
    hex: int
    from_region: int
    to_region: int
    round: int


@dataclass
class RepairResult:
    assign: np.ndarray
    changes: list[Change]
    split_by_water: list[str]


def repair(q, r, landmass, assign, seat, codes: list[str], max_rounds: int = 10_000) -> RepairResult:
    """Make every territory one piece per landmass (ruling 13). Pieces are groups of touching
    hexes; hexes on different landmasses never touch. A territory keeps, on each landmass, the
    piece holding its seat hex, or else its largest piece (ties: the lowest hex id). Every other
    piece is a stray. In rounds, each stray hex (in hex-id order, re-checked at that moment) goes
    to the other region on its landmass sharing the most edges with it (ties: the lowest code).
    A stray piece left when the rounds stop touches no other region: sea cells cut it off, and
    its region is listed as split by water."""
    q, r = np.asarray(q), np.asarray(r)
    landmass = np.asarray(landmass)
    assign = np.array(assign, dtype=np.int64)
    seat = np.asarray(seat)
    n = len(q)
    index = {(int(a), int(b)): k for k, (a, b) in enumerate(zip(q, r))}
    nbrs = [
        [index[c] for c in hm.neighbours(int(q[k]), int(r[k])) if c in index and landmass[index[c]] == landmass[k]]
        for k in range(n)
    ]
    members: dict[int, set[int]] = defaultdict(set)
    for k, reg in enumerate(assign):
        members[int(reg)].add(k)

    def strays_of(reg: int) -> set[int]:
        todo, pieces = set(members[reg]), []
        while todo:
            start = min(todo)
            piece, stack = {start}, [start]
            todo.discard(start)
            while stack:
                for nb in nbrs[stack.pop()]:
                    if nb in todo:
                        todo.discard(nb)
                        piece.add(nb)
                        stack.append(nb)
            pieces.append(piece)
        by_landmass: dict[int, list[set[int]]] = defaultdict(list)
        for piece in pieces:
            by_landmass[int(landmass[min(piece)])].append(piece)
        out: set[int] = set()
        for group in by_landmass.values():
            if len(group) < 2:
                continue
            keep = next((p for p in group if int(seat[reg]) in p), None)
            if keep is None:
                keep = min(group, key=lambda p: (-len(p), min(p)))
            for p in group:
                if p is not keep:
                    out |= p
        return out

    changes: list[Change] = []
    round_no = 0
    while True:
        round_no += 1
        if round_no > max_rounds:
            raise RepairError(f"repair pass did not settle after {max_rounds} rounds")
        stray = sorted(h for reg in sorted(members) for h in strays_of(reg))
        changed = False
        for h in stray:
            cur = int(assign[h])
            if h not in strays_of(cur):
                continue
            counts = Counter(int(assign[nb]) for nb in nbrs[h] if assign[nb] != cur)
            if not counts:
                continue
            best = min(counts, key=lambda g: (-counts[g], g))
            assign[h] = best
            members[cur].discard(h)
            members[best].add(h)
            changes.append(Change(h, cur, best, round_no))
            changed = True
        if not changed:
            break

    leftover = sorted(h for reg in sorted(members) for h in strays_of(reg))
    split = check_leftovers(leftover, assign, nbrs, codes, q, r)
    moved_seats = [codes[k] for k in range(len(seat)) if assign[seat[k]] != k]
    if moved_seats:
        raise RepairError("repair moved seat hexes of: " + ", ".join(moved_seats))
    return RepairResult(assign, changes, [codes[k] for k in sorted(split)])


def classify_leftovers(stray_hexes, assign, nbrs) -> tuple[set[int], list[int]]:
    """Strays left once the repair rounds stop (ruling 13, as amended after the first sweep). A
    stray hex that shares no edge with another region's hex on its landmass belongs to a piece
    that sea cells cut off on the drawn grid: its region is split by water. Returns those regions,
    and the stray hexes that do touch another region (which the rounds should have repaired)."""
    split: set[int] = set()
    touching: list[int] = []
    for h in stray_hexes:
        if any(assign[nb] != assign[h] for nb in nbrs[h]):
            touching.append(h)
        else:
            split.add(int(assign[h]))
    return split, touching


def check_leftovers(stray_hexes, assign, nbrs, codes: list[str], q, r) -> set[int]:
    """`classify_leftovers`, failing when a leftover stray touches another region: that is a bug."""
    split, touching = classify_leftovers(stray_hexes, assign, nbrs)
    if touching:
        raise RepairError(
            "leftover stray hexes still touch another region after the repair pass, for: "
            + ", ".join(sorted({codes[int(assign[h])] for h in touching}))
            + " (hexes at q, r: "
            + ", ".join(f"({int(q[h])}, {int(r[h])})" for h in touching)
            + ")",
            tuple(touching),
        )
    return split


# ── displaced hexes and population per hex ─────────────────────────────────────────────────


def displaced_flags(assign, overlap_hex, overlap_region, overlap_area) -> np.ndarray:
    """1 where a hex shares no land with its own region's polygon: a(h, r) = 0 (ruling 14)."""
    assign = np.asarray(assign)
    own = (np.asarray(overlap_region) == assign[np.asarray(overlap_hex)]) & (np.asarray(overlap_area) > 0)
    out = np.ones(len(assign), dtype=np.int64)
    out[np.asarray(overlap_hex)[own]] = 0
    return out


def hex_population(assign, displaced, population, grid_pop: dict[tuple[int, int], float], n_regions: int) -> np.ndarray:
    """Spread each region's population over its hexes (ruling 15). A displaced hex gets P/n; the
    rest goes to the other hexes in proportion to the grid population lying in both the hex and the
    region, or equally if that is zero. Rounded by largest remainder (ties: the lowest hex id)."""
    assign = np.asarray(assign)
    territories: dict[int, list[int]] = defaultdict(list)
    for h, reg in enumerate(assign):
        territories[int(reg)].append(h)
    out = np.zeros(len(assign), dtype=np.int64)
    for reg in range(n_regions):
        hexes = territories.get(reg, [])
        if not hexes:
            continue
        total = int(population[reg])
        share = total / len(hexes)
        disp = [h for h in hexes if displaced[h]]
        rest = [h for h in hexes if not displaced[h]]
        exact = {h: share for h in disp}
        remaining = total - share * len(disp)
        if rest:
            weights = [grid_pop.get((h, reg), 0.0) for h in rest]
            tot = sum(weights)
            for h, wt in zip(rest, weights):
                exact[h] = remaining * wt / tot if tot > 0 else remaining / len(rest)
        floors = {h: int(np.floor(v)) for h, v in exact.items()}
        spare = total - sum(floors.values())
        by_remainder = sorted(hexes, key=lambda h: (-(exact[h] - floors[h]), h))
        for h in hexes:
            out[h] = floors[h]
        for h in by_remainder[: max(spare, 0)]:
            out[h] += 1
        if out[hexes].sum() != total:
            raise SeatingError(f"population of region {reg} does not sum after rounding")
    return out


# ── the whole step ─────────────────────────────────────────────────────────────────────────


@dataclass
class SeatingResult:
    """Seating for the land hexes of one land mask. Arrays indexed by "local" id run over the
    land hexes in hex-id order; `hex_ids` maps them back to hex ids in the grid."""

    hex_ids: np.ndarray
    hx: np.ndarray
    hy: np.ndarray
    pre_repair: np.ndarray
    assign: np.ndarray
    seat: np.ndarray
    """Local id of each region's seat hex."""
    displaced: np.ndarray
    population: np.ndarray
    centre_x: np.ndarray
    centre_y: np.ndarray
    changes: list[Change]
    split_by_water: list[str]
    arcs: int
    cost_capped: bool
    """Whether the capacity-1 arc cost was capped at the solver's limit (ruling 11; Q2 item 1)."""


def seat(mask, land, regions, grid: PopulationGrid, weights: dict[str, str] = COST_WEIGHTS) -> SeatingResult:
    """Run seating on a land mask (rulings 10–15). `regions` are the seated regions sorted by
    code, in the order `land` was built from."""
    from ozciv.grid.landmask import LAND

    w = mask.w
    land_ids = np.flatnonzero(mask.kind == LAND)
    n_hex, n_reg = len(land_ids), len(regions.code)
    local_of = np.full(len(mask.q), -1, dtype=np.int64)
    local_of[land_ids] = np.arange(n_hex)
    hx, hy = hm.centre(mask.q[land_ids].astype(float), mask.r[land_ids].astype(float), w, mask.x0, mask.y0)

    point_region = assign_points(land.pieces, grid, land.piece_region)
    cx, cy = population_centres(regions.geometry, grid, point_region)

    pairs = offered(hx, hy, land.pieces, w, land.piece_region)
    ov_hex = local_of[mask.overlap_cell]
    if (ov_hex < 0).any():
        raise SeatingError("overlap rows refer to a cell that is not a land hex")
    ov_key = ov_hex * n_reg + mask.overlap_region
    order = np.argsort(ov_key)
    ov_key, ov_area = ov_key[order], mask.overlap_area[order]
    pair_key = pairs.hex * n_reg + pairs.region
    pos = np.searchsorted(ov_key, pair_key)
    found = (pos < len(ov_key)) & (ov_key[np.minimum(pos, len(ov_key) - 1)] == pair_key)
    a = np.where(found, ov_area[np.minimum(pos, len(ov_key) - 1)], 0.0)
    if found.sum() != len(ov_key):
        raise SeatingError("a region overlapping a hex was not offered it")

    dc = np.hypot(hx[pairs.hex] - cx[pairs.region], hy[pairs.hex] - cy[pairs.region])
    land_area = mask.land_area[land_ids][pairs.hex]
    c = cost(a, land_area, pairs.distance, dc, w, parse_weights(weights))
    icost = integer_costs(c, pairs.region, n_hex, n_reg)
    pre = solve(n_hex, n_reg, pairs.hex, pairs.region, icost, regions.code)

    seats = seat_hexes(pre, hx, hy, cx, cy, n_reg)
    rep = repair(mask.q[land_ids], mask.r[land_ids], mask.landmass[land_ids], pre, seats, regions.code)
    disp = displaced_flags(rep.assign, ov_hex, mask.overlap_region, mask.overlap_area)

    pq, pr = hm.to_hex(grid.x, grid.y, w, mask.x0, mask.y0)
    cell_of = {(int(q), int(r)): k for k, (q, r) in enumerate(zip(mask.q, mask.r))}
    grid_pop: dict[tuple[int, int], float] = defaultdict(float)
    for q, r, reg, value in zip(np.atleast_1d(pq), np.atleast_1d(pr), point_region, grid.value):
        if reg < 0:
            continue
        cell = cell_of.get((int(q), int(r)), -1)
        if cell >= 0 and local_of[cell] >= 0:
            grid_pop[(int(local_of[cell]), int(reg))] += float(value)
    pop = hex_population(rep.assign, disp, regions.population, grid_pop, n_reg)

    return SeatingResult(
        hex_ids=land_ids,
        hx=hx,
        hy=hy,
        pre_repair=pre,
        assign=rep.assign,
        seat=seats,
        displaced=disp,
        population=pop,
        centre_x=cx,
        centre_y=cy,
        changes=rep.changes,
        split_by_water=rep.split_by_water,
        arcs=len(pairs.hex),
        cost_capped=cost_capped(int(icost.max()), n_reg, n_hex + n_reg + 1),
    )
