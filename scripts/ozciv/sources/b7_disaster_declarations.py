"""B7 — NEMA disaster funding activations by council area (PLAN §6.2, §6.6; PHASES 3.1c, rulings 2 and 9)."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from ozciv.sources.base import Download, Source

PACKAGE = "drfa-activation-history-by-lga"
FILE = "drfa_activation_history_by_lga.csv"
COLUMNS = ["Location_Type", "Location_code", "agrn", "hazard_type", "disaster_start_date"]


class DisasterDeclarations(Source):
    id = "b7-disaster-declarations"
    publisher = "National Emergency Management Agency"
    licence = "CC BY 2.5 AU"
    reference_period = "September 2017 to June 2026"
    key = "agrn"
    region_keyed = False

    def downloads(self):
        url = f"https://data.gov.au/data/api/3/action/package_show?id={PACKAGE}"
        return [Download(url, FILE, ckan_package=PACKAGE)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """Every row as text, council and suburb rows alike. `places` keeps the council rows."""
        df = pd.read_csv(raw_dir / FILE, dtype=str, keep_default_na=False, encoding="utf-8-sig")
        missing = [c for c in COLUMNS if c not in df.columns]
        if missing:
            raise ValueError(f"{FILE}: missing columns {missing}")
        return df
