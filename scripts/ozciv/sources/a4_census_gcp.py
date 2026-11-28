"""A4 — Census 2021 General Community Profile DataPack at SA3, short headers (PLAN §6.1)."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources._abs import ABS, DATAPACKS, LICENCE
from ozciv.sources._read import census_tables
from ozciv.sources.base import Download, Source

PACK = "2021_GCP_SA3_for_AUS_short-header.zip"
# G01 for the population check; the rest are the tables PLAN §6.1 names, by file id.
TABLES = [
    "G01", "G02", "G03", "G07", "G15", "G36", "G46A", "G46B", "G49A", "G49B",
    "G50A", "G50B", "G50C", "G54A", "G54B", "G54C", "G54D",
]  # fmt: skip


class CensusGcp(Source):
    id = "a4-census-gcp"
    publisher = ABS
    licence = LICENCE
    reference_period = "August 2021"
    key = "sa3_code"

    def downloads(self):
        return [Download(DATAPACKS + PACK, PACK)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """The named tables, one row per SA3 code in the pack (non-spatial codes included)."""
        return census_tables(raw_dir / PACK, TABLES, "SA3_CODE_2021")
