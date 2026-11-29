import pandas as pd
import pytest

from ozciv.audit import (
    BEGIN,
    END,
    NATIONAL_CENSUS_COUNT,
    Ruling,
    load_rulings,
    profile,
    reconcile,
    render,
    replace_generated,
)
from ozciv.fetch import Manifest, ManifestEntry

SPATIAL = {"10102", "10103", "10104"}


def test_profile_counts_rows_regions_and_missing_cells():
    df = pd.DataFrame(
        {
            "sa3_code": ["10102", "10103", "19797", "10103"],
            "value": [1.0, None, 3.0, 4.0],
        }
    )
    p = profile("x", df, "sa3_code", SPATIAL)
    assert p.key == "sa3_code"
    assert p.code_format == "5 digits"
    assert p.null_rate_pct == pytest.approx(100 / 6)  # 1 empty cell of 6 in the kept rows
    assert p.rows_read == 4
    assert p.rows_kept == 3
    assert p.regions_matched == 2
    assert p.missing_cells == 1
    assert p.codes_outside == ["19797"]


def test_reconcile_compares_census_total_with_the_published_count():
    boundaries = pd.DataFrame({"sa3_code": ["10102", "10103", "19797"], "has_geometry": [True, True, False]})
    census = pd.DataFrame({"sa3_code": ["10102", "10103", "19797"], "G01.Tot_P_P": [100, 200, 7]})
    r = reconcile(boundaries, census, published=310)
    assert r.with_geometry == 2
    assert r.census_total == 307
    assert r.difference == -3
    assert r.difference_pct == pytest.approx(-3 / 310 * 100)
    assert r.non_spatial_people == 7
    assert r.non_spatial_codes == 1


def spatial_frame(n):
    return pd.DataFrame({"sa3_code": [f"{10000 + i}" for i in range(n)], "has_geometry": [True] * n})


def census_of(total):
    return pd.DataFrame({"sa3_code": ["10000"], "G01.Tot_P_P": [total]})


