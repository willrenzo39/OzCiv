"""Tier A parsers, against tiny files laid out like the real ones (seen 2026-11-28)."""

import zipfile

import geopandas as gpd
import openpyxl
import pandas as pd
import pytest
from shapely.geometry import box

from ozciv.sources import SOURCES


def raw(tmp_path, source_id):
    d = tmp_path / source_id
    d.mkdir(parents=True, exist_ok=True)
    return d


def write_sheet(path, sheets):
    """sheets: {name: [row, ...]}; rows are lists of cell values."""
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    for name, rows in sheets.items():
        ws = wb.create_sheet(name)
        for r in rows:
            ws.append(r)
    wb.save(path)


def parse(source_id, tmp_path):
    return SOURCES[source_id]().parse(tmp_path / source_id)


# --- A1 boundaries ---


def test_boundaries_keep_codes_as_text_and_mark_rows_without_geometry(tmp_path):
    d = raw(tmp_path, "a1-sa3-boundaries")
    gdf = gpd.GeoDataFrame(
        {
            "SA3_CODE21": ["10102", "19797"],
            "SA3_NAME21": ["Queanbeyan", "Migratory - Offshore - Shipping (NSW)"],
            "STE_NAME21": ["New South Wales", "New South Wales"],
            "AREASQKM21": [100.5, None],
        },
        geometry=[box(149, -36, 150, -35), None],
        crs="EPSG:7844",
    )
    shp_dir = tmp_path / "shp"
    shp_dir.mkdir()
    gdf.to_file(shp_dir / "SA3_2021_AUST_GDA2020.shp")
    with zipfile.ZipFile(d / "SA3_2021_AUST_SHP_GDA2020.zip", "w") as z:
        for f in shp_dir.iterdir():
            z.write(f, f.name)

    out = parse("a1-sa3-boundaries", tmp_path)

    assert list(out["sa3_code"]) == ["10102", "19797"]
    assert list(out["has_geometry"]) == [True, False]
    assert out.crs.to_epsg() == 7844


# --- A2 allocation ---


def test_allocation_reads_every_code_as_text(tmp_path):
    d = raw(tmp_path, "a2-sa3-allocation")
    header = ["SA3_CODE_2021", "SA3_NAME_2021", "STATE_NAME_2021", "AREA_ALBERS_SQKM"]
    write_sheet(
        d / "SA3_2021_AUST.xlsx",
        {"SA3_2021_AUST": [header, ["10102", "Queanbeyan", "New South Wales", 1.5]]},
    )
    out = parse("a2-sa3-allocation", tmp_path)
    assert out.loc[0, "sa3_code"] == "10102"
    assert out.loc[0, "SA3_NAME_2021"] == "Queanbeyan"


# --- A3 mesh blocks ---


def test_mesh_blocks_join_allocations_and_census_counts_on_mesh_block_code(tmp_path):
    d = raw(tmp_path, "a3-mesh-blocks")
    write_sheet(
        d / "MB_2021_AUST.xlsx",
        {
            "MB_2021_AUST": [
                ["MB_CODE_2021", "MB_CATEGORY_2021", "SA2_CODE_2021", "SA3_CODE_2021"],
                ["10000010000", "Residential", "109011172", "10901"],
                ["10000021000", "Commercial", "109011176", "10901"],
            ]
        },
    )
    for year in range(2021, 2026):
        rows = [["MB_CODE_2021", f"LGA_CODE_{year}", f"LGA_NAME_{year}"], ["10000010000", "10050", "Albury"]]
        if year < 2024:  # later editions drop some mesh blocks (seen: 10000240000)
            rows.append(["10000021000", "10050", "Albury"])
        write_sheet(d / f"LGA_{year}_AUST.xlsx", {f"LGA_{year}_AUST": rows})
    write_sheet(
        d / "POA_2021_AUST.xlsx",
        {"POA_2021_AUST": [["MB_CODE_2021", "POA_CODE_2021"], ["10000010000", "0800"], ["10000021000", "2640"]]},
    )
    title = [[None], ["=Contents!A2"], ["=Contents!A3"], [None], [None], ["Table 1. New South Wales (part 1)"], [None]]
    cols = ["MB_CODE_2021", "MB_CATEGORY_NAME_2021", "AREA_ALBERS_SQKM", "Dwelling", "Person", "State"]
    write_sheet(
        d / "mesh_block_counts_2021.xlsx",
        {
            "Contents": [["Contents"]],
            "Table 1": [*title, cols, ["10000010000", "Residential", 0.02, 44, 63, 1]],
            "Table 1.1": [
                *title,
                cols,
                ["10000021000", "Commercial", 0.08, 0, 0, 1],
                ["10000009499", "NOUSUALRESIDENCE", None, None, 11371, 1],  # real: one per state
            ],
            "Explanatory Notes": [["notes"]],
        },
    )

    out = parse("a3-mesh-blocks", tmp_path).set_index("mb_code")

    assert out.loc["10000010000", "sa3_code"] == "10901"
    assert out.loc["10000010000", "poa_code"] == "0800"
    assert out.loc["10000010000", "persons"] == 63
    assert out.loc["10000021000", "lga_code_2023"] == "10050"
    assert pd.isna(out.loc["10000021000", "lga_code_2025"])


