"""A5 — Census 2021 Working Population Profile DataPack at SA3, short headers (PLAN §6.1)."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources._abs import ABS, DATAPACKS, LICENCE
from ozciv.sources._read import census_tables
from ozciv.sources.base import Download, Source

PACK = "2021_WPP_SA3_for_AUS_short-header.zip"


class CensusWpp(Source):
    id = "a5-census-wpp"
    publisher = ABS
    licence = LICENCE
    reference_period = "August 2021"
    key = "sa3_code"

    def downloads(self):
        return [Download(DATAPACKS + PACK, PACK)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """W09 industry by place of work, keyed by the SA3 people work in."""
        return census_tables(raw_dir / PACK, ["W09A", "W09B"], "POW_SA3_CODE_2021")
