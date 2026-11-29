"""The export module's region-file functions, on made-up inputs (PHASES 3.3c, acceptance 11, 13, 14).

The checks on the committed site files are in `test_site_files.py`.
"""

import copy
import math

import jsonschema
import pandas as pd
import pytest

from ozciv import export

# --- aka (ruling 3) ---


def test_aka_takes_the_largest_sa2s_first_ties_to_the_lower_code():
    sa2s = [("100000003", "Cee", 50), ("100000002", "Bee", 100), ("100000001", "Ay", 100), ("100000004", "Dee", 10)]
    assert export.aka_names("Region", sa2s) == ["Ay", "Bee", "Cee"]


def test_aka_skips_surrounds_region_and_hinterland():
    sa2s = [
        ("100000001", "Forster-Tuncurry Surrounds", 900),
        ("100000002", "Tweed Region", 800),
        ("100000003", "Byron Hinterland", 700),
        ("100000004", "Forster", 600),
    ]
    assert export.aka_names("Great Lakes", sa2s) == ["Forster"]


def test_aka_splits_parts_drops_brackets_and_directions():
    sa2s = [
        ("100000001", "Sydney (North) - Millers Point", 900),
        ("100000002", "Alpha - North East", 800),
        ("100000003", "Central - Beta (Old)", 700),
    ]
    assert export.aka_names("Region", sa2s) == ["Sydney", "Millers Point", "Alpha"]


def test_aka_skips_the_regions_own_name_its_parts_and_repeats_whatever_the_case():
    sa2s = [
        ("100000001", "Goulburn", 900),
        ("100000002", "goulburn - Region West", 800),
        ("100000003", "Mulwaree", 700),
        ("100000004", "Tarago - GOULBURN", 600),
        ("100000005", "Tarago", 500),
        ("100000006", "Marulan", 400),
    ]
    # "Region West" is kept: only a part that is only a direction is dropped.
    assert export.aka_names("Goulburn - Mulwaree (South) and Tarago", sa2s) == ["Region West", "Marulan"]


def test_aka_keeps_at_most_three():
    sa2s = [(f"10000000{i}", n, 10 - i) for i, n in enumerate(["A", "B", "C", "D"])]
    assert export.aka_names("Region", sa2s) == ["A", "B", "C"]


def test_aka_of_a_region_whose_sa2s_only_repeat_its_name_is_empty():
    assert export.aka_names("Queanbeyan", [("101021009", "Queanbeyan", 11_251)]) == []


def _sa2(codes, names, sa3, pops) -> pd.DataFrame:
    return pd.DataFrame({"sa2_code": codes, "sa2_name": names, "sa3_code": sa3, "erp_2025": pd.array(pops, dtype="Int64")})


def test_sa2s_are_grouped_by_region():
    sa2 = _sa2(["101021007", "101021008"], ["Braidwood", "Karabar"], ["10102", "10102"], [4494, 8409])
    assert export.sa2_by_region(sa2, ["10102"]) == {"10102": [("101021007", "Braidwood", 4494), ("101021008", "Karabar", 8409)]}


def test_a_region_with_no_sa2_stops_the_build():
    sa2 = _sa2(["101021007"], ["Braidwood"], ["10102"], [4494])
    with pytest.raises(ValueError, match="10103"):
        export.sa2_by_region(sa2, ["10102", "10103"])


def test_an_sa2_with_no_population_stops_the_build():
    sa2 = _sa2(["101021007"], ["Braidwood"], ["10102"], [None])
    with pytest.raises(ValueError, match="101021007"):
        export.sa2_by_region(sa2, ["10102"])


# --- top industries (ruling 4) ---


def _shares(**given: float) -> dict:
    row = {}
    for d in "abcdefghijklmnopqrs":
        row[f"industry_share_{d}"] = given.get(d, 0.01)
        row[f"industry_lq_{d}"] = 1.0 + given.get(d, 0.01)
    return row


def test_top_industries_are_the_three_largest_shares_ties_to_the_earlier_letter():
    row = _shares(m=0.229, k=0.213, o=0.067, c=0.067)
    assert export.top_industries(row) == [
        {"division": "m", "share": 0.229, "lq": 1.229},
        {"division": "k", "share": 0.213, "lq": 1.213},
        {"division": "c", "share": 0.067, "lq": 1.067},
    ]


