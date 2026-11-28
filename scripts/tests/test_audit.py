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
