"""Curated lists (PHASES 3.1b, rulings 1, 3 to 6 and 9).

The loader tests use made-up files in a temporary folder. The acceptance tests read the committed
lists in `data/curated/`, which every clone has.
"""

from pathlib import Path

import pandas as pd
import pytest

from ozciv import curated

WONDERS = {
    "Great Barrier Reef": ("natural", "QLD"),
    "Uluru": ("natural", "NT"),
    "Kata Tjuta": ("natural", "NT"),
    "Daintree Rainforest": ("natural", "QLD"),
    "Ningaloo Reef": ("natural", "WA"),
    "Cradle Mountain": ("natural", "TAS"),
    "Kakadu": ("natural", "NT"),
    "Twelve Apostles": ("natural", "VIC"),
    "Three Sisters (Blue Mountains)": ("natural", "NSW"),
    "K'gari": ("natural", "QLD"),
    "Shark Bay": ("natural", "WA"),
    "Purnululu": ("natural", "WA"),
    "Kati Thanda–Lake Eyre": ("natural", "SA"),
    "Wilpena Pound (Ikara)": ("natural", "SA"),
    "The Pinnacles": ("natural", "WA"),
    "Mount Kosciuszko": ("natural", "NSW"),
    "Karijini": ("natural", "WA"),
    "Nitmiluk Gorge": ("natural", "NT"),
    "Kings Canyon": ("natural", "NT"),
    "Whitehaven Beach": ("natural", "QLD"),
    "Wineglass Bay": ("natural", "TAS"),
    "Horizontal Falls": ("natural", "WA"),
    "Bunda Cliffs (Nullarbor)": ("natural", "SA"),
    "Karlu Karlu (Devils Marbles)": ("natural", "NT"),
    "Bay of Fires": ("natural", "TAS"),
    "Franklin–Gordon Wild Rivers": ("natural", "TAS"),
    "Sydney Opera House": ("built", "NSW"),
    "Sydney Harbour Bridge": ("built", "NSW"),
    "Melbourne Cricket Ground": ("built", "VIC"),
    "Parliament House": ("built", "ACT"),
    "Royal Exhibition Building": ("built", "VIC"),
    "Port Arthur": ("built", "TAS"),
    "Fremantle Prison": ("built", "WA"),
    "Budj Bim eel traps": ("built", "VIC"),
    "Brewarrina fish traps": ("built", "NSW"),
    "Murujuga rock art": ("built", "WA"),
    "Snowy Mountains Scheme": ("built", "NSW"),
    "Parkes radio telescope": ("built", "NSW"),
    "Kalgoorlie Super Pit": ("built", "WA"),
    "MONA": ("built", "TAS"),
}

WITH_STANDING = {
    "Uluru",
    "Kata Tjuta",
    "K'gari",
    "Purnululu",
    "Kati Thanda–Lake Eyre",
    "Wilpena Pound (Ikara)",
    "Karijini",
    "Nitmiluk Gorge",
    "Karlu Karlu (Devils Marbles)",
    "Murujuga rock art",
    "Budj Bim eel traps",
}

FACILITIES = {
    "The OPAL reactor, Lucas Heights",
    "The Australian Synchrotron, Clayton",
    "The Pawsey Supercomputing Research Centre, Perth",
    "The National Computational Infrastructure, Canberra",
    "Parkes Observatory (Murriyang)",
    "The Australia Telescope Compact Array, Narrabri",
    "Inyarrimanha Ilgari Bundara, the Murchison Radio-astronomy Observatory",
    "Siding Spring Observatory",
    "Mount Stromlo Observatory",
    "The Canberra Deep Space Communication Complex, Tidbinbilla",
    "Cape Cleveland, near Townsville",
    "Black Mountain, Canberra",
    "Clayton, Melbourne",
    "The Australian Centre for Disease Preparedness, Geelong",
    "The Marine Laboratories, Hobart",
    "Marsfield, Sydney",
    "Lindfield, Sydney",
    "The Waite Campus, Adelaide",
    "Kensington, Perth",
    "Pullenvale, Brisbane",
    "St Lucia, Brisbane",
    "The Energy Centre, Newcastle",
    "Werribee",
}

UNI_HEADER = "id,name,go8,lon,lat,wikidata_id,source_url,read_on,counted\n"
UNI_ROW = "a-uni,A Uni,true,151.2,-33.9,Q1,https://example.org/a,2026-11-29,yes\n"


def _write(folder: Path, text: str) -> Path:
    (folder / "universities.csv").write_text(text, encoding="utf-8")
    return folder


# --- the loader -------------------------------------------------------------------------------


def test_load_types_columns(tmp_path):
    folder = _write(tmp_path, UNI_HEADER + UNI_ROW + UNI_ROW.replace("a-uni", "b-uni").replace("true", "false"))
    df = curated.load("universities", folder=folder)
    assert df["lon"].dtype.kind == "f" and df["lat"].dtype.kind == "f"
    assert df["go8"].tolist() == [True, False]
    assert df["id"].tolist() == ["a-uni", "b-uni"]


def test_load_rejects_unknown_list(tmp_path):
    with pytest.raises(ValueError, match="unknown"):
        curated.load("mines", folder=tmp_path)


def test_load_rejects_missing_column(tmp_path):
    folder = _write(tmp_path, "id,name,go8,lon,lat,wikidata_id,read_on\na,A,true,1,2,Q1,2026-11-29\n")
    with pytest.raises(ValueError, match="source_url"):
        curated.load("universities", folder=folder)


