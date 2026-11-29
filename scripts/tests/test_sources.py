"""The Tier A source declarations (PLAN §6.1). No network: these check what each source asks for."""

from urllib.parse import urlparse

import pytest

from ozciv.sources import SOURCES

TIER_A = {
    "a1-sa3-boundaries",
    "a2-sa3-allocation",
    "a3-mesh-blocks",
    "a4-census-gcp",
    "a5-census-wpp",
    "a6-data-by-region",
    "a7-regional-population",
    "a8-personal-income",
}


def test_every_tier_a_source_is_registered():
    assert TIER_A <= set(SOURCES)


@pytest.mark.parametrize("source_id", sorted(TIER_A))
def test_source_declares_its_terms_and_https_downloads(source_id):
    source = SOURCES[source_id]()
    assert source.id == source_id
    assert source.publisher and source.reference_period
    assert source.licence == "CC BY 4.0"
    downloads = source.downloads()
    assert downloads
    names = [d.filename for d in downloads]
    assert len(names) == len(set(names))
    for d in downloads:
        assert urlparse(d.url).scheme == "https"
        assert not d.manual


def test_data_by_region_asks_for_csv_and_every_planned_measure():
    [download] = SOURCES["a6-data-by-region"]().downloads()
    assert ("accept", "application/vnd.sdmx.data+csv") in download.headers
    for measure in [
        "ERP_P_20",
        "INCOME_2",
        "CABEE_5",
        "HOUSES_2",
        "HOUSES_3",
        "BUILDING_4",
        "SOLAR_7",
        "STRESS_17",
        "RENT_4",
    ]:
        assert measure in download.url
    assert download.url.endswith(".SA3..A")


def test_mesh_block_source_covers_every_lga_edition_postcodes_and_counts():
    names = {d.filename for d in SOURCES["a3-mesh-blocks"]().downloads()}
    assert {f"LGA_{y}_AUST.xlsx" for y in range(2021, 2026)} <= names
    assert {"MB_2021_AUST.xlsx", "POA_2021_AUST.xlsx", "mesh_block_counts_2021.xlsx"} <= names


# --- Tier B sources (PHASES 3.1c, ruling 1) ---

TIER_B = {
    "b1-operating-mines": "objectid",
    "b2-power-stations": "objectid",
    "b6-cyclone-tracks": "SID",
    "b7-disaster-declarations": "agrn",
    "b8-fire-extent-2019-20": "FID",
    "b10-agricultural-value": "region_code",
}


@pytest.mark.parametrize("source_id", sorted(TIER_B))
def test_tier_b_sources_are_registered_not_keyed_by_region_and_fetch_over_https(source_id):
    cls = SOURCES[source_id]
    source = cls()
    assert source.id == source_id
    assert source.key == TIER_B[source_id]
    assert cls.region_keyed is False
    assert source.publisher and source.reference_period and source.licence
    downloads = source.downloads()
    assert downloads
    for d in downloads:
        assert urlparse(d.url).scheme == "https"
        assert not d.manual


def test_tier_a_sources_stay_keyed_by_region():
    assert all(SOURCES[s].region_keyed for s in TIER_A)


def test_the_declarations_csv_is_found_through_its_data_gov_au_package():
    [download] = SOURCES["b7-disaster-declarations"]().downloads()
    assert download.ckan_package == "drfa-activation-history-by-lga"
    assert download.url == (
        "https://data.gov.au/data/api/3/action/package_show?id=drfa-activation-history-by-lga"
    )


def test_cyclone_tracks_read_both_basins():
    names = {d.filename for d in SOURCES["b6-cyclone-tracks"]().downloads()}
    assert names == {"IBTrACS.SP.list.v04r01.lines.zip", "IBTrACS.SI.list.v04r01.lines.zip"}


def test_power_stations_and_fire_extent_ask_for_the_ruled_queries():
    [power] = SOURCES["b2-power-stations"]().downloads()
    assert power.url == (
        "https://services.ga.gov.au/gis/rest/services/Electricity_Infrastructure/MapServer/1/query"
        "?where=1=1&outFields=*&outSR=4326&f=geojson"
    )
    [fire] = SOURCES["b8-fire-extent-2019-20"]().downloads()
    assert "NIAFED_v20200623/FeatureServer/0/query" in fire.url
    assert "maxAllowableOffset=0.01" in fire.url and "outSR=4326" in fire.url
