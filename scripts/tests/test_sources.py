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
