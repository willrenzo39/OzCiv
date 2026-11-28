"""Write the generated part of docs/DATA_AUDIT.md (PLAN §12).

Everything between the AUTO markers is rebuilt from the raw cache, the manifest and the rulings
file on every run. Field notes below the markers are never touched.
"""

from __future__ import annotations

import csv
from collections.abc import Sequence
from dataclasses import dataclass, field
from pathlib import Path

import pandas as pd

from ozciv.fetch import MANIFEST_NAME, Manifest
from ozciv.sources import SOURCES

BEGIN = "<!-- AUTO:BEGIN -->"
END = "<!-- AUTO:END -->"
SPATIAL_COUNT = 340  # PLAN §5.1
# 2021 Census count of persons by place of usual residence, Australia.
# https://www.abs.gov.au/census/find-census-data/quickstats/2021/AUS (read 2026-11-28)
NATIONAL_CENSUS_COUNT = 25_422_788
TOLERANCE_PCT = 0.05  # PHASES §3, session 1.2 acceptance


@dataclass(frozen=True)
class Profile:
    source_id: str
    key: str
    """The column that identifies a row (the SA3 code, or the mesh-block code for A3)."""
    code_format: str
    """What the key values look like, e.g. "5 digits; 1 other (ZZZZZ)"."""
    null_rate_pct: float
    """Empty cells as a share of all cells in the kept rows."""
    rows_read: int
    rows_kept: int
    """Rows whose region is one of the 340 SA3s with geometry."""
    regions_matched: int
    missing_cells: int
    """Empty cells in the kept rows."""
    codes_outside: list[str] = field(default_factory=list)
    """Distinct region codes that are not among the 340 (non-spatial buckets)."""


@dataclass(frozen=True)
class Reconciliation:
    with_geometry: int
    census_total: int
    published: int
    non_spatial_codes: int
    non_spatial_people: int
    codes_in_pack: int

    @property
    def difference(self) -> int:
        return self.census_total - self.published

    @property
    def difference_pct(self) -> float:
        return self.difference / self.published * 100

    @property
    def passed(self) -> bool:
        """The session 1.2 acceptance: 340 SA3s with geometry, population within tolerance."""
        return self.with_geometry == SPATIAL_COUNT and abs(self.difference_pct) <= TOLERANCE_PCT


@dataclass(frozen=True)
class Ruling:
    source: str
    ruling: str
    reason: str
    date: str
    source_url: str
    """Where the evidence for the ruling can be checked (PLAN §13.1: a source per curated row)."""


def profile(source_id: str, df: pd.DataFrame, key: str, spatial: set[str]) -> Profile:
    """Profile one parsed table. Regions are always counted from its `sa3_code` column."""
    region = df["sa3_code"]
    kept = region.isin(spatial)
    outside = sorted(set(region[~kept].dropna()))
    kept_cells = df[kept].size
    missing = int(df[kept].isna().to_numpy().sum())
    return Profile(
        source_id=source_id,
        key=key,
        code_format=_code_format(df[key]),
        null_rate_pct=missing / kept_cells * 100 if kept_cells else 0.0,
        rows_read=len(df),
        rows_kept=int(kept.sum()),
        regions_matched=int(region[kept].nunique()),
        missing_cells=missing,
        codes_outside=outside,
    )


def reconcile(
    boundaries: pd.DataFrame, census: pd.DataFrame, published: int = NATIONAL_CENSUS_COUNT
) -> Reconciliation:
    spatial = set(boundaries.loc[boundaries["has_geometry"], "sa3_code"])
    people = census["G01.Tot_P_P"]
    non_spatial = ~census["sa3_code"].isin(spatial)
    return Reconciliation(
        with_geometry=len(spatial),
        census_total=int(people.sum()),
        published=published,
        non_spatial_codes=int(non_spatial.sum()),
        non_spatial_people=int(people[non_spatial].sum()),
        codes_in_pack=len(census),
    )


def coverage(data_by_region: pd.DataFrame, spatial: set[str]) -> pd.DataFrame:
    """Per Data by Region measure: years published and regions with a value in the latest year."""
    rows = []
    for measure, g in data_by_region[data_by_region["sa3_code"].isin(spatial)].groupby("measure"):
        latest = g["year"].max()
        rows.append(
            {
                "measure": measure,
                "years": f"{g['year'].min()}–{latest}",
                "regions": g.loc[g["year"] == latest, "sa3_code"].nunique(),
            }
        )
    return pd.DataFrame(rows)


def load_rulings(path: Path) -> list[Ruling]:
    with path.open(encoding="utf-8-sig", newline="") as f:  # tolerate a BOM from Excel
        return [Ruling(**row) for row in csv.DictReader(f)]


