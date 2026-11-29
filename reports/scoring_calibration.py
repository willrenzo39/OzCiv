"""Session 3.2 (ADR-0014): the one-off script behind the two frozen configs and scoring_calibration.csv.

It is not part of the pipeline and no test runs it. It reads reports/region_metrics.csv, builds
data/frozen/badges.config.json and data/frozen/yields.config.json, evaluates them with its own small
evaluator, and writes reports/scoring_calibration.csv, which is session 3.3's golden test. It is kept
so that a disagreement between the pipeline's evaluator and that file can be traced.

Run: python reports/scoring_calibration.py [--lists] [--write]
It needs numpy. `--write` overwrites the two configs, which are frozen: do not use it without Renzo.
"""

import csv
import json
import sys
from collections import Counter
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
WRITE = "--write" in sys.argv


def load():
    rows = list(csv.DictReader(open(ROOT / "reports" / "region_metrics.csv", encoding="utf-8")))
    out = []
    for r in rows:
        d = {}
        for k, v in r.items():
            if k.startswith("flag_"):
                continue
            if k in ("code", "name", "state"):
                d[k] = v
            elif v == "":
                d[k] = None
            elif v in ("true", "false"):
                d[k] = v == "true"
            else:
                d[k] = float(v)
        out.append(d)
    return out


R = load()
BY = {r["code"]: r for r in R}


def col(m):
    return np.array([r[m] for r in R if r[m] is not None], dtype=float)


def pct(m, p):
    return float(np.percentile(col(m), p))


def sig(x, n=4):
    return float(f"{x:.{n}g}")


# ---------------------------------------------------------------- quantities

SCIENCE_PARTS = ["degree_share", "stem_share", "industry_share_m"]
PRODUCTION_PARTS = ["industry_share_b", "industry_share_c", "industry_share_d"]


def percentile_rank(m):
    v = np.sort(col(m))
    return lambda x: 100.0 * float(np.searchsorted(v, x, side="right")) / len(v)


_rank = {p: percentile_rank(p) for p in SCIENCE_PARTS}
for r in R:
    r["production_share"] = None if any(r[p] is None for p in PRODUCTION_PARTS) else sum(r[p] for p in PRODUCTION_PARTS)
    r["science"] = None if any(r[p] is None for p in SCIENCE_PARTS) else float(np.mean([_rank[p](r[p]) for p in SCIENCE_PARTS]))
    r["campuses_and_facilities"] = None if r["campuses"] is None or r["research_facilities"] is None else r["campuses"] + r["research_facilities"]

QUANTITIES = {
    "production_share": {"kind": "sum", "of": PRODUCTION_PARTS},
    "science": {"kind": "mean_percentile_rank", "of": SCIENCE_PARTS, "weights": [1, 1, 1]},
    "campuses_and_facilities": {"kind": "sum", "of": ["campuses", "research_facilities"]},
}

# ---------------------------------------------------------------- yields

YIELDS = [
    ("gold", "Gold", "median_household_income_weekly", "Median weekly household income", "dollars", False),
    ("food", "Food", "industry_share_a", "Agriculture, forestry and fishing share of local jobs", "pct", False),
    ("production", "Production", "production_share", "Mining, manufacturing and utilities share of local jobs", "pct", False),
    ("science", "Science", "science", "Average rank, out of 100, on three knowledge measures", "rank", False),
    ("housing", "Housing pressure", "price_to_income", "Median house price divided by median annual employee income", "times", True),
    ("hazard", "Hazard", "declared_disasters", "Declared disasters, 2017 to 2026", "count", True),
]


def decile_breaks(m):
    return [float(x) for x in np.percentile(col(m), range(10, 100, 10))]


BREAKS = {y[0]: decile_breaks(y[2]) for y in YIELDS}
for r in R:
    r["yields"] = {}
    for yid, _, m, *_ in YIELDS:
        r["yields"][yid] = None if r[m] is None else 1 + sum(r[m] > b for b in BREAKS[yid])

