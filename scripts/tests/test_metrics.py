"""Region metrics (PHASES 3.1a, rulings 1 and 4 to 9), on made-up source tables.

Region 10001 is large, region 10002 has small counts (under 100), region 10003 is missing from
most sources, and 19797 is a non-spatial code that appears in the Census packs only.
"""

import math

import pandas as pd
import pytest

from ozciv.metrics import DIVISIONS, METRIC_IDS, region_metrics

CODES = ["10001", "10002", "10003", "19797"]
CENSUS = ["10001", "10002", "19797"]


def census_gcp():
    cols = {
        "G02.Median_age_persons": [38, 45, 30],
        "G02.Median_tot_hhd_inc_weekly": [2060, 1500, 0],
        "G03.VisDiff_SA2_Tot_Total": [500, 10, 5],
        "G03.Total_Total": [10_000, 80, 50],
        "G07.Tot_Indigenous_P": [300, 20, 1],
        "G07.Tot_Tot_P": [10_000, 90, 50],
        "G15.Tert_Uni_other_high_edu_Tot_P": [700, 3, 0],
        "G36.Unoccupied_PDs_Dwgs": [400, 30, 0],
        "G36.Total_PDs_Dwellings": [4_000, 150, 0],
        "G46B.P_Tot_Emp_Tot": [5_000, 40, 10],
        "G46B.P_Tot_Tot": [8_000, 70, 40],
        "G49B.P_PGrad_Deg_Total": [800, 1, 0],
        "G49B.P_GradDip_and_GradCert_Total": [200, 1, 0],
        "G49B.P_BachDeg_Total": [1_000, 5, 0],
        "G50B.P_NatPhyl_Scn_Tot": [100, 1, 0],
        "G50B.P_InfoTech_Tot": [150, 1, 0],
        "G50B.P_Eng_RelTec_Tot": [250, 2, 0],
    }
    return pd.DataFrame({"sa3_code": CENSUS, **cols})


def census_wpp():
    # Every division has 100 jobs in 10001 except agriculture (a) with 1,000, so 10001 has
    # 2,900 jobs plus 100 not stated. 10002 has 50 jobs, all in agriculture. 19797 has 950
    # mining jobs (b), which count towards the national shares.
    df = pd.DataFrame({"sa3_code": CENSUS})
    for letter, column in DIVISIONS.items():
        df[column] = [1_000 if letter == "a" else 100, 50 if letter == "a" else 0, 950 if letter == "b" else 0]
    df["W09B.Tot_P"] = [3_000, 50, 950]
    return df


def tables():
    return {
        "a1-sa3-boundaries": pd.DataFrame({"sa3_code": CODES, "has_geometry": [True, True, True, False]}),
        "a2-sa3-allocation": pd.DataFrame(
            {
                "sa3_code": CODES,
                "STATE_CODE_2021": ["1", "8", "9", "1"],
                "GCCSA_NAME_2021": ["Greater Sydney", "Australian Capital Territory", "Other Territories", "x"],
                "AREA_ALBERS_SQKM": ["100.0", "2.5", "10.0", None],
            }
        ),
        "a4-census-gcp": census_gcp(),
        "a5-census-wpp": census_wpp(),
        "a6-data-by-region": pd.DataFrame(
            [
                *[("CABEE_5", "10001", y, v) for y, v in [(2024, 900.0), (2025, 1_100.0)]],
                ("CABEE_5", "10002", 2025, 4.0),
                *[("HOUSES_3", "10001", y, v) for y, v in [(2024, 900_000.0), (2025, 950_000.0)]],
                ("HOUSES_3", "10002", 2024, 500_000.0),  # nothing published for 2025
                ("HOUSES_2", "10001", 2025, 120.0),
                ("HOUSES_2", "10002", 2024, 3.0),
                ("RENT_4", "10001", 2016, 380.0),
                ("RENT_4", "10001", 2021, 420.0),
                ("STRESS_17", "10001", 2021, 26.8),
                ("SOLAR_7", "10001", 2025, 80.0),
                ("SOLAR_7", "10002", 2025, 2.0),
                ("SOLAR_7", "10003", 2024, 9.0),
            ],
            columns=["measure", "sa3_code", "year", "value"],
        ),
        "a7-regional-population": pd.DataFrame(
            {
                "sa3_code": ["10001", "10002", "10003"],
                "erp_2020": pd.array([10_000, 100, None], dtype="Int64"),
                "erp_2025": pd.array([11_000, 90, 40], dtype="Int64"),
            }
        ),
        "a8-personal-income": pd.DataFrame(
            {"sa3_code": ["10001", "10002"], "T5.Median ($) 2023-24": [60_000.0, 50_000.0]}
        ),
    }


@pytest.fixture(scope="module")
def m():
    return region_metrics(tables()).set_index("sa3_code")


def value(m, code, metric):
    v = m.at[code, metric]
    return None if pd.isna(v) else v


def flag(m, code, metric):
    f = m.at[code, f"flag_{metric}"]
    return None if pd.isna(f) else f


