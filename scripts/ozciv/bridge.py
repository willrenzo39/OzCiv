"""The mesh-block bridge: council-area or postcode tables to regions (PLAN §6.4; PHASES 3.1a, ruling 3).

ABS publishes no council-to-SA3 or postcode-to-SA3 table, but it does publish which SA3, council
and postcode every 2021 mesh block belongs to, and how many people the 2021 Census counted in it.
A source unit's people are split across regions by where its mesh blocks lie, and its additive
values are spread in the same proportions.

Every function takes the `a3-mesh-blocks` parse as `mesh_blocks=`. Left out, it is parsed from
`data/raw/` once per process (about two and a half minutes).
"""

from __future__ import annotations

import logging
from dataclasses import dataclass, field
from functools import cache
from pathlib import Path

import pandas as pd

log = logging.getLogger(__name__)

LGA_EDITIONS = range(2021, 2026)
POSTCODE_EDITIONS = (2021,)
KEYS = {"lga": "lga_code", "postcode": "postcode"}
"""The column `to_regions` reads the source code from, by `from_`."""
RAW_DIR = Path(__file__).resolve().parents[2] / "data" / "raw"


@dataclass(frozen=True)
class Coverage:
    """How one bridge edition covers its source units."""

    from_: str
    edition: int
    units: int
    weighted: int
    unmatched: list[str] = field(default_factory=list)
    """Source units with no people in them, which get no weights."""


def weights(from_: str, edition: int, *, mesh_blocks: pd.DataFrame | None = None) -> pd.DataFrame:
    """One row per pair of source code and SA3 code: the people they share, and the unit's share.

    Columns: `source_code`, `sa3_code`, `persons`, `share`. A unit with no people has no rows.
    """
    mb = _mesh_blocks(mesh_blocks)
    column = _source_column(from_, edition)
    pairs = mb.dropna(subset=[column]).groupby([column, "sa3_code"], as_index=False)["persons"].sum()
    pairs = pairs.rename(columns={column: "source_code"})
    totals = pairs.groupby("source_code")["persons"].transform("sum")
    pairs = pairs[totals > 0].copy()
    pairs["share"] = pairs["persons"] / totals[totals > 0]
    pairs = pairs[pairs["persons"] > 0]
    return pairs.sort_values(["source_code", "sa3_code"]).reset_index(drop=True)


def coverage(from_: str, edition: int, *, mesh_blocks: pd.DataFrame | None = None) -> Coverage:
    mb = _mesh_blocks(mesh_blocks)
    units = set(mb[_source_column(from_, edition)].dropna())
    weighted = set(weights(from_, edition, mesh_blocks=mb)["source_code"])
    return Coverage(from_, edition, len(units), len(weighted), sorted(units - weighted))


def to_regions(
    table: pd.DataFrame,
    from_: str,
    edition: int,
    columns: list[str],
    *,
    mesh_blocks: pd.DataFrame | None = None,
) -> pd.DataFrame:
    """Spread the additive `columns` of a council or postcode table to regions.

    The table's source code is read from `KEYS[from_]`. Rows whose code has no weights are dropped
    and logged. Returns `sa3_code` and `columns`, one row per SA3 code that received a value; that
    can include non-spatial codes (people with no usual address), which callers drop. A region whose
    every contribution is missing stays missing, never zero. Codes must be text: a numeric column
    would have lost the leading zero of NT and ACT postcodes.
    """
    w = weights(from_, edition, mesh_blocks=mesh_blocks)
    key = KEYS[from_]
    if not (pd.api.types.is_string_dtype(table[key]) or pd.api.types.is_object_dtype(table[key])):
        raise TypeError(f"{key} must be read as text, not {table[key].dtype}")
    codes = table[key].astype(str)
    dropped = sorted(set(codes) - set(w["source_code"]))
    if dropped:
        log.warning("bridge %s %d: no weights for %d codes: %s", from_, edition, len(dropped), dropped)
    joined = table.assign(source_code=codes).merge(w, on="source_code", how="inner")
    spread = joined[columns].mul(joined["share"], axis=0)
    spread.insert(0, "sa3_code", joined["sa3_code"])
    return spread.groupby("sa3_code", as_index=False)[columns].sum(min_count=1)


def _source_column(from_: str, edition: int) -> str:
    if from_ == "lga" and edition in LGA_EDITIONS:
        return f"lga_code_{edition}"
    if from_ == "postcode" and edition in POSTCODE_EDITIONS:
        return "poa_code"
    raise ValueError(f"no bridge from {from_!r} for edition {edition}")


def _mesh_blocks(mesh_blocks: pd.DataFrame | None) -> pd.DataFrame:
    return mesh_blocks if mesh_blocks is not None else _parsed_mesh_blocks()


@cache
def _parsed_mesh_blocks() -> pd.DataFrame:
    from ozciv.sources.a3_mesh_blocks import MeshBlocks

    return MeshBlocks().parse(RAW_DIR / MeshBlocks.id)