def test_top_industries_are_empty_where_any_share_is_missing():
    row = _shares(m=0.5)
    row["industry_share_s"] = math.nan
    assert export.top_industries(row) == []


# --- nearest wonders (ruling 5) ---


def test_nearest_wonders_by_the_unrounded_distance_ties_to_the_lower_id():
    wonders = pd.DataFrame(
        {
            "id": ["far", "b-east", "a-west", "near"],
            "lon": [150.0, 151.25, 150.75, 151.0],
            "lat": [-30.0, -34.0, -34.0, -34.001],
        }
    )
    got = export.nearest_wonders(151.0, -34.0, wonders)
    assert [w["id"] for w in got] == ["near", "a-west", "b-east"]
    assert got[1]["km"] == got[2]["km"] == 23  # 0.25° of longitude each way at 34°S: an exact tie
    assert got[0]["km"] == 0


def test_a_distance_is_rounded_half_up_to_whole_kilometres():
    assert export.whole_km(1604.5) == 1605
    assert export.whole_km(1604.49) == 1604


# --- figures over the regions with a value (ruling 6) ---


def test_figures_skip_missing_values():
    got = export.figures([1.0, math.nan, 3.0, 2.0, None])
    assert got["published"] == 3
    assert got["min"] == 1 and got["median"] == 2 and got["max"] == 3
    assert got["deciles"][0] == 1.2 and got["deciles"][-1] == 2.8
    assert "trueCount" not in got


def test_figures_of_a_true_or_false_id_count_the_trues():
    got = export.figures([True, False, True, None])
    assert got == {"published": 3, "min": None, "median": None, "max": None, "deciles": None, "trueCount": 2}


def test_figures_of_an_id_with_no_values_are_null():
    got = export.figures([math.nan, None])
    assert got == {"published": 0, "min": None, "median": None, "max": None, "deciles": None}


# --- flags of a quantity (ruling 2) ---


def test_a_missing_quantity_takes_the_flag_of_its_first_missing_part():
    row = {"a": 1.0, "b": math.nan, "c": math.nan, "flag_a": None, "flag_b": "low_count", "flag_c": "not_published"}
    assert export.quantity_flag(row, ["a", "b", "c"]) == "low_count"


# --- stale periods (ruling 8, acceptance 11) ---


def _period_tables(cabee_year: int = 2025) -> dict[str, pd.DataFrame]:
    dbr = pd.DataFrame(
        {
            "measure": ["CABEE_5", "CABEE_5", "HOUSES_3", "SOLAR_7"],
            "sa3_code": ["10102"] * 4,
            "year": [2024, cabee_year, 2025, 2025],
            "value": [1.0, 2.0, 3.0, 4.0],
        }
    )
    tracks = pd.DataFrame({"ISO_TIME": ["1980-01-03 00:00:00", "2026-11-02 06:00:00"]})
    declarations = pd.DataFrame({"disaster_start_date": ["2019-01-01", "2017-09-04", "", "2026-06-30"]})
    return {"a6-data-by-region": dbr, "b6-cyclone-tracks": tracks, "b7-disaster-declarations": declarations}


def _labels(**periods: str) -> pd.DataFrame:
    base = {
        "businesses_per_1000": "30 June 2025",
        "median_house_price": "Year to June 2025",
        "house_sales": "Year to June 2025",
        "solar_installations_per_1000_dwellings": "Year to June 2025",
        "cyclones_100km": "January 1980 to November 2026",
        **{f"declared_{h}": "September 2017 to June 2026" for h in ("disasters", "flood", "storm", "bushfire", "cyclone", "other")},
        "population": "30 June 2025",
    }
    base.update(periods)
    return pd.DataFrame({"id": list(base), "period": list(base.values())})


def test_the_periods_the_data_sets():
    assert export.data_periods(_period_tables()) == {
        "businesses_per_1000": "30 June 2025",
        "median_house_price": "Year to June 2025",
        "house_sales": "Year to June 2025",
        "solar_installations_per_1000_dwellings": "Year to June 2025",
        "cyclones_100km": "January 1980 to November 2026",
        **{f"declared_{h}": "September 2017 to June 2026" for h in ("disasters", "flood", "storm", "bushfire", "cyclone", "other")},
    }


