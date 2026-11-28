"""Per-region ABS metrics (PHASES 3.1a: rulings 1 and 4 to 9, and the metric definition table).

`region_metrics(tables)` takes the parsed table of each source, keyed by source id, and returns
one row per region with geometry: a column per metric id, `flag_<id>` for each metric, `state`
and `in_capital_city`.

A metric is missing for one of two reasons, and its flag says which:
- `not_published`: the source has no value for the region. Shown as no data, never as zero.
- `low_count`: a value worked out here by dividing one count by another, where the count
  underneath (the denominator) is under `LOW_COUNT`. Density and figures ABS publishes
  ready-made are never flagged this way.
"""

from __future__ import annotations

from collections.abc import Mapping

import numpy as np
import pandas as pd

from ozciv.grid.inputs import capital_city

LOW_COUNT = 100
"""Session 3.2 may change it (ruling 4)."""

# Census column short names, checked against each pack's metadata workbook (ruling 8).
G = {
    "median_age": "G02.Median_age_persons",
    "median_household_income": "G02.Median_tot_hhd_inc_weekly",
    "visitors_other_sa2": "G03.VisDiff_SA2_Tot_Total",
    "counted": "G03.Total_Total",
    "indigenous": "G07.Tot_Indigenous_P",
    "persons": "G07.Tot_Tot_P",
    "university": "G15.Tert_Uni_other_high_edu_Tot_P",
    "unoccupied": "G36.Unoccupied_PDs_Dwgs",
    "private_dwellings": "G36.Total_PDs_Dwellings",
    "employed": "G46B.P_Tot_Emp_Tot",
    "aged_15_plus": "G46B.P_Tot_Tot",
}
DEGREE = ["G49B.P_PGrad_Deg_Total", "G49B.P_GradDip_and_GradCert_Total", "G49B.P_BachDeg_Total"]
STEM = ["G50B.P_NatPhyl_Scn_Tot", "G50B.P_InfoTech_Tot", "G50B.P_Eng_RelTec_Tot"]
LOCAL_JOBS = "W09B.Tot_P"
"""All industries, "inadequately described" and "not stated" included."""
DIVISIONS = {
    "a": "W09A.AgFF_Tot_P",  # agriculture, forestry and fishing
    "b": "W09A.Min_Tot_P",  # mining
    "c": "W09A.Mnf_Tot_P",  # manufacturing
    "d": "W09A.EGWWS_Tot_P",  # electricity, gas, water and waste services
    "e": "W09A.Const_Tot_P",  # construction
    "f": "W09A.WST_Tot_P",  # wholesale trade
    "g": "W09A.RetT_Tot_P",  # retail trade
    "h": "W09A.AcFd_Tot_P",  # accommodation and food services
    "i": "W09B.TPW_Tot_P",  # transport, postal and warehousing
    "j": "W09B.IMT_Tot_P",  # information media and telecommunications
    "k": "W09B.FinIns_Tot_P",  # financial and insurance services
    "l": "W09B.RHRE_Tot_P",  # rental, hiring and real estate services
    "m": "W09B.ProSTS_Tot_P",  # professional, scientific and technical services
    "n": "W09B.AdSup_Tot_P",  # administrative and support services
    "o": "W09B.PubAS_Tot_P",  # public administration and safety
    "p": "W09B.EdTrn_Tot_P",  # education and training
    "q": "W09B.HC_SA_Tot_P",  # health care and social assistance
    "r": "W09B.ArtsR_Tot_P",  # arts and recreation services
    "s": "W09B.OthSvs_Tot_P",  # other services
}
EMPLOYEE_INCOME = "T5.Median ($) 2023-24"
POPULATION_YEAR = 2025
GROWTH_BASE_YEAR = 2020
PRICE_TO_INCOME_YEAR = 2024
"""`HOUSES_3` for the year to June 2024, the same year as the employee income."""
CENSUS_YEAR = 2021
STATES = {"1": "NSW", "2": "VIC", "3": "QLD", "4": "SA", "5": "WA", "6": "TAS", "7": "NT", "8": "ACT", "9": "OT"}

METRIC_IDS = [
    "population",
    "population_growth_5y",
    "density",
    "median_age",
    "indigenous_share",
    "employed_residents",
    "local_jobs",
    "jobs_per_employed_resident",
    *(f"industry_share_{d}" for d in DIVISIONS),
    *(f"industry_lq_{d}" for d in DIVISIONS),
    "visitor_share",
    "median_household_income_weekly",
    "median_employee_income",
    "businesses_per_1000",
    "median_house_price",
    "house_sales",
    "price_to_income",
    "median_rent_weekly",
    "rent_stress_share",
    "unoccupied_dwelling_share",
    "degree_share",
    "stem_share",
    "university_students",
    "solar_installations_per_1000_dwellings",
]
"""Numeric metrics, in the ticket's order. `SOLAR_7` counts installations made in its year."""


