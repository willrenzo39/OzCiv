"""The committed site files in `public/data/` (PHASES 3.3b, acceptance 1 to 10).

Every expected value is a literal from the ticket, never a count taken from the file under test.
These tests need no raw data, so they run in CI.
"""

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
