"""Write the generated part of docs/DATA_AUDIT.md (PLAN §12).

Everything between the AUTO markers is rebuilt from the raw cache, the manifest and the rulings
file on every run. Field notes below the markers are never touched.
"""

from __future__ import annotations

import csv
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import pandas as pd

from ozciv import bridge
from ozciv.fetch import MANIFEST_NAME, Manifest
from ozciv.metrics import G, LOW_COUNT, METRIC_IDS, region_metrics
from ozciv.sources import SOURCES

BEGIN = "<!-- AUTO:BEGIN -->"
END = "<!-- AUTO:END -->"
SPATIAL_COUNT = 340  # PLAN §5.1
# 2021 Census count of persons by place of usual residence, Australia.
# https://www.abs.gov.au/census/find-census-data/quickstats/2021/AUS (read 2026-11-28)
NATIONAL_CENSUS_COUNT = 25_422_788
TOLERANCE_PCT = 0.05  # PHASES §3, session 1.2 acceptance
DEFAULT_SPOTS = Path(__file__).resolve().parents[2] / "data" / "curated" / "spot_values.csv"
JOINED_SOURCES = (
    "a2-sa3-allocation", "a4-census-gcp", "a5-census-wpp", "a6-data-by-region",
    "a7-regional-population", "a8-personal-income",
)  # fmt: skip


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


@dataclass(frozen=True)
class SpotValue:
    """One published figure read from an ABS page (PLAN §13.1; PHASES 3.1a, ruling 10)."""

    id: str
    region_code: str
    """An SA3 code, or "AUS" for a national figure."""
    region_name: str
    metric: str
    value: float
    period: str
    check: str
    """"exact" (must equal the pipeline), "within_0.05pct" (national employed) or "recorded"."""
    source_url: str
    note: str


@dataclass(frozen=True)
class AuditResult:
    recon: Reconciliation
    failures: list[str]
    """Real-data checks that failed: spot values, the income cross-check, bridge totals."""

    @property
    def passed(self) -> bool:
        return self.recon.passed and not self.failures


def load_spot_values(path: Path) -> list[SpotValue]:
    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    return [
        SpotValue(
            r["id"], r["region_code"], r["region_name"], r["metric"], float(r["value"]), r["period"],
            r["check"], r["source_url"], r["note"],
        )  # fmt: skip
        for r in rows
    ]


def check_spot_values(spots: Sequence[SpotValue], metrics: pd.DataFrame, employed_total: int) -> list[str]:
    """Regional spot values must equal the pipeline; national employed must be within tolerance.

    `employed_total` is employed persons (G46) summed over every code in the Census pack.
    """
    by_region = metrics.set_index("sa3_code")
    failures = []
    for s in spots:
        if s.check == "exact":
            known = s.region_code in by_region.index and s.metric in by_region.columns
            got = by_region.at[s.region_code, s.metric] if known else None
            if got is None or pd.isna(got) or float(got) != s.value:
                failures.append(f"spot value {s.id}: ABS page {s.value:,.0f}, pipeline {got} ({s.region_code})")
        elif s.check == "within_0.05pct":
            diff_pct = (employed_total - s.value) / s.value * 100
            if not abs(diff_pct) <= TOLERANCE_PCT:  # a missing value fails too
                failures.append(
                    f"spot value {s.id}: G46 total {employed_total:,} vs published {s.value:,.0f} ({diff_pct:+.4f}%)"
                )
        elif s.check != "recorded":
            failures.append(f"spot value {s.id}: unknown check {s.check!r}")
    return failures