class _Builder:
    """Collects metric values and their flags, aligned on the regions."""

    def __init__(self, regions: pd.Index):
        self.regions = regions
        self.values: dict[str, pd.Series] = {}
        self.flags: dict[str, pd.Series] = {}

    def published(self, metric: str, series: pd.Series) -> None:
        value = series.reindex(self.regions).astype("float64")
        self.values[metric] = value
        self.flags[metric] = pd.Series(np.where(value.isna(), "not_published", None), index=self.regions)

    def ratio(self, metric: str, numerator: pd.Series, denominator: pd.Series, scale: float = 1.0) -> None:
        num = numerator.reindex(self.regions).astype("float64")
        den = denominator.reindex(self.regions).astype("float64")
        absent = num.isna() | den.isna()
        low = ~absent & (den < LOW_COUNT)
        self.values[metric] = (num / den * scale).mask(absent | low)
        flags = np.where(absent, "not_published", np.where(low, "low_count", None))
        self.flags[metric] = pd.Series(flags, index=self.regions)

    def frame(self) -> pd.DataFrame:
        out = pd.DataFrame({m: self.values[m] for m in METRIC_IDS}, index=self.regions)
        for m in METRIC_IDS:
            out[f"flag_{m}"] = self.flags[m]
        return out


def region_metrics(tables: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    boundaries = tables["a1-sa3-boundaries"]
    regions = pd.Index(sorted(boundaries.loc[boundaries["has_geometry"], "sa3_code"]), name="sa3_code")
    allocation = tables["a2-sa3-allocation"].set_index("sa3_code")
    census = tables["a4-census-gcp"].set_index("sa3_code")
    work = tables["a5-census-wpp"].set_index("sa3_code")
    dbr = tables["a6-data-by-region"]
    erp = tables["a7-regional-population"].set_index("sa3_code")
    income = tables["a8-personal-income"].set_index("sa3_code")
    b = _Builder(regions)

    population = erp[f"erp_{POPULATION_YEAR}"]
    b.published("population", population)
    growth = population.astype("float64") / erp[f"erp_{GROWTH_BASE_YEAR}"].astype("float64") - 1
    b.published("population_growth_5y", growth)
    b.published("density", population.astype("float64") / pd.to_numeric(allocation["AREA_ALBERS_SQKM"]))

    b.published("median_age", census[G["median_age"]])
    b.ratio("indigenous_share", census[G["indigenous"]], census[G["persons"]])
    b.published("employed_residents", census[G["employed"]])
    b.published("local_jobs", work[LOCAL_JOBS])
    b.ratio("jobs_per_employed_resident", work[LOCAL_JOBS], census[G["employed"]])
    national = work[list(DIVISIONS.values())].sum() / work[LOCAL_JOBS].sum()  # every code (ruling 7)
    for d, column in DIVISIONS.items():
        b.ratio(f"industry_share_{d}", work[column], work[LOCAL_JOBS])
        # The quotient rests on the same local jobs as the share, so it carries the same flag.
        b.flags[f"industry_lq_{d}"] = b.flags[f"industry_share_{d}"]
        b.values[f"industry_lq_{d}"] = b.values[f"industry_share_{d}"] / national[column]

    b.ratio("visitor_share", census[G["visitors_other_sa2"]], census[G["counted"]])
    b.published("median_household_income_weekly", census[G["median_household_income"]])
    b.published("median_employee_income", income[EMPLOYEE_INCOME])

    year, businesses = _latest(dbr, "CABEE_5")
    b.ratio("businesses_per_1000", businesses, erp[f"erp_{year}"], scale=1000)
    year, price = _latest(dbr, "HOUSES_3")
    b.published("median_house_price", price)
    b.published("house_sales", _measure(dbr, "HOUSES_2", year))
    b.published("price_to_income", _measure(dbr, "HOUSES_3", PRICE_TO_INCOME_YEAR) / income[EMPLOYEE_INCOME])
    b.published("median_rent_weekly", _measure(dbr, "RENT_4", CENSUS_YEAR))
    b.published("rent_stress_share", _measure(dbr, "STRESS_17", CENSUS_YEAR) / 100)  # a percentage

    b.ratio("unoccupied_dwelling_share", census[G["unoccupied"]], census[G["private_dwellings"]])
    b.ratio("degree_share", census[DEGREE].sum(axis=1), census[G["aged_15_plus"]])
    b.ratio("stem_share", census[STEM].sum(axis=1), census[G["aged_15_plus"]])
    b.published("university_students", census[G["university"]])
    _, solar = _latest(dbr, "SOLAR_7")
    b.ratio("solar_installations_per_1000_dwellings", solar, census[G["private_dwellings"]], scale=1000)

    out = b.frame()
    region_rows = allocation.reindex(regions)
    out["state"] = region_rows["STATE_CODE_2021"].map(STATES)
    out["in_capital_city"] = region_rows["GCCSA_NAME_2021"].map(lambda n: capital_city(n) is not None)
    return out.reset_index()


def _measure(dbr: pd.DataFrame, measure: str, year: int) -> pd.Series:
    rows = dbr[(dbr["measure"] == measure) & (dbr["year"] == year)]
    return rows.set_index("sa3_code")["value"]


def _latest(dbr: pd.DataFrame, measure: str) -> tuple[int, pd.Series]:
    """The newest year the measure has, and its values in that year (ruling 6)."""
    year = int(dbr.loc[dbr["measure"] == measure, "year"].max())
    return year, _measure(dbr, measure, year)
