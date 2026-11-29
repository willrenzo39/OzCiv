"""The distribution report (PHASES 3.1d, rulings 1 to 7), on made-up inputs."""

import math

import numpy as np
import pandas as pd
import pytest

from ozciv import metrics as abs_metrics
from ozciv import places, report

ALL = [*abs_metrics.METRIC_IDS, *places.METRIC_IDS]


def frame(codes=None, n=12):
    """A made-up joined table: every metric of 3.1a and 3.1c with its flag, distinct values."""
    codes = codes or [f"{10100 + i}" for i in range(n)]
    n = len(codes)
    data = {"sa3_code": codes, "state": ["NSW"] * n, "in_capital_city": [i % 2 == 0 for i in range(n)]}
    for k, mid in enumerate(ALL):
        data[mid] = [float(i + k) for i in range(n)]
        data[f"flag_{mid}"] = [None] * n
    data["coastal"] = [i % 3 == 0 for i in range(n)]
    return pd.DataFrame(data)


def names_for(df):
    return {code: f"Region {code}" for code in df["sa3_code"]}


# --- ruling 2: the region table ---


def test_the_region_table_has_four_columns_then_each_metric_and_its_flag_sorted_by_code():
    df = frame(codes=["10103", "10101", "10102"])
    table = report.region_table(df, names_for(df))
    expected = ["code", "name", "state", "in_capital_city"]
    for mid in ALL:
        expected += [mid, f"flag_{mid}"]
    assert list(table.columns) == expected
    assert len(table.columns) == 4 + 2 * 93
    assert list(table["code"]) == ["10101", "10102", "10103"]
    assert list(table["name"]) == ["Region 10101", "Region 10102", "Region 10103"]


def test_the_region_table_writes_numbers_to_10_significant_digits_missing_as_empty_and_booleans_in_words():
    df = frame(codes=["10101", "10102", "10103"])
    df["density"] = [0.1 + 0.2, np.nan, 2_500]
    df["flag_density"] = [None, "not_published", None]
    df["mines"] = pd.Series([3, 0, 1], dtype="int64")
    df["coastal"] = [True, False, True]
    table = report.region_table(df, names_for(df))
    assert list(table["density"]) == ["0.3", "", "2500.0"]
    assert list(table["flag_density"]) == ["", "not_published", ""]
    assert list(table["mines"]) == ["3.0", "0.0", "1.0"]
    assert list(table["coastal"]) == ["true", "false", "true"]
    assert list(table["in_capital_city"]) == ["true", "false", "true"]


def test_the_csv_is_the_same_bytes_every_time_and_quotes_a_name_with_a_comma():
    df = frame(codes=["10101", "10102"])
    names = {"10101": "Ryde, Hunters Hill", "10102": "Botany"}
    once = report.to_csv(report.region_table(df, names))
    assert once == report.to_csv(report.region_table(df.iloc[::-1], names))
    assert '"Ryde, Hunters Hill"' in once
    assert "\r" not in once
    assert once.count("\n") == 3


# --- ruling 3: the two draft quantities ---


def test_production_share_is_mining_plus_manufacturing_plus_utilities_and_missing_if_a_part_is():
    df = frame(codes=["10101", "10102"])
    df["industry_share_b"] = [0.1, 0.2]
    df["industry_share_c"] = [0.05, np.nan]
    df["industry_share_d"] = [0.01, 0.01]
    drafts = report.with_drafts(df)
    assert drafts["production_share"].iloc[0] == pytest.approx(0.16)
    assert math.isnan(drafts["production_share"].iloc[1])


def test_science_draft_standardises_on_the_median_and_the_unscaled_median_absolute_deviation():
    df = frame(codes=[f"1010{i}" for i in range(6)])
    for part in ("degree_share", "stem_share", "industry_share_m"):
        df[part] = [1.0, 2.0, 3.0, 4.0, 10.0, 5.0]
    df.loc[5, "stem_share"] = np.nan  # the last region lacks a part
    drafts = report.with_drafts(df)
    # degree and m: median 3.5, deviations 2.5 1.5 .5 .5 6.5 1.5 → MAD 1.5
    # stem over the five with a value: median 3, deviations 2 1 0 1 7 → MAD 1
    first = ((1 - 3.5) / 1.5 * 2 + (1 - 3) / 1) / 3
    assert drafts["science_draft"].iloc[0] == pytest.approx(first)
    assert math.isnan(drafts["science_draft"].iloc[5])
    assert drafts["science_draft"].notna().sum() == 5