def check_income(data_by_region: pd.DataFrame, income: pd.DataFrame, spatial: set[str]) -> list[str]:
    """`INCOME_2` for 2023 is the same series as Table 5's median for 2022–23 (ruling 2)."""
    dbr = data_by_region[(data_by_region["measure"] == "INCOME_2") & (data_by_region["year"] == 2023)]
    joined = dbr.set_index("sa3_code")["value"].to_frame("income_2").join(
        income.set_index("sa3_code")["T5.Median ($) 2022-23"].rename("table_5"), how="inner"
    )
    joined = joined[joined.index.isin(spatial)]
    if joined.empty:
        return ["income cross-check: no region has both INCOME_2 for 2023 and Table 5 for 2022-23"]
    differ = joined[joined["income_2"] != joined["table_5"]]
    return [
        f"income cross-check {code}: INCOME_2 2023 {r.income_2:,.0f} vs Table 5 2022-23 {r.table_5:,.0f}"
        for code, r in differ.iterrows()
    ]


def check_bridge(mesh_blocks: pd.DataFrame, census_total: int) -> tuple[list[bridge.Coverage], list[str]]:
    """The mesh-block persons agree with the Census total (G01, every code) within the tolerance;
    then, for every edition, the checks of ruling 3: weights sum to the mesh-block total, every
    unit's shares sum to 1, and a unit wholly inside one region maps to it entirely.

    Only the first compares against an independent ABS figure; it catches a truncated or mis-joined
    mesh-block parse. The edition checks guard the bridge arithmetic."""
    editions = [*(("lga", y) for y in bridge.LGA_EDITIONS), *(("postcode", y) for y in bridge.POSTCODE_EDITIONS)]
    coverages, failures = [], []
    total = mesh_blocks["persons"].sum()
    diff_pct = (total - census_total) / census_total * 100
    if not abs(diff_pct) <= TOLERANCE_PCT:
        failures.append(
            f"bridge: mesh blocks hold {total:,.0f} people, Census total {census_total:,} ({diff_pct:+.4f}%)"
        )
    for from_, edition in editions:
        w = bridge.weights(from_, edition, mesh_blocks=mesh_blocks)
        label = f"bridge {from_} {edition}"
        if w["persons"].sum() != total:
            failures.append(f"{label}: weights hold {w['persons'].sum():,} people, mesh blocks {total:,}")
        shares = w.groupby("source_code")["share"].sum()
        if not np.allclose(shares, 1.0):
            failures.append(f"{label}: {int((~np.isclose(shares, 1.0)).sum())} units' shares do not sum to 1")
        single = w.groupby("source_code")["sa3_code"].transform("size") == 1
        if not np.allclose(w.loc[single, "share"], 1.0):
            failures.append(f"{label}: a unit inside one region is not mapped to it entirely")
        coverages.append(bridge.coverage(from_, edition, mesh_blocks=mesh_blocks))
    return coverages, failures


def join_rows(
    regions: Sequence[str],
    names: Mapping[str, str],
    tables: Mapping[str, pd.DataFrame],
    coverages: Sequence[bridge.Coverage],
) -> list[list[str]]:
    """Joins table (ruling 12): each source joined to the regions, then each bridge edition.

    `regions` are the codes with geometry (A1); `names` only labels them."""
    rows = []
    for sid, df in tables.items():
        present = set(df["sa3_code"])
        missing = [code for code in regions if code not in present]
        rows.append(
            [
                f"{sid} → regions",
                str(len(regions)),
                str(len(regions) - len(missing)),
                str(len(missing)),
                ", ".join(f"{code} {names.get(code, '')}".strip() for code in missing) or "none",
            ]
        )
    for c in coverages:
        rows.append(
            [
                f"{c.from_} {c.edition} → regions (mesh blocks)",
                str(c.units),
                str(c.weighted),
                str(len(c.unmatched)),
                ", ".join(c.unmatched) or "none",
            ]
        )
    return rows


