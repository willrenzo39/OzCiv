"""Write the generated part of docs/DATA_AUDIT.md (PLAN §12).

Everything between the AUTO markers is rebuilt from the raw cache, the manifest and the rulings
file on every run. Field notes below the markers are never touched.
"""

from __future__ import annotations

import csv
import hashlib
import io
import json
from collections.abc import Mapping, Sequence
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import pandas as pd

from ozciv import bridge, curated, hexes, passmark, places, report, score
from ozciv import hexmath as hm
from ozciv import terrain as terrain_mod
from ozciv.fetch import MANIFEST_NAME, Manifest
from ozciv.grid import gridfile
from ozciv.grid.landmask import LAND
from ozciv.metrics import G, LOW_COUNT, METRIC_IDS, region_metrics
from ozciv.sources import SOURCES
from ozciv.sources import b9_etopo_elevation as etopo
from ozciv.sources import b9_koppen_climate as koppen

DASH = "—"
BEGIN = "<!-- AUTO:BEGIN -->"
END = "<!-- AUTO:END -->"
SPATIAL_COUNT = 340  # PLAN §5.1
# 2021 Census count of persons by place of usual residence, Australia.
# https://www.abs.gov.au/census/find-census-data/quickstats/2021/AUS (read 2026-11-28)
NATIONAL_CENSUS_COUNT = 25_422_788
TOLERANCE_PCT = 0.05  # PHASES §3, session 1.2 acceptance
DEFAULT_SPOTS = Path(__file__).resolve().parents[2] / "data" / "curated" / "spot_values.csv"
DEFAULT_REPORTS = Path(__file__).resolve().parents[2] / "reports"
DEFAULT_GRID = Path(__file__).resolve().parents[2] / "data" / "frozen" / "grid.v1.json"
DEFAULT_GRID_REPORTS = Path(__file__).resolve().parents[2] / "reports" / "grid"
DEFAULT_BADGES = Path(__file__).resolve().parents[2] / "data" / "frozen" / "badges.config.json"
DEFAULT_YIELDS = Path(__file__).resolve().parents[2] / "data" / "frozen" / "yields.config.json"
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
    rows_kept: int | None
    """Rows whose region is one of the 340 SA3s with geometry; None for a source not keyed by region."""
    regions_matched: int | None
    missing_cells: int
    """Empty cells in the kept rows (in every row, for a source not keyed by region)."""
    codes_outside: list[str] | None = field(default_factory=list)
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


def profile(source_id: str, df: pd.DataFrame, key: str, spatial: set[str], region_keyed: bool = True) -> Profile:
    """Profile one parsed table. Regions are counted from its `sa3_code` column.

    A source not keyed by region is profiled over all its rows, with no region columns (PHASES
    3.1c, ruling 3)."""
    if not region_keyed:
        missing = int(df.isna().to_numpy().sum())
        return Profile(
            source_id, key, _code_format(df[key]), missing / df.size * 100 if df.size else 0.0,
            len(df), None, None, missing, None,
        )  # fmt: skip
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
    hex_hashes: tuple[str, str] = ("", "")
    terrain_hash: str = ""
    terrain_lines: list[str] = field(default_factory=list)
    """Printed to the screen only, never written to DATA_AUDIT.md (PHASES 3.1f, ruling 7)."""
    """sha256 of `hex_hazards` and `point_hexes` as CSV (PHASES 3.1e, ruling 4)."""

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
    notes: Sequence[str] = (),
    hex_table: Sequence[list[str]] = (),
    scoring: Sequence[str] = (),
    terrain_table: Sequence[list[str]] = (),
    grid_table: Sequence[list[str]] = (),
    grid_width_km: int = 28,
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
                DASH if p.rows_kept is None else f"{p.rows_kept:,}",
                DASH if p.regions_matched is None else str(p.regions_matched),
                f"{p.missing_cells:,}",
                f"{p.null_rate_pct:.3f}%",
                DASH if p.codes_outside is None else _codes(p.codes_outside),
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
        f"in the denominator is below {LOW_COUNT}, so the ratio is withheld (PHASES 3.1a, ruling 4). "
        "`not_applicable` means the metric has no meaning there: `renewable_share` where no station has "
        "capacity. `aggregated_from_sa2` means the value is a sum over the region's SA2s (PHASES 3.1c, "
        "rulings 12 and 13).",
        *(line for note in notes for line in ("", note)),
        "",
        "### Grid",
    ]
    lines += _table(GRID_HEADINGS, list(grid_table))
    if grid_table:
        lines += ["", grid_line(grid_width_km)]
    lines += [
        "",
        "### Hexes",
        "",
    ]
    lines += _table(["Measure", "Value"], list(hex_table))
    lines += [
        "",
        "Per land hex of `grid.v1` (PHASES 3.1e): `cyclones` counts storms within 100 km of the hex's centre and "
        "`black_summer` is the burnt share of its true land; a displaced hex takes its region's values. A point is "
        "drawn on its own region's nearest hex, on an inset hex, or at sea.",
        "",
        "### Terrain",
        "",
    ]
    lines += _table(["Measure", "Value"], list(terrain_table))
    lines += [
        "",
        "Per land hex of `grid.v1` (PHASES 3.1f; DESIGN.md §4): hexes per terrain class and per feature, and the five "
        "checks of DESIGN.md §4.4. A displaced hex is measured at its region's true place.",
        "",
        "### Scoring",
        "",
        *scoring,
        "",
        "### Go / fallback / cut",
    ]
    lines += _table(
        ["Source", "Ruling", "Reason", "Source link", "Date"],
        [[r.source, r.ruling, r.reason, r.source_url, r.date] for r in rulings],
    )
    return "\n".join(lines) + "\n"


# --- ticket L1: the Grid row, from the frozen grid and its metrics (PLAN §12) ---

GRID_HEADINGS = [
    "Hex width", "Land hexes", "Land overlap", "Regions seated", "Districts", "Displaced hexes",
    "Repair-pass changes", "Enlargement by capital",
]  # fmt: skip


def grid_width_km(grid: Mapping) -> int:
    """The grid's hex width in whole kilometres: the folder of its metrics under `reports/grid/` (ruling 1)."""
    return round(grid["hex_width_m"] / 1000)


def grid_line(width_km: int) -> str:
    return (
        f"The frozen grid, `data/frozen/grid.v1.json`, as measured in `reports/grid/{width_km}/metrics.json`. "
        "The settings and the definitions are in the field note of 2026-12-07."
    )


def _land_hexes(grid: Mapping) -> int:
    return sum(1 for kind in grid["hexes"]["kind"] if kind == 0)


def grid_row(grid: Mapping, metrics: Mapping) -> list[str]:
    """The Grid table's eight cells (ticket L1, ruling 2)."""
    seated, inset = len(grid["regions"]), len(grid["inset_regions"])
    capitals = metrics["enlargement"]["capital_city"]
    return [
        f"{grid['hex_width_m'] / 1000:g} km",
        f"{_land_hexes(grid):,}",
        f"{metrics['land_iou']:.3f}",
        f"{seated} of {seated + inset}; the other {inset} are inset regions",
        str(metrics["districts"]),
        str(sum(grid["hexes"]["displaced"])),
        str(len(metrics["repair_changes"])),
        ", ".join(f"{name} {capitals[name]['factor']:.1f}×" for name in sorted(capitals)),
    ]


def check_grid_metrics(grid: Mapping, metrics: Mapping) -> list[str]:
    """The metrics must be this grid's (ruling 5): one failure per field that differs."""
    pairs = {
        "hex_width_km": (metrics.get("hex_width_km"), grid["hex_width_m"] / 1000),
        "land_hexes": (metrics.get("land_hexes"), _land_hexes(grid)),
        "displaced_hexes": (metrics.get("displaced_hexes"), sum(grid["hexes"]["displaced"])),
        "seated_regions": (metrics.get("seated_regions"), len(grid["regions"])),
        "land_threshold_pct": (metrics.get("land_threshold_pct"), grid["land_threshold_pct"]),
        "origin": (metrics.get("origin"), grid["origin"]),
    }
    return [
        f"grid metrics: `{field}` is {got!r} in the metrics file but {want!r} in the frozen grid"
        for field, (got, want) in pairs.items()
        if got != want
    ]


def grid_audit(grid: Mapping, metrics_path: Path) -> tuple[list[list[str]], list[str]]:
    """The Grid table's rows and the failures; a missing metrics file is a failure, not a crash (ruling 6)."""
    if not metrics_path.is_file():
        return [], [f"grid metrics: {metrics_path} is missing, so the Grid table has no row"]
    try:
        metrics = json.loads(metrics_path.read_text(encoding="utf-8"))
    except (OSError, ValueError, RecursionError) as error:
        return [], [_malformed(metrics_path, f"{type(error).__name__}: {error}")]
    if not isinstance(metrics, dict):
        return [], [_malformed(metrics_path, "not a JSON object")]
    failures = check_grid_metrics(grid, metrics)
    if failures:
        return [], failures
    try:
        return [grid_row(grid, metrics)], []
    except (KeyError, TypeError, ValueError, OverflowError) as error:
        return [], [_malformed(metrics_path, f"{type(error).__name__}: {error}")]