def render(
    manifest: Manifest,
    profiles: Sequence[Profile],
    recon: Reconciliation,
    rulings: Sequence[Ruling],
    coverage: pd.DataFrame,
) -> str:
    lines = ["", "### Files", ""]
    lines += _table(
        ["Source", "File", "Fetched", "Bytes", "sha256 (first 12)", "How fetched", "Licence"],
        [
            [e.source_id, e.file.split("/", 1)[1], e.retrieved, f"{e.bytes:,}", e.sha256[:12], e.method, e.licence]
            for e in manifest.entries
        ],
    )
    lines += ["", "### Sources", ""]
    lines += _table(
        [
            "Id",
            "Key",
            "Code format",
            "Rows read",
            "Rows kept",
            f"Regions matched / {SPATIAL_COUNT}",
            "Missing values",
            "Null rate",
            "Codes outside the 340",
        ],
        [
            [
                p.source_id,
                f"`{p.key}`",
                p.code_format,
                f"{p.rows_read:,}",
                f"{p.rows_kept:,}",
                str(p.regions_matched),
                f"{p.missing_cells:,}",
                f"{p.null_rate_pct:.3f}%",
                _codes(p.codes_outside),
            ]
            for p in profiles
        ],
    )
    within = abs(recon.difference_pct) <= TOLERANCE_PCT
    lines += ["", "Missing values and why: see the field notes for each source below."]
    lines += [
        "",
        "### Reconciliation",
        "",
        f"- SA3s with geometry: **{recon.with_geometry}** (PLAN §5.1 expects {SPATIAL_COUNT}).",
        f"- Census 2021 persons (G01 `Tot_P_P`) summed over all {recon.codes_in_pack} SA3 codes in the pack: "
        f"**{recon.census_total:,}**. Published national count: {recon.published:,}. "
        f"Difference {recon.difference:+,} ({recon.difference_pct:+.4f}%), "
        f"{'within' if within else 'OUTSIDE'} the {TOLERANCE_PCT}% tolerance.",
        f"- People in the {recon.non_spatial_codes} non-spatial codes, on no tile: **{recon.non_spatial_people:,}**.",
        "",
        "### Data by Region coverage",
        "",
    ]
    lines += _table(
        ["Measure", "Years", f"Regions in the latest year / {SPATIAL_COUNT}"],
        [[r.measure, r.years, str(r.regions)] for r in coverage.itertuples()],
    )
    lines += [
        "",
        "### Joins",
        "| Join | Left rows | Matched | Unmatched | Unmatched keys |",
        "|---|---|---|---|---|",
        "",
        "### Metrics",
        "| Metric | Regions with a value | Min | P10 | Median | P90 | Max | Flags raised |",
        "|---|---|---|---|---|---|---|---|",
        "",
        "### Grid",
        "| Hex width | Land hexes | Land overlap | Regions seated | Districts | Displaced hexes "
        "| Repair-pass changes | Enlargement by capital |",
        "|---|---|---|---|---|---|---|---|",
        "",
        "### Go / fallback / cut",
    ]
    lines += _table(
        ["Source", "Ruling", "Reason", "Source link", "Date"],
        [[r.source, r.ruling, r.reason, r.source_url, r.date] for r in rulings],
    )
    return "\n".join(lines) + "\n"


def replace_generated(doc: str, block: str) -> str:
    start, end = doc.find(BEGIN), doc.find(END)
    if start < 0 or end < start:
        raise ValueError("DATA_AUDIT.md has no AUTO markers")
    return doc[: start + len(BEGIN)] + "\n" + block.rstrip("\n") + "\n" + doc[end:]


def run(raw_dir: Path, doc_path: Path, rulings_path: Path) -> Reconciliation:
    """Parse every registered source from the raw cache and rewrite the generated section."""
    manifest = Manifest.load(raw_dir / MANIFEST_NAME)
    parsed = {sid: SOURCES[sid]().parse(raw_dir / sid) for sid in sorted(SOURCES)}
    boundaries = parsed["a1-sa3-boundaries"]
    spatial = set(boundaries.loc[boundaries["has_geometry"], "sa3_code"])
    profiles = [profile(sid, df, SOURCES[sid].key, spatial) for sid, df in parsed.items()]
    recon = reconcile(boundaries, parsed["a4-census-gcp"])
    block = render(
        manifest, profiles, recon, load_rulings(rulings_path), coverage(parsed["a6-data-by-region"], spatial)
    )
    doc = doc_path.read_text(encoding="utf-8")
    doc_path.write_text(replace_generated(doc, block), encoding="utf-8", newline="\n")
    return recon


def _table(header: list[str], rows: list[list[str]]) -> list[str]:
    out = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    out += ["| " + " | ".join(cell.replace("|", "\\|") for cell in row) + " |" for row in rows]
    return out


def _code_format(codes: pd.Series) -> str:
    text = codes.dropna().astype(str)
    digits = text[text.str.fullmatch(r"\d+")]
    parts = [f"{n} digits" for n in sorted(digits.str.len().unique())]
    other = sorted(set(text) - set(digits))
    if other:
        parts.append(f"{len(other)} other ({', '.join(other[:3])})")
    return "; ".join(parts) or "empty"


def _codes(codes: list[str]) -> str:
    if not codes:
        return "none"
    shown = ", ".join(codes[:6])
    return f"{len(codes)}: {shown}{', …' if len(codes) > 6 else ''}"