def metric_rows(metrics: pd.DataFrame, names: Mapping[str, str], metric_ids: Sequence[str]) -> list[list[str]]:
    """Metrics table: how many regions have a value, the spread, and which regions are flagged and why."""
    rows = []
    for m in metric_ids:
        values = metrics[m].dropna().astype("float64")
        q = values.quantile([0, 0.1, 0.5, 0.9, 1]).tolist() if len(values) else [float("nan")] * 5
        flags = []
        for flag, group in metrics.groupby(f"flag_{m}"):
            listed = [names.get(code, code) for code in group["sa3_code"]]
            more = ", …" if len(listed) > 10 else ""
            flags.append(f"{flag} {len(listed)}: {', '.join(listed[:10])}{more}")
        rows.append([m, str(len(values)), *(_number(v) for v in q), "; ".join(flags) or "none"])
    return rows


def load_rulings(path: Path) -> list[Ruling]:
    with path.open(encoding="utf-8-sig", newline="") as f:  # tolerate a BOM from Excel
        return [Ruling(**row) for row in csv.DictReader(f)]


def render(
    manifest: Manifest,
    profiles: Sequence[Profile],
    recon: Reconciliation,
    rulings: Sequence[Ruling],
    coverage: pd.DataFrame,
    joins: Sequence[list[str]] = (),
    metrics: Sequence[list[str]] = (),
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
    lines += ["", "### Joins", ""]
    lines += _table(["Join", "Left rows", "Matched", "Unmatched", "Unmatched keys"], list(joins))
    lines += ["", "### Metrics", ""]
    lines += _table(
        ["Metric", "Regions with a value", "Min", "P10", "Median", "P90", "Max", "Flags raised"], list(metrics)
    )
    lines += [
        "",
        "Flags: `not_published` means ABS publishes no value for the region; `low_count` means the count "
        f"in the denominator is below {LOW_COUNT}, so the ratio is withheld (PHASES 3.1a, ruling 4).",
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


def run(raw_dir: Path, doc_path: Path, rulings_path: Path, spots_path: Path = DEFAULT_SPOTS) -> AuditResult:
    """Parse every registered source, run the real-data checks and rewrite the generated section."""
    manifest = Manifest.load(raw_dir / MANIFEST_NAME)
    parsed = {sid: SOURCES[sid]().parse(raw_dir / sid) for sid in sorted(SOURCES)}
    boundaries = parsed["a1-sa3-boundaries"]
    spatial = set(boundaries.loc[boundaries["has_geometry"], "sa3_code"])
    profiles = [profile(sid, df, SOURCES[sid].key, spatial) for sid, df in parsed.items()]
    recon = reconcile(boundaries, parsed["a4-census-gcp"])

    allocation = parsed["a2-sa3-allocation"]
    in_map = allocation[allocation["sa3_code"].isin(spatial)].sort_values("sa3_code")
    names = dict(zip(in_map["sa3_code"], in_map["SA3_NAME_2021"], strict=True))
    metrics = region_metrics(parsed)
    coverages, failures = check_bridge(parsed["a3-mesh-blocks"], recon.census_total)
    employed = int(parsed["a4-census-gcp"][G["employed"]].sum())
    failures += check_spot_values(load_spot_values(spots_path), metrics, employed)
    failures += check_income(parsed["a6-data-by-region"], parsed["a8-personal-income"], spatial)
    joined = {sid: parsed[sid] for sid in JOINED_SOURCES}

    block = render(
        manifest,
        profiles,
        recon,
        load_rulings(rulings_path),
        coverage(parsed["a6-data-by-region"], spatial),
        joins=join_rows(sorted(spatial), names, joined, coverages),
        metrics=metric_rows(metrics, names, METRIC_IDS),
    )
    doc = doc_path.read_text(encoding="utf-8")
    doc_path.write_text(replace_generated(doc, block), encoding="utf-8", newline="\n")
    return AuditResult(recon, failures)


def _table(header: list[str], rows: list[list[str]]) -> list[str]:
    out = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    out += ["| " + " | ".join(cell.replace("|", "\\|") for cell in row) + " |" for row in rows]
    return out


def _number(v: float) -> str:
    if pd.isna(v):
        return "—"
    return f"{v:,.0f}" if abs(v) >= 999.5 else f"{v:.3g}"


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