def _malformed(metrics_path: Path, detail: str) -> str:
    """A metrics file that is there but cannot be used (ticket L7, ruling 3)."""
    return f"grid metrics: {metrics_path} is malformed ({detail}), so the Grid table has no row"


def replace_generated(doc: str, block: str) -> str:
    start, end = doc.find(BEGIN), doc.find(END)
    if start < 0 or end < start:
        raise ValueError("DATA_AUDIT.md has no AUTO markers")
    return doc[: start + len(BEGIN)] + "\n" + block.rstrip("\n") + "\n" + doc[end:]


# --- session 3.1c: facilities, wonders and hazards (PHASES 3.1c, ruling 3 and the acceptance table) ---

REASON_LIMIT = 20
"""Up to this many unused rows are named; beyond it they are counted by reason (ruling 3)."""
PLACE_SOURCES = (
    "b1-operating-mines", "b2-power-stations", "b6-cyclone-tracks", "b7-disaster-declarations",
    "b8-fire-extent-2019-20", "b10-agricultural-value",
)  # fmt: skip
CURATED_LISTS = ("wonders", "universities", "research_facilities")
# Every expected value below was measured outside the pipeline in the readiness pass of
# 2026-11-28 and 2026-11-29, or is a fact from outside the data (PHASES 3.1c, acceptance).
MINES_EXPECTED = {"count": (312, 382), "regions": {"51103": 63, "31201": 33}, "within": 2}
FUEL_MW = {"fossil": 47_196.0, "hydro": 8_487.3, "wind": 7_373.5, "solar": 7_300.7, "biomass": 685.6, "other": 0.0}
FUEL_FAMILY = {"coal": "fossil", "gas": "fossil", "other_fossil": "fossil"}
CYCLONE_ROWS = 229_949
CYCLONES_WITHIN_2 = {"70201": 3, "70101": 7, "30501": 3, "10402": 1, "31802": 12, "30602": 15}
CYCLONES_WITHIN_10PCT = {"31502": 41, "51002": 62, "51003": 62, "51001": 88}
FIRE_KM2 = 128_873
FIRE_SHARES = {"12402": 0.86, "40701": 0.30, "10201": 0.29, "31305": 0.27, "50503": 0.15, "70203": 0.0, "31501": 0.0}
DECLARED = {"11703": 0, "11002": 9, "11202": 13, "11401": 12, "31802": 10}
DECLARED_HAZARDS_11202 = {"flood": 6, "storm": 4, "bushfire": 2, "cyclone": 1}
AGRICULTURE_AUSTRALIA = 70_856_911_397
COASTAL_YES = ("90103", "30910", "30604", "31203", "10801", "31301")


def within(value: float, expected: float, *, pct: float | None = None, plus: float | None = None) -> bool:
    """`value` is within `pct` percent or `plus` units of `expected`. A missing value never is."""
    if value is None or pd.isna(value):
        return False
    allowed = abs(expected) * pct / 100 if pct is not None else (plus or 0)
    return abs(value - expected) <= allowed + 1e-9


def reasons(unused: Sequence[tuple[str, str]] | Mapping[str, int]) -> str:
    """The Joins table's last column: rows named when 20 or fewer, otherwise a count per reason."""
    if isinstance(unused, Mapping):
        return "; ".join(f"{r} {n:,}" for r, n in unused.items() if n) or "none"
    if not unused:
        return "none"
    if len(unused) <= REASON_LIMIT:
        return ", ".join(f"{name} ({why})" for name, why in unused)
    counts: dict[str, int] = {}
    for _, why in unused:
        counts[why] = counts.get(why, 0) + 1
    return "; ".join(f"{r} {n:,}" for r, n in counts.items())


def place_join_rows(tables: Mapping[str, pd.DataFrame], pts: pd.DataFrame) -> list[list[str]]:
    """One Joins row for each Tier B source and each curated list (ruling 3)."""
    far = f"more than {places.OUTSIDE_LIMIT_KM:g} km outside every region"
    rows = []

    def add(join: str, left: int, matched: int, unused: Sequence[tuple[str, str]] | Mapping[str, int] | str) -> None:
        unmatched = left - matched
        rows.append([join, f"{left:,}", f"{matched:,}", f"{unmatched:,}", unused if isinstance(unused, str) else reasons(unused)])

    def point_rows(kind: str) -> tuple[int, list[tuple[str, str]]]:
        kept = pts[pts["kind"] == kind]
        return int((kept["region"] != "").sum()), [(n, far) for n in kept.loc[kept["region"] == "", "name"]]

    matched, unused = point_rows("mine")
    add("b1-operating-mines → regions", len(tables["b1-operating-mines"]), matched, unused)
    stations = tables["b2-power-stations"]
    matched, unused = point_rows("power_station")
    off = stations[stations["status"] != "Operational"]
    add("b2-power-stations → regions", len(stations), matched, [*zip(off["feature_name"], off["status"]), *unused])
    segments = places.cyclone_segments(tables)
    add("b6-cyclone-tracks → segments at cyclone strength", len(tables["b6-cyclone-tracks"]), len(segments),
        places.cyclone_drops(tables))  # fmt: skip
    declarations = tables["b7-disaster-declarations"]
    councils = places.declaration_rows(tables)
    in_edition = int(councils["edition"].notna().sum())
    add("b7-disaster-declarations → council editions", len(declarations), in_edition,
        {"a suburb row": len(declarations) - len(councils), "a code in no edition": len(councils) - in_edition})  # fmt: skip
    kept_km2 = places.fire_extent(tables).area / 1e6
    add("b8-fire-extent-2019-20 → regions", len(tables["b8-fire-extent-2019-20"]), len(tables["b8-fire-extent-2019-20"]),
        f"none; area kept south of 20°S {kept_km2:,.0f} km², area cut {places.fire_cut_km2(tables):,.0f} km²")  # fmt: skip
    sa2 = places.agriculture_rows(tables)
    empty = sa2[sa2["gross_value"].isna()]
    why = np.where(empty["withheld"], "withheld", "no number")
    add("b10-agricultural-value SA2 totals → regions", len(sa2), len(sa2) - len(empty),
        [(f"{c} {n}", w) for c, n, w in zip(empty["region_code"], empty["region_label"], why, strict=True)])  # fmt: skip
    for name, kind in places.CURATED_KINDS.items():
        matched, unused = point_rows(kind)
        if "counted" in tables[name].columns:
            unused = [*uncounted_universities(tables[name]), *unused]
        add(f"{name} (curated) → regions", len(tables[name]), matched, unused)
    return rows


UNCOUNTED_REASONS = {"replaced": "replaced by Adelaide University", "no_campus": "no campus of its own"}
"""Why a university is not counted, as the Joins table names it (PHASES 3.3a, ruling 2)."""


def uncounted_universities(universities: pd.DataFrame) -> list[tuple[str, str]]:
    """Each row whose `counted` is not `yes`, with its reason."""
    rows = universities[universities["counted"] != "yes"]
    return [(n, UNCOUNTED_REASONS[c]) for n, c in zip(rows["name"], rows["counted"], strict=True)]


def check_mines(mines: pd.DataFrame, counts: pd.DataFrame, states: pd.Series, expected: Mapping) -> list[str]:
    """Acceptance 1. `mines` is the mines' points with their own `state`; `counts` the place metrics."""
    failures = []
    low, high = expected["count"]
    if not low <= len(mines) <= high:
        failures.append(f"mines: {len(mines)} read, expected {low} to {high}")
    for m in mines.itertuples():
        if m.outside_km > 0:
            failures.append(f"mines: {m.name} is {m.outside_km:.1f} km outside every region")
        region_state = states.get(m.region)
        if m.state != "IOT" and m.state != region_state:
            failures.append(f"mines: {m.name} is in {m.state} but its region {m.region} is in {region_state}")
    by_region = counts.set_index("sa3_code")["mines"]
    for code, n in expected["regions"].items():
        if not within(by_region.get(code), n, plus=expected["within"]):
            failures.append(f"mines: {code} has {by_region.get(code)}, expected {n} within {expected['within']}")
    return failures


