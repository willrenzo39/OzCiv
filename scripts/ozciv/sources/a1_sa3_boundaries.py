"""A1 — ABS SA3 boundaries, ASGS Edition 3 (shapefile, GDA2020) (PLAN §6.1)."""

from __future__ import annotations

from pathlib import Path

import geopandas as gpd

from ozciv.sources._abs import ABS, ASGS3, LICENCE
from ozciv.sources.base import Download, Source

ZIP = "SA3_2021_AUST_SHP_GDA2020.zip"


class Sa3Boundaries(Source):
    id = "a1-sa3-boundaries"
    publisher = ABS
    licence = LICENCE
    reference_period = "2021"
    key = "sa3_code"

    def downloads(self):
        return [Download(ASGS3 + "digital-boundary-files/" + ZIP, ZIP)]

    def parse(self, raw_dir: Path) -> gpd.GeoDataFrame:
        """Every SA3 code with its polygon; non-spatial codes have no geometry."""
        gdf = gpd.read_file(f"zip://{(raw_dir / ZIP).as_posix()}")
        gdf = gdf.rename(columns={"SA3_CODE21": "sa3_code"})
        gdf["sa3_code"] = gdf["sa3_code"].astype(str)
        gdf["has_geometry"] = ~(gdf.geometry.isna() | gdf.geometry.is_empty)
        return gdf
