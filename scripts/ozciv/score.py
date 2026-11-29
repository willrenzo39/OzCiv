"""The evaluator (PHASES 3.3a, rulings 4 to 9): yields, badges and traits from the two frozen configs.

Every rule comes from `data/frozen/badges.config.json` and `data/frozen/yields.config.json`. This
module names no badge, trait, yield, metric, threshold or unit; it knows only the configs' keys, the
four ops and the two quantity kinds (ruling 6). Its input is the region table as `report.to_csv`
writes it, read back by `read_table` (ruling 5).

- `read_table(text)`: the region table, typed.
- `quantities(table, yields)`: the table with one column per quantity.
- `spread_units(table, badges)`: each spread unit worked out again (ruling 9).
- `evaluate(table, badges, yields)`: the yield breaks and one row per region.
- `golden_rows(table, result)`: the rows of the golden file, `reports/scoring_calibration.csv`.
"""

from __future__ import annotations

import io
import math
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any

import numpy as np
import pandas as pd

TEXT_COLUMNS = ("code", "name", "state")
OPS = (">=", "<=", "<", "is")
MARGIN_OPS = (">=", "<=")
DECILES = [10, 20, 30, 40, 50, 60, 70, 80, 90]
GOLDEN_FORMATS = {"production_share": "{:.6f}", "science": "{:.4f}"}
"""The golden file's two quantity columns and how it writes them (ruling 4)."""


@dataclass(frozen=True)
class Result:
    breaks: dict[str, list[float]]
    """The nine decile breaks of each yield, by yield id."""
    rows: list[dict[str, Any]]
    """One per region, in the table's order."""


def missing(v: object) -> bool:
    return v is None or (isinstance(v, float) and math.isnan(v))


# --- reading the table (ruling 4) ---


def read_table(text: str) -> pd.DataFrame:
    """The region table: text columns and flags as text, `true`/`false` as booleans, the rest as floats."""
    raw = pd.read_csv(io.StringIO(text), dtype=str, keep_default_na=False)
    columns = {}
    for c in raw.columns:
        cells = raw[c].tolist()
        if c in TEXT_COLUMNS:
            columns[c] = pd.Series(cells, dtype=object)
        elif c.startswith("flag_"):
            columns[c] = pd.Series([v if v != "" else None for v in cells], dtype=object)
        elif any(v in ("true", "false") for v in cells):
            columns[c] = pd.Series([None if v == "" else _boolean(v) for v in cells], dtype=object)
        else:
            columns[c] = pd.Series([math.nan if v == "" else float(v) for v in cells], dtype="float64")
    return pd.DataFrame(columns)


def _boolean(v: str) -> bool:
    if v not in ("true", "false"):
        raise ValueError(f"a column of true and false holds {v!r}")
    return v == "true"


# --- quantities (ruling 7) ---


def quantities(table: pd.DataFrame, yields: Mapping) -> pd.DataFrame:
    out = table.copy()
    for qid, spec in yields["quantities"].items():
        parts = [out[m].astype("float64") for m in spec["of"]]
        if spec["kind"] == "sum":
            out[qid] = pd.concat(parts, axis=1).sum(axis=1, skipna=False, min_count=len(parts))
        elif spec["kind"] == "mean_percentile_rank":
            weights = spec["weights"]
            if len(weights) != len(parts):
                raise ValueError(f"quantity {qid}: {len(weights)} weights for {len(parts)} metrics")
            ranks = [_percentile_rank(p.to_numpy()) for p in parts]
            total = sum(w * r for w, r in zip(weights, ranks, strict=True))
            out[qid] = total / sum(weights)
        else:
            raise ValueError(f"quantity {qid}: unknown kind {spec['kind']!r}")
    return out


def _percentile_rank(values: np.ndarray) -> np.ndarray:
    """100 x (regions with a value at or below this one) / (regions with a value); NaN stays NaN."""
    present = np.sort(values[~np.isnan(values)])
    at_or_below = np.searchsorted(present, values, side="right")
    return np.where(np.isnan(values), np.nan, 100 * at_or_below / len(present))