def check_power(pts: pd.DataFrame, pm: pd.DataFrame) -> list[str]:
    """Acceptance 2."""
    failures = []
    stations = pts[pts["kind"] == "power_station"]
    families = stations["group"].map(lambda g: FUEL_FAMILY.get(g, g))
    capacity = stations["mw"].fillna(0.0).groupby(families).sum()
    for family, mw in FUEL_MW.items():
        if not within(capacity.get(family, 0.0), mw, pct=2):
            failures.append(f"power: {family} {capacity.get(family, 0.0):,.1f} MW, expected {mw:,.1f} within 2%")
    m = pm.set_index("sa3_code")
    if not within(m.at["20504", "generation_mw"], 5_456, pct=5):
        failures.append(f"power: Latrobe Valley {m.at['20504', 'generation_mw']:,.1f} MW, expected 5,456 within 5%")
    if not within(m.at["11302", "generation_mw"], 4_058, pct=5) or not m.at["11302", "renewable_share"] >= 0.99:
        failures.append(
            f"power: Tumut – Tumbarumba {m.at['11302', 'generation_mw']:,.1f} MW, renewable share "
            f"{m.at['11302', 'renewable_share']}, expected 4,058 within 5% and at least 0.99"
        )
    big = int((m["generation_mw"] >= 1_000).sum())
    if not 16 <= big <= 20:
        failures.append(f"power: {big} regions at 1,000 MW or more, expected 16 to 20")
    return failures


def check_cyclones(tables: Mapping[str, pd.DataFrame], pm: pd.DataFrame) -> list[str]:
    """Acceptance 3 and 4."""
    failures = []
    rows = len(tables["b6-cyclone-tracks"]) - places.cyclone_drops(tables)["repeated in both files"]
    if not within(rows, CYCLONE_ROWS, pct=2):
        failures.append(f"cyclones: {rows:,} rows after repeats are dropped, expected {CYCLONE_ROWS:,} within 2%")
    m = pm.set_index("sa3_code")["cyclones_100km"]
    for code, n in CYCLONES_WITHIN_2.items():
        if not within(m.get(code), n, plus=2):
            failures.append(f"cyclones: {code} has {m.get(code)}, expected {n} within 2")
    for code, n in CYCLONES_WITHIN_10PCT.items():
        if not within(m.get(code), n, pct=10):
            failures.append(f"cyclones: {code} has {m.get(code)}, expected {n} within 10%")
    return failures


def check_fire(tables: Mapping[str, pd.DataFrame], pm: pd.DataFrame) -> list[str]:
    """Acceptance 5."""
    failures = []
    km2 = places.fire_extent(tables).area / 1e6
    if not within(km2, FIRE_KM2, pct=1):
        failures.append(f"fire: the cut extent covers {km2:,.0f} km², expected {FIRE_KM2:,} within 1%")
    m = pm.set_index("sa3_code")["black_summer_share"]
    for code, share in FIRE_SHARES.items():
        ok = m.get(code) == 0 if share == 0 else within(m.get(code), share, plus=0.02)
        if not ok:
            failures.append(f"fire: {code} share {m.get(code)}, expected {share}" + ("" if share == 0 else " within 0.02"))
    burnt = int((m >= 0.20).sum())
    if not 23 <= burnt <= 25:
        failures.append(f"fire: {burnt} regions at 0.20 or more, expected 23 to 25")
    return failures


def check_declarations(tables: Mapping[str, pd.DataFrame], pm: pd.DataFrame) -> list[str]:
    """Acceptance 6."""
    failures = []
    m = pm.set_index("sa3_code")
    for code, n in DECLARED.items():
        if m.at[code, "declared_disasters"] != n:
            failures.append(f"declarations: {code} has {m.at[code, 'declared_disasters']}, expected exactly {n}")
    for hazard, n in DECLARED_HAZARDS_11202.items():
        if m.at["11202", f"declared_{hazard}"] != n:
            failures.append(f"declarations: 11202 {hazard} {m.at['11202', f'declared_{hazard}']}, expected {n}")
    events = tables["b7-disaster-declarations"]["agrn"].nunique()
    counting = places.declared_events(tables)["agrn"].nunique()
    if (events, counting) != (378, 323):
        failures.append(f"declarations: {counting} of {events} events count somewhere, expected 323 of 378")
    return failures


def unplaced_sa2(sa2: pd.DataFrame, spatial: set[str]) -> list[str]:
    """Ruling 12 relies on every SA2's first five digits being one of the 340 regions."""
    lost = sa2[~sa2["region_code"].str[:5].isin(spatial)]
    return [f"agriculture: SA2 {c} {n} is in no region of the 340" for c, n in zip(lost["region_code"], lost["region_label"], strict=True)]


def check_agriculture(pm: pd.DataFrame) -> list[str]:
    """Acceptance 7."""
    failures = []
    values = pm.set_index("sa3_code")["agricultural_value_2020_21"]
    if not within(values.sum(), AGRICULTURE_AUSTRALIA, pct=1):
        failures.append(f"agriculture: regions sum to ${values.sum():,.0f}, workbook ${AGRICULTURE_AUSTRALIA:,} (1%)")
    if values.notna().sum() != 264:
        failures.append(f"agriculture: {values.notna().sum()} regions have a value, expected 264")
    if values.idxmax() != "50902" or not within(values.max(), 2_796e6, pct=1):
        failures.append(f"agriculture: highest is {values.idxmax()} at ${values.max():,.0f}, expected 50902 near $2,796m")
    return failures


def check_coastal(pm: pd.DataFrame, states: pd.Series) -> list[str]:
    """Acceptance 8."""
    failures = []
    m = pm.set_index("sa3_code")["coastal"].astype(bool)
    if not 184 <= m.sum() <= 188:
        failures.append(f"coastal: {m.sum()} coastal regions, expected 184 to 188")
    act = [c for c in m.index if states.get(c) == "ACT" and m[c]]
    if act:
        failures.append(f"coastal: ACT regions marked coastal: {act}")
    if m.get("70201", True):
        failures.append("coastal: Alice Springs (70201) is marked coastal")
    missed = [c for c in COASTAL_YES if not m.get(c, False)]
    if missed:
        failures.append(f"coastal: not marked coastal: {missed}")
    return failures


def check_wonders(pts: pd.DataFrame, pm: pd.DataFrame, states: pd.Series, wonders: pd.DataFrame) -> list[str]:
    """Acceptance 9."""
    failures = []
    w = pts[pts["kind"] == "wonder"].set_index("id")
    own_state = wonders.set_index("id")["state"]
    for wid, row in w.iterrows():
        if states.get(row["region"]) != own_state[wid]:
            failures.append(f"wonders: {wid} is in {own_state[wid]} but its region {row['region']} is not")
        if not row["at_sea"] and row["outside_km"] > 10:
            failures.append(f"wonders: {wid} is {row['outside_km']:.2f} km outside every region")
    for wid, code in {"sydney-opera-house": "11703", "uluru": "70201", "purnululu": "51001"}.items():
        if w.at[wid, "region"] != code:
            failures.append(f"wonders: {wid} is in {w.at[wid, 'region']}, expected {code}")
    total = int(pm["wonders"].sum())
    if total != 40:
        failures.append(f"wonders: {total} attached over the regions, expected 40")
    bunda = w.loc["bunda-cliffs-nullarbor"]
    if bunda["region"] != "40601" or not within(bunda["outside_km"], 3.05, plus=0.1):
        failures.append(f"wonders: Bunda Cliffs in {bunda['region']}, {bunda['outside_km']:.2f} km out; expected 40601, 3.05")
    return failures


CAMPUS_TOTAL, CAMPUS_REGIONS = 41, {"40101": 1, "11703": 3}
"""PHASES 3.3a, acceptance 2: the counted universities only."""


def check_campuses(pts: pd.DataFrame, pm: pd.DataFrame) -> list[str]:
    """3.1c's acceptance 10, and 3.3a's acceptance 2."""
    failures = []
    where = pts.set_index("id")["region"]
    expected = {
        "the-university-of-sydney": "11703",
        "monash-university": "21205",
        "australian-national-university": "80105",
        "the-australian-synchrotron-clayton": "21205",
    }
    for pid, code in expected.items():
        if where.get(pid) != code:
            failures.append(f"campuses: {pid} is in {where.get(pid)}, expected {code}")
    by_code = pm.set_index("sa3_code")["campuses"]
    if not by_code.get("12602", 0) >= 1:
        failures.append("campuses: Ryde – Hunters Hill (12602) has no campus")
    total = int(by_code.sum())
    if total != CAMPUS_TOTAL:
        failures.append(f"campuses: {total} summed over the regions, expected {CAMPUS_TOTAL}")
    for code, n in CAMPUS_REGIONS.items():
        if by_code.get(code) != n:
            failures.append(f"campuses: {code} has {by_code.get(code)}, expected exactly {n}")
    return failures


def check_places(tables: Mapping[str, pd.DataFrame], pts: pd.DataFrame, pm: pd.DataFrame, states: pd.Series) -> list[str]:
    """Every acceptance row of PHASES 3.1c, on the real files."""
    mine_states = tables["b1-operating-mines"].assign(id="mine-" + tables["b1-operating-mines"]["objectid"])
    mines = pts[pts["kind"] == "mine"].merge(mine_states[["id", "state"]], on="id")
    return [
        *check_mines(mines, pm, states, MINES_EXPECTED),
        *check_power(pts, pm),
        *check_cyclones(tables, pm),
        *check_fire(tables, pm),
        *check_declarations(tables, pm),
        *check_agriculture(pm),
        *unplaced_sa2(places.agriculture_rows(tables), set(pm["sa3_code"])),
        *check_coastal(pm, states),
        *check_wonders(pts, pm, states, tables["wonders"]),
        *check_campuses(pts, pm),
    ]