yields_config = {
    "version": 1,
    "frozen": "2026-11-29",
    "decided_in": "docs/decisions/0014-scoring-calibration.md",
    "quantities": QUANTITIES,
    "quantity_rules": {
        "sum": "The sum of the listed metrics. Missing if any of them is missing.",
        "mean_percentile_rank": "For each listed metric, the region's percentile rank: 100 times the share of the regions with a value whose value is at or below this region's. The quantity is the weighted mean of those ranks. Missing if any listed metric is missing.",
    },
    "scale": {
        "levels": 10,
        "rule": "A yield is 1 plus the number of decile breaks its quantity is above. The nine breaks are the 10th to 90th percentiles of the quantity over the regions that have a value, by linear interpolation. A region with no value has no yield.",
        "comparison": ">",
    },
    "formats": {
        "dollars": "whole dollars, with thousands separators",
        "pct": "a share as a percentage",
        "rank": "a whole number out of 100",
        "times": "one decimal place, read as a multiple of income",
        "count": "a whole number",
    },
    "yields": [
        {"id": yid, "name": name, "quantity": m, "label": label, "format": fmt, "ten_means_most_pressure": pressure}
        for yid, name, m, label, fmt, pressure in YIELDS
    ],
}

# ---------------------------------------------------------------- badges


def C(metric, op, threshold):
    return {"metric": metric, "op": op, "threshold": threshold}


def Y(yid, op, threshold):
    return {"yield": yid, "op": op, "threshold": threshold}


