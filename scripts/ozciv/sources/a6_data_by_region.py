"""A6 — ABS Data by Region at SA3, one call to the ABS Data API (PLAN §6.1).

The API carries no licence of its own; the ABS copyright page puts all ABS material under
CC BY 4.0 (checked 2026-11-28, DATA_AUDIT field notes).
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources._abs import ABS, LICENCE
from ozciv.sources.base import Download, Source

MEASURES = (
    "ERP_P_20",  # estimated resident population
    "INCOME_2",  # median employee income
    "CABEE_5",  # businesses
    "HOUSES_2",  # established house sales
    "HOUSES_3",  # median price of established house sales
    "BUILDING_4",  # dwelling approvals
    "SOLAR_7",  # rooftop solar installations
    "STRESS_17",  # renting households paying over 30% of income
    "RENT_4",  # median weekly rent
)
URL = "https://data.api.abs.gov.au/rest/data/ABS,ABS_REGIONAL_ASGS2021/" + "+".join(MEASURES) + ".SA3..A"
FILE = "data_by_region_sa3.csv"


class DataByRegion(Source):
    id = "a6-data-by-region"
    publisher = ABS
    licence = LICENCE
    reference_period = "2011 to 2025, by measure"
    key = "sa3_code"

    def downloads(self):
        return [Download(URL, FILE, headers=(("accept", "application/vnd.sdmx.data+csv"),))]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """Long table: one row per measure, region and year. Suppressed regions are simply absent."""
        df = pd.read_csv(raw_dir / FILE, dtype={"ASGS_2021": str})
        # These were empty on 2026-11-28. A multiplier or a status flag would change what a value
        # means, so refuse rather than drop them.
        for col in ("UNIT_MULT", "OBS_STATUS"):
            if df[col].notna().any():
                raise ValueError(f"{FILE}: {col} is now populated; read it before using the values")
        columns = {"MEASURE": "measure", "ASGS_2021": "sa3_code", "TIME_PERIOD": "year", "OBS_VALUE": "value"}
        out = df.rename(columns=columns)[list(columns.values())]
        return out.astype({"year": "int64", "value": "float64"})