# --- session 3.1d: the distribution report (PHASES 3.1d, acceptance) ---

REPORT_TABLE, REPORT_TEXT = "region_metrics.csv", "distribution_report.md"
# The ticket's own counts, not counts taken from the code (acceptance 1 and 2).
REPORT_COLUMNS, FIGURE_SECTIONS, RULE_SECTIONS = 190, 95, 27
# Measured in the readiness pass from the merged 3.1a metrics (PHASES 3.1d, acceptance 3 to 5).
SCIENCE_VALUES, SCIENCE_P85, PRODUCTION_MEDIAN = 338, 2.235, 0.0774
PASS_COUNTS = {
    "FIFO Outpost": 8, "Mining Hub": 22, "Ag Heartland": 40, "Finance District": 4, "Government Town": 12,
    "Factory Belt": 25, "Boomtown": 35, "Freight Hub": 21, "Knowledge Suburb": 51, "Commuter Belt": 22,
    "Inner City": 49, "Remote Country": 11, "Regional City": 228, "Young": 15, "High Income": 34,
    "Housing Squeeze": 63, "Solar Rooftops": 34,
}  # fmt: skip
LITMUS_VALUES = {
    ("11703", "industry_lq_k"): 5.763, ("21204", "industry_share_c"): 0.210,
    ("80105", "industry_share_o"): 0.413, ("51002", "industry_share_b"): 0.553,
}  # fmt: skip
LITMUS_CODES = 23


def check_table(table: pd.DataFrame) -> list[str]:
    """Acceptance 1."""
    failures = []
    if table.shape != (SPATIAL_COUNT, REPORT_COLUMNS):
        failures.append(
            f"report: the table has {table.shape[0]} rows and {table.shape[1]} columns, "
            f"expected {SPATIAL_COUNT} and {REPORT_COLUMNS}"
        )
    for m in report.METRIC_IDS:
        if m not in table.columns or f"flag_{m}" not in table.columns:
            failures.append(f"report: {m} is in the code but not in the table")
    return failures


def check_report_text(text: str, combined: pd.DataFrame) -> list[str]:
    """Acceptance 2."""
    expected = {
        "Figures": FIGURE_SECTIONS,
        "Draft rules": RULE_SECTIONS,
        "Litmus regions": LITMUS_CODES,
    }
    got = report.sections(text)
    failures = [
        f"report: {got.get(part)} sections under {part}, expected {n}" for part, n in expected.items() if got.get(part) != n
    ]
    return failures + [f"report: litmus region {code} not found" for code in report.litmus_missing(combined)]


def check_drafts(combined: pd.DataFrame) -> list[str]:
    """Acceptance 3."""
    failures = []
    drafts = report.with_drafts(combined)
    science = drafts["science_draft"].dropna()
    p85 = float(np.percentile(science, 85)) if len(science) else float("nan")
    if len(science) != SCIENCE_VALUES or not within(p85, SCIENCE_P85, plus=0.005):
        failures.append(
            f"report: science_draft has {len(science)} values and an 85th percentile of {p85:.4f}, "
            f"expected {SCIENCE_VALUES} and {SCIENCE_P85} within 0.005"
        )
    median = drafts["production_share"].median()
    if not within(median, PRODUCTION_MEDIAN, plus=0.0005):
        failures.append(f"report: production_share median {median:.5f}, expected {PRODUCTION_MEDIAN} within 0.0005")
    return failures


def check_pass_counts(combined: pd.DataFrame) -> list[str]:
    """Acceptance 4."""
    counts = report.pass_counts(combined)
    return [
        f"report: {name} passes for {counts[name]} regions, expected exactly {n}"
        for name, n in PASS_COUNTS.items()
        if counts[name] != n
    ]


def check_litmus_values(combined: pd.DataFrame) -> list[str]:
    """Acceptance 5."""
    by_code = combined.set_index("sa3_code")
    failures = []
    for (code, metric), expected in LITMUS_VALUES.items():
        got = by_code.at[code, metric] if code in by_code.index else None
        if not within(got, expected, plus=0.001):
            failures.append(f"report: {code} {metric} is {got}, expected {expected} within 0.001")
    return failures


def check_determinism(table: pd.DataFrame, built: tuple[str, str], again: tuple[str, str]) -> list[str]:
    """Acceptance 6: a second build gives the same bytes, and no number is written past 10 digits."""
    failures = []
    if built != again:
        failures.append("report: a second build gives different bytes from the files written")
    for m in report.METRIC_IDS:
        cells = table[m] if m in table.columns else []
        long = [c for c in cells if c not in ("", "true", "false") and repr(float(f"{float(c):.10g}")) != c]
        if long:
            failures.append(f"report: {m} is written past 10 significant digits ({long[0]})")
    return failures


def check_report(combined: pd.DataFrame, written: tuple[str, str], again: tuple[str, str]) -> list[str]:
    """Every acceptance row of PHASES 3.1d, on the files as written and a second build."""
    table = pd.read_csv(io.StringIO(written[0]), dtype=str, keep_default_na=False)
    return [
        *check_table(table),
        *check_report_text(written[1], combined),
        *check_drafts(combined),
        *check_pass_counts(combined),
        *check_litmus_values(combined),
        *check_determinism(table, written, again),
    ]


# --- session 3.1e: per-hex hazards and where points are drawn (PHASES 3.1e, acceptance) ---

# The ticket's own values, measured in the readiness pass of 2026-11-28 (PHASES 3.1e, acceptance).
HEX_PLACES = {
    "Flinders Chase": (136.70, -35.95, 11356), "Batemans Bay hinterland": (150.05, -35.60, 11523),
    "Mallacoota": (149.75, -37.55, 11826), "Corryong": (147.90, -36.20, 11586), "Cobargo": (149.89, -36.39, 11664),
    "Stirling Range": (118.05, -34.37, 11114), "Jabiru": (132.83, -12.67, 161), "Wollemi": (150.25, -33.00, 10872),
    "Karratha": (116.85, -20.74, 3285), "Exmouth": (114.13, -21.93, 4164), "Broome": (122.23, -17.96, 1755),
    "Cairns": (145.77, -16.92, 1567), "Townsville": (146.80, -19.26, 2608), "Darwin": (130.84, -12.46, 153),
    "Brisbane": (153.03, -27.47, 8037), "Perth": (115.86, -31.95, 10232), "Alice Springs": (133.88, -23.70, 4638),
}  # fmt: skip
"""Lon, lat and hex of each place the checks name: a place's hex is the land hex whose cell contains it."""
HEX_FIRE = {11356: 0.985, 11523: 0.988, 11826: 0.877, 11586: 0.859, 11664: 0.580, 11114: 0.139}
HEX_UNBURNT = (4638, 11780, 161)
FIRE_HEX_KM2, FIRE_HALF_HEXES, FIRE_HEX_NORTH = 126_325, 134, -19.5
WOLLEMI, WOLLEMI_DRAWN, DISPLACED_HEXES = 10872, 0.438, 187
HEX_CYCLONES = {3285: 19, 4164: 18, 1755: 17, 1567: 11, 2608: 9, 153: 7, 8037: 3, 10232: 2, 4638: 0}
POINT_HOMES = {"wonders": 40, "at_sea": 2}


def check_hex_values(hz: pd.DataFrame, column: str, expected: Mapping[int, float], *, plus: float) -> list[str]:
    """Each hex's value within `plus` of the expected one; a hex that is not there fails."""
    values = hz.set_index("hex")[column]
    failures = []
    for k, v in expected.items():
        got = values.get(k)
        if not within(got, v, plus=plus):
            failures.append(f"hexes: {column} at hex {k} is {got}, expected {v:g} within {plus:g}")
    return failures


def check_place_cells(grid: Mapping) -> list[str]:
    """Every place the checks name lies in the cell of the land hex the ticket gives it."""
    from pyproj import Transformer

    lattice = hexes.Lattice.of(grid)
    index = lattice.index()
    to_metres = Transformer.from_crs(4326, 9473, always_xy=True)
    failures = []
    for name, (lon, la, k) in HEX_PLACES.items():
        x, y = to_metres.transform(lon, la)
        got = index.get(hm.to_hex(x, y, lattice.w, lattice.x0, lattice.y0), -1)
        if got != k or lattice.kind[k] != LAND:
            failures.append(f"hexes: {name} is in the cell of hex {got}, expected land hex {k}")
    return failures