def test_mesh_block_counts_keep_the_no_usual_address_rows_with_no_dwelling_count(tmp_path):
    test_mesh_blocks_join_allocations_and_census_counts_on_mesh_block_code(tmp_path)
    from ozciv.sources.a3_mesh_blocks import _counts

    counts = _counts(tmp_path / "a3-mesh-blocks").set_index("mb_code")
    assert counts.loc["10000009499", "persons"] == 11371
    assert pd.isna(counts.loc["10000009499", "dwellings"])


# --- A4 and A5 Census packs ---


def census_zip(path, folder, tables, code_col):
    with zipfile.ZipFile(path, "w") as z:
        z.writestr("Metadata/readme.txt", "x")
        for name, body in tables.items():
            z.writestr(f"{folder}/{name}", f"{code_col},{body}")


def test_census_gcp_prefixes_columns_with_their_table_and_keeps_every_code(tmp_path):
    from ozciv.sources.a4_census_gcp import TABLES

    d = raw(tmp_path, "a4-census-gcp")
    tables = {f"2021Census_{t}_AUST_SA3.csv": "Tot_P_P\n10102,1\n19797,1\n" for t in TABLES}
    tables |= {
        "2021Census_G01_AUST_SA3.csv": "Tot_P_P\n10102,100\n19797,7\n",
        "2021Census_G02_AUST_SA3.csv": "Median_age_persons\n10102,38\n19797,0\n",
        "2021Census_G54A_AUST_SA3.csv": "Tot_P_P\n10102,50\n19797,1\n",
    }
    census_zip(
        d / "2021_GCP_SA3_for_AUS_short-header.zip",
        "2021 Census GCP Statistical Area 3 for AUS",
        tables,
        "SA3_CODE_2021",
    )
    out = parse("a4-census-gcp", tmp_path).set_index("sa3_code")
    assert out.loc["10102", "G01.Tot_P_P"] == 100
    assert out.loc["19797", "G01.Tot_P_P"] == 7
    assert out.loc["10102", "G54A.Tot_P_P"] == 50
    assert out.loc["10102", "G02.Median_age_persons"] == 38


def test_census_wpp_reads_place_of_work_codes(tmp_path):
    d = raw(tmp_path, "a5-census-wpp")
    census_zip(
        d / "2021_WPP_SA3_for_AUS_short-header.zip",
        "2021 Census WPP Statistical Area 3 for AUS",
        {
            "2021Census_W09A_AUST_POW_SA3.csv": "AgFF_Tot_P\n10102,12\n",
            "2021Census_W09B_AUST_POW_SA3.csv": "Tot_P\n10102,900\n",
        },
        "POW_SA3_CODE_2021",
    )
    out = parse("a5-census-wpp", tmp_path).set_index("sa3_code")
    assert out.loc["10102", "W09A.AgFF_Tot_P"] == 12
    assert out.loc["10102", "W09B.Tot_P"] == 900


# --- A6 Data by Region ---


