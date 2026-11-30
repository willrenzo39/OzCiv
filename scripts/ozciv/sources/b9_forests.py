"""B9 — ABARES Forests of Australia (2023), the 100 m raster and its attribute table (PHASES 3.1f, rulings 1, 4, 7).

The raster comes in a Deflate64 zip that Python cannot read, so the zip is unpacked by hand into
this source's raw folder; only the raster is named here. The attribute table is fetched by script.
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources.base import Download, Source

DATASET = "https://data.gov.au/data/dataset/c426860e-9b55-404e-9892-e975794018d5"
RASTER = "aus_for23.tif"
TABLE = "aus_for23_attributes.csv"
TABLE_URL = f"{DATASET}/resource/849a0d00-577a-4eb2-b77f-4d63264201ae/download/{TABLE}"
COLUMNS = ["VALUE", "COUNT", "FOR_TYPE", "COVER_CODE"]


class Forests(Source):
    id = "b9-forests"
    publisher = "Australian Bureau of Agricultural and Resource Economics and Sciences"
    licence = "CC BY 4.0"
    reference_period = "2023"
    key = "VALUE"
    region_keyed = False

    def downloads(self):
        return [Download(DATASET, RASTER, manual=True), Download(TABLE_URL, TABLE)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """The attribute table, its ruled columns first; `VALUE` as text (ruling 4).

        The published file starts with a byte-order mark and heads its key column `VALUE *`,
        ArcGIS's marker for a key field; that one header is read as `VALUE`."""
        table = pd.read_csv(raw_dir / TABLE, encoding="utf-8-sig").rename(columns={"VALUE *": "VALUE"})
        missing = [c for c in COLUMNS if c not in table.columns]
        if missing:
            raise ValueError(f"{TABLE}: no {', '.join(missing)} column")
        table["VALUE"] = table["VALUE"].astype("int64").astype(str)
        return table[COLUMNS + [c for c in table.columns if c not in COLUMNS]]
