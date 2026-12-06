"""The export module's Receipts functions, on made-up inputs (PHASES 3.3d, acceptance 5, 8 and 9).

The checks on the committed `sources.v1.json` are in `test_site_files.py`.
"""

import copy

import jsonschema
import pandas as pd
import pytest

from ozciv import export

DAY_MS = 86_400_000


def _entry(sid: str, file: str, **over) -> dict:
    e = {
        "source_id": sid,
        "file": f"{sid}/{file}",
        "url": f"https://example.org/{file}",
        "bytes": 10,
        "sha256": "0" * 64,
        "licence": "CC BY 4.0",
        "publisher": "Pub",
        "reference_period": "2021",
        "retrieved": "2026-11-28",
        "method": "script",
    }
    return e | over


def _receipt(rid: str, **over) -> dict:
    row = {"id": rid, "title": f"Title {rid}", "url": f"https://example.org/{rid}", "credit": f"Credit {rid}",
           "notes": "One. | Two.", "publisher": "", "licence": "", "period": ""}  # fmt: skip
    return row | over


CURATED = {
    "b3-universities": "universities",
    "b4-research-facilities": "research_facilities",
    "b5-wonders": "wonders",
}


def _stations(dates_ms, status=None) -> pd.DataFrame:
    status = status or ["Operational"] * len(dates_ms)
    return pd.DataFrame({"status": status, "attribute_source_date": dates_ms})


def _inputs():
    manifest = {
        "schema": 1,
        "entries": [
            _entry("a1-x", "b.zip", retrieved="2026-11-27"),
            _entry("a1-x", "a.zip", retrieved="2026-11-28"),
            _entry("b2-power-stations", "p.geojson", method="manual"),
        ],
    }
    curated_rows = [
        _receipt(rid, publisher="OzCiv", licence="Coordinates: CC0 (Wikidata)", period="November 2026") for rid in CURATED
    ]
    receipts = pd.DataFrame([_receipt("a1-x"), _receipt("b2-power-stations"), *curated_rows])
    tables = {
        "b2-power-stations": _stations([0, 365 * DAY_MS]),
        "universities": pd.DataFrame({"id": ["u1", "u2"], "read_on": ["2026-11-01", "2026-11-29"]}),
        "research_facilities": pd.DataFrame({"id": ["r1"], "read_on": ["2026-10-02"]}),
        "wonders": pd.DataFrame({"id": ["w1", "w2", "w3"], "read_on": ["2026-11-29"] * 3}),
    }
    national = {"metrics": [{"id": "m", "sourceIds": ["a1-x", "b3-universities"]}]}
    return manifest, receipts, tables, national


def _doc(manifest=None, receipts=None, tables=None, national=None) -> dict:
    m, r, t, n = _inputs()
    return export.sources_doc(manifest or m, r if receipts is None else receipts, tables or t, national or n)


# --- the power stations' dates (ruling 4) ---


def test_station_dates_reads_milliseconds_and_keeps_only_operational_stations():
    # 2004-06-01 and 2026-03-27 as milliseconds since 1970; a retired station in 1990 is ignored.
    stations = _stations([1_086_048_000_000, 1_774_569_600_000, 631_152_000_000], ["Operational", "Operational", "Retired"])
    assert export.station_dates(stations) == "Station records are dated from June 2004 to March 2026."


def test_station_dates_raises_when_no_operational_station_has_a_date():
    with pytest.raises(ValueError):
        export.station_dates(_stations([None], ["Operational"]))


# --- the document (rulings 1 to 3) ---


def test_one_row_per_source_sorted_by_id():
    doc = _doc()
    assert doc["version"] == 1
    assert [s["id"] for s in doc["sources"]] == [
        "a1-x", "b2-power-stations", "b3-universities", "b4-research-facilities", "b5-wonders",
    ]  # fmt: skip
    assert [s["kind"] for s in doc["sources"]] == ["dataset", "dataset", "curated", "curated", "curated"]


def test_a_dataset_takes_the_manifests_fields_and_files():
    a1 = _doc()["sources"][0]
    assert (a1["publisher"], a1["licence"], a1["period"]) == ("Pub", "CC BY 4.0", "2021")
    assert a1["retrieved"] == "2026-11-28"  # the latest of its entries
    assert a1["method"] == "script"
    assert [f["name"] for f in a1["files"]] == ["a.zip", "b.zip"]  # sorted by file, folder dropped
    assert a1["files"][0] == {"name": "a.zip", "url": "https://example.org/a.zip", "bytes": 10, "sha256": "0" * 64}
    assert "rows" not in a1
    assert (a1["title"], a1["url"], a1["credit"]) == ("Title a1-x", "https://example.org/a1-x", "Credit a1-x")
    assert a1["notes"] == ["One.", "Two."]


def test_a_manual_entry_makes_the_method_manual():
    assert _doc()["sources"][1]["method"] == "manual"


def test_the_power_stations_get_their_dates_as_the_last_note():
    b2 = _doc()["sources"][1]
    assert b2["notes"] == ["One.", "Two.", "Station records are dated from January 1970 to January 1971."]