def test_load_rejects_repeated_id(tmp_path):
    folder = _write(tmp_path, UNI_HEADER + UNI_ROW + UNI_ROW)
    with pytest.raises(ValueError, match="a-uni"):
        curated.load("universities", folder=folder)


@pytest.mark.parametrize("url", ["", "http://example.org/a"])
def test_load_rejects_bad_source_url(tmp_path, url):
    folder = _write(tmp_path, UNI_HEADER + UNI_ROW.replace("https://example.org/a", url))
    with pytest.raises(ValueError, match="source_url"):
        curated.load("universities", folder=folder)


def test_load_rejects_a_university_without_counted(tmp_path):
    folder = _write(tmp_path, UNI_HEADER.replace(",counted", "") + UNI_ROW.replace(",yes", ""))
    with pytest.raises(ValueError, match="counted"):
        curated.load("universities", folder=folder)


@pytest.mark.parametrize("value", ["", "true", "Yes", "closed"])
def test_load_rejects_an_unknown_counted_value(tmp_path, value):
    folder = _write(tmp_path, UNI_HEADER + UNI_ROW.replace(",yes", f",{value}"))
    with pytest.raises(ValueError, match="counted"):
        curated.load("universities", folder=folder)


def test_load_accepts_each_counted_value(tmp_path):
    rows = "".join(UNI_ROW.replace("a-uni", f"{v}-uni").replace(",yes", f",{v}") for v in ("yes", "replaced", "no_campus"))
    df = curated.load("universities", folder=_write(tmp_path, UNI_HEADER + rows))
    assert df["counted"].tolist() == ["yes", "replaced", "no_campus"]


def test_load_rejects_bad_boolean(tmp_path):
    folder = _write(tmp_path, UNI_HEADER + UNI_ROW.replace("true", "yes"))
    with pytest.raises(ValueError, match="go8"):
        curated.load("universities", folder=folder)


def test_make_id():
    assert curated.make_id("Three Sisters (Blue Mountains)") == "three-sisters-blue-mountains"
    assert curated.make_id("K'gari") == "k-gari"
    assert curated.make_id("Kati Thanda–Lake Eyre") == "kati-thanda-lake-eyre"


# --- acceptance, on the committed lists --------------------------------------------------------


@pytest.fixture(scope="module")
def lists():
    return {name: curated.load(name) for name in curated.LISTS}


def test_1_wonders_are_the_forty(lists):
    w = lists["wonders"]
    assert len(w) == 40
    got = {row.name: (row.kind, row.state) for row in w.itertuples()}
    assert got == WONDERS
    assert sorted(w.loc[w["at_sea"], "name"]) == ["Great Barrier Reef", "Ningaloo Reef"]


def test_2_wonders_are_in_australia(lists):
    w = lists["wonders"]
    assert w["lon"].between(112, 154).all()
    assert w["lat"].between(-44, -10).all()


def test_3_names_with_standing(lists):
    w = lists["wonders"].fillna({"name_source_url": "", "name_source_kind": ""})
    others = w[~w["name"].isin(WITH_STANDING)]
    assert (others["name_source_url"] == "").all()
    assert (others["name_source_kind"] == "").all()
    linked = w[w["name_source_url"] != ""]
    assert linked["name"].isin(WITH_STANDING).all()
    assert linked["name_source_kind"].isin(["gazetteer", "agency"]).all()
    assert linked["name_source_url"].str.startswith("https://").all()


def test_4_universities(lists):
    u = lists["universities"]
    assert len(u) == 44
    assert int(u["go8"].sum()) == 8
    assert "Adelaide University" in set(u.loc[u["go8"], "name"])
    assert not u["name"].str.contains(r"(?:Limited|Ltd|\))$").any()
    assert u["lon"].between(113, 154).all()
    assert u["lat"].between(-44, -12).all()


def test_3_3a_1_the_universities_are_marked(lists):
    """PHASES 3.3a, acceptance 1."""
    u = lists["universities"].set_index("id")["counted"]
    assert len(u) == 44
    assert (u == "yes").sum() == 41
    assert sorted(u[u == "replaced"].index) == ["the-university-of-adelaide", "university-of-south-australia"]
    assert u[u == "no_campus"].index.tolist() == ["australian-university-of-theology"]


def test_5_research_facilities(lists):
    r = lists["research_facilities"]
    assert len(r) == 23
    assert set(r["name"]) == FACILITIES
    assert r["coordinates_from"].isin(["facility", "locality"]).all()
    assert r["kind"].isin(["reactor", "synchrotron", "supercomputer", "observatory", "laboratory"]).all()


def test_6_every_row_cites_its_source(lists):
    assert set(lists) == set(curated.LISTS)
    for name, df in lists.items():
        assert df["source_url"].str.startswith("https://").all(), name
        assert df["id"].is_unique, name
        assert df["id"].tolist() == sorted(df["id"]), name
        assert (df["id"] == df["name"].map(curated.make_id)).all(), name


def test_wonders_cite_their_wikidata_item(lists):
    w = lists["wonders"]
    assert (w["source_url"] == "https://www.wikidata.org/wiki/" + w["wikidata_id"]).all()
    assert isinstance(w, pd.DataFrame)


def test_7_bunda_cliffs_at_the_head_of_the_bight(lists):
    w = lists["wonders"].set_index("name")
    row = w.loc["Bunda Cliffs (Nullarbor)"]
    assert row["wikidata_id"] == "Q5689386"
    assert row["lon"] == pytest.approx(131.159)
    assert row["lat"] == pytest.approx(-31.4936)