def test_periods_that_match_pass():
    export.check_periods(_period_tables(), _labels())


def test_a_newer_cabee_year_stops_the_build():
    with pytest.raises(ValueError, match="businesses_per_1000.*30 June 2026"):
        export.check_periods(_period_tables(cabee_year=2026), _labels())


def test_a_stale_declared_period_stops_the_build():
    with pytest.raises(ValueError, match="declared_flood"):
        export.check_periods(_period_tables(), _labels(declared_flood="September 2017 to May 2026"))


# --- checks across files (ruling 10, acceptance 13) ---


def _configs() -> tuple[dict, dict]:
    badges = {
        "sentence_formats": {"pct": "", "int": ""},
        "badges": [
            {
                "id": "big",
                "conditions": [{"metric": "population", "op": ">=", "threshold": 10}, {"yield": "gold", "op": ">=", "threshold": 5}],
                "margin_on": "population",
                "sentence": "{population|int} people.",
                "variant": {"id": "big_green", "when": [{"metric": "renewable_share", "op": ">=", "threshold": 0.5}], "sentence": "{renewable_share|pct} green."},
            }
        ],
        "fallbacks": [{"id": "small", "conditions": [], "sentence": "{density|int} per km²."}],
        "traits": [{"id": "coast", "any_of": [[{"metric": "coastal", "op": "is", "threshold": True}]]}],
    }
    yields = {
        "quantities": {"q": {"kind": "sum", "of": ["population", "density"]}},
        "yields": [{"id": "gold", "quantity": "q"}],
    }
    return badges, yields


def _national(*ids: str) -> dict:
    return {"metrics": [{"id": i} for i in ids]}


IDS = ("population", "density", "renewable_share", "coastal", "q")


def _regions(*rows: tuple[str, str | None, dict]) -> dict:
    return {"regions": [{"code": f"1010{i}", "badge": {"id": b, "variant": v}, "metrics": m} for i, (b, v, m) in enumerate(rows)]}


def _ok_regions() -> dict:
    return _regions(("big", None, {"population": 20}), ("big", "big_green", {"renewable_share": 0.6}), ("small", None, {"density": 3}))


def test_cross_file_checks_pass_on_matching_files():
    badges, yields = _configs()
    export.check_cross_files(badges, yields, _national(*IDS), _ok_regions())


@pytest.mark.parametrize("dropped", IDS)
def test_a_config_metric_with_no_national_entry_stops_the_build(dropped):
    badges, yields = _configs()
    with pytest.raises(ValueError, match=dropped):
        export.check_cross_files(badges, yields, _national(*(i for i in IDS if i != dropped)), _ok_regions())


def test_a_yield_quantity_with_no_national_entry_stops_the_build():
    badges, yields = _configs()
    yields["yields"][0]["quantity"] = "unknown_quantity"
    with pytest.raises(ValueError, match="unknown_quantity"):
        export.check_cross_files(badges, yields, _national(*IDS), _ok_regions())


def test_a_condition_naming_an_unknown_yield_stops_the_build():
    badges, yields = _configs()
    badges["badges"][0]["conditions"][1]["yield"] = "silver"
    with pytest.raises(ValueError, match="silver"):
        export.check_cross_files(badges, yields, _national(*IDS), _ok_regions())


def test_a_sentence_naming_an_unknown_id_stops_the_build():
    badges, yields = _configs()
    badges["fallbacks"][0]["sentence"] = "{unknown_metric|int} per km²."
    with pytest.raises(ValueError, match="unknown_metric"):
        export.check_cross_files(badges, yields, _national(*IDS), _ok_regions())


def test_a_sentence_naming_an_unknown_format_stops_the_build():
    badges, yields = _configs()
    badges["badges"][0]["sentence"] = "{population|dp9} people."
    with pytest.raises(ValueError, match="dp9"):
        export.check_cross_files(badges, yields, _national(*IDS), _ok_regions())


def test_a_region_whose_sentence_value_is_missing_stops_the_build():
    badges, yields = _configs()
    regions = _ok_regions()
    regions["regions"][0]["metrics"]["population"] = None
    with pytest.raises(ValueError, match="10100.*population"):
        export.check_cross_files(badges, yields, _national(*IDS), regions)