# --- rulings 4 and 5: conditions and the draft rules ---


def test_top_tenth_is_at_or_above_the_90th_percentile_of_the_regions_with_a_value():
    df = frame()
    df["cyclones_100km"] = [*range(11), np.nan]  # 0..10: the 90th percentile is 9 exactly
    rule = report.rule("Cyclone Alley")
    assert report.threshold(df, rule.conditions[0]) == pytest.approx(9.0)
    passed = report.rule_passes(df, rule)
    assert list(df.loc[passed, "cyclones_100km"]) == [9.0, 10.0]


def test_top_15_percent_uses_linear_interpolation():
    df = frame(n=5)
    df["science_value"] = [1.0, 2.0, 3.0, 4.0, 5.0]
    cond = report.Cond("science_value", "top", 85)
    assert report.threshold(df, cond) == pytest.approx(np.percentile([1, 2, 3, 4, 5], 85))
    assert report.threshold(df, cond) == pytest.approx(4.4)


def test_a_condition_on_a_missing_value_does_not_pass():
    df = frame(codes=["10101", "10102"])
    df["industry_share_b"] = [np.nan, 0.5]
    passed = report.rule_passes(df, report.rule("Mining Hub"))
    assert list(passed) == [False, True]


def test_or_passes_when_either_part_passes_and_every_other_condition_must_pass():
    df = frame()
    df["price_to_income"] = [*range(11), np.nan]
    df["rent_stress_share"] = [10.0, *range(10), np.nan]
    passed = report.rule_passes(df, report.rule("Housing Squeeze"))
    # region 0 by rent stress; regions 9 and 10 by price; region 10's rent stress is 9 (the 90th percentile)
    assert list(df.index[passed]) == [0, 9, 10]


def test_a_rule_with_two_conditions_needs_both():
    df = frame(codes=["10101", "10102", "10103"])
    df["coastal"] = [True, True, False]
    df["median_age"] = [48.0, 47.9, 60.0]
    assert list(report.rule_passes(df, report.rule("Retirement Coast"))) == [True, False, False]


def test_science_campus_counts_campuses_and_research_facilities_together():
    cond = report.rule("Science Campus").conditions[1]
    df = frame(codes=["10101", "10102", "10103"])
    df["campuses"] = [0, 1, 0]
    df["research_facilities"] = [0, 0, 2]
    assert list(report.passes(df, cond)) == [False, True, True]


def test_a_fallback_is_counted_as_if_no_badge_had_passed():
    df = frame(codes=["10101", "10102"])
    df["in_capital_city"] = [True, False]
    counts = report.pass_counts(df)
    assert counts["Suburbia"] == 1


def test_the_draft_rules_are_the_27_of_the_ticket_in_its_order():
    names = [r.name for r in report.DRAFT_RULES]
    assert len(names) == 27
    assert names[:3] == ["FIFO Outpost", "Mining Hub", "Ag Heartland"]
    assert names[-1] == "Young"
    kinds = [r.kind for r in report.DRAFT_RULES]
    assert (kinds.count("badge"), kinds.count("fallback"), kinds.count("trait")) == (15, 4, 8)
    assert "Country Shire" not in names
    fifo = report.rule("FIFO Outpost").conditions
    assert fifo == (
        report.Cond("industry_share_b", ">=", 0.20),
        report.Cond("jobs_per_employed_resident", ">=", 1.25),
        report.Cond("visitor_share", ">=", 0.10),
    )
    assert report.rule("Commuter Belt").conditions[1] == report.Cond("jobs_per_employed_resident", "<=", 0.45)
    assert report.rule("Remote Country").conditions == (report.Cond("density", "<", 0.1),)
    assert report.rule("Knowledge Suburb").conditions[1] == report.Cond("science_draft", "top", 85)
    every_metric = {m for r in report.DRAFT_RULES for c in report.flat(r) for m in report.parts(c)}
    assert every_metric <= {*ALL, "in_capital_city", "production_share", "science_draft"}


# --- ruling 6: the litmus regions ---


def test_the_litmus_table_has_23_codes_and_each_rule_shown_exists():
    codes = [c for codes, _ in report.LITMUS for c in codes]
    assert len(codes) == 23 == len(set(codes))
    known = {r.name for r in report.DRAFT_RULES}
    assert all(rule in known for _, rules in report.LITMUS for rule in rules)


def test_a_litmus_region_is_matched_by_code():
    df = frame(codes=["51002", "10101"])
    missing = report.litmus_missing(df)
    assert "51002" not in missing
    assert len(missing) == 22