def check_hex_fire(hz: pd.DataFrame, land_km2: pd.Series, centre_lat: pd.Series) -> list[str]:
    """Acceptance 1 and 2. `land_km2` and `centre_lat` are indexed by hex id."""
    failures = check_hex_values(hz, "black_summer_drawn", HEX_FIRE, plus=0.03)
    drawn = hz.set_index("hex")["black_summer_drawn"]
    failures += [f"hexes: black_summer_drawn at hex {k} is {drawn.get(k)}, expected 0" for k in HEX_UNBURNT if drawn.get(k) != 0]
    burnt = float((drawn * land_km2.reindex(drawn.index)).sum())
    if not within(burnt, FIRE_HEX_KM2, pct=1):
        failures.append(f"hexes: burnt true land over the land hexes is {burnt:,.0f} km², expected {FIRE_HEX_KM2:,} within 1%")
    half = int((drawn >= 0.5).sum())
    if not within(half, FIRE_HALF_HEXES, plus=3):
        failures.append(f"hexes: {half} hexes have black_summer_drawn of 0.5 or more, expected {FIRE_HALF_HEXES} within 3")
    north = drawn[(centre_lat.reindex(drawn.index) > FIRE_HEX_NORTH) & (drawn > 0)]
    if len(north):
        failures.append(
            f"hexes: {len(north)} hexes north of {-FIRE_HEX_NORTH}°S have fire, the first {int(north.index[0])}"
        )
    return failures


def check_displaced(hz: pd.DataFrame, grid: Mapping, pm: pd.DataFrame) -> list[str]:
    """Acceptance 3. A hex or region that is missing is reported, not raised."""
    h = hz.set_index("hex")
    region = grid["hexes"]["region"]
    moved = [k for k, d in enumerate(grid["hexes"]["displaced"]) if d]
    values = pm.set_index("sa3_code")
    failures = []
    wollemi = h["black_summer_drawn"].get(WOLLEMI)
    if WOLLEMI not in moved or not within(wollemi, WOLLEMI_DRAWN, plus=0.03):
        failures.append(
            f"hexes: Wollemi (hex {WOLLEMI}) displaced {WOLLEMI in moved}, black_summer_drawn {wollemi}, "
            f"expected displaced and {WOLLEMI_DRAWN} within 0.03"
        )
    if len(moved) != DISPLACED_HEXES:
        failures.append(f"hexes: {len(moved)} displaced hexes, expected {DISPLACED_HEXES}")
    for k in moved:
        code = region[k]
        if k not in h.index or code not in values.index:
            failures.append(f"hexes: displaced hex {k} or its region {code!r} has no values")
            continue
        want = (values.at[code, "cyclones_100km"], values.at[code, "black_summer_share"])
        got = (h.at[k, "cyclones"], h.at[k, "black_summer"])
        if got != want:
            failures.append(f"hexes: displaced hex {k} carries {got}, its region {code} {want}")
    return failures


def check_cyclones_within_region(hz: pd.DataFrame, grid: Mapping, regions: pd.DataFrame, pm: pd.DataFrame) -> list[str]:
    """Acceptance 5: a hex whose centre is inside its region's true polygon has no more storms than the region."""
    import shapely

    lattice = hexes.Lattice.of(grid)
    polygon = regions.set_index("sa3_code").geometry
    limit = pm.set_index("sa3_code")["cyclones_100km"]
    failures = []
    for k, n in zip(hz["hex"], hz["cyclones"], strict=True):
        code = lattice.region[k]
        if code not in polygon.index or code not in limit.index:
            failures.append(f"hexes: hex {k}'s region {code!r} has no polygon or no cyclones_100km")
        elif shapely.contains_xy(polygon[code], lattice.cx[k], lattice.cy[k]) and n > limit[code]:
            failures.append(f"hexes: hex {k} has {n} storms, more than its region {code} ({limit[code]})")
    return failures


def check_point_homes(placed: pd.DataFrame, pts: pd.DataFrame, grid: Mapping, expected: Mapping) -> list[str]:
    """Acceptance 6. `expected` holds the wonders placed, how many at sea, and the ids that must be inset."""
    kind = grid["hexes"]["kind"]
    region = grid["hexes"]["region"]
    inset = set(grid["inset_regions"])
    own = pts.set_index("id")
    failures = []
    for p in placed.itertuples():
        code, at_sea = own.at[p.id, "region"], bool(own.at[p.id, "at_sea"])
        if p.inset:
            if code not in inset:
                failures.append(f"hexes: {p.id} is inset but its region {code} is not an inset region")
        elif at_sea:
            if p.cell_kind == LAND or (p.hex >= 0 and kind[p.hex] == LAND):
                failures.append(f"hexes: {p.id} is drawn at sea on land hex {p.hex}")
        elif p.cell_kind != LAND:
            failures.append(f"hexes: {p.id} is drawn at sea but is not a wonder at sea")
        elif kind[p.hex] != LAND or region[p.hex] != code:
            failures.append(f"hexes: {p.id} is on hex {p.hex} of region {region[p.hex]}, not of its own region {code}")
    lost = sorted(set(pts.loc[pts["region"] != "", "id"]) - set(placed["id"]))
    if lost:
        failures.append(f"hexes: {len(lost)} points with a region have no row: {', '.join(lost[:10])}")
    is_inset = placed.set_index("id")["inset"]
    failures += [f"hexes: {pid} is not inset" for pid in expected["inset"] if not is_inset.get(pid, False)]
    wonders = placed[placed["id"].map(own["kind"]) == "wonder"]
    at_sea = int(((wonders["cell_kind"] != LAND) & ~wonders["inset"]).sum())
    if (len(wonders), at_sea) != (expected["wonders"], expected["at_sea"]):
        failures.append(f"hexes: {len(wonders)} wonders placed, {at_sea} at sea; expected {expected['wonders']} and {expected['at_sea']}")
    return failures


def check_hex_determinism(first: tuple[str, str], second: tuple[str, str]) -> list[str]:
    """Acceptance 7, within one run: `point_hexes` rebuilt from the points in reverse order gives
    the same hashes. The finish line's second `ozciv audit` checks both hashes across runs."""
    return [] if first == second else ["hexes: a second build gives different hashes"]


def check_sorted(hz: pd.DataFrame, placed: pd.DataFrame) -> list[str]:
    """Acceptance 7: each function returns its rows sorted and unique, as ruling 4 hashes them."""
    failures = []
    for name, keys in (("hex_hazards", hz["hex"]), ("point_hexes", placed["id"])):
        if not (keys.is_monotonic_increasing and keys.is_unique):
            failures.append(f"hexes: {name} rows are not sorted and unique by {keys.name}")
    return failures


def hex_hashes(hz: pd.DataFrame, placed: pd.DataFrame) -> tuple[str, str]:
    """sha256 of each function's output as CSV (ruling 4)."""
    import hashlib

    def digest(frame: pd.DataFrame, by: str) -> str:
        return hashlib.sha256(hexes.csv_text(frame, by).encode("utf-8")).hexdigest()

    return digest(hz, "hex"), digest(placed, "id")


def hexes_table(hz: pd.DataFrame, placed: pd.DataFrame, hashes: tuple[str, str]) -> list[list[str]]:
    """The Hexes table of the generated section (ruling 4)."""
    n = len(hz)
    on_land = int(((placed["cell_kind"] == LAND) & ~placed["inset"]).sum())
    inset = int(placed["inset"].sum())
    return [
        ["Land hexes with `cyclones` above 0", f"{int((hz['cyclones'] > 0).sum()):,} of {n:,}"],
        ["Land hexes with `black_summer` above 0", f"{int((hz['black_summer'] > 0).sum()):,} of {n:,}"],
        ["Largest `cyclones`", str(int(hz["cyclones"].max()))],
        ["Largest `black_summer`", f"{hz['black_summer'].max():.3f}"],
        ["Points on a land hex", f"{on_land:,}"],
        ["Points on an inset hex", f"{inset:,}"],
        ["Points at sea", f"{len(placed) - on_land - inset:,}"],
        ["sha256 of `hex_hazards` (CSV sorted by `hex`)", f"`{hashes[0]}`"],
        ["sha256 of `point_hexes` (CSV sorted by `id`)", f"`{hashes[1]}`"],
    ]


def check_hexes(
    grid: Mapping, tables: Mapping[str, pd.DataFrame], regions: pd.DataFrame, pts: pd.DataFrame, pm: pd.DataFrame
) -> tuple[list[list[str]], tuple[str, str], list[str]]:
    """Both functions of 3.1e on the real files: the Hexes table, the two hashes and every acceptance row.

    `hex_hazards` takes over a minute, so it is built once here; acceptance 7 checks its rows are
    sorted, and the finish line's second run checks its hash across runs."""
    from pyproj import Transformer

    hz = hexes.hex_hazards(grid, tables, regions, pm)
    placed = hexes.point_hexes(grid, pts, regions)
    hashes = hex_hashes(hz, placed)
    again = hex_hashes(hz, hexes.point_hexes(grid, pts.iloc[::-1], regions))

    lattice = hexes.Lattice.of(grid)
    _, centre_lat = Transformer.from_crs(9473, 4326, always_xy=True).transform(lattice.cx[hz["hex"]], lattice.cy[hz["hex"]])
    land_km2 = hexes.land_area(grid, regions) / 1e6
    mines = tables["b1-operating-mines"]
    christmas = ("mine-" + mines.loc[mines["state"] == "IOT", "objectid"]).tolist()
    failures = [
        *check_place_cells(grid),
        *check_hex_fire(hz, land_km2, pd.Series(centre_lat, index=hz["hex"].to_numpy())),
        *check_displaced(hz, grid, pm),
        *check_hex_values(hz, "cyclones", HEX_CYCLONES, plus=2),
        *check_cyclones_within_region(hz, grid, regions, pm),
        *check_point_homes(placed, pts, grid, {**POINT_HOMES, "inset": christmas}),
        *([] if len(christmas) == 1 else [f"hexes: {len(christmas)} mines on Christmas Island, expected 1"]),
        *check_sorted(hz, placed),
        *check_hex_determinism(hashes, again),
    ]
    return hexes_table(hz, placed, hashes), hashes, failures