# --- spread units (ruling 9) ---


def spread_units(table: pd.DataFrame, badges: Mapping) -> dict[str, float]:
    """Each unit of `spread_unit.units`: P90 less the median for '>=', the median less P10 for '<='."""
    units = {}
    for metric, entry in badges["spread_unit"]["units"].items():
        values = table[metric].astype("float64").dropna().to_numpy()
        p10, p50, p90 = np.percentile(values, [10, 50, 90])
        if entry["op"] == ">=":
            unit = p90 - p50
        elif entry["op"] == "<=":
            unit = p50 - p10
        else:
            raise ValueError(f"spread unit {metric}: op {entry['op']!r} is not '>=' or '<='")
        units[metric] = float(f"{float(unit):.4g}")
    return units


# --- the procedure (ruling 7) ---


def check_configs(badges: Mapping, yields: Mapping) -> None:
    """Raise ValueError on a config the procedure cannot run."""
    units = badges["spread_unit"]["units"]
    yield_ids = {y["id"] for y in yields["yields"]}
    every = [*badges["badges"], *badges["fallbacks"]]
    for b in every:
        for c in [*b["conditions"], *b.get("variant", {}).get("when", [])]:
            _check_condition(b["id"], c, yield_ids)
    for t in badges["traits"]:
        for group in t["any_of"]:
            for c in group:
                _check_condition(t["id"], c, yield_ids)
    for b in badges["badges"]:
        target = b.get("margin_on")
        cond = next((c for c in b["conditions"] if c.get("metric") == target), None)
        if cond is None:
            raise ValueError(f"badge {b['id']}: margin_on {target!r} names no condition of the badge")
        if target not in units:
            raise ValueError(f"badge {b['id']}: margin_on {target!r} has no spread unit")
        if units[target]["op"] != cond["op"] or cond["op"] not in MARGIN_OPS:
            raise ValueError(
                f"badge {b['id']}: the unit of {target!r} has op {units[target]['op']!r}, its condition {cond['op']!r}"
            )


def _check_condition(owner: str, c: Mapping, yield_ids: set[str]) -> None:
    if c.get("op") not in OPS:
        raise ValueError(f"{owner}: unknown op {c.get('op')!r}")
    if ("metric" in c) == ("yield" in c):
        raise ValueError(f"{owner}: a condition needs one of metric and yield")
    if "yield" in c and c["yield"] not in yield_ids:
        raise ValueError(f"{owner}: no yield {c['yield']!r}")


def evaluate(table: pd.DataFrame, badges: Mapping, yields: Mapping) -> Result:
    check_configs(badges, yields)
    table = quantities(table, yields)
    breaks, yield_values = _yields(table, yields)
    qids = list(yields["quantities"])
    records = table.to_dict("records")
    rows = []
    for i, rec in enumerate(records):
        region_yields = {yid: values[i] for yid, values in yield_values.items()}
        row: dict[str, Any] = {"code": rec.get("code")}
        row.update({q: _plain(rec[q]) for q in qids})
        row.update({f"yield_{yid}": y for yid, y in region_yields.items()})
        row.update(_badge(rec, region_yields, badges))
        row["traits"] = [
            t["id"]
            for t in badges["traits"]
            if any(all(_check(c, rec, region_yields)["pass"] for c in group) for group in t["any_of"])
        ]
        rows.append(row)
    return Result(breaks, rows)


def _yields(table: pd.DataFrame, yields: Mapping) -> tuple[dict[str, list[float]], dict[str, list[int | None]]]:
    breaks, values = {}, {}
    for y in yields["yields"]:
        q = table[y["quantity"]].astype("float64").to_numpy()
        cuts = np.percentile(q[~np.isnan(q)], DECILES)
        breaks[y["id"]] = [float(b) for b in cuts]
        values[y["id"]] = [None if math.isnan(v) else 1 + int(np.sum(v > cuts)) for v in q]
    return breaks, values


