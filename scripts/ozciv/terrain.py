"""Terrain class and features for every land hex (PHASES 3.1f, rulings 5 to 8; DESIGN.md §4).

`terrain(grid, regions, raw_dir)` is the interface `ozciv audit` uses and session 3.3e exports: one
row per land hex of `grid.v1` with `hex`, `terrain`, `feature` and the measures behind them.

A cell counts for a hex when its centre lies inside the hexagon being measured and inside true land
(the union of the seated regions' polygons). A displaced hex is measured at its region's true place:
a hexagon of the same size and orientation centred on the region's centroid (DESIGN.md §4.2).
Cell centres are moved to EPSG:9473 as points; no raster is resampled. The arithmetic is kept in
functions that take arrays.
"""

from __future__ import annotations

import hashlib
from collections.abc import Callable, Mapping
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import pandas as pd
import shapely

from ozciv import hexmath as hm
from ozciv.fetch import MANIFEST_NAME, Manifest
from ozciv.grid import landmask
from ozciv.grid.landmask import LAND
from ozciv.sources import b9_etopo_elevation as etopo
from ozciv.sources import b9_forests as forests
from ozciv.sources import b9_koppen_climate as koppen

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CACHE_DIR = REPO_ROOT / "data" / "interim" / "terrain"
DEFAULT_GRID = REPO_ROOT / "data" / "frozen" / "grid.v1.json"
CRS = "EPSG:9473"

# Terrain classes, by their `terrain` index (DESIGN.md §4.1).
DESERT, GRASSLAND, TROPICAL, SUBTROPICAL, TEMPERATE, ALPINE = range(6)
CLASS_NAMES = ("Desert", "Grassland", "Tropical", "Subtropical", "Temperate", "Alpine")
CLIMATE_COLUMNS = ["cells_desert", "cells_grassland", "cells_tropical", "cells_subtropical", "cells_temperate"]
MAJOR_CLASS = {0: TROPICAL, 1: TROPICAL, 2: SUBTROPICAL, 3: DESERT, 4: GRASSLAND, 5: TEMPERATE}
"""The major-zones grid's codes: 0 Equatorial, 1 Tropical, 2 Subtropical, 3 Desert, 4 Grassland,
5 Temperate (DESIGN.md §4.4 check 3, re-ruled 2026-11-30). Equatorial and Tropical are both tropical."""

# Terrain features, by their bit (DESIGN.md §4.1).
FOREST, HILLS, MOUNTAINS, SALT_LAKE = 1, 2, 4, 8
FEATURE_NAMES = {FOREST: "Forest", HILLS: "Hills", MOUNTAINS: "Mountains", SALT_LAKE: "Salt lake"}

ALPINE_M, ALPINE_SOUTH_M, ALPINE_SOUTH_LAT = 1500.0, 1200.0, -40.0
FOREST_SHARE, HILLS_M, MOUNTAINS_M, SALT_LAKE_M = 0.35, 200.0, 500.0, -5.0
DENSE_COVER, RAINFOREST = (2, 3, 4), "Rainforest"
FOREST_RULE_VERSION = 1
"""Goes up whenever the dense-forest rule changes, so the forest cache is rebuilt (ruling 7)."""
INT16_MIN = -32768
ROWS_PER_WINDOW = 256

COLUMNS = ["hex", "terrain", "feature", "high_ground", "relief", "mean_elevation", "forest_share", *CLIMATE_COLUMNS]

Move = Callable[[np.ndarray, np.ndarray], tuple[np.ndarray, np.ndarray]]
"""Moves x and y arrays from one CRS to another, e.g. a pyproj `Transformer.transform`."""


# --- the measures (DESIGN.md §4.2) ---


def elevation_measures(values: np.ndarray, group: np.ndarray, n: int) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """High ground (95th percentile), relief (95th − 5th) and mean per hex; NaN for a hex with no cell.

    Percentiles interpolate linearly, NumPy's default."""
    high, relief, mean = np.full(n, np.nan), np.full(n, np.nan), np.full(n, np.nan)
    order = np.lexsort((values, group))
    v, g = np.asarray(values, dtype=np.float64)[order], group[order]
    starts = np.flatnonzero(np.r_[True, g[1:] != g[:-1]]) if len(g) else np.array([], dtype=np.int64)
    ends = np.r_[starts[1:], len(g)]
    for s, e in zip(starts, ends, strict=True):
        p5, p95 = np.percentile(v[s:e], [5, 95])
        k = g[s]
        high[k], relief[k], mean[k] = p95, p95 - p5, v[s:e].mean()
    return high, relief, mean