# --- session 3.1f: terrain (PHASES 3.1f, ruling 9 and acceptance; DESIGN.md §4.4) ---

TERRAIN_LAND_HEXES = 11_329
# Check 1: session 4.1's measurements and the allowances of DESIGN.md §4.4.
ALPINE_RANGE, SALT_LAKE_RANGE = (17, 19), (14, 16)
MOUNTAINS_EXPECTED, HILLS_EXPECTED, ELEVATION_PCT = 198, 863, 2
DISPLACED_MOUNTAINS, DISPLACED_HILLS = (5, 11), (45, 63)
# Check 2: share of land hexes by climate class, in percent.
CLIMATE_SHARES = {
    terrain_mod.DESERT: (30, 50), terrain_mod.GRASSLAND: (20, 40), terrain_mod.TROPICAL: (8, 20),
    terrain_mod.SUBTROPICAL: (3, 12), terrain_mod.TEMPERATE: (6, 16),
}  # fmt: skip
CLIMATE_PLACES = {
    "Coober Pedy": (134.75, -29.01, terrain_mod.DESERT), "Birdsville": (139.35, -25.90, terrain_mod.DESERT),
    "Longreach": (144.25, -23.44, terrain_mod.GRASSLAND), "Charleville": (146.25, -26.40, terrain_mod.GRASSLAND),
    "Darwin": (130.84, -12.46, terrain_mod.TROPICAL), "Cairns": (145.77, -16.92, terrain_mod.TROPICAL),
    "Brisbane": (153.03, -27.47, terrain_mod.SUBTROPICAL), "Canberra": (149.13, -35.28, terrain_mod.TEMPERATE),
    "Melbourne": (144.96, -37.81, terrain_mod.TEMPERATE), "Hobart": (147.33, -42.88, terrain_mod.TEMPERATE),
}  # fmt: skip
# Check 3: the minor codes each major code may hold.
MINOR_BLOCKS = {3: (0, 9), 4: (10, 19), 0: (20, 22), 1: (23, 25), 2: (26, 29), 5: (30, 49)}
# Check 4 and 5.
DENSE_SHARE_PCT, FOREST_HEXES_PCT = (4.5, 5.5), (3, 10)
FOREST_PLACES = {
    "Coober Pedy": (134.75, -29.01, False), "Birdsville": (139.35, -25.90, False),
    "Longreach": (144.25, -23.44, False), "Charleville": (146.25, -26.40, False),
    "Pemberton, WA": (116.03, -34.45, True), "The Tarkine, Tasmania": (145.30, -41.40, True),
    "Cape Tribulation, the Daintree": (145.40, -16.20, True),
}  # fmt: skip
# Acceptance 3 and 5.
ELEVATION_PLACES = {"Mount Kosciuszko": (148.26, -36.46, ">", 1800.0), "Kati Thanda–Lake Eyre North": (137.37, -28.37, "<", 0.0)}
KOPPEN_SHAPE = (691, 886)
KOPPEN_PLACES = {
    "Cairns": (145.77, -16.92, 1.0), "Alice Springs": (133.88, -23.70, 3.0),
    "Longreach": (144.25, -23.44, 4.0), "Melbourne": (144.96, -37.81, 5.0),
}  # fmt: skip


def _in(value: float, bounds: tuple[float, float]) -> bool:
    return bounds[0] <= value <= bounds[1]


def check_terrain_elevation(frame: pd.DataFrame, displaced: set[int]) -> tuple[str, list[str]]:
    """Check 1. `displaced` holds the displaced hexes' ids."""
    feature = frame["feature"].to_numpy()
    moved = frame["hex"].isin(displaced).to_numpy()
    alpine = int((frame["terrain"] == terrain_mod.ALPINE).sum())
    salt = int((feature & terrain_mod.SALT_LAKE > 0).sum())
    mountains = feature & terrain_mod.MOUNTAINS > 0
    hills = feature & terrain_mod.HILLS > 0
    dm, dh = int((mountains & moved).sum()), int((hills & moved).sum())
    m, h = int(mountains.sum()), int(hills.sum())
    failures = []
    if not _in(alpine, ALPINE_RANGE):
        failures.append(f"terrain: check 1: {alpine} alpine hexes, expected {ALPINE_RANGE[0]} to {ALPINE_RANGE[1]}")
    if not _in(salt, SALT_LAKE_RANGE):
        failures.append(f"terrain: check 1: {salt} salt lake hexes, expected {SALT_LAKE_RANGE[0]} to {SALT_LAKE_RANGE[1]}")
    if not within(m, MOUNTAINS_EXPECTED, pct=ELEVATION_PCT):
        failures.append(f"terrain: check 1: {m} mountain hexes, expected {MOUNTAINS_EXPECTED} within {ELEVATION_PCT}%")
    if not within(h, HILLS_EXPECTED, pct=ELEVATION_PCT):
        failures.append(f"terrain: check 1: {h} hill hexes, expected {HILLS_EXPECTED} within {ELEVATION_PCT}%")
    if int(moved.sum()) != DISPLACED_HEXES:
        failures.append(f"terrain: check 1: {int(moved.sum())} displaced hexes, expected {DISPLACED_HEXES}")
    if not _in(dm, DISPLACED_MOUNTAINS):
        failures.append(
            f"terrain: check 1: {dm} mountains among the displaced hexes, expected {DISPLACED_MOUNTAINS[0]} to {DISPLACED_MOUNTAINS[1]}"
        )
    if not _in(dh, DISPLACED_HILLS):
        failures.append(
            f"terrain: check 1: {dh} hills among the displaced hexes, expected {DISPLACED_HILLS[0]} to {DISPLACED_HILLS[1]}"
        )
    text = (
        f"alpine {alpine}, salt lake {salt}, mountains {m}, hills {h}; "
        f"among {int(moved.sum())} displaced hexes, mountains {dm} and hills {dh}"
    )
    return text, failures


def climate_classes(frame: pd.DataFrame) -> pd.Series:
    """Each hex's climate class, alpine hexes included under theirs, indexed by hex id."""
    return pd.Series(terrain_mod.climate_class(frame[terrain_mod.CLIMATE_COLUMNS].to_numpy()), index=frame["hex"].to_numpy())


def check_terrain_climate(frame: pd.DataFrame, place_hexes: Mapping[str, int]) -> tuple[str, list[str]]:
    """Check 2. `place_hexes` gives the land hex whose centre is nearest each place."""
    climate = climate_classes(frame)
    names = terrain_mod.CLASS_NAMES
    failures, shares = [], []
    for cls, (low, high) in CLIMATE_SHARES.items():
        pct = float((climate == cls).mean() * 100)
        shares.append(f"{names[cls]} {pct:.1f}%")
        if not low <= pct <= high:
            failures.append(f"terrain: check 2: {names[cls]} is {pct:.1f}% of land hexes, expected {low}% to {high}%")
    right = 0
    for name, (_, _, want) in CLIMATE_PLACES.items():
        k = place_hexes[name]
        got = climate.get(k)
        if got == want:
            right += 1
        else:
            got_name = DASH if got is None else names[got]
            failures.append(f"terrain: check 2: {name}'s hex {k} is {got_name}, expected {names[want]}")
    return f"{', '.join(shares)}; {right} of {len(CLIMATE_PLACES)} places", failures


def check_koppen_file(major: np.ndarray, minor: np.ndarray) -> tuple[str, list[str]]:
    """Check 3, as re-ruled on 2026-11-30."""
    has = ~np.isnan(major)
    codes = np.unique(major[has])
    failures = []
    outside = [c for c in codes if c not in MINOR_BLOCKS]
    if outside:
        failures.append(f"terrain: check 3: the major grid holds codes outside 0 to 5: {', '.join(f'{c:g}' for c in outside)}")
    mismatch = int((has != ~np.isnan(minor)).sum())
    if mismatch:
        failures.append(f"terrain: check 3: the two grids disagree on which cells have a value in {mismatch} cells")
    found = []
    both = has & ~np.isnan(minor)
    for code in sorted(MINOR_BLOCKS):
        held = np.unique(minor[both & (major == code)])
        low, high = MINOR_BLOCKS[code]
        found.append(f"{code}: {', '.join(f'{c:g}' for c in held)}")
        stray = held[(held < low) | (held > high)]
        if len(stray):
            failures.append(
                f"terrain: check 3: major code {code} holds minor codes outside {low} to {high}: "
                f"{', '.join(f'{c:g}' for c in stray)}"
            )
    same = "the same cells" if not mismatch else "different cells"
    text = f"major codes 0 to 5 only, in {int(has.sum()):,} cells; the minor grid has a value in {same}; "
    text += f"minor codes by major code: {'; '.join(found)}"
    if outside:
        text = text.replace("major codes 0 to 5 only", "major codes outside 0 to 5")
    return text, failures


