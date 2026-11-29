"""The distribution report for the scoring gate (PHASES 3.1d, rulings 1 to 7).

`metrics` is the 3.1a table (`metrics.region_metrics`) joined to the 3.1c table
(`places.place_metrics`) on `sa3_code`; `names` gives each code its region's name.

- `region_table(metrics, names)`: one row per region, every metric and its flag, as text cells
  (ruling 2). `to_csv` writes it.
- `render(metrics, names)`: the Markdown report (ruling 7).

The draft rules are PLAN §9.2's draft thresholds, copied as they are. Nothing here chooses a
badge: margins, tie-breaks and fallback order belong to session 3.3.
"""

from __future__ import annotations

import csv
import io
import math
from collections.abc import Iterator, Mapping
from dataclasses import dataclass

import numpy as np
import pandas as pd

from ozciv import places
from ozciv.metrics import METRIC_IDS as ABS_METRIC_IDS

METRIC_IDS = [*ABS_METRIC_IDS, *places.METRIC_IDS]
"""The 93 metrics: 60 from 3.1a, then 33 from 3.1c."""
DRAFT_IDS = ["production_share", "science_draft"]
SCIENCE_PARTS = ["degree_share", "stem_share", "industry_share_m"]
PRODUCTION_PARTS = ["industry_share_b", "industry_share_c", "industry_share_d"]
LEAD_COLUMNS = ["code", "name", "state", "in_capital_city"]
NAME_LIMIT = 60
"""A rule's passing regions are named when there are this many or fewer (ruling 7)."""
DASH = "—"
FIGURE_LABELS = ["Min", "P10", "P25", "Median", "P75", "P90", "Max"]


@dataclass(frozen=True)
class Cond:
    """One condition of a draft rule.

    `op` is ">=", "<=", "<", "true" (the metric is true) or "top" (at or above the `value`th
    percentile of the regions with a value). A tuple `metric` is the sum of its parts."""

    metric: str | tuple[str, ...]
    op: str
    value: float = 0.0


@dataclass(frozen=True)
class Rule:
    name: str
    kind: str
    """"badge", "fallback" or "trait"."""
    conditions: tuple[Cond | tuple[Cond, ...], ...]
    """Every one must pass; a tuple of conditions passes when any of them does ("or")."""


TOP_TENTH, TOP_15 = 90, 85
CAPITAL, COASTAL = Cond("in_capital_city", "true"), Cond("coastal", "true")

DRAFT_RULES = [
    Rule("FIFO Outpost", "badge", (Cond("industry_share_b", ">=", 0.20), Cond("jobs_per_employed_resident", ">=", 1.25), Cond("visitor_share", ">=", 0.10))),
    Rule("Mining Hub", "badge", (Cond("industry_share_b", ">=", 0.10),)),
    Rule("Ag Heartland", "badge", (Cond("industry_share_a", ">=", 0.15),)),
    Rule("Finance District", "badge", (Cond("industry_lq_k", ">=", 2.5), Cond("jobs_per_employed_resident", ">=", 1.5))),
    Rule("Government Town", "badge", (Cond("industry_share_o", ">=", 0.18),)),
    Rule("Science Campus", "badge", (Cond("science_draft", "top", TOP_15), Cond(("campuses", "research_facilities"), ">=", 1))),
    Rule("Factory Belt", "badge", (Cond("industry_share_c", ">=", 0.13),)),
    Rule("Powerhouse", "badge", (Cond("generation_mw", ">=", 1_000),)),
    Rule("Renewable Powerhouse", "badge", (Cond("generation_mw", ">=", 1_000), Cond("renewable_share", ">=", 0.60))),
    Rule("Tourism Coast", "badge", (COASTAL, Cond("industry_lq_h", ">=", 1.6), Cond("unoccupied_dwelling_share", ">=", 0.15))),
    Rule("Retirement Coast", "badge", (COASTAL, Cond("median_age", ">=", 48))),
    Rule("Boomtown", "badge", (Cond("population_growth_5y", ">=", 0.15),)),
    Rule("Freight Hub", "badge", (Cond("industry_lq_i", ">=", 2.0),)),
    Rule("Knowledge Suburb", "badge", (CAPITAL, Cond("science_draft", "top", TOP_15))),
    Rule("Commuter Belt", "badge", (CAPITAL, Cond("jobs_per_employed_resident", "<=", 0.45))),
    Rule("Inner City", "fallback", (CAPITAL, Cond("density", ">=", 2_500))),
    Rule("Suburbia", "fallback", (CAPITAL,)),
    Rule("Remote Country", "fallback", (Cond("density", "<", 0.1),)),
    Rule("Regional City", "fallback", (Cond("density", ">=", 20),)),
    Rule("Wonder Host", "trait", (Cond("wonders", ">=", 1),)),
    Rule("Housing Squeeze", "trait", ((Cond("price_to_income", "top", TOP_TENTH), Cond("rent_stress_share", "top", TOP_TENTH)),)),
    Rule("Cyclone Alley", "trait", (Cond("cyclones_100km", "top", TOP_TENTH),)),
    Rule("Black Summer", "trait", (Cond("black_summer_share", ">=", 0.20),)),
    Rule("Disaster-Prone", "trait", (Cond("declared_disasters", "top", TOP_TENTH),)),
    Rule("Solar Rooftops", "trait", (Cond("solar_installations_per_1000_dwellings", "top", TOP_TENTH),)),
    Rule("High Income", "trait", (Cond("median_household_income_weekly", "top", TOP_TENTH),)),
    Rule("Young", "trait", (Cond("median_age", "<=", 32),)),
]  # fmt: skip
"""PHASES 3.1d, ruling 5. Country Shire, the last fallback, has no condition and is not here."""