# --- ruling 7: the report ---


def test_numbers_print_to_four_significant_digits_without_exponents():
    assert report.number(5.76345) == "5.763"
    assert report.number(0.0774) == "0.07740"
    assert report.number(2_796_123_456.0) == "2,796,000,000"
    assert report.number(2500) == "2,500"
    assert report.number(0) == "0"
    assert report.number(np.nan) == "—"
    assert report.number(9.99996) == "10.00"


def test_the_report_has_a_section_for_each_figure_rule_and_litmus_region_in_order():
    df = frame(codes=["51002", "11703", *(f"1010{i}" for i in range(8))])
    text = report.render(df, names_for(df))
    heads = [line for line in text.splitlines() if line.startswith("## ")]
    assert heads == ["## Figures", "## Draft rules", "## Litmus regions", "## Coastal regions in a capital city"]
    sections = report.sections(text)
    assert sections["Figures"] == 95
    assert sections["Draft rules"] == 27
    assert sections["Litmus regions"] == 23
    assert "### 51002 Region 51002" in text
    assert "### 51003 not found" in text


def test_a_figure_section_gives_counts_missing_by_flag_percentiles_and_the_five_highest_and_lowest():
    df = frame(codes=[f"101{i:02d}" for i in range(12)])
    df["median_age"] = [30.0 + i for i in range(10)] + [np.nan, np.nan]
    df["flag_median_age"] = [None] * 10 + ["not_published", "low_count"]
    text = report.render(df, names_for(df))
    section = text.split("### `median_age`")[1].split("###")[0]
    assert "Regions with a value: 10" in section
    assert "not_published 1" in section and "low_count 1" in section
    for label, value in [("P10", "30.90"), ("P25", "32.25"), ("Median", "34.50"), ("P90", "38.10"), ("Max", "39.00")]:
        assert f"| {label} | {value} |" in section
    assert "Highest: Region 10109 (39.00), Region 10108 (38.00)" in section
    assert "Lowest: Region 10100 (30.00), Region 10101 (31.00)" in section


def test_a_true_or_false_metric_shows_only_how_many_regions_are_true():
    df = frame(codes=[f"101{i:02d}" for i in range(12)])
    text = report.render(df, names_for(df))
    section = text.split("### `coastal`")[1].split("###")[0]
    assert "Regions where true: 4 of 12" in section
    assert "P10" not in section


def test_a_rule_section_names_the_passing_regions_only_when_60_or_fewer():
    df = frame(codes=[f"1{i:04d}" for i in range(130)])
    df["in_capital_city"] = [i < 61 for i in range(130)]
    df["industry_share_b"] = [0.5 if i < 3 else 0.0 for i in range(130)]
    text = report.render(df, names_for(df))
    mining = text.split("### Mining Hub")[1].split("###")[0]
    assert "Regions passing: 3" in mining
    assert "Region 10000, Region 10001, Region 10002" in mining
    suburbia = text.split("### Suburbia")[1].split("###")[0]
    assert "Regions passing: 61" in suburbia
    assert "Region 10000" not in suburbia


def test_a_percentile_condition_shows_the_threshold_it_works_out_to():
    df = frame()
    df["cyclones_100km"] = [*range(11), np.nan]
    text = report.render(df, names_for(df))
    section = text.split("### Cyclone Alley")[1].split("###")[0]
    assert "`cyclones_100km` in the top tenth (≥ 9.000)" in section


def test_a_litmus_section_shows_each_conditions_value_beside_its_threshold_and_the_verdict():
    df = frame(codes=["11703", "10101"])
    df["industry_lq_k"] = [5.7634, 1.0]
    df["jobs_per_employed_resident"] = [3.0, 1.0]
    text = report.render(df, names_for(df))
    section = text.split("### 11703 Region 11703")[1].split("### ")[0]
    assert "Finance District: passes" in section
    assert "| `industry_lq_k` | 5.763 | ≥ 2.500 | yes |" in section


def test_the_report_lists_the_coastal_regions_in_a_capital_city():
    df = frame(codes=["10101", "10102", "10103", "10104"])
    df["coastal"] = [True, True, False, True]
    df["in_capital_city"] = [True, False, True, True]
    text = report.render(df, names_for(df))
    tail = text.split("## Coastal regions in a capital city")[1]
    assert "Region 10101" in tail and "Region 10104" in tail
    assert "Region 10102" not in tail and "Region 10103" not in tail