def test_a_variant_region_is_checked_against_the_variants_sentence():
    badges, yields = _configs()
    regions = _regions(("big", "big_green", {"population": None, "renewable_share": 0.6}))
    export.check_cross_files(badges, yields, _national(*IDS), regions)
    regions["regions"][0]["metrics"]["renewable_share"] = None
    with pytest.raises(ValueError, match="renewable_share"):
        export.check_cross_files(badges, yields, _national(*IDS), regions)


# --- schemas (acceptance 14) ---

IDS_97 = list(export.read_labels()["id"])


def _region() -> dict:
    return {
        "code": "10102",
        "slug": "queanbeyan",
        "name": "Queanbeyan",
        "aka": ["Karabar"],
        "state": "NSW",
        "capitalCity": None,
        "inset": False,
        "seatHex": 5,
        "hexCount": 2,
        "areaKm2": 171.5,
        "metrics": {**{i: 1.5 for i in IDS_97}, "population": 64000, "coastal": False, "in_capital_city": True, "price_to_income": None},
        "flags": {"price_to_income": "not_published"},
        "yields": {"gold": 5, "food": 1, "production": 2, "science": 3, "housing": None, "hazard": 4},
        "badge": {
            "id": "suburbia",
            "variant": None,
            "margin": None,
            "checks": [{"metric": "density", "op": ">=", "threshold": 2, "value": 373.2, "pass": True}],
            "runnerUp": None,
        },
        "traits": ["wonder_host"],
        "topIndustries": [{"division": "o", "share": 0.2, "lq": 1.9}],
        "wonders": [{"id": "parliament-house", "km": 14}],
    }


def _regions_doc() -> dict:
    return {"version": 1, "count": 1, "regions": [_region()]}


def _national_doc() -> dict:
    return {
        "version": 1,
        "regions": 340,
        "divisions": {d: f"Division {d}" for d in "abcdefghijklmnopqrs"},
        "metrics": [
            {
                "id": "population",
                "label": "Estimated resident population",
                "unit": "people",
                "sourceIds": ["a7-regional-population"],
                "table": "Table 2",
                "period": "30 June 2025",
                "counted": "residence",
                "published": 340,
                "min": 1,
                "median": 66168.5,
                "max": 200000,
                "deciles": [1, 2, 3, 4, 5, 6, 7, 8, 9],
            },
            {
                "id": "coastal",
                "label": "On the coast",
                "unit": "yes_no",
                "sourceIds": ["a1-sa3-boundaries"],
                "table": "",
                "period": "2021",
                "counted": "",
                "published": 340,
                "min": None,
                "median": None,
                "max": None,
                "deciles": None,
                "trueCount": 186,
            },
        ],
    }


SCHEMA_DOCS = {"regions": _regions_doc, "national": _national_doc}


@pytest.mark.parametrize("name", list(SCHEMA_DOCS))
def test_a_made_up_region_file_validates(name):
    export.validate(name, SCHEMA_DOCS[name]())


@pytest.mark.parametrize(
    ("name", "spoil"),
    [
        ("regions", lambda d: d.update(extra=1)),
        ("regions", lambda d: d["regions"][0].update(colour="red")),
        ("regions", lambda d: d["regions"][0]["badge"].update(name="Suburbia")),
        ("regions", lambda d: d["regions"][0]["badge"]["checks"][0].update(unit=1)),
        ("regions", lambda d: d["regions"][0]["yields"].update(silver=1)),
        ("regions", lambda d: d["regions"][0]["metrics"].update(direction=1)),
        ("regions", lambda d: d["regions"][0]["flags"].update(direction="low_count")),
        ("regions", lambda d: d["regions"][0]["topIndustries"][0].update(name="x")),
        ("regions", lambda d: d["regions"][0]["wonders"][0].update(name="x")),
        ("national", lambda d: d.update(extra=1)),
        ("national", lambda d: d["metrics"][0].update(direction="up")),
    ],
)
def test_an_extra_key_fails_in_a_region_file(name, spoil):
    doc = SCHEMA_DOCS[name]()
    spoil(doc)
    with pytest.raises(jsonschema.ValidationError):
        export.validate(name, doc)