def check_forest_table(table: pd.DataFrame) -> tuple[str, list[str]]:
    """Check 4."""
    missing = [c for c in ("VALUE", "COUNT", "FOR_TYPE", "COVER_CODE") if c not in table.columns]
    if missing:
        return "columns missing", [f"terrain: check 4: the attribute table has no {', '.join(missing)} column"]
    dense = table["COVER_CODE"].isin(terrain_mod.DENSE_COVER) | (table["FOR_TYPE"] == terrain_mod.RAINFOREST)
    d, total = int(table.loc[dense, "COUNT"].sum()), int(table["COUNT"].sum())
    pct = d / total * 100
    failures = []
    if not _in(pct, DENSE_SHARE_PCT):
        failures.append(
            f"terrain: check 4: dense forest is {pct:.2f}% of cells, expected {DENSE_SHARE_PCT[0]}% to {DENSE_SHARE_PCT[1]}%"
        )
    return f"dense forest {d:,} of {total:,} cells ({pct:.2f}%)", failures


def check_terrain_forest(frame: pd.DataFrame, place_hexes: Mapping[str, int]) -> tuple[str, list[str]]:
    """Check 5."""
    forest = pd.Series((frame["feature"].to_numpy() & terrain_mod.FOREST) > 0, index=frame["hex"].to_numpy())
    n, count = len(forest), int(forest.sum())
    pct = count / n * 100
    failures = []
    if not _in(pct, FOREST_HEXES_PCT):
        failures.append(
            f"terrain: check 5: forest on {pct:.1f}% of land hexes, expected {FOREST_HEXES_PCT[0]}% to {FOREST_HEXES_PCT[1]}%"
        )
    right = 0
    for name, (_, _, want) in FOREST_PLACES.items():
        k = place_hexes[name]
        got = forest.get(k)
        if got is not None and bool(got) == want:
            right += 1
        else:
            failures.append(f"terrain: check 5: {name}'s hex {k} has forest {str(got).lower()}, expected {str(want).lower()}")
    return f"forest on {count:,} of {n:,} land hexes ({pct:.1f}%); {right} of {len(FOREST_PLACES)} places", failures


def check_terrain_rows(frame: pd.DataFrame) -> list[str]:
    """Acceptance 2, and the rows sorted and unique as the hash takes them."""
    failures = []
    if len(frame) != TERRAIN_LAND_HEXES:
        failures.append(f"terrain: {len(frame):,} rows, expected {TERRAIN_LAND_HEXES:,}")
    bad = int((~frame["terrain"].isin(range(6))).sum())
    if bad:
        failures.append(f"terrain: {bad} rows have a terrain outside 0 to 5")
    if not (frame["hex"].is_monotonic_increasing and frame["hex"].is_unique):
        failures.append("terrain: rows are not sorted and unique by hex")
    return failures


def nearest_elevation_cell(lon: float, lat: float) -> tuple[int, int]:
    """Row and column of the elevation subset's cell whose centre is nearest (lon, lat)."""
    i = int(round((lat + 90.0) * 60.0 - 0.5)) - etopo.ROW0
    j = int(round((lon + 180.0) * 60.0 - 0.5)) - etopo.COL0
    return i, j


def check_elevation_grid(cells: np.ndarray) -> tuple[str, list[str]]:
    """Acceptance 3."""
    failures = []
    if cells.shape != (etopo.ROWS, etopo.COLS):
        return f"{cells.shape}", [f"terrain: the elevation grid is {cells.shape}, expected ({etopo.ROWS}, {etopo.COLS})"]
    parts = [f"{cells.shape[0]} rows by {cells.shape[1]} columns"]
    values = []
    for name, (lon, lat, op, limit) in ELEVATION_PLACES.items():
        v = float(cells[nearest_elevation_cell(lon, lat)])
        values.append(f"{name} {v:,.0f} m")
        if not (v > limit if op == ">" else v < limit):
            word = "above" if op == ">" else "below"
            failures.append(f"terrain: the cell nearest {name} is {v:,.0f} m, expected {word} {limit:,.0f} m")
    return f"{parts[0]}; {', '.join(values)}", failures


def check_koppen_grid(major: np.ndarray, transform) -> tuple[str, list[str]]:
    """Acceptance 5: the cell holding each place in the major-zones grid, as rasterio reads it."""
    if major.shape != KOPPEN_SHAPE:
        return f"{major.shape}", [f"terrain: the Köppen grid is {major.shape}, expected {KOPPEN_SHAPE}"]
    from rasterio.transform import rowcol

    failures, values = [], []
    for name, (lon, lat, want) in KOPPEN_PLACES.items():
        row, col = rowcol(transform, lon, lat)
        got = float(major[row, col])
        values.append(f"{name} {got:g}")
        if got != want:
            failures.append(f"terrain: the Köppen cell holding {name} is {got:g}, expected {want:g}")
    return f"{major.shape[1]} columns by {major.shape[0]} rows; {', '.join(values)}", failures


KOPPEN_FIRST_CENTRE, KOPPEN_STEP = (112.00, -10.00), 0.05


def check_koppen_transform(transform) -> list[str]:
    """Ruling 8: cells of 0.05° whose centres start at 112.00°E and 10.00°S, row 0 the northernmost.
    A transform taken from the header's Lambert projection line would fail here."""
    first = (transform.c + transform.a / 2, transform.f + transform.e / 2)
    ok = (
        np.allclose(first, KOPPEN_FIRST_CENTRE, atol=1e-6)
        and np.isclose(transform.a, KOPPEN_STEP) and np.isclose(transform.e, -KOPPEN_STEP)
        and transform.b == 0 and transform.d == 0
    )  # fmt: skip
    if ok:
        return []
    return [
        f"terrain: the Köppen grid's first cell centre is ({first[0]:.10g}, {first[1]:.10g}) with steps "
        f"({transform.a:g}, {transform.e:g}), expected ({KOPPEN_FIRST_CENTRE[0]:.2f}, {KOPPEN_FIRST_CENTRE[1]:.2f}) "
        f"with steps ({KOPPEN_STEP}, {-KOPPEN_STEP})"
    ]


def terrain_hash(frame: pd.DataFrame) -> str:
    """sha256 of `hex`, `terrain` and `feature` as CSV sorted by `hex`, by `hexes.csv_text` (ruling 9)."""
    import hashlib

    return hashlib.sha256(hexes.csv_text(frame[["hex", "terrain", "feature"]], "hex").encode("utf-8")).hexdigest()


def terrain_table(frame: pd.DataFrame, checks: Sequence[tuple[str, str, list[str]]], digest: str) -> list[list[str]]:
    """The Terrain table: hexes per class and per feature, the five checks, the hash (ruling 9)."""
    rows = [[name, f"{int((frame['terrain'] == k).sum()):,}"] for k, name in enumerate(terrain_mod.CLASS_NAMES)]
    rows += [[name, f"{int((frame['feature'] & bit > 0).sum()):,}"] for bit, name in terrain_mod.FEATURE_NAMES.items()]
    rows += [[f"Check {title}", f"{text}: {'FAIL' if failures else 'pass'}"] for title, text, failures in checks]
    rows.append(["sha256 of `terrain` (CSV of `hex`, `terrain`, `feature`, sorted by `hex`)", f"`{digest}`"])
    return rows


def place_hexes(grid: Mapping, named: Mapping[str, tuple]) -> dict[str, int]:
    """The land hex whose centre is nearest each place (DESIGN.md §4.4)."""
    from pyproj import Transformer

    lattice = hexes.Lattice.of(grid)
    land = np.flatnonzero(lattice.kind == LAND)
    to_metres = Transformer.from_crs(4326, 9473, always_xy=True)
    out = {}
    for name, (lon, lat, *_) in named.items():
        x, y = to_metres.transform(lon, lat)
        out[name] = hexes.nearest(land, lattice.cx[land], lattice.cy[land], float(x), float(y))
    return out


