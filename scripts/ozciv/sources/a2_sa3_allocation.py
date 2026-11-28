"""A2 — ABS SA3 allocation file: names, state, area for every SA3 code (PLAN §6.1)."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources._abs import ABS, ASGS3, LICENCE
from ozciv.sources.base import Download, Source

FILE = "SA3_2021_AUST.xlsx"


class Sa3Allocation(Source):
    id = "a2-sa3-allocation"
    publisher = ABS
    licence = LICENCE
    reference_period = "2021"
    key = "sa3_code"

    def downloads(self):
        return [Download(ASGS3 + "allocation-files/" + FILE, FILE)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        df = pd.read_excel(raw_dir / FILE, dtype=str)
        return df.rename(columns={"SA3_CODE_2021": "sa3_code"})
