"""B8 — National Indicative Aggregated Fire Extent Dataset, 2019–20 (PLAN §6.2; PHASES 3.1c, ruling 10)."""

from __future__ import annotations

from pathlib import Path

import geopandas as gpd

from ozciv.sources.base import Download, Source

URL = (
    "https://services1.arcgis.com/gtRkYQyUQLMTM1uS/arcgis/rest/services/NIAFED_v20200623/FeatureServer/0/query"
    "?where=1=1&outFields=*&outSR=4326&maxAllowableOffset=0.01&f=geojson"
)
FILE = "niafed_2019_20.geojson"


class FireExtent(Source):
    id = "b8-fire-extent-2019-20"
    # Read from the service's ArcGIS item (owner DCCEEW_Geospatial), 2026-11-29. DAWE made the dataset;
    # DCCEEW took over that portfolio in July 2022 and hosts it now.
    publisher = "Australian Government Department of Climate Change, Energy, the Environment and Water"
    licence = "CC BY 3.0 AU"
    reference_period = "July 2019 to June 2020"
    key = "FID"
    region_keyed = False

    def downloads(self):
        return [Download(URL, FILE)]

    def parse(self, raw_dir: Path) -> gpd.GeoDataFrame:
        """The national extent as served: one multipolygon in EPSG:4326, uncut. `places` cuts it."""
        gdf = gpd.read_file(raw_dir / FILE)
        if "FID" not in gdf.columns:
            raise ValueError(f"{FILE}: no FID field")
        gdf["FID"] = gdf["FID"].astype("int64").astype(str)
        return gdf.set_crs("EPSG:4326", allow_override=True)