LITMUS = [
    (("51002", "51003"), ("FIFO Outpost",)),
    (("31201", "51103"), ("Mining Hub", "FIFO Outpost")),
    (("11703", "20604"), ("Finance District",)),
    (("80105", "80106"), ("Government Town",)),
    (("50902",), ("Ag Heartland",)),
    (("21204",), ("Factory Belt",)),
    (("20504",), ("Powerhouse",)),
    (("30910", "30604", "31203"), ("Tourism Coast",)),
    (("10801", "31301"), ("Retirement Coast",)),
    (("21304", "21305"), ("Boomtown",)),
    (("11701",), ("Freight Hub",)),
    (("12602", "21205"), ("Science Campus",)),
    (("51001", "70201"), ("Remote Country", "Wonder Host")),
]
"""PHASES 3.1d, ruling 6: the litmus regions of PLAN §9.4, by code, with the rules shown for each."""


def rule(name: str) -> Rule:
    return next(r for r in DRAFT_RULES if r.name == name)


def flat(r: Rule) -> Iterator[Cond]:
    """Every condition of a rule, with the parts of an "or" listed one by one."""
    for c in r.conditions:
        yield from (c if isinstance(c, tuple) else (c,))


def parts(c: Cond) -> tuple[str, ...]:
    return c.metric if isinstance(c.metric, tuple) else (c.metric,)


# --- the draft quantities and the conditions (rulings 3 to 5) ---


def with_drafts(metrics: pd.DataFrame) -> pd.DataFrame:
    """The table with `production_share` and `science_draft` added (ruling 3)."""
    out = metrics.copy()
    out["production_share"] = sum(out[p].astype("float64") for p in PRODUCTION_PARTS)
    out["science_draft"] = sum(_standardised(out[p]) for p in SCIENCE_PARTS) / len(SCIENCE_PARTS)
    return out


def _standardised(values: pd.Series) -> pd.Series:
    """The value minus the median, over the median absolute deviation, unscaled."""
    v = values.astype("float64")
    median = v.median()
    return (v - median) / (v - median).abs().median()


def values(frame: pd.DataFrame, c: Cond) -> pd.Series:
    if c.op == "true":
        return frame[c.metric]
    return sum(frame[m].astype("float64") for m in parts(c))


def threshold(frame: pd.DataFrame, c: Cond) -> float:
    """The condition's threshold; for "top", the percentile it works out to (ruling 4)."""
    if c.op != "top":
        return c.value
    present = values(frame, c).dropna()
    return float(np.percentile(present, c.value)) if len(present) else math.nan


