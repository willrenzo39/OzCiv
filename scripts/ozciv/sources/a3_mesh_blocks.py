"""A3 — ABS mesh-block allocation files and the 2021 Census mesh-block counts (PLAN §6.1, §6.4).

The bridge (session 3.1a) converts council-area and postcode data to SA3 through mesh blocks,
weighted by population. The allocation files say which SA3, council and postcode each mesh block
belongs to; the Census mesh-block counts supply the population weights (located in session 1.2).
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources._abs import ABS, ASGS3, LICENCE
from ozciv.sources._read import allocation
from ozciv.sources.base import Download, Source

LGA_YEARS = range(2021, 2026)
MB_COUNTS_URL = (
    "https://www.abs.gov.au/census/guide-census-data/mesh-block-counts/2021/"
    "Mesh%20Block%20Counts%2C%202021.xlsx"
)
MB_COUNTS = "mesh_block_counts_2021.xlsx"


class MeshBlocks(Source):
    id = "a3-mesh-blocks"
    publisher = ABS
    licence = LICENCE
    reference_period = "2021 (council areas 2021 to 2025)"
    key = "mb_code"

    def downloads(self):
        names = ["MB_2021_AUST.xlsx", *(f"LGA_{y}_AUST.xlsx" for y in LGA_YEARS), "POA_2021_AUST.xlsx"]
        return [
            *(Download(ASGS3 + "allocation-files/" + n, n) for n in names),
            Download(MB_COUNTS_URL, MB_COUNTS),
        ]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """One row per 2021 mesh block: its SA3, council area each year, postcode, Census counts."""
        df = allocation(
            raw_dir / "MB_2021_AUST.xlsx",
            {"MB_CODE_2021": "mb_code", "MB_CATEGORY_2021": "mb_category", "SA3_CODE_2021": "sa3_code"},
        )
        for year in LGA_YEARS:
            lga = allocation(
                raw_dir / f"LGA_{year}_AUST.xlsx",
                {"MB_CODE_2021": "mb_code", f"LGA_CODE_{year}": f"lga_code_{year}"},
            )
            df = df.merge(lga, on="mb_code", how="left", validate="one_to_one")
        poa = allocation(
            raw_dir / "POA_2021_AUST.xlsx", {"MB_CODE_2021": "mb_code", "POA_CODE_2021": "poa_code"}
        )
        df = df.merge(poa, on="mb_code", how="left", validate="one_to_one")
        return df.merge(_counts(raw_dir), on="mb_code", how="left", validate="one_to_one")


def _counts(raw_dir: Path) -> pd.DataFrame:
    """Census 2021 persons and dwellings per mesh block, from every "Table N" sheet."""
    sheets = pd.read_excel(raw_dir / MB_COUNTS, sheet_name=None, header=None, dtype=str)
    frames = []
    for name, sheet in sheets.items():
        if not name.startswith("Table"):
            continue
        header = sheet.index[sheet[0] == "MB_CODE_2021"][0]
        body = sheet.iloc[header + 1 :, :6]
        body.columns = sheet.iloc[header, :6].tolist()
        frames.append(body[body["MB_CODE_2021"].str.fullmatch(r"\d{11}", na=False)])
    counts = pd.concat(frames)
    return pd.DataFrame(
        {
            "mb_code": counts["MB_CODE_2021"],
            "persons": pd.to_numeric(counts["Person"]).astype("int64"),
            # Blank for each state's "no usual address" mesh block (…09499).
            "dwellings": pd.to_numeric(counts["Dwelling"]).astype("Int64"),
        }
    )
