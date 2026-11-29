"""B10 — ABS Value of Agricultural Commodities Produced, 2020–21 (PLAN §6.2; PHASES 3.1c, ruling 12)."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources._abs import ABS, LICENCE
from ozciv.sources.base import Download, Source

URL = (
    "https://www.abs.gov.au/statistics/industry/agriculture/value-agricultural-commodities-produced-australia/"
    "2020-21/VACPDCASGS202021.xlsx"
)
FILE = "VACPDCASGS202021.xlsx"
SHEET = "Table 1"
HEADER_ROW = 6
"""Zero-based: the header is on the seventh row."""


class AgriculturalValue(Source):
    id = "b10-agricultural-value"
    publisher = ABS
    licence = LICENCE
    reference_period = "2020–21"
    key = "region_code"
    region_keyed = False

    def downloads(self):
        return [Download(URL, FILE)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """Every region-and-commodity row of Table 1. "np" (withheld) is missing and marked `withheld`.

        Region codes are text: 1 digit for Australia and the states, 3 for SA4s, 9 for SA2s.
        """
        df = pd.read_excel(raw_dir / FILE, sheet_name=SHEET, header=HEADER_ROW, dtype=str)
        df.columns = df.columns.str.strip()
        df = df[df["Region code"].str.fullmatch(r"\d+", na=False)]
        gross = df["Gross value ($)"].str.strip()
        return pd.DataFrame(
            {
                "region_code": df["Region code"],
                "region_label": df["Region label"],
                "commodity": df["Commodity description"],
                "gross_value": pd.to_numeric(gross.where(gross != "np"), errors="raise"),
                "withheld": (gross == "np").to_numpy(),
            }
        ).reset_index(drop=True)
