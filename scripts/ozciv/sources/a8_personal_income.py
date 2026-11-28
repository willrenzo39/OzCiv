"""A8 — ABS Personal Income in Australia 2023–24, geography tables (PLAN §6.1).

PLAN names Table 1 (total income, SA3 tab 1.3). Table 5 is the employee-income table, which is
what PLAN's "median and total employee income" describes, so both are kept (DATA_AUDIT field notes).
"""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources._abs import ABS, LICENCE
from ozciv.sources._read import is_sa3_code, to_number
from ozciv.sources.base import Download, Source

RELEASE = (
    "https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/"
    "personal-income-australia/2023-24/"
)
TABLE_1 = (
    "Table%201%20-%20Total%20income%2C%20earners%20and%20summary%20statistics%20by%20geography"
    "%2C%202019-20%20to%202023-24.xlsx"
)
TABLE_5 = (
    "Table%205%20-%20Employee%20income%2C%20earners%20and%20summary%20statistics%20by%20geography"
    "%2C%202019-20%20to%202023-24.xlsx"
)
FILE_1 = "table1_total_income_by_geography.xlsx"
FILE_5 = "table5_employee_income_by_geography.xlsx"


class PersonalIncome(Source):
    id = "a8-personal-income"
    publisher = ABS
    licence = LICENCE
    reference_period = "2019–20 to 2023–24"
    key = "sa3_code"

    def downloads(self):
        return [Download(RELEASE + TABLE_1, FILE_1), Download(RELEASE + TABLE_5, FILE_5)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """SA3 tabs of Tables 1 and 5 side by side; columns are "T1.<measure> <year>"."""
        frames = [
            _sa3_tab(raw_dir / FILE_1, "Table 1.3", "T1"),
            _sa3_tab(raw_dir / FILE_5, "Table 5.3", "T5"),
        ]
        return pd.concat(frames, axis=1).reset_index()


def _sa3_tab(path: Path, sheet_name: str, prefix: str) -> pd.DataFrame:
    sheet = pd.read_excel(path, sheet_name=sheet_name, header=None, dtype=str)
    header = sheet.index[sheet[0] == "SA3"][0]
    measures = sheet.iloc[header - 1].ffill()
    names = [f"{prefix}.{m} {y}" for m, y in zip(measures, sheet.iloc[header], strict=True)]
    body = sheet.iloc[header + 1 :].copy()
    body.columns = names
    code_col, name_col = names[0], names[1]
    body = body[is_sa3_code(body[code_col])]
    out = body.drop(columns=[name_col]).set_index(code_col).apply(to_number)
    out.insert(0, f"{prefix}.sa3_name", body[name_col].to_numpy())
    out.index.name = "sa3_code"
    return out
