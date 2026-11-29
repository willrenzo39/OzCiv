"""B2 — Geoscience Australia, Major Power Stations (PLAN §6.2; PHASES 3.1c, rulings 1 and 7)."""

from __future__ import annotations

from pathlib import Path

import geopandas as gpd

from ozciv.sources._ga import GA, LICENCE, read_points
from ozciv.sources.base import Download, Source

URL = (
    "https://services.ga.gov.au/gis/rest/services/Electricity_Infrastructure/MapServer/1/query"
    "?where=1=1&outFields=*&outSR=4326&f=geojson"
)
FILE = "power_stations.geojson"
COLUMNS = [
    "objectid",
    "feature_name",
    "status",
    "primary_fuel_type",
    "primary_fuel_type_descriptor",
    "generation_capacity_mw",
    "state",
    "attribute_source_date",
]


class PowerStations(Source):
    id = "b2-power-stations"
    publisher = GA
    licence = LICENCE
    reference_period = "edited to April 2026"
    key = "objectid"
    region_keyed = False

    def downloads(self):
        return [Download(URL, FILE)]

    def parse(self, raw_dir: Path) -> gpd.GeoDataFrame:
        """Every station, whatever its status, in EPSG:4326. `places` keeps the operational ones."""
        return read_points(raw_dir / FILE, COLUMNS)