def test_one_row_per_region_with_geometry_and_a_column_per_metric(m):
    assert m.index.tolist() == ["10001", "10002", "10003"]
    assert set(METRIC_IDS) <= set(m.columns)
    assert {f"flag_{i}" for i in METRIC_IDS} <= set(m.columns)
    # 24 numeric rows in the ticket's table, two of them expanded to the 19 divisions.
    assert len(METRIC_IDS) == 22 + 2 * 19


def test_published_figures_are_taken_as_they_are(m):
    assert value(m, "10001", "median_age") == 38
    assert value(m, "10001", "median_household_income_weekly") == 2060
    assert value(m, "10001", "median_employee_income") == 60_000
    assert value(m, "10001", "median_rent_weekly") == 420  # 2021, not the 2016 value
    assert value(m, "10001", "employed_residents") == 5_000
    assert value(m, "10001", "local_jobs") == 3_000
    assert value(m, "10001", "university_students") == 700
    assert value(m, "10001", "population") == 11_000


def test_a_region_absent_from_a_source_is_not_published_never_zero(m):
    assert value(m, "10003", "median_age") is None
    assert flag(m, "10003", "median_age") == "not_published"
    assert value(m, "10003", "median_employee_income") is None
    assert flag(m, "10003", "median_employee_income") == "not_published"
    assert flag(m, "10001", "median_age") is None


def test_growth_and_density(m):
    assert value(m, "10001", "population_growth_5y") == pytest.approx(0.1)
    assert value(m, "10002", "population_growth_5y") == pytest.approx(-0.1)  # not count-limited
    assert flag(m, "10003", "population_growth_5y") == "not_published"  # no 2020 estimate
    assert value(m, "10001", "density") == pytest.approx(110.0)
    assert value(m, "10002", "density") == pytest.approx(36.0)  # 90 people: density is never low_count


def test_shares_are_fractions(m):
    assert value(m, "10001", "indigenous_share") == pytest.approx(0.03)
    assert value(m, "10001", "visitor_share") == pytest.approx(0.05)
    assert value(m, "10001", "unoccupied_dwelling_share") == pytest.approx(0.1)
    assert value(m, "10001", "degree_share") == pytest.approx(2_000 / 8_000)
    assert value(m, "10001", "stem_share") == pytest.approx(500 / 8_000)
    assert value(m, "10001", "rent_stress_share") == pytest.approx(0.268)
    assert value(m, "10001", "jobs_per_employed_resident") == pytest.approx(0.6)


def test_a_division_under_a_count_below_100_is_missing_and_flagged_low_count(m):
    for metric in ("indigenous_share", "visitor_share", "degree_share", "industry_share_a", "industry_lq_a",
                   "jobs_per_employed_resident", "businesses_per_1000"):  # fmt: skip
        assert value(m, "10002", metric) is None, metric
        assert flag(m, "10002", metric) == "low_count", metric
    # 150 private dwellings is enough for the dwelling share and the solar rate.
    assert value(m, "10002", "unoccupied_dwelling_share") == pytest.approx(0.2)
    assert value(m, "10002", "solar_installations_per_1000_dwellings") == pytest.approx(2 / 150 * 1000)


def test_industry_shares_include_not_stated_in_the_denominator(m):
    assert value(m, "10001", "industry_share_a") == pytest.approx(1_000 / 3_000)
    assert value(m, "10001", "industry_share_s") == pytest.approx(100 / 3_000)


def test_location_quotients_use_national_shares_over_every_code(m):
    national_a = 1_050 / 4_000
    national_b = 1_050 / 4_000  # 100 in 10001 and 950 in the non-spatial code
    assert value(m, "10001", "industry_lq_a") == pytest.approx((1_000 / 3_000) / national_a)
    assert value(m, "10001", "industry_lq_b") == pytest.approx((100 / 3_000) / national_b)


def test_data_by_region_takes_the_measures_latest_year(m):
    assert value(m, "10001", "median_house_price") == 950_000
    assert value(m, "10001", "house_sales") == 120
    assert value(m, "10002", "median_house_price") is None  # 2024 only; the latest year is 2025
    assert flag(m, "10002", "median_house_price") == "not_published"
    assert flag(m, "10002", "house_sales") == "not_published"
    assert value(m, "10001", "businesses_per_1000") == pytest.approx(1_100 / 11_000 * 1000)
    assert value(m, "10001", "solar_installations_per_1000_dwellings") == pytest.approx(80 / 4_000 * 1000)
    assert flag(m, "10003", "solar_installations_per_1000_dwellings") == "not_published"


def test_price_to_income_uses_the_year_to_june_2024(m):
    assert value(m, "10001", "price_to_income") == pytest.approx(900_000 / 60_000)
    assert value(m, "10002", "price_to_income") == pytest.approx(10.0)


def test_state_and_capital_city_come_from_the_allocation_file(m):
    assert (m.at["10001", "state"], m.at["10002", "state"], m.at["10003", "state"]) == ("NSW", "ACT", "OT")
    assert m["in_capital_city"].tolist() == [True, True, False]


def test_every_missing_value_has_a_flag_and_every_flag_a_missing_value(m):
    for metric in METRIC_IDS:
        missing = m[metric].isna()
        flagged = m[f"flag_{metric}"].notna()
        assert missing.equals(flagged), metric
        assert not any(isinstance(v, float) and math.isinf(v) for v in m[metric]), metric