BADGES = [
    dict(id="fifo_outpost", name="FIFO Outpost", icon="fifo", colour="#8c2f1b",
         conditions=[C("industry_share_b", ">=", 0.20), C("jobs_per_employed_resident", ">=", 1.25), C("visitor_share", ">=", 0.10)],
         margin_on="industry_share_b", replaces=["mining_hub"],
         sentence="Mining is {industry_share_b|pct} of the jobs here, and {visitor_share|pct} of the people counted on Census night live somewhere else."),
    dict(id="mining_hub", name="Mining Hub", icon="mine", colour="#cf5a33",
         conditions=[C("industry_share_b", ">=", 0.10)], margin_on="industry_share_b", replaces=[],
         sentence="Mining is {industry_share_b|pct} of the jobs here."),
    dict(id="ag_heartland", name="Ag Heartland", icon="food", colour="#86a548",
         conditions=[C("industry_share_a", ">=", 0.15)], margin_on="industry_share_a", replaces=[],
         sentence="Farming, forestry and fishing are {industry_share_a|pct} of the jobs here."),
    dict(id="finance_district", name="Finance District", icon="finance", colour="#1f4e79",
         conditions=[C("industry_lq_k", ">=", 2.5), C("jobs_per_employed_resident", ">=", 1.5)],
         margin_on="industry_lq_k", replaces=["science_campus", "knowledge_suburb"],
         sentence="Finance is {industry_share_k|pct} of the jobs here: {industry_lq_k|times} times the national share."),
    dict(id="government_town", name="Government Town", icon="government", colour="#5b6aa8",
         conditions=[C("industry_share_o", ">=", 0.18)], margin_on="industry_share_o", replaces=[],
         sentence="Public administration and safety, which includes defence, is {industry_share_o|pct} of the jobs here."),
    dict(id="science_campus", name="Science Campus", icon="science", colour="#2f8ea0",
         conditions=[C("science", ">=", 80), C("campuses_and_facilities", ">=", 1)],
         margin_on="science", replaces=[],
         sentence="Its average rank on three knowledge measures is {science|int} out of 100, and a university or research facility is here."),
    dict(id="factory_belt", name="Factory Belt", icon="production", colour="#75553a",
         conditions=[C("industry_share_c", ">=", 0.13)], margin_on="industry_share_c", replaces=[],
         sentence="Manufacturing is {industry_share_c|pct} of the jobs here."),
    dict(id="powerhouse", name="Powerhouse", icon="power", colour="#e2ab45",
         conditions=[C("generation_mw", ">=", 1000)], margin_on="generation_mw", replaces=[],
         sentence="Its power stations can generate {generation_mw|int} megawatts.",
         variant=dict(id="renewable_powerhouse", name="Renewable Powerhouse", icon="renewable",
                      when=[C("renewable_share", ">=", 0.5)],
                      sentence="Its power stations can generate {generation_mw|int} megawatts, {renewable_share|pct} of it from wind, solar and hydro.")),
    dict(id="tourism_coast", name="Tourism Coast", icon="tourism", colour="#e8866a",
         conditions=[C("coastal", "is", True), C("industry_lq_h", ">=", 1.6), C("unoccupied_dwelling_share", ">=", 0.15)],
         margin_on="industry_lq_h", replaces=[],
         sentence="Accommodation and food is {industry_share_h|pct} of the jobs here: {industry_lq_h|times} times the national share."),
    dict(id="retirement_coast", name="Retirement Coast", icon="retirement", colour="#f2bfa6",
         conditions=[C("coastal", "is", True), C("median_age", ">=", 48)], margin_on="median_age", replaces=[],
         sentence="The median age here is {median_age|int}, and the region is on the coast."),
    dict(id="boomtown", name="Boomtown", icon="boomtown", colour="#a8468a",
         conditions=[C("population_growth_5y", ">=", 0.15), C("population", ">=", 10000)],
         margin_on="population_growth_5y", replaces=[],
         sentence="The population grew {population_growth_5y|pct} in five years."),
    dict(id="freight_hub", name="Freight Hub", icon="freight", colour="#a98a66",
         conditions=[C("industry_lq_i", ">=", 2.0), C("local_jobs", ">=", 1000)], margin_on="industry_lq_i", replaces=[],
         sentence="Transport, postal and warehousing is {industry_share_i|pct} of the jobs here: {industry_lq_i|times} times the national share."),
    dict(id="knowledge_suburb", name="Knowledge Suburb", icon="knowledge", colour="#86bccb",
         conditions=[C("in_capital_city", "is", True), C("science", ">=", 80)], margin_on="science", replaces=[],
         sentence="Its average rank on three knowledge measures is {science|int} out of 100."),
    dict(id="commuter_belt", name="Commuter Belt", icon="commuter", colour="#cba6c8",
         conditions=[C("in_capital_city", "is", True), C("jobs_per_employed_resident", "<=", 0.45)],
         margin_on="jobs_per_employed_resident", replaces=[],
         sentence="There are {jobs_per_employed_resident|per100} jobs here for every 100 working residents."),
]
FALLBACKS = [
    dict(id="remote_country", name="Remote Country", icon="remote", colour="#e8e0cb",
         conditions=[C("density", "<", 0.5)],
         sentence="{population|int} people live here: fewer than one for every two square kilometres."),
    dict(id="inner_city", name="Inner City", icon="inner_city", colour="#6c675d",
         conditions=[C("in_capital_city", "is", True), C("density", ">=", 4000)],
         sentence="{density|int} people live on each square kilometre here."),
    dict(id="suburbia", name="Suburbia", icon="suburbia", colour="#a39c8b",
         conditions=[C("in_capital_city", "is", True), C("density", ">=", 100)],
         sentence="It is part of a capital city, with {density|int} people on each square kilometre."),
    dict(id="regional_city", name="Regional City", icon="regional_city", colour="#bfb7a1",
         conditions=[C("population", ">=", 50000)],
         sentence="{population|int} people live here."),
    dict(id="country_shire", name="Country Shire", icon="shire", colour="#d6cdb5",
         conditions=[],
         sentence="{population|int} people live here, {density|dp1} on each square kilometre."),
]
TRAITS = [
    dict(id="wonder_host", name="Wonder Host", any_of=[[C("wonders", ">=", 1)]]),
    dict(id="housing_squeeze", name="Housing Squeeze", any_of=[[C("price_to_income", ">=", 26)], [C("rent_stress_share", ">=", 0.41)]]),
    dict(id="cyclone_alley", name="Cyclone Alley", any_of=[[C("cyclones_100km", ">=", 7)]]),
    dict(id="black_summer", name="Black Summer", any_of=[[C("black_summer_share", ">=", 0.20)]]),
    dict(id="disaster_prone", name="Disaster-Prone", any_of=[[C("declared_disasters", ">=", 13)]]),
    dict(id="solar_rooftops", name="Solar Rooftops", any_of=[[C("solar_installations_per_1000_dwellings", ">=", 44)]]),
    dict(id="high_income", name="High Income", any_of=[[Y("gold", ">=", 10)]]),
    dict(id="young", name="Young", any_of=[[C("median_age", "<=", 32)]]),
]


