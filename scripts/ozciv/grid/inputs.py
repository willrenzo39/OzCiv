"""Real inputs for the grid: region polygons, capital cities, populations, the population grid.

PHASES 2.1, ruling 1. Polygons come from the A1 parse and are projected to EPSG:9473. A region is
in a capital city by `GCCSA_NAME_2021` in A2. Its population is the June 2025 estimate in the A7
table. The population grid's cell centres are transformed to EPSG:9473 as points; the raster is
never resampled.
"""

from __future__ import annotations

import hashlib
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import pandas as pd

GRID_CRS = 9473
POP_GRID_ZIP = "population_grid_geotiff.zip"
POP_GRID_TIF = "apgr25_1_0_0.tif"
POP_GRID_CRS = 3577
POP_YEAR = "erp_2025"

INSET_REGIONS = ("90101", "90102", "90104", "10803")
"""Christmas Island, Cocos (Keeling) Islands, Norfolk Island, Lord Howe Island (ADR-0006)."""


@dataclass
class Regions:
    """Seated regions, sorted by SA3 code. Every array is aligned with `code`."""

    code: list[str]
    name: list[str]
    capital: list[str | None]
    """The capital city ("Greater Sydney", …, "Australian Capital Territory") or None."""
    sa4: list[str]
    geometry: np.ndarray
    population: np.ndarray


@dataclass
class PopulationGrid:
    """Grid cells with people in them: centres in grid metres, and persons."""

    x: np.ndarray
    y: np.ndarray
    value: np.ndarray


@dataclass
class GridInputs:
    regions: Regions
    inset: list[str]
    pop_grid: PopulationGrid
    hashes: dict[str, str]


def capital_city(gccsa_name: str) -> str | None:
    if gccsa_name.startswith("Greater ") or gccsa_name == "Australian Capital Territory":
        return gccsa_name
    return None


def load(raw_dir: Path, inset: tuple[str, ...] = INSET_REGIONS) -> GridInputs:
    from ozciv.sources.a1_sa3_boundaries import ZIP as A1_ZIP
    from ozciv.sources.a1_sa3_boundaries import Sa3Boundaries
    from ozciv.sources.a2_sa3_allocation import FILE as A2_FILE
    from ozciv.sources.a2_sa3_allocation import Sa3Allocation
    from ozciv.sources.a7_regional_population import TABLES as A7_TABLES
    from ozciv.sources.a7_regional_population import RegionalPopulation

    a1_dir = raw_dir / Sa3Boundaries.id
    a2_dir = raw_dir / Sa3Allocation.id
    a7_dir = raw_dir / RegionalPopulation.id

    gdf = Sa3Boundaries().parse(a1_dir)
    gdf = gdf[gdf["has_geometry"] & ~gdf["sa3_code"].isin(inset)].to_crs(GRID_CRS)
    alloc = Sa3Allocation().parse(a2_dir).set_index("sa3_code")
    pop = RegionalPopulation().parse(a7_dir).set_index("sa3_code")

    gdf = gdf.sort_values("sa3_code").reset_index(drop=True)
    codes = gdf["sa3_code"].tolist()
    missing = [c for c in codes if c not in pop.index or pd.isna(pop.at[c, POP_YEAR])]
    if missing:
        raise ValueError(f"no June 2025 population for seated regions: {', '.join(missing)}")

    regions = Regions(
        code=codes,
        name=gdf["SA3_NAME21"].tolist(),
        capital=[capital_city(alloc.at[c, "GCCSA_NAME_2021"]) for c in codes],
        sa4=gdf["SA4_NAME21"].tolist(),
        geometry=np.array(gdf.geometry.values, dtype=object),
        population=np.array([int(pop.at[c, POP_YEAR]) for c in codes], dtype=np.int64),
    )
    paths = [a1_dir / A1_ZIP, a2_dir / A2_FILE, a7_dir / A7_TABLES, a7_dir / POP_GRID_ZIP]
    return GridInputs(
        regions=regions,
        inset=sorted(inset),
        pop_grid=read_population_grid(a7_dir / POP_GRID_ZIP),
        hashes={f"{p.parent.name}/{p.name}": sha256(p) for p in paths},
    )


def read_population_grid(zip_path: Path) -> PopulationGrid:
    import rasterio

    with rasterio.open(f"zip+file://{zip_path.as_posix()}!{POP_GRID_TIF}") as src:
        if src.crs is None or src.crs.to_epsg() != POP_GRID_CRS:
            raise ValueError(f"{POP_GRID_TIF} is in {src.crs}, expected EPSG:{POP_GRID_CRS}")
        values = src.read(1)
        nodata = src.nodata
        transform = src.transform
    return population_points(values, transform, nodata, POP_GRID_CRS)


def population_points(values: np.ndarray, transform, nodata, crs: int) -> PopulationGrid:
    """Centres of the cells holding people, transformed to the grid's CRS as points."""
    from pyproj import Transformer
    from pyproj.network import set_network_enabled

    ok = values > 0
    if nodata is not None:
        ok &= values != nodata
    rows, cols = np.nonzero(ok)
    xs = transform.c + (cols + 0.5) * transform.a + (rows + 0.5) * transform.b
    ys = transform.f + (cols + 0.5) * transform.d + (rows + 0.5) * transform.e
    if crs != GRID_CRS:
        set_network_enabled(False)  # a datum shift under 2 m does not matter at 1 km cells
        xs, ys = Transformer.from_crs(crs, GRID_CRS, always_xy=True).transform(xs, ys)
    return PopulationGrid(np.asarray(xs, dtype=float), np.asarray(ys, dtype=float), values[rows, cols].astype(float))


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def lonlat(x: float, y: float) -> tuple[float, float]:
    """Grid metres to GDA2020 longitude and latitude."""
    from pyproj import Transformer

    lon, lat = Transformer.from_crs(GRID_CRS, 7844, always_xy=True).transform(x, y)
    return float(lon), float(lat)