def test_data_by_region_is_long_with_text_codes(tmp_path):
    d = raw(tmp_path, "a6-data-by-region")
    (d / "data_by_region_sa3.csv").write_text(
        "DATAFLOW,MEASURE,REGIONTYPE,ASGS_2021,FREQUENCY,TIME_PERIOD,OBS_VALUE,UNIT_MEASURE,UNIT_MULT,OBS_STATUS,OBS_COMMENT\n"
        "ABS:ABS_REGIONAL_ASGS2021(1.7.0),SOLAR_7,SA3,10401,A,2022,771,NUM,,,\n"
        "ABS:ABS_REGIONAL_ASGS2021(1.7.0),RENT_4,SA3,80101,A,2021,412.5,AUD,,,\n",
        encoding="utf-8",
    )
    out = parse("a6-data-by-region", tmp_path)
    assert list(out.columns) == ["measure", "sa3_code", "year", "value"]
    assert out.loc[1].to_dict() == {"measure": "RENT_4", "sa3_code": "80101", "year": 2021, "value": 412.5}


# --- A7 Regional population ---


def test_regional_population_reads_the_sa3_table_with_a_column_per_year(tmp_path):
    d = raw(tmp_path, "a7-regional-population")
    write_sheet(
        d / "32180DS0003_2001-25.xlsx",
        {
            "Contents": [["x"]],
            "Table 1": [["SA2 table"]],
            "Table 2": [
                ["This tab has one table..."],
                ["Table 2. Estimated resident population, Statistical Areas Level 3, Australia"],
                ["=Contents!A3"],
                [None, None, None, None, None, None, None, None, "ERP at 30 June (a)"],
                [None, None, None, None, None, None, None, None, 2024, 2025],
                ["S/T code", "S/T name", "GCCSA code", "GCCSA name", "SA4 code", "SA4 name", "SA3 code", "SA3 name", "no.", "no."],
                [1, "New South Wales", "1RNSW", "Rest of NSW", 101, "Capital Region", 10102, "Queanbeyan", 63000, 64000],
                [9, "Other Territories", "9OTER", "Other Territories", 901, "Other Territories", 90104, "Jervis Bay", "..", 400],
                [None, None, None, None, None, None, None, None, None, None],
                ["(a) Footnote"],
            ],
        },
    )
    out = parse("a7-regional-population", tmp_path)
    assert len(out) == 2
    assert pd.isna(out.iloc[1]["erp_2024"])  # ".." means not available
    row = out.iloc[0]
    assert row["sa3_code"] == "10102"
    assert row["erp_2025"] == 64000
    assert row["sa3_name"] == "Queanbeyan"


def test_regional_population_reads_table_1_one_row_per_sa2(tmp_path):
    from ozciv.sources.a7_regional_population import sa2_rows

    d = raw(tmp_path, "a7-regional-population")
    head = ["S/T code", "S/T name", "GCCSA code", "GCCSA name", "SA4 code", "SA4 name", "SA3 code", "SA3 name"]
    write_sheet(
        d / "32180DS0003_2001-25.xlsx",
        {
            "Contents": [["x"]],
            "Table 1": [
                ["This tab has one table..."],
                ["Table 1. Estimated resident population, Statistical Areas Level 2, Australia"],
                ["Regional population, 2024–25"],
                [None] * 10 + ["ERP at 30 June (a)"],
                [None] * 10 + [2024, 2025],
                [*head, "SA2 code", "SA2 name", "no.", "no."],
                [1, "New South Wales", "1RNSW", "Rest of NSW", 101, "Capital Region", 10102, "Queanbeyan", 101021007, "Braidwood", 4480, 4494],
                [9, "Other Territories", "9OTER", "Other Territories", 901, "OT", 90104, "Norfolk Island", 901041004, "Norfolk Island", "..", 2193],
                [None] * 9 + ["Total Australia", 4480, 6687],
                ["Footnotes"],
            ],
            "Table 2": [["SA3 table"]],
        },
    )
    out = sa2_rows(d)
    assert list(out["sa2_code"]) == ["101021007", "901041004"]
    assert list(out["sa3_code"]) == ["10102", "90104"]
    assert list(out["sa2_name"]) == ["Braidwood", "Norfolk Island"]
    assert list(out["erp_2025"]) == [4494, 2193]
    assert pd.isna(out.iloc[1]["erp_2024"])


# --- A8 Personal income ---


def income_book(path, table, sheet_prefix):
    rows = [
        ["            Australian Bureau of Statistics"],
        ["=Contents!A9"],
        ["Released at 11.30am (Canberra time) 27 November 2026"],
        [None, None, "Earners (persons)", None, "Median income ($)"],
        ["SA3", "SA3 NAME", "2022-23", "2023-24", "2023-24"],
        ["Australia ", None, "15,913,540", "16,005,361", "55,000"],
        ["New South Wales", None, "5,035,692", "5,018,669", "56,000"],
        [10102, "Queanbeyan", "42,840", "44,049", "71,234"],
        ["np row", None, None, None, None],
    ]
    write_sheet(path, {"Contents": [["x"]], f"{sheet_prefix}.3": rows})