def test_reconciliation_passes_only_with_340_regions_and_within_tolerance():
    assert reconcile(spatial_frame(340), census_of(NATIONAL_CENSUS_COUNT - 58)).passed
    assert not reconcile(spatial_frame(339), census_of(NATIONAL_CENSUS_COUNT - 58)).passed
    assert not reconcile(spatial_frame(340), census_of(NATIONAL_CENSUS_COUNT // 2)).passed


def test_replace_generated_keeps_everything_outside_the_markers():
    doc = f"head\n{BEGIN}\nold\n{END}\nfield notes\n"
    assert replace_generated(doc, "new") == f"head\n{BEGIN}\nnew\n{END}\nfield notes\n"


def test_replace_generated_refuses_a_document_without_markers():
    with pytest.raises(ValueError):
        replace_generated("no markers here", "x")


def test_render_lists_files_rulings_and_the_reconciliation(tmp_path):
    entry = ManifestEntry(
        source_id="a2-sa3-allocation",
        file="a2-sa3-allocation/SA3_2021_AUST.xlsx",
        url="https://example.test/a.xlsx",
        bytes=43451,
        sha256="abcdef0123456789" * 4,
        licence="CC BY 4.0",
        publisher="ABS",
        reference_period="2021",
        retrieved="2026-11-28",
        method="script",
    )
    boundaries = pd.DataFrame({"sa3_code": ["10102"], "has_geometry": [True]})
    census = pd.DataFrame({"sa3_code": ["10102"], "G01.Tot_P_P": [10]})
    text = render(
        Manifest((entry,)),
        [profile("a2-sa3-allocation", pd.DataFrame({"sa3_code": ["10102"]}), "sa3_code", SPATIAL)],
        reconcile(boundaries, census, published=10),
        [Ruling("B1", "go", "planned route works", "2026-11-28", "https://example.test/b1")],
        coverage=pd.DataFrame({"measure": ["RENT_4"], "years": ["2011–2021"], "regions": [340]}),
    )
    assert "abcdef012345" in text
    assert "| B1 | go | planned route works | https://example.test/b1 | 2026-11-28 |" in text
    assert "| a2-sa3-allocation |" in text
    assert "RENT_4" in text


def test_rulings_load_from_csv(tmp_path):
    path = tmp_path / "rulings.csv"
    # Saved from Excel: a byte-order mark before the header.
    path.write_text(
        '﻿source,ruling,reason,source_url,date\nC1,cut,"licence, coverage",https://x.test,2026-11-28\n',
        encoding="utf-8",
    )
    assert load_rulings(path) == [Ruling("C1", "cut", "licence, coverage", "2026-11-28", "https://x.test")]


def test_every_ruling_in_the_committed_file_has_a_source_link():
    from pathlib import Path

    rulings = load_rulings(Path(__file__).parents[2] / "data" / "curated" / "source_rulings.csv")
    assert {"A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"} <= {r.source.split()[0] for r in rulings}
    for r in rulings:
        assert r.source_url.startswith("https://"), r.source


# --- Session 3.1a: real-data checks and the Joins and Metrics tables, on made-up inputs ---

from ozciv.audit import (  # noqa: E402
    SpotValue,
    check_bridge,
    check_income,
    check_spot_values,
    join_rows,
    load_spot_values,
    metric_rows,
)
from ozciv.bridge import Coverage  # noqa: E402


def spot(region, metric, value, check="exact"):
    return SpotValue(f"{region}-{metric}", region, "x", metric, value, "2021", check, "https://abs.test", "")


def metrics_frame():
    return pd.DataFrame(
        {
            "sa3_code": ["10001", "10002", "10003"],
            "population": [164_217.0, 28_406.0, None],
            "flag_population": [None, None, "not_published"],
        }
    )


def test_spot_values_that_match_exactly_pass():
    spots = [spot("10001", "population", 164_217), spot("10002", "population", 28_406)]
    assert check_spot_values(spots, metrics_frame(), employed_total=0) == []


def test_a_spot_value_that_differs_or_is_missing_fails():
    spots = [spot("10001", "population", 164_218), spot("10003", "population", 5)]
    failures = check_spot_values(spots, metrics_frame(), employed_total=0)
    assert len(failures) == 2
    assert "164,218" in failures[0] and "10003" in failures[1]


def test_national_employed_must_come_within_the_tolerance_and_median_age_is_only_recorded():
    spots = [
        spot("AUS", "employed_persons", 12_049_411, check="within_0.05pct"),
        spot("AUS", "median_age", 38, check="recorded"),
    ]
    assert check_spot_values(spots, metrics_frame(), employed_total=12_049_397) == []
    assert len(check_spot_values(spots, metrics_frame(), employed_total=12_000_000)) == 1


def test_a_spot_value_with_an_unknown_check_fails_rather_than_being_skipped():
    assert len(check_spot_values([spot("10001", "population", 1, check="exactly")], metrics_frame(), 0)) == 1


def test_the_committed_spot_values_are_ten_each_with_an_abs_page():
    from pathlib import Path

    spots = load_spot_values(Path(__file__).parents[2] / "data" / "curated" / "spot_values.csv")
    assert len(spots) == 10
    assert sum(s.check == "exact" for s in spots) == 8
    for s in spots:
        assert s.source_url.startswith("https://") and "abs.gov.au" in s.source_url, s.id


def test_income_cross_check_compares_income_2_for_2023_with_table_5_for_2022_23():
    dbr = pd.DataFrame(
        {"measure": ["INCOME_2"] * 3, "sa3_code": ["10001", "10002", "10001"], "year": [2023, 2023, 2022],
         "value": [68_584.0, 90_029.0, 1.0]}
    )  # fmt: skip
    income = pd.DataFrame({"sa3_code": ["10001", "10002"], "T5.Median ($) 2022-23": [68_584.0, 90_000.0]})
    failures = check_income(dbr, income, {"10001", "10002"})
    assert len(failures) == 1 and "10002" in failures[0]


def test_bridge_check_passes_on_consistent_mesh_blocks_and_reports_coverage():
    mb = pd.DataFrame(
        {
            "sa3_code": ["10001", "10001", "10002"],
            **{f"lga_code_{y}": ["100", "200", "200"] for y in range(2021, 2026)},
            "poa_code": ["2000", "2000", "2001"],
            "persons": [5, 10, 30],
        }
    )
    coverages, failures = check_bridge(mb, census_total=45)
    assert failures == []
    assert [(c.from_, c.edition) for c in coverages] == [*(("lga", y) for y in range(2021, 2026)), ("postcode", 2021)]


def test_join_rows_list_each_sources_missing_regions_and_each_bridge_editions_unmatched_units():
    names = {"10001": "Alpha", "10002": "Beta"}
    tables = {"a8-personal-income": pd.DataFrame({"sa3_code": ["10001", "99999"]})}
    rows = join_rows(["10001", "10002"], names, tables, [Coverage("postcode", 2021, 4, 2, ["3062", "6182"])])
    assert rows[0] == ["a8-personal-income → regions", "2", "1", "1", "10002 Beta"]
    assert rows[1] == ["postcode 2021 → regions (mesh blocks)", "4", "2", "2", "3062, 6182"]


def test_metric_rows_summarise_the_distribution_and_name_the_flagged_regions():
    names = {"10001": "Alpha", "10002": "Beta", "10003": "Gamma"}
    (row,) = metric_rows(metrics_frame(), names, ["population"])
    assert row[:2] == ["population", "2"]
    assert row[2] == "28,406" and row[6] == "164,217"
    assert row[7] == "not_published 1: Gamma"


def test_bridge_check_fails_when_the_mesh_blocks_fall_short_of_the_census_total():
    mb = pd.DataFrame(
        {
            "sa3_code": ["10001"],
            **{f"lga_code_{y}": ["100"] for y in range(2021, 2026)},
            "poa_code": ["2000"],
            "persons": [900],
        }
    )
    _, failures = check_bridge(mb, census_total=1_000)  # a state's mesh blocks went missing
    assert len(failures) == 1 and "Census" in failures[0]


def test_join_rows_count_the_regions_from_the_boundaries_not_from_the_allocation_names():
    tables = {"a2-sa3-allocation": pd.DataFrame({"sa3_code": ["10001"]})}
    (row,) = join_rows(["10001", "10002"], {"10001": "Alpha"}, tables, [])
    assert row == ["a2-sa3-allocation → regions", "2", "1", "1", "10002"]


def test_a_national_spot_value_that_is_not_a_number_fails():
    nan = spot("AUS", "employed_persons", float("nan"), check="within_0.05pct")
    assert len(check_spot_values([nan], metrics_frame(), employed_total=12_049_397)) == 1


def test_a_spot_value_for_a_metric_the_pipeline_lacks_fails_rather_than_crashing():
    assert len(check_spot_values([spot("10001", "no_such_metric", 1)], metrics_frame(), 0)) == 1


def test_income_cross_check_fails_when_nothing_could_be_compared():
    dbr = pd.DataFrame({"measure": ["INCOME_2"], "sa3_code": ["10001"], "year": [2023], "value": [1.0]})
    income = pd.DataFrame({"sa3_code": ["10002"], "T5.Median ($) 2022-23": [1.0]})
    assert len(check_income(dbr, income, {"10001", "10002"})) == 1


@pytest.mark.parametrize(("value", "text"), [(999.7, "1,000"), (0.0123, "0.0123"), (1234.4, "1,234")])
def test_numbers_never_print_in_exponent_form(value, text):
    from ozciv.audit import _number

    assert _number(value) == text


# --- session 3.1c: sources not keyed by region, place joins and the acceptance checks ---


def test_a_source_not_keyed_by_region_is_profiled_over_all_rows_with_dashes_for_region_columns():
    from ozciv.audit import Profile

    df = pd.DataFrame({"objectid": ["1", "2"], "name": ["A", None]})
    p = profile("b1-operating-mines", df, "objectid", SPATIAL, region_keyed=False)
    assert p == Profile("b1-operating-mines", "objectid", "1 digits", 25.0, 2, None, None, 1, None)
    boundaries = pd.DataFrame({"sa3_code": ["10102"], "has_geometry": [True]})
    census = pd.DataFrame({"sa3_code": ["10102"], "G01.Tot_P_P": [10]})
    text = render(Manifest(()), [p], reconcile(boundaries, census, published=10), [], coverage=pd.DataFrame(
        {"measure": [], "years": [], "regions": []}))  # fmt: skip
    assert "| b1-operating-mines | `objectid` | 1 digits | 2 | — | — | 1 | 25.000% | — |" in text


def test_reasons_name_up_to_20_rows_and_count_them_beyond():
    from ozciv.audit import reasons

    assert reasons([]) == "none"
    assert reasons([("Old A", "Decommissioned"), ("Old B", "Under Construction")]) == (
        "Old A (Decommissioned), Old B (Under Construction)"
    )
    many = [(f"s{i}", "before 1980") for i in range(20)] + [("x", "no wind value")]
    assert reasons(many) == "before 1980 20; no wind value 1"
    assert reasons({"before 1980": 3, "a spur track": 0}) == "before 1980 3"


def place_points(**changes):
    rows = [
        {"id": "mine-1", "kind": "mine", "name": "Pit", "region": "51103", "outside_km": 0.0, "state": "WA"},
        {"id": "mine-2", "kind": "mine", "name": "Christmas Island", "region": "90102", "outside_km": 0.0,
         "state": "IOT"},
    ]  # fmt: skip
    for row in rows:
        row.update(changes.get(row["id"], {}))
    return pd.DataFrame(rows)


def test_the_mines_check_compares_each_mines_state_with_its_regions_except_christmas_island():
    from ozciv.audit import check_mines

    states = pd.Series({"51103": "WA", "90102": "OT", "31201": "QLD"})
    expected = {"count": (1, 3), "regions": {"51103": 1, "31201": 0}, "within": 0}
    counts = pd.DataFrame({"sa3_code": ["51103", "31201", "90102"], "mines": [1, 0, 1]})
    mines = place_points()
    assert check_mines(mines, counts, states, expected) == []
    wrong = place_points(**{"mine-1": {"state": "QLD"}})
    assert check_mines(wrong, counts, states, expected) == ["mines: Pit is in QLD but its region 51103 is in WA"]
    outside = place_points(**{"mine-1": {"outside_km": 1.5}})
    assert "mines: Pit is 1.5 km outside every region" in check_mines(outside, counts, states, expected)
    few = counts.assign(mines=[3, 0, 1])
    assert check_mines(mines, few, states, expected) == ["mines: 51103 has 3, expected 1 within 0"]


def test_within_accepts_a_value_inside_the_tolerance_and_rejects_a_missing_one():
    from ozciv.audit import within

    assert within(5456.5, 5456, pct=5) and within(3, 5, plus=2)
    assert not within(5800, 5456, pct=5)
    assert not within(float("nan"), 0, plus=0)


def test_an_sa2_whose_region_is_not_one_of_the_340_fails_the_agriculture_check():
    from ozciv.audit import unplaced_sa2

    sa2 = pd.DataFrame({"region_code": ["101021007", "197971001"], "region_label": ["Braidwood", "Offshore"]})
    assert unplaced_sa2(sa2, {"10102"}) == ["agriculture: SA2 197971001 Offshore is in no region of the 340"]
    assert unplaced_sa2(sa2.iloc[:1], {"10102"}) == []


# --- session 3.1d: the distribution report (PHASES 3.1d, acceptance) ---


def report_table(columns=None, rows=340):
    from ozciv.report import LEAD_COLUMNS, METRIC_IDS

    columns = columns or [*LEAD_COLUMNS, *(c for m in METRIC_IDS for c in (m, f"flag_{m}"))]
    return pd.DataFrame([["1.0"] * len(columns)] * rows, columns=columns)


def test_the_table_check_wants_340_rows_and_every_metric_with_its_flag():
    from ozciv.audit import check_table

    assert check_table(report_table()) == []
    short = report_table(rows=339)
    assert check_table(short) == ["report: the table has 339 rows and 190 columns, expected 340 and 190"]
    without = report_table().drop(columns=["coastal", "flag_coastal"])
    failures = check_table(without)
    assert "report: the table has 340 rows and 188 columns, expected 340 and 190" in failures
    assert "report: coastal is in the code but not in the table" in failures


def test_the_determinism_check_fails_on_a_changed_rebuild_or_a_number_past_10_digits():
    from ozciv.audit import check_determinism

    table = report_table(rows=2)
    assert check_determinism(table, ("a", "b"), ("a", "b")) == []
    assert check_determinism(table, ("a", "b"), ("a", "c")) == ["report: a second build gives different bytes from the files written"]
    table.loc[1, "density"] = "0.30000000000000004"
    assert check_determinism(table, ("a", "b"), ("a", "b")) == [
        "report: density is written past 10 significant digits (0.30000000000000004)"
    ]


# --- session 3.1e: per-hex hazards and where points are drawn (PHASES 3.1e, acceptance) ---


def test_render_adds_the_hexes_table_after_the_grid_table():
    entry_free = render(
        Manifest(()),
        [],
        reconcile(pd.DataFrame({"sa3_code": ["10102"], "has_geometry": [True]}),
                  pd.DataFrame({"sa3_code": ["10102"], "G01.Tot_P_P": [10]}), published=10),
        [],
        coverage=pd.DataFrame({"measure": [], "years": [], "regions": []}),
        hex_table=[["Land hexes with `cyclones` above 0", "5"]],
    )  # fmt: skip
    assert "### Hexes" in entry_free
    assert "| Land hexes with `cyclones` above 0 | 5 |" in entry_free
    assert entry_free.index("### Grid") < entry_free.index("### Hexes") < entry_free.index("### Go / fallback / cut")


def test_hex_values_are_checked_within_a_tolerance_by_hex_id():
    from ozciv.audit import check_hex_values

    hz = pd.DataFrame({"hex": [1, 2], "cyclones": [19, 3]})
    assert check_hex_values(hz, "cyclones", {1: 18, 2: 5}, plus=2) == []
    assert check_hex_values(hz, "cyclones", {1: 16, 9: 0}, plus=2) == [
        "hexes: cyclones at hex 1 is 19, expected 16 within 2",
        "hexes: cyclones at hex 9 is None, expected 0 within 2",
    ]


def home_grid():
    return {"hexes": {"kind": [0, 0, 1], "region": ["A", "B", ""]}, "inset_regions": ["I"]}


def home_points(**changes):
    rows = {
        "mine-1": {"kind": "mine", "region": "A", "at_sea": False},
        "mine-2": {"kind": "mine", "region": "I", "at_sea": False},
        "reef": {"kind": "wonder", "region": "B", "at_sea": True},
        "rock": {"kind": "wonder", "region": "B", "at_sea": False},
        "far": {"kind": "mine", "region": "", "at_sea": False},
    }
    for pid, change in changes.items():
        rows[pid] = {**rows[pid], **change}
    return pd.DataFrame([{"id": pid, **row} for pid, row in rows.items()])


def home_placed(**changes):
    rows = {
        "mine-1": (0, False, 0),
        "mine-2": (-1, True, None),
        "reef": (2, False, 1),
        "rock": (1, False, 0),
    }
    rows.update(changes)
    return pd.DataFrame(
        [{"id": pid, "hex": h, "inset": i, "cell_kind": k} for pid, (h, i, k) in rows.items()]
    ).astype({"cell_kind": "Int64"})


def test_every_point_must_be_on_its_regions_hex_inset_or_at_sea_off_land():
    from ozciv.audit import check_point_homes

    expected = {"wonders": 2, "at_sea": 1, "inset": ["mine-2"]}
    assert check_point_homes(home_placed(), home_points(), home_grid(), expected) == []
    wrong = home_placed(**{"mine-1": (1, False, 0)})
    assert check_point_homes(wrong, home_points(), home_grid(), expected) == [
        "hexes: mine-1 is on hex 1 of region B, not of its own region A"
    ]
    on_land = home_placed(reef=(1, False, 1))
    assert "hexes: reef is drawn at sea on land hex 1" in check_point_homes(on_land, home_points(), home_grid(), expected)
    not_inset = home_placed(**{"mine-2": (0, False, 0)})
    failures = check_point_homes(not_inset, home_points(), home_grid(), expected)
    assert "hexes: mine-2 is not inset" in failures
    lost = home_placed().iloc[1:]
    failures = check_point_homes(lost, home_points(), home_grid(), expected)
    assert "hexes: 1 points with a region have no row: mine-1" in failures
    assert check_point_homes(home_placed(), home_points(), home_grid(), {**expected, "at_sea": 2}) == [
        "hexes: 2 wonders placed, 1 at sea; expected 2 and 2"
    ]
    # A wonder at sea labelled as on a land hex of its own region still fails.
    labelled_land = home_placed(reef=(1, False, 0))
    assert "hexes: reef is drawn at sea on land hex 1" in check_point_homes(
        labelled_land, home_points(), home_grid(), expected
    )
    # A facility "on a land hex" that is a coast-ring cell fails.
    on_ring = home_placed(**{"mine-1": (2, False, 0)})
    assert check_point_homes(on_ring, home_points(), home_grid(), expected) == [
        "hexes: mine-1 is on hex 2 of region , not of its own region A"
    ]


def test_the_displaced_check_reports_a_missing_hex_rather_than_raising():
    from ozciv.audit import check_displaced

    grid = {"hexes": {"region": ["A", "A"], "displaced": [0, 1]}}
    pm = pd.DataFrame({"sa3_code": ["A"], "cyclones_100km": [4], "black_summer_share": [0.5]})
    failures = check_displaced(pd.DataFrame({"hex": [0], "cyclones": [1], "black_summer": [0.0],
                                             "black_summer_drawn": [0.0]}), grid, pm)  # fmt: skip
    assert "hexes: displaced hex 1 or its region 'A' has no values" in failures


def test_the_sorted_check_wants_hexes_and_ids_in_order_and_unique():
    from ozciv.audit import check_sorted

    assert check_sorted(pd.DataFrame({"hex": [1, 2]}), pd.DataFrame({"id": ["a", "b"]})) == []
    assert check_sorted(pd.DataFrame({"hex": [2, 1]}), pd.DataFrame({"id": ["a", "a"]})) == [
        "hexes: hex_hazards rows are not sorted and unique by hex",
        "hexes: point_hexes rows are not sorted and unique by id",
    ]


def test_the_hex_determinism_check_compares_the_two_builds_hashes():
    from ozciv.audit import check_hex_determinism

    assert check_hex_determinism(("a", "b"), ("a", "b")) == []
    assert check_hex_determinism(("a", "b"), ("a", "c")) == ["hexes: a second build gives different hashes"]


# --- session 3.3a: campuses and the spread units (PHASES 3.3a, acceptance 2, 7 and 8) ---

UNITS = {"spread_unit": {"units": {"zeta": {"op": ">=", "unit": 1.333}, "omega": {"op": "<=", "unit": 0.5}}}}


def test_the_spread_unit_check_passes_when_every_unit_equals_the_frozen_one():
    from ozciv.audit import check_spread_units

    assert check_spread_units({"zeta": 1.333, "omega": 0.5}, UNITS) == []


def test_a_moved_metric_fails_the_spread_unit_check_with_both_numbers():
    """Acceptance 8: the units come from `score.spread_units` on a table whose metric has moved."""
    from ozciv import score
    from ozciv.audit import check_spread_units

    rows = "".join(f"{10001 + k},R{k},NSW,{k * 2 / 3},,{k},\n" for k in range(1, 12))
    table = score.read_table("code,name,state,zeta,flag_zeta,omega,flag_omega\n" + rows)
    failures = check_spread_units(score.spread_units(table, UNITS), UNITS)
    assert len(failures) == 2
    assert "zeta" in failures[0] and "1.333" in failures[0] and "2.667" in failures[0]
    assert "the data moved; the calibration of ADR-0014 must be run again; do not edit the config" in failures[0]
    assert "omega" in failures[1] and "0.5" in failures[1] and "4" in failures[1]


def test_a_unit_that_was_not_recomputed_fails():
    from ozciv.audit import check_spread_units

    assert "omega" in check_spread_units({"zeta": 1.333}, UNITS)[0]


def test_scoring_lines_list_both_units_and_count_badges_and_fallback_badges():
    from ozciv.audit import scoring_lines

    rows = [{"badge": "a", "margin": 1.0}, {"badge": "plain", "margin": None}, {"badge": "plain", "margin": None}]
    lines = scoring_lines({"zeta": 1.333, "omega": 0.4}, UNITS, rows)
    assert "| `zeta` | >= | 1.333 | 1.333 |" in lines
    assert "| `omega` | <= | 0.5 | 0.4 |" in lines
    assert lines[-1] == "1 region holds a badge and 2 a fallback badge."


def test_render_adds_the_scoring_section_after_the_hexes():
    text = render(
        Manifest(()),
        [],
        reconcile(pd.DataFrame({"sa3_code": ["10102"], "has_geometry": [True]}),
                  pd.DataFrame({"sa3_code": ["10102"], "G01.Tot_P_P": [10]}), published=10),
        [],
        coverage=pd.DataFrame({"measure": [], "years": [], "regions": []}),
        scoring=["a scoring line"],
    )  # fmt: skip
    assert text.index("### Hexes") < text.index("### Scoring") < text.index("a scoring line") < text.index("### Go / fallback / cut")


def test_universities_not_counted_are_named_with_their_reason():
    from ozciv.audit import uncounted_universities

    u = pd.DataFrame(
        {
            "name": ["A", "Old", "Older", "Affiliated"],
            "counted": ["yes", "replaced", "replaced", "no_campus"],
        }
    )
    assert uncounted_universities(u) == [
        ("Old", "replaced by Adelaide University"),
        ("Older", "replaced by Adelaide University"),
        ("Affiliated", "no campus of its own"),
    ]


def test_the_campus_check_wants_the_counted_totals():
    from ozciv.audit import check_campuses

    pts = pd.DataFrame(
        {
            "id": ["the-university-of-sydney", "monash-university", "australian-national-university",
                   "the-australian-synchrotron-clayton"],
            "region": ["11703", "21205", "80105", "21205"],
        }
    )  # fmt: skip
    good = pd.DataFrame({"sa3_code": ["11703", "40101", "12602", "21205"], "campuses": [3, 1, 1, 36]})
    assert check_campuses(pts, good) == []
    bad = good.assign(campuses=[4, 3, 1, 36])
    failures = check_campuses(pts, bad)
    assert any("44" in f for f in failures)
    assert any("40101" in f and "3" in f for f in failures)
    assert any("11703" in f and "4" in f for f in failures)
