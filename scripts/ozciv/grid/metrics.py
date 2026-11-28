"""The metrics of a candidate grid (PHASES 2.1 metric table; targets in PLAN §5.6).

Every value here is deterministic: `metrics.json` must be byte-identical between runs, so run
time is reported in the summary only.
"""

from __future__ import annotations

from collections import defaultdict

import numpy as np
import shapely

from ozciv import hexmath as hm

ADJACENT_TOLERANCE_M = 100.0
UNPLACED_MIN_KM2 = 200.0


def round_floats(value):
    """Round every float in a nested structure to six places."""
    if isinstance(value, float):
        return round(value, 6)
    if isinstance(value, dict):
        return {k: round_floats(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [round_floats(v) for v in value]
    return value


def distance_summary(values) -> dict:
    arr = np.asarray(list(values), dtype=float)
    if not len(arr):
        return {"median": None, "p95": None, "count": 0}
    return {"median": float(np.median(arr)), "p95": float(np.percentile(arr, 95)), "count": int(len(arr))}


def order_kept(city, cx, cy, sx, sy, w: float) -> tuple[float | None, int]:
    """For each pair of regions in the same capital city and each axis, whether the seat hexes keep
    the order of the population-weighted centres. Axes where the true centres are under half a hex
    width apart are skipped; equal seat coordinates count as not kept."""
    by_city: dict[str, list[int]] = defaultdict(list)
    for k, c in enumerate(city):
        if c is not None:
            by_city[c].append(k)
    kept = total = 0
    for members in by_city.values():
        for a_pos, a in enumerate(members):
            for b in members[a_pos + 1 :]:
                for true, drawn in ((cx, sx), (cy, sy)):
                    d_true = true[a] - true[b]
                    if abs(d_true) < w / 2:
                        continue
                    total += 1
                    d_drawn = drawn[a] - drawn[b]
                    if d_drawn != 0 and np.sign(d_drawn) == np.sign(d_true):
                        kept += 1
    return (kept / total if total else None), total


def touching_pairs(pieces, piece_region, tolerance: float = ADJACENT_TOLERANCE_M) -> list[tuple[int, int]]:
    """Pairs of regions whose polygons are within `tolerance` metres of each other."""
    pieces = np.asarray(pieces, dtype=object)
    piece_region = np.asarray(piece_region)
    a, b = shapely.STRtree(pieces).query(pieces, predicate="dwithin", distance=tolerance)
    ra, rb = piece_region[a], piece_region[b]
    keep = ra < rb
    return sorted(set(zip(ra[keep].tolist(), rb[keep].tolist())))


_RADIUS_TWO = [(dq, dr) for dq in range(-2, 3) for dr in range(-2, 3) if hm.distance((0, 0), (dq, dr)) <= 2]


def adjacent_within_two(pairs, q, r, assign) -> float | None:
    """Share of the given region pairs whose territories are at most two hex steps apart."""
    owner = {(int(a), int(b)): int(g) for a, b, g in zip(q, r, assign)}
    territory: dict[int, list[tuple[int, int]]] = defaultdict(list)
    for cell, g in owner.items():
        territory[g].append(cell)
    if not pairs:
        return None
    near = 0
    for a, b in pairs:
        small, other = (a, b) if len(territory[a]) <= len(territory[b]) else (b, a)
        if any(owner.get((cq + dq, cr + dr)) == other for cq, cr in territory[small] for dq, dr in _RADIUS_TWO):
            near += 1
    return near / len(pairs)


def territory_pieces(q, r, landmass, assign) -> dict[int, dict[int, list[bool]]]:
    """The connected pieces of each territory on each landmass: {region: {landmass: [touches]}},
    one entry per piece, true when the piece shares an edge with another region's hex on the
    same landmass."""
    index = {(int(a), int(b)): k for k, (a, b) in enumerate(zip(q, r))}
    seen = np.zeros(len(q), dtype=bool)
    out: dict[int, dict[int, list[bool]]] = defaultdict(lambda: defaultdict(list))
    for start in range(len(q)):
        if seen[start]:
            continue
        seen[start] = True
        stack = [start]
        touches = False
        while stack:
            k = stack.pop()
            for c in hm.neighbours(int(q[k]), int(r[k])):
                nb = index.get(c)
                if nb is None or landmass[nb] != landmass[start]:
                    continue
                if assign[nb] != assign[start]:
                    touches = True
                elif not seen[nb]:
                    seen[nb] = True
                    stack.append(nb)
        out[int(assign[start])][int(landmass[start])].append(touches)
    return out


def unexcused_splits(q, r, landmass, assign, split_by_water: set[int]) -> list[int]:
    """Regions in more than one piece on a landmass without the excuse of ruling 13: the region
    must be listed as split by water, and at most one of its pieces there (the one it keeps) may
    touch another region."""
    out = []
    for g, by_lm in sorted(territory_pieces(q, r, landmass, assign).items()):
        if any(len(t) > 1 and (g not in split_by_water or sum(t) > 1) for t in by_lm.values()):
            out.append(g)
    return out


def compute(mask, land, regions, seating, hashes: dict[str, str], inset: list[str]) -> dict:
    """All metrics of one candidate grid."""
    from ozciv.grid.inputs import lonlat
    from ozciv.grid.landmask import COAST, LAND

    w = mask.w
    hex_area = hm.area(w)
    n_reg = len(regions.code)
    land_ids = seating.hex_ids
    n_land = len(land_ids)
    assign = seating.assign
    q, r = mask.q[land_ids], mask.r[land_ids]
    lmass = mask.landmass[land_ids]

    # land overlap
    hex_land_area = n_land * hex_area
    inside = float(mask.land_area[mask.kind == LAND].sum())
    land_iou = inside / (hex_land_area + land.area - inside)
    land_area_ratio = hex_land_area / land.area

    hex_count = np.bincount(assign, minlength=n_reg)
    true_area = shapely.area(regions.geometry)
    capital = regions.capital

    # seats outside capital cities
    seat_disp = seating.displaced[seating.seat]
    outside = [k for k in range(n_reg) if capital[k] is None]
    displaced_seats = [
        {"code": regions.code[k], "name": regions.name[k], "sa4": regions.sa4[k]} for k in outside if seat_disp[k]
    ]
    seat_ok = 1 - len(displaced_seats) / len(outside) if outside else None

    # city displacement, in hex widths
    sx, sy = seating.hx[seating.seat], seating.hy[seating.seat]
    seat_points = shapely.points(sx, sy)
    city_disp: dict[str, list[float]] = defaultdict(list)
    for k in range(n_reg):
        if capital[k] is not None:
            city_disp[capital[k]].append(float(shapely.distance(seat_points[k], regions.geometry[k])) / w)
    all_disp = [v for vals in city_disp.values() for v in vals]

    kept, comparisons = order_kept(capital, seating.centre_x, seating.centre_y, sx, sy, w)
    pairs = touching_pairs(land.pieces, land.piece_region)
    adjacent = adjacent_within_two(pairs, q, r, assign)
    changed_hexes = sorted({c.hex for c in seating.changes})

    # enlargement: drawn area ÷ true land area
    def enlargement(groups: list[str | None]) -> dict:
        out = {}
        for g in sorted({x for x in groups if x is not None}):
            members = [k for k in range(n_reg) if groups[k] == g]
            hexes = int(hex_count[members].sum())
            true_km2 = float(true_area[members].sum()) / 1e6
            out[g] = {
                "factor": hexes * hex_area / 1e6 / true_km2,
                "hexes": hexes,
                "regions": len(members),
                "true_km2": true_km2,
            }
        return out

    smaller = true_area < hex_area
    unplaced = []
    for comp in mask.unplaced:
        if comp.area / 1e6 >= UNPLACED_MIN_KM2:
            lon, lat = lonlat(comp.centroid.x, comp.centroid.y)
            unplaced.append({"lon": lon, "lat": lat, "area_km2": comp.area / 1e6})
    unplaced.sort(key=lambda u: -u["area_km2"])

    # hard invariants, checked independently of the code that built the grid
    # A territory may be in several pieces on one landmass only when it is listed as split by water
    # and its extra pieces touch no other region (ruling 13).
    split_idx = {regions.code.index(c) for c in seating.split_by_water}
    not_connected = [regions.code[g] for g in unexcused_splits(q, r, lmass, assign, split_idx)]
    invariants = {
        "every_land_hex_has_one_region": bool((assign >= 0).all() and (assign < n_reg).all()),
        "every_seated_region_has_a_hex": bool((hex_count >= 1).all()),
        "territories_connected_per_landmass": not not_connected,
        "land_area_within_1pct": bool(0.99 <= land_area_ratio <= 1.01),
    }

    return round_floats(
        {
            "hex_width_km": w / 1000,
            "seated_regions": n_reg,
            "inset_regions": list(inset),
            "land_iou": land_iou,
            "land_area_ratio": land_area_ratio,
            "seat_not_displaced_outside_capitals": seat_ok,
            "seat_displaced_outside_capitals": displaced_seats,
            "city_displacement": {
                "overall": distance_summary(all_disp),
                "by_city": {c: distance_summary(v) for c, v in sorted(city_disp.items())},
            },
            "order_kept": kept,
            "order_kept_comparisons": comparisons,
            "adjacent_within_two": adjacent,
            "adjacent_pairs": len(pairs),
            "repair_changed_share": len(changed_hexes) / n_land,
            "repair_changes": [
                {"hex": int(land_ids[c.hex]), "from": regions.code[c.from_region], "to": regions.code[c.to_region], "round": c.round}
                for c in seating.changes
            ],
            "split_by_water": list(seating.split_by_water),
            "capacity_one_cost_capped": bool(seating.cost_capped),
            "land_hexes": n_land,
            "coast_ring_cells": int((mask.kind == COAST).sum()),
            "districts": int((hex_count == 1).sum()),
            "displaced_hexes": int(seating.displaced.sum()),
            "regions_smaller_than_one_hex": {
                "capital_city": int(sum(1 for k in range(n_reg) if smaller[k] and capital[k] is not None)),
                "other": int(sum(1 for k in range(n_reg) if smaller[k] and capital[k] is None)),
            },
            "enlargement": {"capital_city": enlargement(capital), "sa4": enlargement(regions.sa4)},
            "unplaced_landmasses_200km2": unplaced,
            "origin": {"i": mask.i, "j": mask.j},
            "land_threshold_pct": mask.threshold,
            "true_land_km2": land.area / 1e6,
            "hex_land_km2": hex_land_area / 1e6,
            "input_sha256": dict(sorted(hashes.items())),
            "hard_invariants": invariants,
            "not_connected": not_connected,
        }
    )