def test_personal_income_keeps_sa3_rows_and_reads_text_numbers(tmp_path):
    d = raw(tmp_path, "a8-personal-income")
    income_book(d / "table1_total_income_by_geography.xlsx", 1, "Table 1")
    income_book(d / "table5_employee_income_by_geography.xlsx", 5, "Table 5")
    out = parse("a8-personal-income", tmp_path).set_index("sa3_code")
    assert list(out.index) == ["10102"]
    assert out.loc["10102", "T1.Earners (persons) 2023-24"] == 44049
    assert out.loc["10102", "T5.Median income ($) 2023-24"] == 71234


@pytest.mark.parametrize("source_id", sorted(s for s in SOURCES if SOURCES[s].region_keyed))
def test_every_region_keyed_source_names_its_key_column(source_id):
    assert SOURCES[source_id].key in {"sa3_code", "mb_code"}


def test_data_by_region_refuses_a_unit_multiplier_or_status_flag_it_would_drop(tmp_path):
    d = raw(tmp_path, "a6-data-by-region")
    (d / "data_by_region_sa3.csv").write_text(
        "DATAFLOW,MEASURE,REGIONTYPE,ASGS_2021,FREQUENCY,TIME_PERIOD,OBS_VALUE,UNIT_MEASURE,UNIT_MULT,OBS_STATUS,OBS_COMMENT\n"
        "ABS:ABS_REGIONAL_ASGS2021(1.7.0),HOUSES_3,SA3,10401,A,2022,771,AUD,3,p,\n",
        encoding="utf-8",
    )
    with pytest.raises(ValueError, match="UNIT_MULT|OBS_STATUS"):
        parse("a6-data-by-region", tmp_path)


def test_mesh_blocks_refuse_a_duplicated_mesh_block(tmp_path):
    test_mesh_blocks_join_allocations_and_census_counts_on_mesh_block_code(tmp_path)
    d = tmp_path / "a3-mesh-blocks"
    write_sheet(
        d / "POA_2021_AUST.xlsx",
        {"POA_2021_AUST": [["MB_CODE_2021", "POA_CODE_2021"], ["10000010000", "0800"], ["10000010000", "0801"]]},
    )
    with pytest.raises(pd.errors.MergeError):
        parse("a3-mesh-blocks", tmp_path)


def test_a_missing_census_table_is_named_in_the_error(tmp_path):
    d = raw(tmp_path, "a5-census-wpp")
    census_zip(
        d / "2021_WPP_SA3_for_AUS_short-header.zip",
        "2021 Census WPP Statistical Area 3 for AUS",
        {"2021Census_W09A_AUST_POW_SA3.csv": "AgFF_Tot_P\n10102,12\n"},
        "POW_SA3_CODE_2021",
    )
    with pytest.raises(KeyError, match="W09B"):
        parse("a5-census-wpp", tmp_path)


# --- Tier B (PHASES 3.1c), laid out like the files fetched on 2026-11-29 ---


def write_geojson(path, gdf):
    gdf.to_file(path, driver="GeoJSON")


def test_mines_keep_the_ruled_fields_with_the_object_id_as_text(tmp_path):
    from shapely.geometry import Point

    d = raw(tmp_path, "b1-operating-mines")
    gdf = gpd.GeoDataFrame(
        {"objectid": [520], "name": ["Anthill"], "state": ["QLD"], "status": ["Operating mine"],
         "commodity_group": ["Base metals - Cu (Zn, Pb, Mo, Ag, Au)"], "extra": [1]},
        geometry=[Point(140.1, -20.2)], crs="EPSG:4326",
    )  # fmt: skip
    write_geojson(d / "operating_mines.geojson", gdf)
    out = parse("b1-operating-mines", tmp_path)
    assert out.loc[0, "objectid"] == "520"
    assert list(out.columns) == ["objectid", "name", "state", "status", "commodity_group", "geometry"]
    assert out.crs.to_epsg() == 4326