def spread_of(metric, op):
    return sig(pct(metric, 90) - pct(metric, 50)) if op == ">=" else sig(pct(metric, 50) - pct(metric, 10))


SPREAD = {}
for b in BADGES:
    cond = next(c for c in b["conditions"] if c["metric"] == b["margin_on"])
    SPREAD[b["margin_on"]] = {"op": cond["op"], "unit": spread_of(b["margin_on"], cond["op"])}

badges_config = {
    "version": 1,
    "frozen": "2026-11-29",
    "decided_in": "docs/decisions/0014-scoring-calibration.md",
    "procedure": [
        "A metric name is a column of the region metrics, or a quantity of yields.config.json.",
        "The ops '>=', '<=' and '<' compare a number with the threshold. The op 'is' compares a true-or-false metric with a threshold of true or false.",
        "A condition with `yield` in place of `metric` reads that yield of the region, as yields.config.json defines it.",
        "A condition with a missing value does not pass. A rule passes when every one of its conditions passes.",
        "A passing badge drops every badge it names in `replaces`.",
        "The margin of a passing badge is how far the value of its `margin_on` condition is past the threshold, divided by that metric's spread unit: (value - threshold) / unit for '>=', (threshold - value) / unit for '<='.",
        "The badge is the passing badge with the largest margin. Ties go to the badge listed first. The runner-up is the next one.",
        "If no badge passes, the badge is the first fallback whose conditions all pass. The last fallback has none.",
        "A badge with a `variant` takes the variant's id, name, icon and sentence when the variant's `when` conditions all pass.",
        "A trait applies when every condition in any one of its `any_of` lists passes. At most `max_traits` are shown, in the listed order.",
    ],
    "spread_unit": {
        "rule": "For a '>=' condition, the 90th percentile of the metric less its median; for a '<=' condition, the median less the 10th percentile. Over the regions with a value, by linear interpolation, to four significant figures.",
        "units": SPREAD,
    },
    "sentence_formats": {
        "pct": "a share as a whole percentage, with a percent sign: 0.213 is 21%",
        "times": "one decimal place: 5.763 is 5.8",
        "int": "rounded to a whole number, with thousands separators: 5456.5 is 5,457",
        "dp1": "one decimal place",
        "dp2": "two decimal places",
        "per100": "multiplied by 100 and rounded to a whole number: 0.41 is 41",
    },
    "badges": BADGES,
    "fallbacks": FALLBACKS,
    "traits": TRAITS,
    "max_traits": 3,
}

# ---------------------------------------------------------------- scratch evaluator (independent of the pipeline)


def value(r, c):
    return r["yields"][c["yield"]] if "yield" in c else r[c["metric"]]


def ok(r, c):
    v = value(r, c)
    if v is None:
        return False
    t = c["threshold"]
    if c["op"] == "is":
        return v is t
    return {">=": v >= t, "<=": v <= t, "<": v < t}[c["op"]]


def evaluate(r):
    passing = [b for b in BADGES if all(ok(r, c) for c in b["conditions"])]
    dropped = {x for b in passing for x in b["replaces"]}
    ranked = []
    for i, b in enumerate(BADGES):
        if b not in passing or b["id"] in dropped:
            continue
        cond = next(c for c in b["conditions"] if c["metric"] == b["margin_on"])
        unit = SPREAD[b["margin_on"]]["unit"]
        d = (r[b["margin_on"]] - cond["threshold"]) if cond["op"] == ">=" else (cond["threshold"] - r[b["margin_on"]])
        ranked.append((-d / unit, i, b))
    ranked.sort(key=lambda t: (t[0], t[1]))
    if ranked:
        b = ranked[0][2]
        bid, margin = b["id"], -ranked[0][0]
        if "variant" in b and all(ok(r, c) for c in b["variant"]["when"]):
            bid = b["variant"]["id"]
        runner = ranked[1][2]["id"] if len(ranked) > 1 else ""
    else:
        bid = next(f["id"] for f in FALLBACKS if all(ok(r, c) for c in f["conditions"]))
        margin, runner = None, ""
    traits = [t["id"] for t in TRAITS if any(all(ok(r, c) for c in group) for group in t["any_of"])]
    return bid, margin, runner, [b["id"] for b in passing], traits