def major_classes(codes: np.ndarray) -> np.ndarray:
    """The terrain class of each cell of the major-zones grid; any code but 0 to 5 is an error."""
    codes = np.asarray(codes, dtype=np.float64)
    known = np.isin(codes, list(MAJOR_CLASS))
    if not known.all():
        raise ValueError(f"Köppen major grid: code {codes[~known][0]} is not one of 0 to 5")
    lookup = np.array([MAJOR_CLASS[c] for c in range(6)])
    return lookup[codes.astype(np.int64)]


def climate_counts(classes: np.ndarray, group: np.ndarray, n: int) -> np.ndarray:
    """Cells of each climate class (desert to temperate) per hex, shape (n, 5)."""
    flat = np.bincount(group * 5 + classes, minlength=n * 5)
    return flat.reshape(n, 5).astype(np.int64)


def climate_class(counts: np.ndarray) -> np.ndarray:
    """The class with the most cells; a tie goes to the lower `terrain` index."""
    return np.argmax(np.asarray(counts), axis=1)  # argmax takes the first of equal maxima


def terrain_class(climate: np.ndarray, high_ground: np.ndarray, lat: np.ndarray) -> np.ndarray:
    """Alpine is tested first and replaces the climate class (DESIGN.md §4.1)."""
    limit = np.where(lat < ALPINE_SOUTH_LAT, ALPINE_SOUTH_M, ALPINE_M)
    return np.where(high_ground >= limit, ALPINE, climate).astype(np.int64)


def feature_bits(relief: np.ndarray, mean_elevation: np.ndarray, forest_share: np.ndarray) -> np.ndarray:
    """Forest, hills or mountains; a salt lake has no other feature (DESIGN.md §4.1)."""
    bits = np.where(forest_share >= FOREST_SHARE, FOREST, 0)
    bits = bits | np.where(relief >= MOUNTAINS_M, MOUNTAINS, np.where(relief >= HILLS_M, HILLS, 0))
    return np.where(mean_elevation <= SALT_LAKE_M, SALT_LAKE, bits).astype(np.int64)


def forest_share(dense: np.ndarray, cells: np.ndarray) -> np.ndarray:
    return np.asarray(dense, dtype=np.float64) / np.asarray(cells, dtype=np.float64)


def forest_lookups(table: pd.DataFrame) -> tuple[np.ndarray, np.ndarray]:
    """Two lookups indexed by raster value − INT16_MIN: whether the value is in the attribute table,
    and whether it is dense forest (`COVER_CODE` 2, 3 or 4, or `FOR_TYPE` "Rainforest")."""
    values = table["VALUE"].astype(np.int64).to_numpy()
    is_dense = (table["COVER_CODE"].isin(DENSE_COVER) | (table["FOR_TYPE"] == RAINFOREST)).to_numpy()
    valued = np.zeros(1 << 16, dtype=bool)
    dense = np.zeros(1 << 16, dtype=bool)
    valued[values - INT16_MIN] = True
    dense[values[is_dense] - INT16_MIN] = True
    return valued, dense


# --- which cells count for a hex (DESIGN.md §4.2) ---