def check_terrain(
    grid: Mapping, regions: pd.DataFrame, raw_dir: Path, grid_sha256: str
) -> tuple[list[list[str]], str, list[str], list[str]]:
    """`terrain` on the real files: the Terrain table, its hash, every failure, and lines for the screen.

    The Köppen file is checked first: a code outside 0 to 5 or a misplaced grid would stop `terrain`
    with an error, so those are reported with their numbers and `terrain` is not run."""
    major, transform = koppen.read_grid(raw_dir / koppen.KoppenClimate.id / koppen.MAJOR)
    minor, _ = koppen.read_grid(raw_dir / koppen.KoppenClimate.id / koppen.MINOR)
    file_text, file_failures = check_koppen_file(major, minor)
    file_failures = check_koppen_transform(transform) + file_failures
    if file_failures:
        rows = [["Check 3, the Köppen file", f"{file_text}: FAIL"]]
        return rows, "", file_failures, ["terrain: not computed, because the Köppen file failed its checks"]
    frame = terrain_mod.terrain(grid, regions, raw_dir, grid_sha256=grid_sha256)
    digest = terrain_hash(frame)
    moved = {k for k, d in enumerate(grid["hexes"]["displaced"]) if d}
    table = SOURCES["b9-forests"]().parse(raw_dir / "b9-forests")
    checks = [
        ("1, elevation", *check_terrain_elevation(frame, moved)),
        ("2, climate", *check_terrain_climate(frame, place_hexes(grid, CLIMATE_PLACES))),
        ("3, the Köppen file", file_text, file_failures),
        ("4, the forest table", *check_forest_table(table)),
        ("5, the forest map", *check_terrain_forest(frame, place_hexes(grid, FOREST_PLACES))),
    ]
    grid_text, grid_failures = check_elevation_grid(etopo.read_cells(raw_dir / etopo.EtopoElevation.id / etopo.FILE))
    koppen_text, koppen_failures = check_koppen_grid(major, transform)
    failures = [f for _, _, fs in checks for f in fs] + check_terrain_rows(frame) + grid_failures + koppen_failures
    screen = [
        f"terrain: forest counts from the {frame.attrs['forest_counts']}",
        f"terrain: elevation grid {grid_text}",
        f"terrain: Köppen grid {koppen_text}",
    ]
    return terrain_table(frame, checks, digest), digest, failures, screen


# --- session 3.3a: the spread units (PHASES 3.3a, ruling 9 and acceptance 7) ---

MOVED = "the data moved; the calibration of ADR-0014 must be run again; do not edit the config"


def check_spread_units(recomputed: Mapping[str, float], badges: Mapping) -> list[str]:
    """Each recomputed unit must equal the frozen one."""
    failures = []
    for metric, entry in badges["spread_unit"]["units"].items():
        got = recomputed.get(metric)
        if got is None:
            failures.append(f"scoring: the spread unit of {metric} was not recomputed")
        elif got != entry["unit"]:
            failures.append(f"scoring: the spread unit of {metric} is {got:g}, frozen {entry['unit']:g}: {MOVED}")
    return failures


def scoring_lines(recomputed: Mapping[str, float], badges: Mapping, rows: Sequence[Mapping]) -> list[str]:
    """The Scoring table of the generated section, and how many regions hold a badge and a fallback badge."""
    units = badges["spread_unit"]["units"]
    lines = _table(
        ["Metric", "Op", "Frozen unit", "Recomputed"],
        [
            [f"`{m}`", e["op"], f"{e['unit']:g}", DASH if recomputed.get(m) is None else f"{recomputed[m]:g}"]
            for m, e in units.items()
        ],
    )
    fallback = sum(1 for r in rows if r["margin"] is None)
    badge = len(rows) - fallback
    held = "region holds" if badge == 1 else "regions hold"
    return [*lines, "", f"{badge} {held} a badge and {fallback} a fallback badge."]


def input_files(
    spots_path: Path = DEFAULT_SPOTS,
    grid_path: Path = DEFAULT_GRID,
    badges_path: Path = DEFAULT_BADGES,
    yields_path: Path = DEFAULT_YIELDS,
) -> dict[str, Path]:
    """The seven committed files the audit judges the data from, by their pass-mark keys (ticket L4, ruling 4)."""
    return {
        "spot_values": spots_path,
        "grid": grid_path,
        "badges": badges_path,
        "yields": yields_path,
        **{name: curated.CURATED_DIR / f"{name}.csv" for name in CURATED_LISTS},
    }


def run(
    raw_dir: Path,
    doc_path: Path,
    rulings_path: Path,
    spots_path: Path = DEFAULT_SPOTS,
    reports_dir: Path = DEFAULT_REPORTS,
    grid_path: Path = DEFAULT_GRID,
    badges_path: Path = DEFAULT_BADGES,
    yields_path: Path = DEFAULT_YIELDS,
    grid_reports_dir: Path = DEFAULT_GRID_REPORTS,
) -> AuditResult:
    """Parse every registered source, run the real-data checks and rewrite the generated section.

    The pass mark is removed first and written last (ticket L4, ruling 4): a run that stops on an
    error leaves none, and a run that fails leaves one that says so."""
    (reports_dir / passmark.NAME).unlink(missing_ok=True)
    manifest = Manifest.load(raw_dir / MANIFEST_NAME)
    parsed = {sid: SOURCES[sid]().parse(raw_dir / sid) for sid in sorted(SOURCES)}
    boundaries = parsed["a1-sa3-boundaries"]
    spatial = set(boundaries.loc[boundaries["has_geometry"], "sa3_code"])
    profiles = [profile(sid, df, SOURCES[sid].key, spatial, SOURCES[sid].region_keyed) for sid, df in parsed.items()]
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

    tables = {**parsed, **{name: curated.load(name) for name in CURATED_LISTS}}
    regions = places.project_regions(boundaries)
    pts = places.points(tables, regions)
    pm = places.place_metrics(tables, regions)
    failures += check_places(tables, pts, pm, metrics.set_index("sa3_code")["state"])
    grid = gridfile.load(grid_path)
    hex_table, hashes, hex_failures = check_hexes(grid, tables, regions, pts, pm)
    failures += hex_failures
    grid_sha256 = hashlib.sha256(grid_path.read_bytes()).hexdigest()
    terrain_rows, terrain_digest, terrain_failures, terrain_lines = check_terrain(grid, regions, raw_dir, grid_sha256)
    failures += terrain_failures
    width_km = grid_width_km(grid)
    grid_rows, grid_failures = grid_audit(grid, grid_reports_dir / str(width_km) / "metrics.json")
    failures += grid_failures
    notes = [
        f"Cyclones (`cyclones_100km`) cover {places.cyclone_period(tables)}. Declarations (`declared_*`) "
        f"cover disasters starting {places.declaration_period(tables)}. `black_summer_share` is the share of "
        "land burnt, July 2019 to June 2020, south of 20°S."
    ]

    # The region table can be built before anything is written; the evaluator reads it as written
    # (PHASES 3.3a, rulings 5 and 9).
    combined = metrics.merge(pm, on="sa3_code", how="inner", validate="one_to_one")
    built = (report.to_csv(report.region_table(combined, names)), report.render(combined, names))
    badges_cfg = json.loads(badges_path.read_text(encoding="utf-8"))
    yields_cfg = json.loads(yields_path.read_text(encoding="utf-8"))
    table = score.read_table(built[0])
    recomputed = score.spread_units(score.quantities(table, yields_cfg), badges_cfg)
    failures += check_spread_units(recomputed, badges_cfg)
    scored = score.evaluate(table, badges_cfg, yields_cfg)

    block = render(
        manifest,
        profiles,
        recon,
        load_rulings(rulings_path),
        coverage(parsed["a6-data-by-region"], spatial),
        joins=[*join_rows(sorted(spatial), names, joined, coverages), *place_join_rows(tables, pts)],
        metrics=[*metric_rows(metrics, names, METRIC_IDS), *metric_rows(pm, names, places.METRIC_IDS)],
        notes=notes,
        hex_table=hex_table,
        scoring=scoring_lines(recomputed, badges_cfg, scored.rows),
        terrain_table=terrain_rows,
        grid_table=grid_rows,
        grid_width_km=width_km,
    )
    doc = doc_path.read_text(encoding="utf-8")
    doc_path.write_text(replace_generated(doc, block), encoding="utf-8", newline="\n")

    # The distribution report (PHASES 3.1d, ruling 1): written after the checks, then checked as written.
    again = (report.to_csv(report.region_table(combined, names)), report.render(combined, names))
    reports_dir.mkdir(parents=True, exist_ok=True)
    paths = (reports_dir / REPORT_TABLE, reports_dir / REPORT_TEXT)
    for path, text in zip(paths, built, strict=True):
        path.write_text(text, encoding="utf-8", newline="\n")
    written = tuple(path.read_bytes().decode("utf-8") for path in paths)
    failures += check_report(combined, written, again)
    result = AuditResult(recon, failures, hashes, terrain_digest, terrain_lines)
    inputs = passmark.input_hashes(raw_dir, input_files(spots_path, grid_path, badges_path, yields_path))
    passmark.write(
        reports_dir / passmark.NAME,
        passmark.mark(result.passed, built[0], result.hex_hashes, result.terrain_hash, inputs),
    )
    return result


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
