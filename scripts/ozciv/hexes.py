"""Per-hex hazards and the hex each facility and wonder is drawn on (PHASES 3.1e, rulings 1 to 3).

Two functions are the interface `ozciv audit` uses, and session 3.3 exports:
- `hex_hazards(grid, tables, regions, region_values)`: one row per land hex, with `cyclones`,
  `black_summer` and `black_summer_drawn`.
- `point_hexes(grid, points, regions)`: one row per point that has a region, with the hex or
  lattice cell it is drawn on.

`grid` is the document `ozciv.grid.gridfile.load` returns for `data/frozen/grid.v1.json`; it is
read, never changed. `tables`, `regions` and `points` are as in `ozciv.places`. Every distance and
area is measured in EPSG:9473.
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from dataclasses import dataclass

import geopandas as gpd
import numpy as np
import pandas as pd
import shapely
from pyproj import Transformer

from ozciv import hexmath as hm
from ozciv import places, report
from ozciv.grid import landmask
from ozciv.grid.landmask import COAST, LAND

HAZARD_COLUMNS = ["hex", "cyclones", "black_summer", "black_summer_drawn"]
POINT_COLUMNS = ["id", "hex", "inset", "q", "r", "cell_kind"]
OPEN_SEA = -1
"""`cell_kind` of a lattice cell beyond the grid; `hex` is −1 there and for an inset point."""


@dataclass(frozen=True)
class Lattice:
    """The grid document's cells as arrays, with their centres in metres."""

    w: float
    x0: float
    y0: float
    q: np.ndarray
    r: np.ndarray
    kind: np.ndarray
    region: np.ndarray
    displaced: np.ndarray
    cx: np.ndarray
    cy: np.ndarray

    @classmethod
    def of(cls, grid: Mapping) -> Lattice:
        w = float(grid["hex_width_m"])
        x0, y0 = landmask.origin(grid["origin"]["i"], grid["origin"]["j"], w)
        h = grid["hexes"]
        q, r = np.asarray(h["q"], dtype=np.int64), np.asarray(h["r"], dtype=np.int64)
        cx, cy = hm.centre(q.astype(float), r.astype(float), w, x0, y0)
        return cls(
            w, x0, y0, q, r,
            kind=np.asarray(h["kind"], dtype=np.int64),
            region=np.asarray(h["region"], dtype=object),
            displaced=np.asarray(h["displaced"], dtype=np.int64),
            cx=cx, cy=cy,
        )  # fmt: skip

    def index(self) -> dict[tuple[int, int], int]:
        return {(int(q), int(r)): k for k, (q, r) in enumerate(zip(self.q, self.r, strict=True))}


# --- ruling 2: per-hex hazards ---


def hex_hazards(
    grid: Mapping, tables: Mapping[str, pd.DataFrame], regions: gpd.GeoDataFrame, region_values: pd.DataFrame
) -> pd.DataFrame:
    """One row per land hex, sorted by `hex`. `region_values` is `places.place_metrics`."""
    lattice = Lattice.of(grid)
    land_ids = np.flatnonzero(lattice.kind == LAND)
    drawn = _burnt_drawn(grid, lattice, land_ids, tables, regions)
    cyclones = _cyclones(lattice, land_ids, tables)

    # A displaced hex takes its region's values (PLAN §6.4).
    values = region_values.set_index("sa3_code")
    moved = lattice.displaced[land_ids] == 1
    codes = lattice.region[land_ids][moved]
    cyclones[moved] = values.loc[codes, "cyclones_100km"].to_numpy()
    black_summer = drawn.copy()
    black_summer[moved] = values.loc[codes, "black_summer_share"].to_numpy()
    return pd.DataFrame(dict(zip(HAZARD_COLUMNS, (land_ids, cyclones, black_summer, drawn), strict=True)))


def _overlay(grid: Mapping, lattice: Lattice, land_ids: np.ndarray, regions: gpd.GeoDataFrame):
    """True land (the seated regions' polygons), the land hexes' polygons, and their overlap."""
    seated = regions[~regions["sa3_code"].isin(grid["inset_regions"])].sort_values("sa3_code")
    land = landmask.true_land(list(seated.geometry))
    polygons = landmask.hex_polygons(lattice.q[land_ids], lattice.r[land_ids], lattice.w, lattice.x0, lattice.y0)
    return land, polygons, landmask.overlaps(land, polygons)


def land_area(grid: Mapping, regions: gpd.GeoDataFrame) -> pd.Series:
    """The true land inside each land hex, in m², indexed by hex id."""
    lattice = Lattice.of(grid)
    land_ids = np.flatnonzero(lattice.kind == LAND)
    _, _, ov = _overlay(grid, lattice, land_ids, regions)
    return pd.Series(np.bincount(ov.cell, weights=ov.area, minlength=len(land_ids)), index=land_ids)


def _burnt_drawn(grid, lattice: Lattice, land_ids: np.ndarray, tables, regions) -> np.ndarray:
    """The share of each land hex's true land inside the cut fire extent; 0 with no true land."""
    land, polygons, ov = _overlay(grid, lattice, land_ids, regions)
    n = len(land_ids)
    true_area = np.bincount(ov.cell, weights=ov.area, minlength=n)

    # The pieces of true land inside each hex, then the fire inside those pieces.
    pieces = shapely.intersection(polygons[ov.cell], land.pieces[ov.piece])
    fire = np.array(landmask.subdivide(places.fire_extent(tables)), dtype=object)
    piece_idx, fire_idx = shapely.STRtree(fire).query(pieces, predicate="intersects")
    burnt_area = shapely.area(shapely.intersection(pieces[piece_idx], fire[fire_idx]))
    burnt = np.bincount(ov.cell[piece_idx], weights=burnt_area, minlength=n)

    share = np.zeros(n)
    np.divide(burnt, true_area, out=share, where=true_area > 0)
    return np.minimum(share, 1.0)  # the burnt part is inside the land; this only trims rounding