def passes(frame: pd.DataFrame, c: Cond | tuple[Cond, ...]) -> pd.Series:
    """Where the condition passes. A missing value never does."""
    if isinstance(c, tuple):
        return pd.concat([passes(frame, part) for part in c], axis=1).any(axis=1)
    v = values(frame, c)
    if c.op == "true":
        return v.eq(True)
    t = threshold(frame, c)
    if c.op in (">=", "top"):
        return v >= t
    if c.op == "<=":
        return v <= t
    if c.op == "<":
        return v < t
    raise ValueError(f"unknown condition {c.op!r}")


def rule_passes(frame: pd.DataFrame, r: Rule) -> pd.Series:
    result = pd.Series(True, index=frame.index)
    for c in r.conditions:
        result &= passes(frame, c)
    return result


def pass_counts(metrics: pd.DataFrame) -> dict[str, int]:
    """How many regions pass each rule, each counted on its own."""
    frame = with_drafts(metrics)
    return {r.name: int(rule_passes(frame, r).sum()) for r in DRAFT_RULES}


def litmus_missing(metrics: pd.DataFrame) -> list[str]:
    present = set(metrics["sa3_code"])
    return [code for codes, _ in LITMUS for code in codes if code not in present]


# --- the region table (ruling 2) ---


def region_table(metrics: pd.DataFrame, names: Mapping[str, str]) -> pd.DataFrame:
    rows = metrics.sort_values("sa3_code")
    columns = {
        "code": rows["sa3_code"].astype(str),
        "name": rows["sa3_code"].map(lambda code: names[code]),
        "state": rows["state"],
        "in_capital_city": rows["in_capital_city"],
    }
    for m in METRIC_IDS:
        columns[m] = rows[m]
        columns[f"flag_{m}"] = rows[f"flag_{m}"]
    return pd.DataFrame(columns).map(cell).reset_index(drop=True)


def cell(v: object) -> str:
    """One CSV cell, written as ruling 2 says (also used for the 3.1e hashes)."""
    if isinstance(v, (bool, np.bool_)):
        return "true" if v else "false"
    if v is None or (not isinstance(v, str) and pd.isna(v)):
        return ""
    if isinstance(v, (int, float, np.integer, np.floating)):
        return repr(float(f"{float(v):.10g}"))
    return str(v)


def to_csv(table: pd.DataFrame) -> str:
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(table.columns)
    writer.writerows(table.itertuples(index=False))
    return buffer.getvalue()


# --- the report (ruling 7) ---


def number(v: object) -> str:
    """Four significant digits, with thousands separators and no exponent."""
    if isinstance(v, (bool, np.bool_)):
        return "true" if v else "false"
    if v is None or pd.isna(v):
        return DASH
    if not math.isfinite(float(v)):
        return str(float(v))
    r = float(f"{float(v):.4g}")
    if r == 0:
        return "0"
    decimals = max(0, 3 - math.floor(math.log10(abs(r))))
    return f"{r:,.{decimals}f}"


def describe(frame: pd.DataFrame, c: Cond | tuple[Cond, ...]) -> str:
    if isinstance(c, tuple):
        return " or ".join(describe(frame, part) for part in c)
    label = " + ".join(f"`{m}`" for m in parts(c))
    if c.op == "true":
        return label
    if c.op == "top":
        share = "tenth" if c.value == TOP_TENTH else f"{100 - c.value:g}%"
        return f"{label} in the top {share} (≥ {number(threshold(frame, c))})"
    return f"{label} {_symbol(c.op)} {number(c.value)}"


def _symbol(op: str) -> str:
    return {">=": "≥", "top": "≥", "<=": "≤", "<": "<"}[op]


def render(metrics: pd.DataFrame, names: Mapping[str, str]) -> str:
    frame = with_drafts(metrics).sort_values("sa3_code").reset_index(drop=True)
    label = frame["sa3_code"].map(lambda code: names[code])
    lines = [
        "# Distribution report",
        "",
        "Generated by `ozciv audit` (PHASES 3.1d). Percentiles of raw metrics, linear interpolation, over the "
        f"{len(frame)} regions. Numbers to four significant digits. The rules are PLAN §9.2's draft thresholds.",
        "",
        "## Figures",
    ]
    for m in [*METRIC_IDS, *DRAFT_IDS]:
        lines += ["", f"### `{m}`", "", *_figures(frame, label, m)]
    lines += ["", "## Draft rules"]
    for r in DRAFT_RULES:
        lines += ["", f"### {r.name} ({r.kind})", "", *_rule_lines(frame, label, r)]
    lines += ["", "## Litmus regions"]
    for codes, rule_names in LITMUS:
        for code in codes:
            lines += ["", *_litmus_lines(frame, label, code, rule_names)]
    lines += ["", "## Coastal regions in a capital city", ""]
    coastal_capital = frame["coastal"].eq(True) & frame["in_capital_city"].eq(True)
    listed = list(label[coastal_capital])
    lines += [f"{len(listed)}: {', '.join(listed) or 'none'}."]
    return "\n".join(lines) + "\n"


