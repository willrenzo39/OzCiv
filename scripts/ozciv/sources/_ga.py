"""Shared by the two Geoscience Australia map services (B1, B2)."""

from __future__ import annotations

from pathlib import Path

import geopandas as gpd

GA = "Geoscience Australia"
LICENCE = "CC BY 4.0"


def read_points(path: Path, columns: list[str]) -> gpd.GeoDataFrame:
    """A GeoJSON query result: the named fields and the points, with `objectid` as text."""
    gdf = gpd.read_file(path)
    missing = [c for c in columns if c not in gdf.columns]
    if missing:
        raise ValueError(f"{path.name}: missing fields {missing}")
    out = gdf[[*columns, "geometry"]].copy()
    out["objectid"] = out["objectid"].astype("int64").astype(str)
    return out.set_crs("EPSG:4326", allow_override=True)