def _cyclones(lattice: Lattice, land_ids: np.ndarray, tables) -> np.ndarray:
    """Distinct storms with a segment at cyclone strength within 100 km of each hex's centre."""
    segments = places.projected_segments(tables)
    centres = shapely.points(lattice.cx[land_ids], lattice.cy[land_ids])
    tree = shapely.STRtree(segments.geometry.to_numpy())
    hex_idx, seg_idx = tree.query(centres, predicate="dwithin", distance=places.CYCLONE_RADIUS_M)
    storms = pd.DataFrame({"hex": hex_idx, "sid": segments["SID"].to_numpy()[seg_idx]})
    counts = storms.groupby("hex")["sid"].nunique()
    return np.array(counts.reindex(np.arange(len(land_ids)), fill_value=0), dtype=np.int64)


# --- ruling 3: the hex each point is drawn on ---

_TO_METRES = Transformer.from_crs(4326, 9473, always_xy=True)
"""Points are read as lon/lat in EPSG:4326, as `places.points` locates them."""


def point_hexes(grid: Mapping, points: pd.DataFrame, regions: gpd.GeoDataFrame) -> pd.DataFrame:
    """One row per point with a region, sorted by `id`."""
    lattice = Lattice.of(grid)
    index = lattice.index()
    inset = set(grid["inset_regions"])
    land = lattice.kind == LAND
    own: dict[str, np.ndarray] = {
        code: np.flatnonzero(land & (lattice.region == code)) for code in set(lattice.region[land])
    }
    rows = points[points["region"] != ""].sort_values("id", kind="stable")
    unknown = sorted(set(rows["region"]) - set(regions["sa3_code"]))
    if unknown:
        raise ValueError(f"points name regions that are not in `regions`: {unknown}")
    xs, ys = _TO_METRES.transform(rows["lon"].to_numpy(dtype=float), rows["lat"].to_numpy(dtype=float))

    out = []
    for pid, region, at_sea, x, y in zip(rows["id"], rows["region"], rows["at_sea"], xs, ys, strict=True):
        if region in inset:
            out.append((pid, -1, True, pd.NA, pd.NA, pd.NA))
        elif at_sea:
            q, r = _sea_cell(lattice, index, float(x), float(y))
            k = index.get((q, r), -1)
            out.append((pid, k, False, q, r, COAST if k >= 0 else OPEN_SEA))
        else:
            ids = own.get(region)
            if ids is None:
                raise ValueError(f"region {region} has no land hex and is not an inset region")
            k = nearest(ids, lattice.cx[ids], lattice.cy[ids], float(x), float(y))
            out.append((pid, k, False, int(lattice.q[k]), int(lattice.r[k]), LAND))
    frame = pd.DataFrame(out, columns=POINT_COLUMNS)
    return frame.astype({"hex": "int64", "inset": "bool", "q": "Int64", "r": "Int64", "cell_kind": "Int64"})


def nearest(ids: np.ndarray, cx: np.ndarray, cy: np.ndarray, x: float, y: float) -> int:
    """The id whose centre is nearest `(x, y)`; ties go to the lower id."""
    d2 = (cx - x) ** 2 + (cy - y) ** 2
    return int(ids[np.lexsort((ids, d2))[0]])


def _sea_cell(lattice: Lattice, index: Mapping[tuple[int, int], int], x: float, y: float) -> tuple[int, int]:
    """The lattice cell holding a point at sea; if that is a land hex, the nearest cell that is not,
    by the distance from the point to the cell's centre, ties to the lower `q`, then the lower `r`."""
    start = hm.to_hex(x, y, lattice.w, lattice.x0, lattice.y0)

    def is_land(cell: tuple[int, int]) -> bool:
        k = index.get(cell)
        return k is not None and lattice.kind[k] == LAND

    if not is_land(start):
        return start
    radius = 1
    while True:
        found = [c for c in _within(start, radius) if not is_land(c)]
        if found:
            break
        radius += 1
    # A farther ring can hold a nearer centre. A cell m steps away has its centre at least
    # m·W·√3/2 from the start cell's centre, and the point is within W/√3 of that centre.
    best = min(_distance(c, lattice, x, y) for c in found)
    reach = math.ceil((best + 2 * lattice.w / hm.SQRT3) / (lattice.w * hm.SQRT3 / 2))
    candidates = [c for c in _within(start, max(radius, reach)) if not is_land(c)]
    return min(candidates, key=lambda c: (_distance(c, lattice, x, y), c[0], c[1]))


def _within(cell: tuple[int, int], radius: int) -> list[tuple[int, int]]:
    q0, r0 = cell
    return [
        (q0 + dq, r0 + dr)
        for dq in range(-radius, radius + 1)
        for dr in range(max(-radius, -dq - radius), min(radius, -dq + radius) + 1)
    ]


def _distance(cell: tuple[int, int], lattice: Lattice, x: float, y: float) -> float:
    cx, cy = hm.centre(cell[0], cell[1], lattice.w, lattice.x0, lattice.y0)
    return math.hypot(cx - x, cy - y)


# --- ruling 4: the rows behind the audit's hashes ---


def csv_text(frame: pd.DataFrame, by: str) -> str:
    """`frame` as CSV, sorted by `by`, each value written as PHASES 3.1d, ruling 2, says."""
    rows = frame.sort_values(by, kind="stable").reset_index(drop=True)
    return report.to_csv(rows.map(report.cell))
