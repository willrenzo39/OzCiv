"""Readers for the file shapes ABS publishes. Codes are always text (PLAN §6.4)."""

from __future__ import annotations

import re
import zipfile
from pathlib import Path

import pandas as pd


def census_tables(pack: Path, tables: list[str], code_col: str) -> pd.DataFrame:
    """Read the named DataPack tables and join them on the region code.

    Each column is prefixed with its table id ("G01.Tot_P_P"), because short headers repeat
    across tables. Tables split over files (G54A–D) are given by their file ids.
    """
    pattern = re.compile(r"2021Census_(\w+?)_AUST_(?:POW_)?SA3\.csv$")
    frames = []
    with zipfile.ZipFile(pack) as z:
        members = {m.group(1): name for name in z.namelist() if (m := pattern.search(name))}
        for table in tables:
            if table not in members:
                raise KeyError(f"{pack.name} has no Census table {table}")
            with z.open(members[table]) as f:
                df = pd.read_csv(f, dtype={code_col: str})
            frames.append(df.set_index(code_col).add_prefix(f"{table}."))
    out = pd.concat(frames, axis=1).copy()  # one block, not one per table
    out.index.name = "sa3_code"
    return out.reset_index()


def allocation(path: Path, columns: dict[str, str]) -> pd.DataFrame:
    """An ASGS allocation workbook: one header row, codes as text. Keeps and renames `columns`."""
    df = pd.read_excel(path, dtype=str, usecols=list(columns))
    return df.rename(columns=columns)


def to_number(series: pd.Series) -> pd.Series:
    """Numbers stored as text with thousands separators; "np" and blanks become missing."""
    text = series.astype("string").str.replace(",", "", regex=False).str.strip()
    return pd.to_numeric(text, errors="coerce")


def is_sa3_code(series: pd.Series) -> pd.Series:
    return series.astype("string").str.fullmatch(r"\d{5}").fillna(False).astype(bool)