def sections(text: str) -> dict[str, int]:
    """How many `###` sections each `##` part of the report holds."""
    counts: dict[str, int] = {}
    part = None
    for line in text.splitlines():
        if line.startswith("## "):
            part = line[3:]
            counts[part] = 0
        elif line.startswith("### ") and part is not None:
            counts[part] += 1
    return counts


def _figures(frame: pd.DataFrame, label: pd.Series, m: str) -> list[str]:
    column = frame[m]
    if pd.api.types.is_bool_dtype(column):
        return [f"Regions where true: {int(column.sum())} of {len(column)}."]
    v = column.astype("float64")
    present = v.notna()
    flag = frame[f"flag_{m}"] if f"flag_{m}" in frame else pd.Series("a part is missing", index=frame.index)
    missing = flag[~present].fillna("no flag").value_counts().sort_index()
    out = [f"Regions with a value: {int(present.sum())}. Missing: {'; '.join(f'{f} {n}' for f, n in missing.items()) or 'none'}."]
    if not present.any():
        return out
    q = np.percentile(v[present], [0, 10, 25, 50, 75, 90, 100])
    out += ["", "| Figure | Value |", "|---|---|"]
    out += [f"| {name} | {number(x)} |" for name, x in zip(FIGURE_LABELS, q, strict=True)]
    ranked = sorted(zip(v[present], frame.loc[present, "sa3_code"], label[present], strict=True), key=lambda t: (t[0], t[1]))
    high = sorted(ranked, key=lambda t: (-t[0], t[1]))[:5]
    out += ["", "Highest: " + ", ".join(f"{n} ({number(x)})" for x, _, n in high) + "."]
    out += ["", "Lowest: " + ", ".join(f"{n} ({number(x)})" for x, _, n in ranked[:5]) + "."]
    return out


def _rule_lines(frame: pd.DataFrame, label: pd.Series, r: Rule) -> list[str]:
    out = ["| Condition | Regions passing it |", "|---|---|"]
    for c in r.conditions:
        count = str(int(passes(frame, c).sum()))
        if isinstance(c, tuple):  # an "or": each part's count too
            count += " (" + "; ".join(f"`{p.metric}` {int(passes(frame, p).sum())}" for p in c) + ")"
        out += [f"| {describe(frame, c)} | {count} |"]
    passed = rule_passes(frame, r)
    n = int(passed.sum())
    out += ["", f"Regions passing: {n}."]
    if n <= NAME_LIMIT:
        out += ["", (", ".join(label[passed]) or "none") + "."]
    return out


def _litmus_lines(frame: pd.DataFrame, label: pd.Series, code: str, rule_names: tuple[str, ...]) -> list[str]:
    at = frame.index[frame["sa3_code"] == code]
    if not len(at):
        return [f"### {code} not found"]
    i = at[0]
    out = [f"### {code} {label[i]}"]
    for name in rule_names:
        r = rule(name)
        verdict = "passes" if rule_passes(frame, r)[i] else "does not pass"
        out += ["", f"{name}: {verdict}.", "", "| Condition | Value | Threshold | Passes |", "|---|---|---|---|"]
        for c in flat(r):
            metric = " + ".join(f"`{m}`" for m in parts(c))
            value = frame.at[i, c.metric] if c.op == "true" else values(frame, c)[i]
            limit = "true" if c.op == "true" else f"{_symbol(c.op)} {number(threshold(frame, c))}"
            out += [f"| {metric} | {number(value)} | {limit} | {'yes' if passes(frame, c)[i] else 'no'} |"]
    return out
