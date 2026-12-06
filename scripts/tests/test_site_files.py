"""The committed site files in `public/data/` (PHASES 3.3b, acceptance 1 to 10; 3.3c, acceptance 1
to 10, 12 and 14).

Every expected value is a literal from the ticket, never a count taken from the file under test.
These tests need no raw data, so they run in CI.
"""

import csv
import gzip
import json
from collections import Counter
from pathlib import Path

import pytest

from ozciv import curated, export, score

REPO = Path(__file__).resolve().parents[2]
DATA = REPO / "public" / "data"
GRID = json.loads((REPO / "data" / "frozen" / "grid.v1.json").read_text(encoding="utf-8"))
TABLE = score.read_table((REPO / "reports" / "region_metrics.csv").read_text(encoding="utf-8"))
CODES = sorted(TABLE["code"])  # the region index is a region's position among these


def _load(name: str) -> dict:
    return json.loads((DATA / name).read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def hx() -> dict:
    return _load("hexes.v1.json")


@pytest.fixture(scope="module")
def pts() -> dict:
    return _load("points.v1.json")


@pytest.fixture(scope="module")
def mp() -> dict:
    return _load("map.v1.json")


def _land(hx: dict) -> list[int]:
    return [k for k in range(hx["count"]) if hx["kind"][k] == 0]


# --- acceptance 1: the grid's ids are kept ---


def test_3_3b_1_the_grids_ids_are_kept(hx):
    assert hx["version"] == 1 and hx["widthKm"] == 28
    assert hx["count"] == 12_064
    assert Counter(hx["kind"]) == {0: 11_329, 1: 729, 2: 2, 3: 4}
    for col in ("q", "r", "kind", "region", "landmass", "pop", "displaced"):
        assert len(hx[col]) == 12_064, col
    for col in ("cyclones", "blackSummer"):
        assert len(hx["hazard"][col]) == 12_064, col
    assert hx["q"][:12_059] == GRID["hexes"]["q"]
    assert hx["r"][:12_059] == GRID["hexes"]["r"]


def test_3_3b_1_a_land_hex_takes_the_grids_values(hx):
    g = GRID["hexes"]
    for k in range(12_059):
        if g["kind"][k] == 0:
            assert hx["kind"][k] == 0
            assert (hx["landmass"][k], hx["displaced"][k], hx["pop"][k]) == (
                g["landmass"][k],
                g["displaced"][k],
                g["population"][k],
            )
    index = {code: i for i, code in enumerate(CODES)}
    assert [hx["region"][k] for k in range(12_059) if g["kind"][k] == 0] == [
        index[g["region"][k]] for k in range(12_059) if g["kind"][k] == 0
    ]


# --- acceptance 2: the inset hexes ---

INSETS = [
    # hex id, region, q, r, pop, cyclones, short name, truly
    (12_059, "10803", -14, 162, 442, 3, "Lord Howe I", "truly 560 km east of Port Macquarie"),
    (12_060, "90101", -91, 65, 1_889, 8, "Christmas I", "truly 1,500 km north-west of the mainland"),
    (12_061, "90102", -105, 74, 626, 26, "Cocos (Keeling) Is", "truly 2,100 km north-west of the mainland"),
    (12_062, "90104", -8, 157, 2_193, 6, "Norfolk I", "truly 1,400 km east of the mainland"),
]


@pytest.mark.parametrize(("k", "code", "q", "r", "pop", "cyclones", "_short", "_truly"), INSETS)
def test_3_3b_2_the_inset_hexes(hx, k, code, q, r, pop, cyclones, _short, _truly):
    assert (hx["q"][k], hx["r"][k]) == (q, r)
    assert hx["kind"][k] == 3
    assert hx["region"][k] == CODES.index(code)
    assert hx["landmass"][k] == -1 and hx["displaced"][k] == 0
    assert hx["pop"][k] == pop
    assert hx["hazard"]["cyclones"][k] == cyclones
    assert hx["hazard"]["blackSummer"][k] == 0


# --- acceptance 3: the sea wonders ---


def test_3_3b_3_the_sea_wonders(hx, pts):
    assert hx["kind"][4700] == 2 and hx["region"][4700] == -1
    assert (hx["q"][4700], hx["r"][4700]) == (-120, 107)
    assert (hx["q"][12_063], hx["r"][12_063]) == (15, 76)
    assert hx["kind"][12_063] == 2 and hx["region"][12_063] == -1
    by_id = {p["id"]: p for p in pts["points"]}
    assert by_id["ningaloo-reef"]["hex"] == 4700
    assert by_id["great-barrier-reef"]["hex"] == 12_063


def test_3_3b_3_cells_without_data_carry_none(hx):
    for k in range(hx["count"]):
        if hx["kind"][k] in (1, 2):
            assert (hx["region"][k], hx["landmass"][k], hx["pop"][k], hx["displaced"][k]) == (-1, -1, 0, 0), k
            assert hx["hazard"]["cyclones"][k] == -1 and hx["hazard"]["blackSummer"][k] == -1, k


# --- acceptance 4: people ---


def test_3_3b_4_people(hx):
    assert sum(hx["pop"]) == 27_613_654
    per_region = Counter()
    for k in range(hx["count"]):
        if hx["region"][k] >= 0:
            per_region[CODES[hx["region"][k]]] += hx["pop"][k]
    population = dict(zip(TABLE["code"], TABLE["population"], strict=True))
    assert len(population) == 340
    for code, value in population.items():
        assert per_region[code] == value, code


# --- acceptance 5: hazards ---


def test_3_3b_5_hazards(hx):
    land = _land(hx)
    cyclones = [hx["hazard"]["cyclones"][k] for k in land]
    black = [hx["hazard"]["blackSummer"][k] for k in land]
    assert sum(v > 0 for v in cyclones) == 5_504
    assert max(cyclones) == 31
    assert sum(cyclones) == 24_869
    assert sum(v > 0 for v in black) == 1_316
    assert sum(v >= 500 for v in black) == 117
    assert sum(black) == 167_632
    assert all(isinstance(v, int) and 0 <= v <= 1_000 for v in black)


def test_3_3b_5_hazard_spot_values(hx):
    hz = hx["hazard"]
    assert hz["blackSummer"][11_356] == 985
    assert hz["blackSummer"][10_872] == 13 and hx["displaced"][10_872] == 1
    assert hz["cyclones"][153] == 7
    assert hz["cyclones"][3_285] == 19
    assert hz["cyclones"][4_638] == 0 and hz["blackSummer"][4_638] == 0


# --- acceptance 6: points ---


def test_3_3b_6_points(hx, pts):
    points = pts["points"]
    assert pts["version"] == 1
    assert pts["count"] == 863 and len(points) == 863
    assert [p["id"] for p in points] == sorted(p["id"] for p in points)
    assert Counter(p["kind"] for p in points) == {
        "mine": 347,
        "power_station": 412,
        "campus": 41,
        "research_facility": 23,
        "wonder": 40,
    }
    by_hex_kind = Counter(hx["kind"][p["hex"]] for p in points)
    assert by_hex_kind == {0: 860, 2: 2, 3: 1}
    on_inset = [p for p in points if hx["kind"][p["hex"]] == 3]
    assert [(p["id"], p["hex"]) for p in on_inset] == [("mine-586", 12_060)]
    for p in points:
        if hx["kind"][p["hex"]] == 0:
            assert CODES[hx["region"][p["hex"]]] == p["region"], p["id"]


def test_3_3b_6_point_fields(pts):
    points = pts["points"]
    stations = [p for p in points if p["kind"] == "power_station"]
    assert sum(1 for p in stations if p["mw"] is None) == 21
    assert sum(p["mw"] for p in stations if p["mw"] is not None) == pytest.approx(71_043.1, abs=0.1)
    wonders = [p for p in points if p["kind"] == "wonder"]
    assert Counter(p["group"] for p in wonders) == {"natural": 26, "built": 14}
    for p in points:
        assert ("mw" in p) == (p["kind"] == "power_station"), p["id"]
        assert ("group" in p) == (p["kind"] in ("mine", "power_station", "wonder")), p["id"]
        assert ("sourceUrl" in p) == (p["kind"] in ("campus", "research_facility", "wonder")), p["id"]
    universities = curated.load("universities")
    not_counted = set(universities.loc[universities["counted"] != "yes", "id"])
    assert not_counted == {"the-university-of-adelaide", "university-of-south-australia", "australian-university-of-theology"}
    assert not_counted.isdisjoint(p["id"] for p in points)


# --- acceptance 7: the cities ---

CITIES = [
    # name, shortName, regions, hexes, trueAreaHexes, factor, enlarged, population
    ("Greater Sydney", "Sydney", 47, 47, 18.2, 2.6, True, 5_638_830),
    ("Greater Melbourne", "Melbourne", 40, 40, 14.7, 2.7, True, 5_435_590),
    ("Greater Brisbane", "Brisbane", 39, 39, 23.3, 1.7, True, 2_833_524),
    ("Greater Perth", "Perth", 21, 21, 9.5, 2.2, True, 2_452_765),
    ("Greater Adelaide", "Adelaide", 19, 19, 4.8, 4.0, True, 1_491_015),
    ("Australian Capital Territory", "Canberra", 10, 10, 3.5, 2.9, True, 484_630),
    ("Greater Hobart", "Hobart", 6, 6, 2.5, 2.4, True, 255_250),
    ("Greater Darwin", "Darwin", 4, 4, 4.7, 0.9, False, 159_284),
    ("Gold Coast", "Gold Coast", 10, 10, 2.7, 3.7, True, 708_085),
    ("Sunshine Coast", "Sunshine Coast", 7, 7, 4.5, 1.5, True, 441_508),
    ("Newcastle and Lake Macquarie", "Newcastle", 3, 3, 1.3, 2.3, True, 412_359),
    ("Illawarra", "Wollongong", 4, 4, 2.3, 1.8, True, 330_469),
]


def test_3_3b_7_the_cities(mp):
    assert mp["version"] == 1
    assert mp["hexAreaKm2"] == 678.96
    got = [
        (
            c["name"],
            c["shortName"],
            len(c["regions"]),
            c["hexes"],
            c["trueAreaHexes"],
            c["factor"],
            c["enlarged"],
            c["population"],
        )
        for c in mp["cities"]
    ]
    assert got == CITIES
    for c in mp["cities"]:
        assert c["id"] == c["shortName"].lower().replace(" ", "-")
        assert c["regions"] == sorted(c["regions"])
        assert set(c["regions"]) <= set(CODES)
    every = [code for c in mp["cities"] for code in c["regions"]]
    assert len(every) == len(set(every)) == 210


# --- acceptance 8: landmasses and insets ---


def test_3_3b_8_landmasses_and_insets(mp):
    by_id = sorted(GRID["landmasses"], key=lambda lm: lm["id"])
    assert [lm["id"] for lm in by_id] == list(range(15))
    assert mp["landmasses"] == [lm["name"] for lm in by_id]
    assert mp["insets"] == [
        {"region": code, "hex": k, "shortName": short, "truly": truly}
        for k, code, *_, short, truly in sorted(INSETS, key=lambda row: row[1])
    ]


# --- acceptance 9: schemas ---


@pytest.mark.parametrize("name", ["hexes", "points", "map"])
def test_3_3b_9_each_file_validates(name):
    export.validate(name, _load(f"{name}.v1.json"))


@pytest.mark.parametrize("name", ["hexes", "points", "map"])
def test_3_3b_9_each_file_is_written_as_export_writes_it(name):
    path = DATA / f"{name}.v1.json"
    assert path.read_bytes() == export.dumps(_load(f"{name}.v1.json"))


# --- acceptance 10: sizes ---


def _gz(data: bytes) -> int:
    return len(gzip.compress(data, compresslevel=9, mtime=0))


def test_3_3b_10_sizes():
    sizes = {name: _gz((DATA / f"{name}.v1.json").read_bytes()) for name in ("hexes", "points", "map")}
    assert sizes["hexes"] < 30_000
    assert sum(sizes.values()) < 60_000


# ============================== session 3.3c: the region files ==============================

GOLDEN = list(csv.DictReader((REPO / "reports" / "scoring_calibration.csv").open(encoding="utf-8", newline="")))
FROZEN = REPO / "data" / "frozen"
YIELD_IDS = ["gold", "food", "production", "science", "housing", "hazard"]
UNITS = {
    "people", "share", "per_km2", "years", "jobs", "ratio", "dollars_per_week", "dollars_per_year",
    "per_1000_people", "dollars", "count", "per_1000_dwellings", "megawatts", "yes_no", "rank",
}  # fmt: skip


LETTERS = "abcdefghijklmnopqrs"
DIVISION_NAMES = [
    "Agriculture, forestry and fishing", "Mining", "Manufacturing", "Electricity, gas, water and waste services",
    "Construction", "Wholesale trade", "Retail trade", "Accommodation and food services",
    "Transport, postal and warehousing", "Information media and telecommunications", "Financial and insurance services",
    "Rental, hiring and real estate services", "Professional, scientific and technical services",
    "Administrative and support services", "Public administration and safety", "Education and training",
    "Health care and social assistance", "Arts and recreation services", "Other services",
]  # fmt: skip
RULING_7_ORDER = [
    "population", "population_growth_5y", "density", "median_age", "indigenous_share", "employed_residents",
    "local_jobs", "jobs_per_employed_resident",
    *(f"industry_share_{d}" for d in LETTERS), *(f"industry_lq_{d}" for d in LETTERS),
    "visitor_share", "median_household_income_weekly", "median_employee_income", "businesses_per_1000",
    "median_house_price", "house_sales", "price_to_income", "median_rent_weekly", "rent_stress_share",
    "unoccupied_dwelling_share", "degree_share", "stem_share", "university_students",
    "solar_installations_per_1000_dwellings",
    "mines", *(f"mines_{g}" for g in ("coal", "gold", "iron_ore", "base_metals", "mineral_sands", "bauxite", "battery_minerals", "other")),
    "power_stations", "generation_mw",
    *(f"generation_mw_{f}" for f in ("coal", "gas", "other_fossil", "hydro", "wind", "solar", "biomass", "other")),
    "renewable_share", "cyclones_100km",
    "declared_disasters", *(f"declared_{h}" for h in ("flood", "storm", "bushfire", "cyclone", "other")),
    "black_summer_share", "coastal", "agricultural_value_2020_21", "campuses", "research_facilities", "wonders",
    "in_capital_city", "production_share", "science", "campuses_and_facilities",
]  # fmt: skip
"""Ruling 7's table, the families written out from its second table."""


@pytest.fixture(scope="module")
def rg() -> dict:
    return _load("regions.v1.json")


@pytest.fixture(scope="module")
def regions(rg) -> dict[str, dict]:
    return {r["code"]: r for r in rg["regions"]}


@pytest.fixture(scope="module")
def nat() -> dict:
    return _load("national.v1.json")


@pytest.fixture(scope="module")
def meta(nat) -> dict[str, dict]:
    return {m["id"]: m for m in nat["metrics"]}


# --- acceptance 1: the regions are whole ---


def test_3_3c_1_the_regions_are_whole(rg):
    rs = rg["regions"]
    assert rg["version"] == 1 and rg["count"] == 340 and len(rs) == 340
    assert [r["code"] for r in rs] == CODES
    assert len({r["slug"] for r in rs}) == 340
    assert sum(r["capitalCity"] is not None for r in rs) == 186
    inset = {r["code"]: r["seatHex"] for r in rs if r["inset"]}
    assert inset == {"10803": 12059, "90101": 12060, "90102": 12061, "90104": 12062}
    assert sum(r["hexCount"] for r in rs) == 11_333
    assert sum(r["areaKm2"] for r in rs) == pytest.approx(7_688_097, abs=2)


# --- acceptance 2: regions and hexes agree ---


def test_3_3c_2_regions_and_hexes_agree(rg, hx):
    counts = Counter(k for k in hx["region"] if k >= 0)
    for i, r in enumerate(rg["regions"]):
        seat = r["seatHex"]
        assert hx["kind"][seat] in (0, 3), r["code"]
        assert hx["region"][seat] == i, r["code"]
        assert counts[i] == r["hexCount"], r["code"]


# --- acceptance 3: the scores are the golden file's ---


def test_3_3c_3_the_scores_are_the_golden_files(rg):
    assert len(GOLDEN) == 340
    for r, g in zip(rg["regions"], GOLDEN, strict=True):
        assert r["code"] == g["code"]
        b = r["badge"]
        assert (b["variant"] or b["id"]) == g["badge"], r["code"]
        assert ("" if b["margin"] is None else f"{b['margin']:.3f}") == g["margin"], r["code"]
        assert (b["runnerUp"] or "") == g["runner_up"], r["code"]
        got = ["" if r["yields"][y] is None else str(r["yields"][y]) for y in YIELD_IDS]
        assert got == [g[f"yield_{y}"] for y in YIELD_IDS], r["code"]
        assert r["traits"] == g["traits"].split()[:3], r["code"]
        for q, tol in (("science", 0.001), ("production_share", 0.000001)):
            if g[q] == "":
                assert r["metrics"][q] is None, (r["code"], q)
            else:
                assert r["metrics"][q] == pytest.approx(float(g[q]), abs=tol), (r["code"], q)


# --- acceptance 4: Sydney Inner City ---


def test_3_3c_4_sydney_inner_city(regions):
    r = regions["11703"]
    assert r["badge"]["id"] == "finance_district" and r["badge"]["variant"] is None
    assert r["badge"]["margin"] == 5.546 and r["badge"]["runnerUp"] is None
    assert r["traits"] == ["wonder_host", "housing_squeeze"]
    assert [r["yields"][y] for y in YIELD_IDS] == [9, 1, 1, 10, 10, 1]
    assert r["metrics"]["campuses"] == 3
    assert r["seatHex"] == 11169
    assert r["areaKm2"] == 25.0658
    top = r["topIndustries"]
    assert [t["division"] for t in top] == ["m", "k", "o"]
    assert [t["share"] for t in top] == pytest.approx([0.229, 0.213, 0.067], abs=0.001)
    assert r["wonders"] == [
        {"id": "sydney-opera-house", "km": 4},
        {"id": "sydney-harbour-bridge", "km": 4},
        {"id": "three-sisters-blue-mountains", "km": 84},
    ]


# --- acceptance 5: Tumut - Tumbarumba ---


def test_3_3c_5_tumut_tumbarumba(regions):
    b = regions["11302"]["badge"]
    assert b["id"] == "powerhouse" and b["variant"] == "renewable_powerhouse"
    assert b["margin"] == 6.1 and b["runnerUp"] == "ag_heartland"
    assert [c["metric"] for c in b["checks"]] == ["generation_mw", "renewable_share"]
    assert b["checks"][0]["value"] == pytest.approx(4_058, abs=0.5)
    assert b["checks"][1]["value"] == pytest.approx(0.995, abs=0.001)
    assert all(c["pass"] for c in b["checks"])


# --- acceptance 6: three more regions ---


def test_3_3c_6_christmas_island(regions):
    r = regions["90101"]
    assert r["badge"]["id"] == "government_town" and r["badge"]["runnerUp"] == "mining_hub"
    assert r["yields"]["housing"] is None
    assert r["metrics"]["price_to_income"] is None and r["flags"]["price_to_income"] == "not_published"
    assert r["wonders"][0] == {"id": "ningaloo-reef", "km": 1_605}


def test_3_3c_6_blue_mountains_south(regions):
    r = regions["12402"]
    assert r["badge"]["id"] == "remote_country" and r["badge"]["margin"] is None
    assert [r["yields"][y] for y in YIELD_IDS] == [1, None, None, None, None, 6]
    assert r["topIndustries"] == []
    assert r["metrics"]["science"] is None and r["flags"]["science"] == "low_count"


def test_3_3c_6_adelaide_city(regions):
    r = regions["40101"]
    assert r["badge"]["id"] == "science_campus" and r["badge"]["margin"] == 0.139
    assert r["badge"]["runnerUp"] == "knowledge_suburb"
    assert r["metrics"]["campuses"] == 1


# --- acceptance 7: aka ---


def test_3_3c_7_aka(rg, regions):
    assert regions["11201"]["aka"] == ["Ballina", "Byron Bay", "Lennox Head"]
    assert regions["10801"]["aka"] == ["Forster", "Tuncurry", "Bulahdelah"]
    assert regions["10105"]["aka"] == []
    assert Counter(len(r["aka"]) for r in rg["regions"]) == {3: 289, 2: 20, 1: 14, 0: 17}


# --- acceptance 8: missing values ---


def test_3_3c_8_missing_values(rg):
    by_code = {r["code"]: r for r in rg["regions"]}
    nulls = [(r["code"], m) for r in rg["regions"] for m, v in r["metrics"].items() if v is None]
    assert len(nulls) == 459  # 435, and 24 for the Other Territories' declarations (6.3a-3, ruling 1)
    assert all(m in by_code[c]["flags"] for c, m in nulls)
    flags = Counter(f for r in rg["regions"] for f in r["flags"].values())
    assert flags == {"aggregated_from_sa2": 264, "not_applicable": 219, "not_published": 145, "low_count": 95}
    present = {f for r in rg["regions"] for m, f in r["flags"].items() if r["metrics"][m] is not None}
    assert present == {"aggregated_from_sa2"}
    null_yields = Counter(y for r in rg["regions"] for y, v in r["yields"].items() if v is None)
    assert [null_yields[y] for y in ("food", "production", "science", "housing")] == [2, 2, 2, 10]


# --- acceptance 9: national figures ---


def test_3_3c_9_national_figures(nat, meta):
    assert nat["version"] == 1 and nat["regions"] == 340
    ids = [m["id"] for m in nat["metrics"]]
    assert len(ids) == 97
    assert ids[:3] == ["population", "population_growth_5y", "density"]
    assert ids[8] == "industry_share_a" and ids[27] == "industry_lq_a"
    assert ids[-4:] == ["in_capital_city", "production_share", "science", "campuses_and_facilities"]
    assert ids == RULING_7_ORDER
    assert meta["population"]["published"] == 340
    industry = [m for m in nat["metrics"] if m["id"].startswith("industry_")]
    assert len(industry) == 38 and all(m["published"] == 338 for m in industry)
    assert meta["price_to_income"]["published"] == 330
    assert meta["agricultural_value_2020_21"]["published"] == 264
    assert meta["renewable_share"]["published"] == 121
    assert meta["population"]["median"] == 66_168.5
    assert meta["median_household_income_weekly"]["median"] == 1_682
    assert meta["density"]["median"] == 281.128
    science = [15.069, 26.4694, 36.0947, 41.8738, 49.5069, 56.0552, 66.7357, 76.3116, 83.4221]
    assert meta["science"]["deciles"] == science
    assert meta["declared_disasters"]["deciles"] == [0, 1, 3, 4, 6, 7, 9, 10, 12]
    for mid in ("coastal", "in_capital_city"):
        m = meta[mid]
        assert m["trueCount"] == 186
        assert m["min"] is None and m["median"] is None and m["max"] is None and m["deciles"] is None
    assert sum("trueCount" in m for m in nat["metrics"]) == 2


def test_3_3c_9_divisions(nat):
    assert nat["divisions"] == dict(zip(LETTERS, DIVISION_NAMES, strict=True))


# --- acceptance 10: labels ---


def test_3_3c_10_labels(nat, meta):
    for m in nat["metrics"]:
        assert m["label"] and m["period"] and m["sourceIds"], m["id"]
        assert m["unit"] in UNITS, m["id"]
    assert meta["black_summer_share"]["label"] == "Share of land burnt, July 2019 to June 2020, south of 20°S"
    assert meta["cyclones_100km"]["label"] == "Cyclones that passed within 100 km at cyclone strength, since 1980"
    assert "installed in the year" in meta["solar_installations_per_1000_dwellings"]["label"]
    assert meta["industry_share_k"]["label"] == "Financial and insurance services share of local jobs"
    assert meta["industry_lq_s"]["label"] == "Other services jobs, as a multiple of the national share"
    assert meta["mines_battery_minerals"]["label"] == "Operating mines: Lithium and nickel"
    assert meta["generation_mw_biomass"]["label"] == "Installed generation capacity: Biomass and waste"
    assert meta["declared_cyclone"]["label"] == "Declared disasters: Cyclone"


def test_3_3c_10_periods_keep_their_en_dashes(meta):
    assert meta["median_employee_income"]["period"] == "2023–24"
    assert meta["price_to_income"]["period"] == "2023–24"
    assert meta["agricultural_value_2020_21"]["period"] == "2020–21"


# --- acceptance 12: the config copies ---


@pytest.mark.parametrize(
    ("site", "frozen"), [("badges.v1.json", "badges.config.json"), ("yields.v1.json", "yields.config.json")]
)
def test_3_3c_12_the_config_copies(site, frozen):
    assert (DATA / site).read_bytes() == (FROZEN / frozen).read_bytes()


# --- acceptance 14: schemas and sizes ---


@pytest.mark.parametrize("name", ["regions", "national"])
def test_3_3c_14_each_file_validates(name):
    export.validate(name, _load(f"{name}.v1.json"))


@pytest.mark.parametrize("name", ["regions", "national"])
def test_3_3c_14_each_file_is_written_as_export_writes_it(name):
    assert (DATA / f"{name}.v1.json").read_bytes() == export.dumps(_load(f"{name}.v1.json"))


def test_3_3c_14_the_config_copies_have_no_schema():
    assert not (export.SCHEMA_DIR / "badges.v1.schema.json").exists()
    assert not (export.SCHEMA_DIR / "yields.v1.schema.json").exists()


def test_3_3c_14_sizes():
    sizes = {name: _gz((DATA / f"{name}.v1.json").read_bytes()) for name in ("regions", "national", "badges", "yields")}
    assert sizes["regions"] < 200_000
    assert sum(sizes.values()) < 215_000


# ============================== session 3.3d: Receipts ==============================

MANIFEST = json.loads((REPO / "data" / "raw" / "manifest.json").read_text(encoding="utf-8"))["entries"]
DATASET_IDS = [
    "a1-sa3-boundaries", "a2-sa3-allocation", "a3-mesh-blocks", "a4-census-gcp", "a5-census-wpp",
    "a6-data-by-region", "a7-regional-population", "a8-personal-income", "b1-operating-mines",
    "b2-power-stations", "b6-cyclone-tracks", "b7-disaster-declarations", "b8-fire-extent-2019-20",
    "b10-agricultural-value", "b9-etopo-elevation", "b9-koppen-climate", "b9-forests",
]  # fmt: skip
CURATED_IDS = ["b3-universities", "b4-research-facilities", "b5-wonders"]
B8_PROVIDERS = [
    "NSW Rural Fire Service",
    "Northern Australian Fire Information (NAFI)",
    "QLD Fire and Emergency Service",
    "QLD Department of Environment and Science",
    "SA Country Fire Service",
    "SA Department for Environment and Water",
    "Tasmanian Fire Service",
    "TAS Department of Primary Industry, Parks, Water and Environment",
    "VIC Department of Environment, Land, Water & Planning",
    "WA Department of Biodiversity, Conservation and Attractions",
]


@pytest.fixture(scope="module")
def src() -> dict:
    return _load("sources.v1.json")


@pytest.fixture(scope="module")
def rows(src) -> dict[str, dict]:
    return {s["id"]: s for s in src["sources"]}


def test_3_3d_1_every_source_has_a_row(src, rows):
    assert len(src["sources"]) == 20  # 17, and the three terrain rows of 3.3e
    assert sorted(rows) == sorted([*DATASET_IDS, *CURATED_IDS])
    assert sorted({e["source_id"] for e in MANIFEST}) == sorted(DATASET_IDS)
    assert [s["id"] for s in src["sources"]] == sorted(rows)
    assert Counter(s["kind"] for s in src["sources"]) == {"dataset": 17, "curated": 3}
    assert all(rows[i]["kind"] == "curated" for i in CURATED_IDS)


def test_3_3d_2_the_files_are_the_manifests(rows):
    assert sum(len(rows[i]["files"]) for i in DATASET_IDS) == 29  # 24, and the five terrain files of 3.1f
    assert len(rows["a3-mesh-blocks"]["files"]) == 8
    by_file = {(e["source_id"], e["file"].rsplit("/", 1)[-1]): e for e in MANIFEST}
    listed = [(i, f) for i in DATASET_IDS for f in rows[i]["files"]]
    assert len(listed) == len(by_file)
    for sid, f in listed:
        e = by_file[(sid, f["name"])]
        assert (f["bytes"], f["sha256"], f["url"]) == (e["bytes"], e["sha256"], e["url"])


def test_3_3d_3_licences(rows, meta):
    for sid in DATASET_IDS:
        entries = [e for e in MANIFEST if e["source_id"] == sid]
        for e in entries:
            # 6.3a-3, ruling 6: the cyclone source's period is `places.cyclone_period`, which the build
            # checks is the period of `cyclones_100km`; every other dataset's is the manifest's.
            period = meta["cyclones_100km"]["period"] if sid == "b6-cyclone-tracks" else e["reference_period"]
            assert (rows[sid]["publisher"], rows[sid]["licence"], rows[sid]["period"]) == (
                e["publisher"], e["licence"], period,
            )  # fmt: skip
    assert rows["b6-cyclone-tracks"]["period"] == "January 1980 to November 2026"
    cc_by_4 = [i for i in DATASET_IDS if i.startswith("a")] + ["b1-operating-mines", "b2-power-stations", "b10-agricultural-value"]
    assert len(cc_by_4) == 11
    assert all(rows[i]["licence"] == "CC BY 4.0" for i in cc_by_4)
    assert rows["b7-disaster-declarations"]["licence"] == "CC BY 2.5 AU"
    assert rows["b8-fire-extent-2019-20"]["licence"] == "CC BY 3.0 AU"
    assert rows["b6-cyclone-tracks"]["licence"].startswith("Citation requested")


def test_3_3d_4_the_credits(src, rows):
    b8 = rows["b8-fire-extent-2019-20"]["credit"]
    assert all(p in b8 for p in B8_PROVIDERS)
    b6 = rows["b6-cyclone-tracks"]["credit"]
    assert "doi:10.1175/2009BAMS2755.1" in b6 and "doi:10.25921/82ty-9e16" in b6
    assert all(s["credit"] for s in src["sources"])


def test_3_3d_4_credits_and_titles_keep_their_characters(rows):
    abs_credit = "© Commonwealth of Australia (Australian Bureau of Statistics)"
    assert all(rows[i]["credit"] == abs_credit for i in [*DATASET_IDS[:8], "b10-agricultural-value"])
    assert rows["b1-operating-mines"]["credit"] == "© Commonwealth of Australia (Geoscience Australia) 2026"
    assert rows["b7-disaster-declarations"]["credit"] == "© Commonwealth of Australia (National Emergency Management Agency)"
    assert rows["b3-universities"]["credit"] == (
        "List compiled by OzCiv from the National Register of the Tertiary Education Quality and Standards Agency. "
        "Coordinates from Wikidata."
    )
    own_lists = ["b4-research-facilities", "b5-wonders"]
    assert all(rows[i]["credit"] == "List compiled by OzCiv. Coordinates from Wikidata." for i in own_lists)
    assert rows["a7-regional-population"]["title"] == "Regional Population, 2024–25"
    assert rows["b8-fire-extent-2019-20"]["notes"] == [
        "Cut at latitude 20°S. North of it the same dataset maps the yearly dry-season burning of the savanna, not Black Summer."
    ]
    assert '"no usual address"' in rows["a1-sa3-boundaries"]["notes"][0]
    assert rows["a3-mesh-blocks"]["url"] == rows["a2-sa3-allocation"]["url"]


def test_3_3d_5_the_power_stations_dates(rows):
    assert rows["b2-power-stations"]["notes"][-1] == "Station records are dated from June 2004 to March 2026."
    assert len(rows["b2-power-stations"]["notes"]) == 3


@pytest.mark.parametrize(("sid", "n"), [("b3-universities", 44), ("b4-research-facilities", 23), ("b5-wonders", 40)])
def test_3_3d_6_curated_lists(rows, sid, n):
    row = rows[sid]
    assert (row["rows"], row["retrieved"], row["files"], row["method"]) == (n, "2026-11-29", [], "curated")
    # TEQSA's site is CC BY 3.0 Australia, and the universities come from its register.
    licence = "Coordinates: CC0 (Wikidata)"
    if sid == "b3-universities":
        licence = "Register: CC BY 3.0 AU (TEQSA). Coordinates: CC0 (Wikidata)"
    assert (row["publisher"], row["licence"], row["period"]) == ("OzCiv", licence, "November 2026")


def test_3_3d_6_only_curated_rows_have_rows(rows):
    assert all("rows" not in rows[i] for i in DATASET_IDS)


def test_3_3d_7_metrics_point_at_real_rows(nat, rows):
    named = {s for m in nat["metrics"] for s in m["sourceIds"]}
    assert named <= set(rows)
    assert set(CURATED_IDS) <= named


def test_3_3d_9_the_file_validates():
    export.validate("sources", _load("sources.v1.json"))


def test_3_3d_9_the_file_is_written_as_export_writes_it():
    assert (DATA / "sources.v1.json").read_bytes() == export.dumps(_load("sources.v1.json"))


def test_3_3d_9_sizes():
    assert _gz((DATA / "sources.v1.json").read_bytes()) < 8_000  # a size is gzip -9, by 3.3b ruling 8
    assert sum(_gz(p.read_bytes()) for p in DATA.glob("*.json")) < 320_000  # 3.3e, acceptance 5


def test_3_3d_9_site_files_lists_every_file():
    assert "sources.v1.json" in export.SITE_FILES
    assert sorted(export.SITE_FILES) == sorted(p.name for p in DATA.glob("*.json"))


# ============================== session 3.3e: the terrain file ==============================

AUDIT_TEXT = (REPO / "docs" / "DATA_AUDIT.md").read_text(encoding="utf-8")
ETOPO_CREDIT = (
    "NOAA National Centers for Environmental Information. 2022: ETOPO 2022 15 Arc-Second Global Relief Model. "
    "NOAA National Centers for Environmental Information. doi:10.25921/fd45-gt74"
)
KOPPEN_CREDIT = (
    "Bureau of Meteorology, © Commonwealth of Australia. Licensed from the Commonwealth of Australia under a "
    "Creative Commons Attribution 4.0 International licence."
)
FORESTS_CREDIT = (
    "Australian Bureau of Agricultural and Resource Economics and Sciences, Forests of Australia (2023), Australian "
    "Bureau of Agricultural and Resource Economics and Sciences, Canberra, December. CC BY 4.0. doi:10.25814/6cay-a361"
)
B9_ROWS = {
    "b9-etopo-elevation": (
        "ETOPO 2022 global relief model, 60 arc-second surface elevation",
        "https://www.ncei.noaa.gov/products/etopo-global-relief-model",
        ETOPO_CREDIT,
        ["Elevation gives hills, mountains, alpine ground and the salt lake."],
    ),
    "b9-koppen-climate": (
        "Köppen climate classification of Australia, 1991 to 2020",
        "https://www.bom.gov.au/climate/maps/averages/climate-classification/",
        KOPPEN_CREDIT,
        ["A hex takes the climate class that most of its land falls in."],
    ),
    "b9-forests": (
        "Forests of Australia (2023)",
        "https://data.gov.au/data/dataset/forests-of-australia-2023",
        FORESTS_CREDIT,
        ["A hex is forest where at least 35% of its land is open forest, closed forest, plantation or rainforest."],
    ),
}


@pytest.fixture(scope="module")
def tr() -> dict:
    return _load("terrain.v1.json")


def _terrain_table() -> dict[str, str]:
    """The Terrain table of `DATA_AUDIT.md`, measure to value."""
    section = AUDIT_TEXT.split("### Terrain", 1)[1].split("\n### ", 1)[0]
    out = {}
    for line in section.splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if line.startswith("|") and len(cells) == 2:
            out[cells[0]] = cells[1]
    return out


def test_3_3e_1_aligned_with_the_hexes(tr, hx):
    assert tr["version"] == 1
    assert tr["count"] == len(tr["terrain"]) == len(tr["feature"]) == 12_064 == hx["count"]
    for k in range(hx["count"]):
        if hx["kind"][k] in (1, 2):
            assert (tr["terrain"][k], tr["feature"][k]) == (-1, 0), k
        else:
            assert 0 <= tr["terrain"][k] <= 5, k


def test_3_3e_2_the_same_terrain_the_audit_wrote(tr, hx):
    import hashlib

    import pandas as pd

    from ozciv import hexes

    land = _land(hx)
    frame = pd.DataFrame({"hex": land, "terrain": [tr["terrain"][k] for k in land], "feature": [tr["feature"][k] for k in land]})
    table = _terrain_table()
    digest = next(v for m, v in table.items() if m.startswith("sha256 of `terrain`")).strip("`")
    assert hashlib.sha256(hexes.csv_text(frame, "hex").encode("utf-8")).hexdigest() == digest
    for k, name in enumerate(["Desert", "Grassland", "Tropical", "Subtropical", "Temperate", "Alpine"]):
        assert f"{int((frame['terrain'] == k).sum()):,}" == table[name], name
    for bit, name in [(1, "Forest"), (2, "Hills"), (4, "Mountains"), (8, "Salt lake")]:
        assert f"{int((frame['feature'] & bit > 0).sum()):,}" == table[name], name


@pytest.mark.parametrize(("k", "terrain", "feature"), [(12059, 3, 5), (12060, 2, 1), (12061, 2, 0), (12062, 3, 0)])
def test_3_3e_3_the_inset_hexes(tr, hx, k, terrain, feature):
    assert hx["kind"][k] == 3
    assert (tr["terrain"][k], tr["feature"][k]) == (terrain, feature)


def test_3_3e_4_receipts(src, rows):
    assert len(src["sources"]) == 20
    assert sorted(i for i in rows if i.startswith("b9-")) == sorted(B9_ROWS)
    for sid, (title, url, credit, notes) in B9_ROWS.items():
        row = rows[sid]
        assert (row["title"], row["url"], row["credit"], row["notes"]) == (title, url, credit, notes), sid
        names = sorted(e["file"].rsplit("/", 1)[-1] for e in MANIFEST if e["source_id"] == sid)
        assert sorted(f["name"] for f in row["files"]) == names
    koppen = [e for e in MANIFEST if e["source_id"] == "b9-koppen-climate"]
    assert {e["licence"] for e in koppen} == {rows["b9-koppen-climate"]["licence"]} == {"CC BY 4.0"}
    assert "doi:10.25921/fd45-gt74" in rows["b9-etopo-elevation"]["credit"]
    assert "doi:10.25814/6cay-a361" in rows["b9-forests"]["credit"]


def test_3_3e_4_the_koppen_module_licence():
    from ozciv.sources import SOURCES

    assert SOURCES["b9-koppen-climate"].licence == "CC BY 4.0"


def test_3_3e_5_schema_and_bytes(tr):
    export.validate("terrain", tr)
    assert (DATA / "terrain.v1.json").read_bytes() == export.dumps(tr)


def test_3_3e_5_sizes():
    assert _gz((DATA / "terrain.v1.json").read_bytes()) < 12_000  # ruling 5, gzip -9 by 3.3b ruling 8
    assert sum(_gz(p.read_bytes()) for p in DATA.glob("*.json")) < 320_000
