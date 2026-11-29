"""A7 — ABS Regional Population 2024–25: population by SA2 and above, and the 1 km grid (PLAN §6.1).

The grid is `apgr25_1_0_0.tif` inside GEOTIFF.zip (file name confirmed 2026-11-28). It is read per
hex in session 3.1b; `parse` covers the SA3 table only.
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources._abs import ABS, LICENCE
from ozciv.sources._read import is_sa3_code, to_number
from ozciv.sources.base import Download, Source

RELEASE = "https://www.abs.gov.au/statistics/people/population/regional-population/2024-25/"
TABLES = "32180DS0003_2001-25.xlsx"


class RegionalPopulation(Source):
    id = "a7-regional-population"
    publisher = ABS
    licence = LICENCE
    reference_period = "30 June 2001 to 30 June 2025"
    key = "sa3_code"

    def downloads(self):
        return [
            Download(RELEASE + TABLES, TABLES),
            Download(RELEASE + "GEOTIFF.zip", "population_grid_geotiff.zip"),
        ]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """Table 2: estimated resident population per SA3, a column per 30 June from 2001."""
        sheet = pd.read_excel(raw_dir / TABLES, sheet_name="Table 2", header=None, dtype=str)
        header = sheet.index[sheet[0] == "S/T code"][0]
        years = sheet.iloc[header - 1]
        body = sheet.iloc[header + 1 :]
        body = body[is_sa3_code(body[6])]
        out = pd.DataFrame({"sa3_code": body[6], "sa3_name": body[7]})
        for col in sheet.columns[8:]:
            if pd.notna(years[col]):
                # ".." marks a year with no estimate for that region.
                out[f"erp_{int(float(years[col]))}"] = to_number(body[col]).astype("Int64")
        return out.reset_index(drop=True)


def sa2_rows(raw_dir: Path) -> pd.DataFrame:
    """Table 1: one row per SA2 with its SA3 code, its name and a column per 30 June (PHASES 3.3c,
    ruling 3). The rows kept are those whose SA2 code is nine digits."""
    sheet = pd.read_excel(raw_dir / TABLES, sheet_name="Table 1", header=None, dtype=str)
    header = sheet.index[sheet[0] == "S/T code"][0]
    years = sheet.iloc[header - 1]
    body = sheet.iloc[header + 1 :]
    body = body[body[8].astype("string").str.fullmatch(r"\d{9}").fillna(False).astype(bool)]
    if not is_sa3_code(body[6]).all():
        raise ValueError(f"{TABLES} Table 1: an SA2 row without a five-digit SA3 code")
    out = pd.DataFrame({"sa2_code": body[8], "sa2_name": body[9], "sa3_code": body[6]})
    for col in sheet.columns[10:]:
        if pd.notna(years[col]):
            out[f"erp_{int(float(years[col]))}"] = to_number(body[col]).astype("Int64")
    return out.reset_index(drop=True)