def test_6_3a_3_row_2_the_cyclone_source_takes_the_metrics_period():
    # PHASES 6.3a-3, ruling 6: the period of `b6-cyclone-tracks` is `places.cyclone_period`, read
    # from the data (newest fix here in March 2024), not the manifest's words.
    manifest, receipts, tables, national = _inputs()
    manifest["entries"].append(_entry("b6-cyclone-tracks", "t.csv", reference_period="1980 to the newest fix in the files"))
    receipts = pd.concat([receipts, pd.DataFrame([_receipt("b6-cyclone-tracks")])], ignore_index=True)
    tables["b6-cyclone-tracks"] = pd.DataFrame({"ISO_TIME": ["1999-01-01 00:00:00", "2024-03-15 06:00:00"]})
    by_id = {s["id"]: s for s in export.sources_doc(manifest, receipts, tables, national)["sources"]}
    assert by_id["b6-cyclone-tracks"]["period"] == "January 1980 to March 2024"
    assert by_id["a1-x"]["period"] == "2021"  # every other dataset keeps the manifest's


def test_a_curated_list():
    by_id = {s["id"]: s for s in _doc()["sources"]}
    u = by_id["b3-universities"]
    assert (u["publisher"], u["licence"], u["period"]) == ("OzCiv", "Coordinates: CC0 (Wikidata)", "November 2026")
    assert (u["method"], u["files"], u["rows"], u["retrieved"]) == ("curated", [], 2, "2026-11-29")
    assert by_id["b4-research-facilities"]["rows"] == 1
    assert by_id["b4-research-facilities"]["retrieved"] == "2026-10-02"
    assert by_id["b5-wonders"]["rows"] == 3


def test_a_source_whose_entries_disagree_on_the_licence_stops():
    m, *_ = _inputs()
    m["entries"][0]["licence"] = "CC BY 3.0 AU"
    with pytest.raises(ValueError, match="a1-x"):
        _doc(manifest=m)


# --- the three stops (ruling 5, acceptance 8) ---


def test_a_manifest_source_with_no_row_stops():
    m, *_ = _inputs()
    m["entries"].append(_entry("a9-new", "n.csv"))
    with pytest.raises(ValueError, match="a9-new"):
        _doc(manifest=m)


def test_a_b9_source_with_no_row_stops():
    # 3.3e: ruling 5 of 3.3d no longer skips the terrain sources.
    m, *_ = _inputs()
    m["entries"].append(_entry("b9-koppen", "k.zip"))
    with pytest.raises(ValueError, match="b9-koppen"):
        _doc(manifest=m)
    assert not hasattr(export, "SKIPPED_PREFIX")


def test_a_dataset_row_with_no_manifest_entry_stops():
    _, r, _, _ = _inputs()
    r = pd.concat([r, pd.DataFrame([_receipt("a8-gone")])], ignore_index=True)
    with pytest.raises(ValueError, match="a8-gone"):
        _doc(receipts=r)


def test_an_unknown_source_id_in_a_metric_stops():
    n = {"metrics": [{"id": "m", "sourceIds": ["a1-x", "a4-misspelt"]}]}
    with pytest.raises(ValueError, match="a4-misspelt"):
        _doc(national=n)


def test_read_receipts_checks_its_columns(tmp_path):
    path = tmp_path / "receipts.csv"
    path.write_text("id,title,url,credit,notes,publisher,licence\n", encoding="utf-8")
    with pytest.raises(ValueError, match="columns"):
        export.read_receipts(path)


def test_read_receipts_refuses_a_repeated_id(tmp_path):
    path = tmp_path / "receipts.csv"
    path.write_text(
        "id,title,url,credit,notes,publisher,licence,period\na,t,u,c,n,,,\na,t,u,c,n,,,\n", encoding="utf-8"
    )
    with pytest.raises(ValueError, match="repeated"):
        export.read_receipts(path)


# --- the schema (acceptance 9) ---


def test_the_made_up_document_validates():
    export.validate("sources", _doc())


@pytest.mark.parametrize(
    "spoil",
    [
        lambda d: d["sources"][0].update(extra=1),
        lambda d: d.update(extra=1),
        lambda d: d["sources"][0]["files"][0].update(extra=1),
        lambda d: d["sources"][0].pop("credit"),
        lambda d: d["sources"][0].update(method="emailed"),
        lambda d: d["sources"][0].update(kind="other"),
        lambda d: d["sources"][0].update(rows=3),
        lambda d: d["sources"][2].pop("rows"),
        lambda d: d["sources"][2]["files"].append({"name": "x", "url": "https://x", "bytes": 1, "sha256": "0" * 64}),
    ],
    ids=["extra key in a row", "extra key at the top", "extra key in a file", "no credit", "method", "kind",
         "rows on a dataset", "no rows on a curated list", "files on a curated list"],  # fmt: skip
)
def test_the_schema_refuses(spoil):
    doc = copy.deepcopy(_doc())
    spoil(doc)
    with pytest.raises(jsonschema.ValidationError):
        export.validate("sources", doc)


def test_read_receipts_refuses_a_dataset_row_with_a_licence(tmp_path):
    path = tmp_path / "receipts.csv"
    path.write_text("id,title,url,credit,notes,publisher,licence,period\na1-x,t,u,c,n,,CC BY 4.0,\n", encoding="utf-8")
    with pytest.raises(ValueError, match="a1-x"):
        export.read_receipts(path)


def test_the_real_receipts_csv_reads():
    assert len(export.read_receipts()) == 20  # 3.3e adds the three terrain rows


def test_build_reports_a_raw_file_it_cannot_read(tmp_path, monkeypatch):
    def fail(_raw):
        raise OSError("no a7 folder")

    monkeypatch.setattr(export, "load", fail)
    failures = export.build(tmp_path, tmp_path / "out")
    assert failures == ["reading the raw files failed: no a7 folder"]
    assert not (tmp_path / "out").exists()


def test_a_missing_key_is_named_as_such():
    assert export._failure(KeyError("publisher")) == "missing key 'publisher'"