def _plain(v: object) -> object:
    """A cell as a plain Python value: None for missing, bool, or float."""
    if missing(v):
        return None
    if isinstance(v, (bool, np.bool_)):
        return bool(v)
    if isinstance(v, (int, float, np.integer, np.floating)):
        return float(v)
    return v


def _check(c: Mapping, rec: Mapping, region_yields: Mapping) -> dict[str, Any]:
    if "yield" in c:
        key, value = c["yield"], region_yields.get(c["yield"])
    else:
        key, value = c["metric"], _plain(rec.get(c["metric"]))
    op, t = c["op"], c["threshold"]
    if value is None:
        ok = False
    elif op == "is":
        ok = isinstance(value, bool) and value == t
    elif isinstance(value, bool):
        ok = False
    elif op == ">=":
        ok = value >= t
    elif op == "<=":
        ok = value <= t
    else:
        ok = value < t
    return {"metric": key, "op": op, "threshold": t, "value": value, "pass": bool(ok)}


def _badge(rec: Mapping, region_yields: Mapping, badges: Mapping) -> dict[str, Any]:
    units = badges["spread_unit"]["units"]
    checks = {b["id"]: [_check(c, rec, region_yields) for c in b["conditions"]] for b in badges["badges"]}
    passing = [b for b in badges["badges"] if all(c["pass"] for c in checks[b["id"]])]
    dropped = {r for b in passing for r in b.get("replaces", [])}
    contest = []
    for b in passing:
        if b["id"] in dropped:
            continue
        cond = next(c for c in checks[b["id"]] if c["metric"] == b["margin_on"])
        unit = units[b["margin_on"]]["unit"]
        diff = cond["value"] - cond["threshold"] if cond["op"] == ">=" else cond["threshold"] - cond["value"]
        contest.append((diff / unit, b))
    # sorted() is stable, so a tie keeps the config's order.
    contest = sorted(contest, key=lambda pair: -pair[0])
    if contest:
        margin, winner = contest[0]
        runner_up = contest[1][1]["id"] if len(contest) > 1 else None
        winner_checks = checks[winner["id"]]
    else:
        margin, runner_up = None, None
        winner, winner_checks = None, []
        for f in badges["fallbacks"]:
            fchecks = [_check(c, rec, region_yields) for c in f["conditions"]]
            if all(c["pass"] for c in fchecks):
                winner, winner_checks = f, fchecks
                break
        if winner is None:
            raise ValueError(f"region {rec.get('code')}: no fallback badge applies")
    variant = None
    if "variant" in winner:
        when = [_check(c, rec, region_yields) for c in winner["variant"]["when"]]
        if all(c["pass"] for c in when):
            variant = winner["variant"]["id"]
            winner_checks = [*winner_checks, *when]
    return {
        "badge": winner["id"],
        "variant": variant,
        "margin": margin,
        "runner_up": runner_up,
        "passing": [b["id"] for b in passing],
        "checks": winner_checks,
    }


# --- the golden file (ruling 4) ---


def golden_rows(table: pd.DataFrame, result: Result) -> list[dict[str, str]]:
    """The rows of `reports/scoring_calibration.csv`, every cell as text."""
    yield_keys = [k for k in result.rows[0] if k.startswith("yield_")] if result.rows else []
    out = []
    for name, row in zip(table["name"], result.rows, strict=True):
        cells = {
            "code": row["code"],
            "name": name,
            "badge": row["variant"] or row["badge"],
            "margin": "" if row["margin"] is None else f"{row['margin']:.3f}",
            "runner_up": row["runner_up"] or "",
            "passing": " ".join(row["passing"]),
            "traits": " ".join(row["traits"]),
        }
        cells.update({k: "" if row[k] is None else str(row[k]) for k in yield_keys})
        cells.update({q: "" if row.get(q) is None else fmt.format(row[q]) for q, fmt in GOLDEN_FORMATS.items()})
        out.append(cells)
    return out