@dataclass
class Hexagons:
    """The hexagons measured for the land hexes: the lattice hex itself, or for a displaced hex a
    hexagon of the same size at its region's true place. All in EPSG:9473 metres."""

    w: float
    x0: float
    y0: float
    hex: np.ndarray
    """The land hexes' ids, in grid order."""
    q: np.ndarray
    r: np.ndarray
    moved: np.ndarray
    """True for a displaced hex."""
    cx: np.ndarray
    cy: np.ndarray
    """The centre of the hexagon measured for each hex."""
    _lookup: np.ndarray = field(init=False, repr=False)

    def __post_init__(self) -> None:
        self._qmin, self._rmin = int(self.q.min()), int(self.r.min())
        lookup = np.full((int(self.q.max()) - self._qmin + 1, int(self.r.max()) - self._rmin + 1), -1, dtype=np.int64)
        stay = np.flatnonzero(~self.moved)
        lookup[self.q[stay] - self._qmin, self.r[stay] - self._rmin] = stay
        self._lookup = lookup
        self._feet = np.flatnonzero(self.moved)

    @classmethod
    def of(cls, grid: Mapping, regions) -> Hexagons:
        """`regions` is the GeoDataFrame `places.project_regions` returns, in EPSG:9473."""
        w = float(grid["hex_width_m"])
        x0, y0 = landmask.origin(grid["origin"]["i"], grid["origin"]["j"], w)
        h = grid["hexes"]
        kind = np.asarray(h["kind"], dtype=np.int64)
        ids = np.flatnonzero(kind == LAND)
        q = np.asarray(h["q"], dtype=np.int64)[ids]
        r = np.asarray(h["r"], dtype=np.int64)[ids]
        moved = np.asarray(h["displaced"], dtype=np.int64)[ids] == 1
        cx, cy = hm.centre(q.astype(float), r.astype(float), w, x0, y0)
        polygon = regions.set_index("sa3_code").geometry
        codes = np.asarray(h["region"], dtype=object)[ids]
        for k in np.flatnonzero(moved):
            cx[k], cy[k] = footprint_centre(polygon[codes[k]])
        return cls(w, x0, y0, ids, q, r, moved, cx, cy)

    def members(self, x: np.ndarray, y: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        """Pairs (cell index, position in `hex`) for every cell whose centre lies in a measured hexagon.

        A cell can belong to a lattice hex and to a displaced hex's footprint at once."""
        x, y = np.asarray(x, dtype=np.float64), np.asarray(y, dtype=np.float64)
        q, r = hm.to_hex(x, y, self.w, self.x0, self.y0)
        q, r = np.atleast_1d(q) - self._qmin, np.atleast_1d(r) - self._rmin
        inside = (q >= 0) & (r >= 0) & (q < self._lookup.shape[0]) & (r < self._lookup.shape[1])
        group = np.full(len(x), -1, dtype=np.int64)
        group[inside] = self._lookup[q[inside], r[inside]]
        cells = [np.flatnonzero(group >= 0)]
        groups = [group[cells[0]]]

        reach = self.w / hm.SQRT3  # the corner radius: every point of a hexagon is within it
        if len(self._feet) and len(x):
            near = self._feet[
                (self.cx[self._feet] + reach >= x.min()) & (self.cx[self._feet] - reach <= x.max())
                & (self.cy[self._feet] + reach >= y.min()) & (self.cy[self._feet] - reach <= y.max())
            ]  # fmt: skip
            if len(near):
                order = np.argsort(x, kind="stable")
                xs = x[order]
                for k in near:
                    lo, hi = np.searchsorted(xs, [self.cx[k] - reach, self.cx[k] + reach], side="left")
                    idx = order[lo:hi]
                    idx = idx[np.abs(y[idx] - self.cy[k]) <= reach]
                    if not len(idx):
                        continue
                    fq, fr = hm.to_hex(x[idx] - self.cx[k], y[idx] - self.cy[k], self.w)
                    hit = idx[(np.atleast_1d(fq) == 0) & (np.atleast_1d(fr) == 0)]
                    cells.append(hit)
                    groups.append(np.full(len(hit), k, dtype=np.int64))
        return np.concatenate(cells), np.concatenate(groups)


def footprint_centre(polygon) -> tuple[float, float]:
    """The region's centroid, or its representative point if the centroid falls outside it."""
    c = polygon.centroid
    if not polygon.contains(c):
        c = polygon.representative_point()
    return float(c.x), float(c.y)


def nearest_cell(px: float, py: float, x: np.ndarray, y: np.ndarray) -> int:
    """The cell whose centre is nearest (px, py); a tie goes to the lower index."""
    return int(np.argmin((x - px) ** 2 + (y - py) ** 2))


def cell_members(hexagons: Hexagons, land, x: np.ndarray, y: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Cells that count for each hex, for a source whose grid is small enough to test as points.

    `x` and `y` are the centres of the cells that have a value, in EPSG:9473; `land` is true land,
    prepared. A hex with no cell takes the one cell nearest its hexagon's centre (DESIGN.md §4.2)."""
    cell, group = hexagons.members(x, y)
    tested = np.unique(cell)
    on_land = np.zeros(len(x), dtype=bool)
    on_land[tested] = shapely.contains_xy(land, x[tested], y[tested])
    keep = on_land[cell]
    cell, group = cell[keep], group[keep]
    empty = np.flatnonzero(np.bincount(group, minlength=len(hexagons.hex)) == 0)
    extra = [nearest_cell(hexagons.cx[k], hexagons.cy[k], x, y) for k in empty]
    return np.r_[cell, np.array(extra, dtype=np.int64)], np.r_[group, empty]


# --- the forest raster, read in windows (rulings 6 and 7) ---


def count_window(
    values: np.ndarray,
    inside: np.ndarray,
    transform,
    valued: np.ndarray,
    dense: np.ndarray,
    hexagons: Hexagons,
    to_metres: Move,
) -> tuple[np.ndarray, np.ndarray]:
    """Dense-forest cells and all cells with a value in the attribute table, per hex, for one window.

    `inside` marks the cells whose centres are on true land; `transform` is the window's own."""
    index = values.astype(np.int32) - INT16_MIN
    rows, cols = np.nonzero(inside & valued[index])
    n = len(hexagons.hex)
    if not len(rows):
        return np.zeros(n, dtype=np.int64), np.zeros(n, dtype=np.int64)
    xs = transform.c + (cols + 0.5) * transform.a + (rows + 0.5) * transform.b
    ys = transform.f + (cols + 0.5) * transform.d + (rows + 0.5) * transform.e
    x, y = to_metres(xs, ys)
    cell, group = hexagons.members(np.asarray(x), np.asarray(y))
    is_dense = dense[index[rows, cols]][cell]
    total = np.bincount(group, minlength=n).astype(np.int64)
    dense_n = np.bincount(group, weights=is_dense, minlength=n).astype(np.int64)
    return dense_n, total


def forest_counts(
    path: Path,
    valued: np.ndarray,
    dense: np.ndarray,
    land_pieces: np.ndarray,
    hexagons: Hexagons,
    to_metres: Move,
    rows_per_window: int = ROWS_PER_WINDOW,
) -> tuple[np.ndarray, np.ndarray]:
    """Read the raster in full-width windows. In each, true land (`land_pieces`, already in the
    raster's CRS) is rasterised onto the raster's own grid with `all_touched=False`, which marks a
    cell when its centre is inside; that mask does not resample the source (ruling 6)."""
    import rasterio
    from rasterio.features import rasterize
    from rasterio.windows import Window, bounds

    n = len(hexagons.hex)
    dense_n, total_n = np.zeros(n, dtype=np.int64), np.zeros(n, dtype=np.int64)
    tree = shapely.STRtree(land_pieces)
    with rasterio.open(path) as ds:
        for row0 in range(0, ds.height, rows_per_window):
            window = Window(0, row0, ds.width, min(rows_per_window, ds.height - row0))
            touching = tree.query(shapely.box(*bounds(window, ds.transform)))
            if not len(touching):
                continue
            shape = (int(window.height), int(window.width))
            wt = ds.window_transform(window)
            mask = rasterize(
                ((g, 1) for g in land_pieces[touching]), out_shape=shape, transform=wt,
                fill=0, all_touched=False, dtype="uint8",
            )  # fmt: skip
            if not mask.any():
                continue
            d, t = count_window(ds.read(1, window=window), mask.astype(bool), wt, valued, dense, hexagons, to_metres)
            dense_n += d
            total_n += t
    return dense_n, total_n


def forest_nearest(
    path: Path, valued: np.ndarray, dense: np.ndarray, px: float, py: float, to_raster: Move, to_metres: Move
) -> bool:
    """Whether the valued cell nearest (px, py) in EPSG:9473 is dense forest, for a hex with no
    forest cell (DESIGN.md §4.2). The search window grows until it holds the nearest cell."""
    import rasterio
    from rasterio.windows import from_bounds

    with rasterio.open(path) as ds:
        rx, ry = (float(np.asarray(v).ravel()[0]) for v in to_raster(np.array([px]), np.array([py])))
        step = abs(ds.transform.a)
        half = 16 * step
        while True:
            window = from_bounds(rx - half, ry - half, rx + half, ry + half, ds.transform)
            window = window.round_offsets().round_lengths().intersection(
                rasterio.windows.Window(0, 0, ds.width, ds.height)
            )
            values = ds.read(1, window=window)
            index = values.astype(np.int32) - INT16_MIN
            rows, cols = np.nonzero(valued[index])
            whole = window.width == ds.width and window.height == ds.height
            if len(rows):
                wt = ds.window_transform(window)
                x, y = to_metres(wt.c + (cols + 0.5) * wt.a, wt.f + (rows + 0.5) * wt.e)
                k = nearest_cell(px, py, np.asarray(x), np.asarray(y))
                reach = float(np.hypot(np.asarray(x)[k] - px, np.asarray(y)[k] - py))
                if whole or half >= reach + 2 * step:  # nothing outside the window can be nearer
                    return bool(dense[index[rows[k], cols[k]]])
                half = reach + 2 * step
            elif whole:
                raise ValueError(f"{path.name}: no cell has a value")
            else:
                half *= 2


def forest_cache_path(cache_dir: Path, raster_sha256: str, table_sha256: str, grid_sha256: str, version: int) -> Path:
    """Named for the raster, the attribute table, the grid and the dense-forest rule (ruling 7)."""
    return cache_dir / f"forest_counts_r{raster_sha256[:16]}_a{table_sha256[:16]}_g{grid_sha256[:16]}_v{version}.csv"


def cached_forest_counts(
    path: Path, hex_ids: np.ndarray, compute: Callable[[], tuple[np.ndarray, np.ndarray]]
) -> tuple[np.ndarray, np.ndarray, bool]:
    """Dense-forest cells and all cells per hex, and whether they came from the cache."""
    if path.exists():
        frame = pd.read_csv(path)
        if not np.array_equal(frame["hex"].to_numpy(), hex_ids):
            raise ValueError(f"{path}: the forest cache holds other hexes; delete it")
        return frame["dense"].to_numpy(np.int64), frame["cells"].to_numpy(np.int64), True
    dense_n, cells = compute()
    path.parent.mkdir(parents=True, exist_ok=True)
    partial = path.with_name(path.name + ".part")
    pd.DataFrame({"hex": hex_ids, "dense": dense_n, "cells": cells}).to_csv(partial, index=False, lineterminator="\n")
    partial.replace(path)
    return np.asarray(dense_n, dtype=np.int64), np.asarray(cells, dtype=np.int64), False


# --- one row per land hex (ruling 5) ---


def assemble(
    hex_ids: np.ndarray,
    elevation: tuple[np.ndarray, np.ndarray, np.ndarray],
    climate: np.ndarray,
    forest: tuple[np.ndarray, np.ndarray],
    lat: np.ndarray,
) -> pd.DataFrame:
    """The rules of DESIGN.md §4.1 over the measures; `lat` is each measured hexagon's centre."""
    high, relief, mean = elevation
    share = forest_share(*forest)
    frame = pd.DataFrame(
        {
            "hex": np.asarray(hex_ids, dtype=np.int64),
            "terrain": terrain_class(climate_class(climate), high, lat),
            "feature": feature_bits(relief, mean, share),
            "high_ground": high,
            "relief": relief,
            "mean_elevation": mean,
            "forest_share": share,
            **{c: np.asarray(climate)[:, i] for i, c in enumerate(CLIMATE_COLUMNS)},
        }
    )
    return frame.sort_values("hex", kind="stable").reset_index(drop=True)


def terrain(
    grid: Mapping,
    regions,
    raw_dir: Path,
    *,
    grid_sha256: str | None = None,
    cache_dir: Path = DEFAULT_CACHE_DIR,
    rows_per_window: int = ROWS_PER_WINDOW,
) -> pd.DataFrame:
    """One row per land hex, sorted by `hex`, with the columns of `COLUMNS`.

    `regions` is the GeoDataFrame `places.project_regions` returns. `grid_sha256` names the forest
    cache; it defaults to the frozen `grid.v1.json`'s. `frame.attrs["forest_counts"]` says whether
    the forest counts came from the "cache" or the "raster"."""
    from pyproj import Transformer
    from pyproj.network import set_network_enabled

    set_network_enabled(False)  # never download transformation grids: the cells counted must not depend on the machine
    if grid_sha256 is None:
        grid_sha256 = hashlib.sha256(DEFAULT_GRID.read_bytes()).hexdigest()
    hexagons = Hexagons.of(grid, regions)
    seated = regions[~regions["sa3_code"].isin(grid["inset_regions"])].sort_values("sa3_code")
    land = landmask.true_land(list(seated.geometry))
    shapely.prepare(land.union)
    n = len(hexagons.hex)
    from_lonlat = Transformer.from_crs(4326, CRS, always_xy=True)

    # Elevation: the cell centres as points.
    lat, lon = etopo.cell_centres()
    cells = etopo.read_cells(raw_dir / etopo.EtopoElevation.id / etopo.FILE)
    lon2, lat2 = np.meshgrid(lon, lat)
    x, y = from_lonlat.transform(lon2.ravel(), lat2.ravel())
    cell, group = cell_members(hexagons, land.union, np.asarray(x), np.asarray(y))
    elevation = elevation_measures(cells.ravel()[cell], group, n)

    # Climate: the major-zones grid; a cell with no value is ignored.
    codes, transform = koppen.read_grid(raw_dir / koppen.KoppenClimate.id / koppen.MAJOR)
    rows, cols = np.nonzero(~np.isnan(codes))
    clon = transform.c + (cols + 0.5) * transform.a
    clat = transform.f + (rows + 0.5) * transform.e
    x, y = from_lonlat.transform(clon, clat)
    cell, group = cell_members(hexagons, land.union, np.asarray(x), np.asarray(y))
    climate = climate_counts(major_classes(codes[rows, cols])[cell], group, n)

    # Forest: the 100 m raster in windows, its counts cached (ruling 7).
    forest_dir = raw_dir / forests.Forests.id
    manifest = {e.file: e.sha256 for e in Manifest.load(raw_dir / MANIFEST_NAME).entries}
    keys = [f"{forests.Forests.id}/{name}" for name in (forests.RASTER, forests.TABLE)]
    missing = [k for k in keys if k not in manifest]
    if missing:
        raise ValueError(f"the manifest has no entry for {', '.join(missing)}: run `ozciv fetch b9-forests`")
    cache = forest_cache_path(cache_dir, manifest[keys[0]], manifest[keys[1]], grid_sha256, FOREST_RULE_VERSION)

    def compute() -> tuple[np.ndarray, np.ndarray]:
        import rasterio

        valued, dense = forest_lookups(forests.Forests().parse(forest_dir))
        raster = forest_dir / forests.RASTER
        with rasterio.open(raster) as ds:
            raster_crs = ds.crs
        to_raster = Transformer.from_crs(CRS, raster_crs, always_xy=True)
        to_metres = Transformer.from_crs(raster_crs, CRS, always_xy=True)
        pieces = shapely.transform(land.pieces, lambda xy: np.column_stack(to_raster.transform(xy[:, 0], xy[:, 1])))
        dense_n, total_n = forest_counts(raster, valued, dense, pieces, hexagons, to_metres.transform, rows_per_window)
        for k in np.flatnonzero(total_n == 0):
            nearest = forest_nearest(
                raster, valued, dense, hexagons.cx[k], hexagons.cy[k], to_raster.transform, to_metres.transform
            )
            dense_n[k], total_n[k] = int(nearest), 1
        return dense_n, total_n

    dense_n, total_n, from_cache = cached_forest_counts(cache, hexagons.hex, compute)

    _, centre_lat = Transformer.from_crs(CRS, 4326, always_xy=True).transform(hexagons.cx, hexagons.cy)
    frame = assemble(hexagons.hex, elevation, climate, (dense_n, total_n), np.asarray(centre_lat))
    frame.attrs["forest_counts"] = "cache" if from_cache else "raster"
    return frame
