"""B1 — Geoscience Australia, Australian Operating Mines 2025 (PLAN §6.2; PHASES 3.1c, ruling 1)."""

from __future__ import annotations

from pathlib import Path

import geopandas as gpd

from ozciv.sources._ga import GA, LICENCE, read_points
from ozciv.sources.base import Download, Source

URL = (
    "https://services.ga.gov.au/gis/rest/services/AustralianOperatingMines/MapServer/0/query"
    "?where=1=1&outFields=*&outSR=4326&f=geojson"
)
FILE = "operating_mines.geojson"


class OperatingMines(Source):
    id = "b1-operating-mines"
    publisher = GA
    licence = LICENCE
    reference_period = "2025"
    key = "objectid"
    region_keyed = False

    def downloads(self):
        return [Download(URL, FILE)]

    def parse(self, raw_dir: Path) -> gpd.GeoDataFrame:
        """One row per operating mine, in EPSG:4326."""
        return read_points(raw_dir / FILE, ["objectid", "name", "state", "status", "commodity_group"])