def test_power_stations_refuse_a_file_missing_a_ruled_field(tmp_path):
    from shapely.geometry import Point

    d = raw(tmp_path, "b2-power-stations")
    gdf = gpd.GeoDataFrame({"objectid": [12], "feature_name": ["Gangarri"]}, geometry=[Point(150, -27)], crs="EPSG:4326")
    write_geojson(d / "power_stations.geojson", gdf)
    with pytest.raises(ValueError, match="status"):
        parse("b2-power-stations", tmp_path)


def test_cyclone_tracks_read_both_files_and_mark_which_basin(tmp_path):
    from shapely.geometry import LineString

    d = raw(tmp_path, "b6-cyclone-tracks")
    for basin, sid in (("SP", "2000001S10150"), ("SI", "2000002S12110")):
        gdf = gpd.GeoDataFrame(
            {"SID": [sid], "ISO_TIME": ["2000-01-01 00:00:00"], "TRACK_TYPE": ["main"], "BOM_WIND": [45.0],
             "WMO_WIND": [None], "USA_WIND": [50.0], "SEASON": [2000]},
            geometry=[LineString([(150, -10), (150.5, -10.5)])], crs="EPSG:4326",
        )  # fmt: skip
        shp = tmp_path / basin
        shp.mkdir()
        gdf.to_file(shp / f"IBTrACS.{basin}.list.v04r01.lines.shp")
        with zipfile.ZipFile(d / f"IBTrACS.{basin}.list.v04r01.lines.zip", "w") as z:
            for f in shp.iterdir():
                z.write(f, f.name)
    out = parse("b6-cyclone-tracks", tmp_path)
    assert list(out["file"]) == ["SP", "SI"]
    assert out.loc[0, "BOM_WIND"] == 45.0 and pd.isna(out.loc[0, "WMO_WIND"])
    assert "SEASON" not in out.columns


def test_declarations_keep_codes_and_empty_hazards_as_text(tmp_path):
    d = raw(tmp_path, "b7-disaster-declarations")
    (d / "drfa_activation_history_by_lga.csv").write_text(
        "Location_Name,Location_Type,Location_code,STATE,agrn,hazard_type,disaster_start_date\n"
        "Albury,LGA,10050,New South Wales,1001,Flood,2022-01-05\n"
        "Darwin,LGA,07310,Northern Territory,1002,,2022-02-01\n",
        encoding="utf-8",
    )
    out = parse("b7-disaster-declarations", tmp_path)
    assert out["Location_code"].tolist() == ["10050", "07310"]
    assert out["hazard_type"].tolist() == ["Flood", ""]


def test_fire_extent_is_read_whole(tmp_path):
    d = raw(tmp_path, "b8-fire-extent-2019-20")
    gdf = gpd.GeoDataFrame({"FID": [1], "Id": [0]}, geometry=[box(150, -35, 151, -34)], crs="EPSG:4326")
    write_geojson(d / "niafed_2019_20.geojson", gdf)
    out = parse("b8-fire-extent-2019-20", tmp_path)
    assert len(out) == 1 and out.loc[0, "FID"] == "1"


def test_agricultural_value_reads_table_1_below_its_title_rows(tmp_path):
    d = raw(tmp_path, "b10-agricultural-value")
    title = [["Australian Bureau of Statistics"], ["VACPDCASGS202021"], [], [], ["Table 1: ..."], []]
    header = ["Region code", "Region label", "Commodity code", "Commodity description", "Gross value ($) ",
              "Gross value - Relative Standard Errors (Percent) ", "Local value ($)",
              "Local value - Relative Standard Errors (Percent) "]  # fmt: skip
    body = [
        [0, "Australia", 9019959, "Total agriculture", 70856911397, None, 1, None],
        [101021007, "Braidwood", 9019959, "Total agriculture", 1234.5, 12.1, 1000, None],
        [101021008, "Karabar", 9019959, "Total agriculture", "np", None, "np", None],
        ["np not available for publication but included in totals where applicable", None],
        ["© Commonwealth of Australia 2022"],
    ]
    write_sheet(d / "VACPDCASGS202021.xlsx", {"Contents": [["x"]], "Table 1": [*title, header, *body]})
    out = parse("b10-agricultural-value", tmp_path)
    assert out["region_code"].tolist() == ["0", "101021007", "101021008"]
    assert out["commodity"].tolist() == ["Total agriculture"] * 3
    assert out.loc[1, "gross_value"] == 1234.5
    assert pd.isna(out.loc[2, "gross_value"])
    assert out["withheld"].tolist() == [False, False, True]