RESULT = {r["code"]: evaluate(r) for r in R}

LITMUS = {
    "51002": ["fifo_outpost"], "51003": ["fifo_outpost"],
    "31201": ["mining_hub", "fifo_outpost"], "51103": ["mining_hub", "fifo_outpost"],
    "11703": ["finance_district"], "20604": ["finance_district"],
    "80105": ["government_town"], "80106": ["government_town"],
    "50902": ["ag_heartland"], "21204": ["factory_belt"], "20504": ["powerhouse"],
    "30910": ["tourism_coast"], "30604": ["tourism_coast"], "31203": ["tourism_coast"],
    "10801": ["retirement_coast", "tourism_coast"], "31301": ["retirement_coast"],
    "21304": ["boomtown"], "21305": ["boomtown", "freight_hub"],
    "11701": ["freight_hub"], "12602": ["science_campus"], "21205": ["science_campus"],
    "51001": ["remote_country"], "70201": ["remote_country"],
}  # fmt: skip


def main():
    counts = Counter(v[0] for v in RESULT.values())
    order = [b["id"] for b in BADGES] + ["renewable_powerhouse"] + [f["id"] for f in FALLBACKS]
    passes = Counter(x for v in RESULT.values() for x in v[3])
    print("badge counts (primary / passing on its own):")
    for bid in order:
        print(f"  {bid:22s} {counts.get(bid, 0):4d} {passes.get(bid, ''):>5}")
    print("total", sum(counts.values()))
    for code, want in LITMUS.items():
        got = RESULT[code]
        mark = "ok  " if got[0] in want else "MISS"
        print(f"  {mark} {code} {BY[code]['name']}: {got[0]} (runner-up {got[2] or 'none'}; traits {got[4]})")
    tc = Counter(t for v in RESULT.values() for t in v[4])
    print("traits:", dict(tc))
    print("traits per region:", sorted(Counter(len(v[4]) for v in RESULT.values()).items()))
    print("spread units:", SPREAD)
    for yid, b in BREAKS.items():
        yc = Counter(r["yields"][yid] for r in R)
        print(f"yield {yid}: breaks {[sig(x) for x in b]} counts {sorted(yc.items(), key=lambda kv: (kv[0] is None, kv[0] or 0))}")
    used = sorted({c["metric"] for b in BADGES + FALLBACKS for c in b["conditions"]} | {c["metric"] for t in TRAITS for g in t["any_of"] for c in g if "metric" in c})
    print("missing values in metrics a rule uses:", {m: sum(1 for r in R if r[m] is None) for m in used if any(r[m] is None for r in R)})
    if "--lists" in sys.argv:
        for bid in order:
            names = sorted(BY[c]["name"] for c, v in RESULT.items() if v[0] == bid)
            print(f"{bid} ({len(names)}): {', '.join(names)}")
    if WRITE:
        frozen = ROOT / "data" / "frozen"
        for name, doc in (("badges.config.json", badges_config), ("yields.config.json", yields_config)):
            (frozen / name).write_text(json.dumps(doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
        with open(ROOT / "reports" / "scoring_calibration.csv", "w", encoding="utf-8", newline="") as f:
            w = csv.writer(f, lineterminator="\n")
            w.writerow(["code", "name", "badge", "margin", "runner_up", "passing", "traits", *[f"yield_{y[0]}" for y in YIELDS], "production_share", "science"])
            for r in sorted(R, key=lambda r: r["code"]):
                bid, margin, runner, passing, traits = RESULT[r["code"]]
                w.writerow([
                    r["code"], r["name"], bid, "" if margin is None else f"{margin:.3f}", runner, " ".join(passing), " ".join(traits),
                    *["" if r["yields"][y[0]] is None else r["yields"][y[0]] for y in YIELDS],
                    "" if r["production_share"] is None else f"{r['production_share']:.6f}",
                    "" if r["science"] is None else f"{r['science']:.4f}",
                ])
        print("written")


if __name__ == "__main__":
    main()