@pytest.mark.parametrize(
    ("name", "spoil"),
    [
        ("regions", lambda d: d.pop("regions")),
        ("regions", lambda d: d["regions"][0].pop("aka")),
        ("regions", lambda d: d["regions"][0]["badge"].pop("runnerUp")),
        ("regions", lambda d: d["regions"][0]["yields"].pop("hazard")),
        ("regions", lambda d: d["regions"][0]["metrics"].pop("science")),
        ("national", lambda d: d.pop("divisions")),
        ("national", lambda d: d["metrics"][0].pop("deciles")),
        ("national", lambda d: d["metrics"][0].pop("counted")),
    ],
)
def test_a_missing_key_fails_in_a_region_file(name, spoil):
    doc = SCHEMA_DOCS[name]()
    spoil(doc)
    with pytest.raises(jsonschema.ValidationError):
        export.validate(name, doc)


def test_true_count_may_be_absent():
    doc = _national_doc()
    doc["metrics"][1].pop("trueCount")
    export.validate("national", doc)


@pytest.mark.parametrize("flag", ["missing", "suppressed", ""])
def test_a_flag_outside_the_five_fails(flag):
    doc = _regions_doc()
    doc["regions"][0]["flags"]["price_to_income"] = flag
    with pytest.raises(jsonschema.ValidationError):
        export.validate("regions", doc)


def test_a_region_list_of_the_wrong_length_fails():
    doc = _regions_doc()
    doc["regions"].append(copy.deepcopy(doc["regions"][0]))
    with pytest.raises(ValueError, match="regions"):
        export.validate("regions", doc)


# --- build_from writes everything or nothing ---


def _inputs_and_table(tmp_path):
    committed = tmp_path / "region_metrics.csv"
    committed.write_bytes(b"code,population\n10102,1.0\n")
    inputs = export.Inputs({}, None, None, None, {}, None, None, "code,population\n10102,1.0\n")  # type: ignore[arg-type]
    return inputs, committed


@pytest.mark.parametrize(
    "error", [ValueError("the period of businesses_per_1000 is stale"), ValueError("region 10102: no value"), OSError("no config")]
)
def test_a_failed_check_in_documents_writes_no_file(tmp_path, monkeypatch, error):
    def fail(*_args):
        raise error

    monkeypatch.setattr(export, "documents", fail)
    inputs, committed = _inputs_and_table(tmp_path)
    out = tmp_path / "out"
    assert export.build_from(inputs, out, report_table=committed) == [str(error)]
    assert not out.exists()


def test_a_missing_frozen_config_writes_no_file(tmp_path, monkeypatch):
    monkeypatch.setattr(export, "documents", lambda *_args: {"map.v1.json": {}})
    inputs, committed = _inputs_and_table(tmp_path)
    out = tmp_path / "out"
    failures = export.build_from(inputs, out, report_table=committed, frozen_dir=tmp_path / "no-such-folder")
    assert failures and not out.exists()


def test_build_from_writes_the_documents_and_the_config_copies(tmp_path, monkeypatch):
    frozen = tmp_path / "frozen"
    frozen.mkdir()
    (frozen / "badges.config.json").write_bytes(b'{"b":1}\n')
    (frozen / "yields.config.json").write_bytes(b'{"y":2}\n')
    monkeypatch.setattr(export, "documents", lambda *_args: {"map.v1.json": _MAP_DOC})
    inputs, committed = _inputs_and_table(tmp_path)
    out = tmp_path / "out"
    assert export.build_from(inputs, out, report_table=committed, frozen_dir=frozen) == []
    assert sorted(p.name for p in out.iterdir()) == ["badges.v1.json", "map.v1.json", "yields.v1.json"]
    assert (out / "badges.v1.json").read_bytes() == b'{"b":1}\n'
    assert (out / "map.v1.json").read_bytes() == export.dumps(_MAP_DOC)


_MAP_DOC = {"version": 1, "hexAreaKm2": 678.96, "landmasses": ["Mainland"], "cities": [], "insets": []}


# --- the config copies (ruling 9) ---


def test_the_config_copies_are_the_frozen_bytes(tmp_path):
    frozen = tmp_path / "frozen"
    frozen.mkdir()
    (frozen / "badges.config.json").write_bytes(b'{ "b": 1 }\r\n')
    (frozen / "yields.config.json").write_bytes(b'{"y":2}')
    assert export.config_copies(frozen) == {"badges.v1.json": b'{ "b": 1 }\r\n', "yields.v1.json": b'{"y":2}'}
