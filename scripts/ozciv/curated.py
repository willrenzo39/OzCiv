"""The three hand-built lists in `data/curated/` (PHASES 3.1b, rulings 1 and 9).

Curated lists are not sources: they have no module under `sources/` and no manifest entry.
"""

from __future__ import annotations

import re
from pathlib import Path

import pandas as pd

CURATED_DIR = Path(__file__).resolve().parents[2] / "data" / "curated"

LISTS: dict[str, tuple[str, ...]] = {
    "wonders": (
        "id",
        "name",
        "kind",
        "state",
        "at_sea",
        "lon",
        "lat",
        "wikidata_id",
        "source_url",
        "name_source_url",
        "name_source_kind",
        "read_on",
    ),
    "universities": ("id", "name", "go8", "lon", "lat", "wikidata_id", "source_url", "read_on", "counted"),
    "research_facilities": (
        "id",
        "name",
        "operator",
        "kind",
        "lon",
        "lat",
        "wikidata_id",
        "coordinates_from",
        "source_url",
        "read_on",
    ),
}

_BOOLEANS = ("at_sea", "go8")
COUNTED = ("yes", "replaced", "no_campus")
"""A university's `counted` (PHASES 3.3a, ruling 1): only `yes` is a campus."""


def make_id(name: str) -> str:
    """Lower case, each run of characters outside a-z and 0-9 as one hyphen, none at either end."""
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def load(name: str, folder: Path = CURATED_DIR) -> pd.DataFrame:
    """Read one curated list and check its columns; raise ValueError on any problem."""
    if name not in LISTS:
        raise ValueError(f"unknown curated list {name!r}; expected one of {sorted(LISTS)}")
    df = pd.read_csv(folder / f"{name}.csv", dtype=str, keep_default_na=False, encoding="utf-8")
    missing = [c for c in LISTS[name] if c not in df.columns]
    if missing:
        raise ValueError(f"{name}: missing columns {missing}")
    repeated = sorted(set(df.loc[df["id"].duplicated(), "id"]))
    if repeated:
        raise ValueError(f"{name}: repeated id {repeated}")
    bad_url = df.loc[~df["source_url"].str.startswith("https://"), "id"].tolist()
    if bad_url:
        raise ValueError(f"{name}: source_url empty or not https:// for {bad_url}")
    for col in _BOOLEANS:
        if col in df.columns:
            odd = sorted(set(df[col]) - {"true", "false"})
            if odd:
                raise ValueError(f"{name}: {col} must be true or false, got {odd}")
            df[col] = df[col] == "true"
    if "counted" in LISTS[name]:
        odd = sorted(set(df["counted"]) - set(COUNTED))
        if odd:
            raise ValueError(f"{name}: counted must be one of {list(COUNTED)}, got {odd}")
    df["lon"] = df["lon"].astype(float)
    df["lat"] = df["lat"].astype(float)
    return df
