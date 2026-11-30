"""The Terrain table and the five checks of DESIGN.md §4.4 (PHASES 3.1f, ruling 9 and acceptance), on made-up inputs."""

import numpy as np
import pandas as pd
from rasterio.transform import from_origin

from ozciv import audit
from ozciv import terrain as t


def frame(n: int, **columns) -> pd.DataFrame:
    """`n` land hexes, all temperate with no feature unless `columns` says otherwise."""
    base = {
        "hex": np.arange(n),
        "terrain": np.full(n, t.TEMPERATE),
        "feature": np.zeros(n, dtype=np.int64),
        "cells_desert": np.zeros(n, dtype=np.int64),
        "cells_grassland": np.zeros(n, dtype=np.int64),
        "cells_tropical": np.zeros(n, dtype=np.int64),
        "cells_subtropical": np.zeros(n, dtype=np.int64),
        "cells_temperate": np.full(n, 3),
    }
    base.update(columns)
    return pd.DataFrame(base)


# --- check 1: elevation ---


def elevation_frame(alpine=18, salt=15, mountains=198, hills=863, n=2000):
    terrain = np.full(n, t.TEMPERATE)
    terrain[:alpine] = t.ALPINE
    feature = np.zeros(n, dtype=np.int64)
    feature[100 : 100 + salt] = t.SALT_LAKE
    feature[200 : 200 + mountains] = t.MOUNTAINS
    feature[200 + mountains : 200 + mountains + hills] = t.HILLS
    return frame(n, terrain=terrain, feature=feature)


def displaced(mountains=8, hills=54, total=187):
    """Hex ids of the displaced hexes: the first `mountains` mountain hexes, `hills` hill hexes, the rest plain."""
    ids = list(range(200, 200 + mountains)) + list(range(400, 400 + hills))
    return set(ids + list(range(1500, 1500 + total - len(ids))))


def test_check_1_passes_on_session_4_1s_numbers():
    text, failures = audit.check_terrain_elevation(elevation_frame(), displaced())
    assert failures == []
    assert text == "alpine 18, salt lake 15, mountains 198, hills 863; among 187 displaced hexes, mountains 8 and hills 54"


def test_check_1_fails_when_the_displaced_hex_rule_is_skipped():
    _, failures = audit.check_terrain_elevation(elevation_frame(), displaced(mountains=22, hills=103))
    assert failures == [
        "terrain: check 1: 22 mountains among the displaced hexes, expected 5 to 11",
        "terrain: check 1: 103 hills among the displaced hexes, expected 45 to 63",
    ]


def test_check_1_allows_one_either_way_and_2_percent():
    assert audit.check_terrain_elevation(elevation_frame(17, 16, 195, 880), displaced())[1] == []
    _, failures = audit.check_terrain_elevation(elevation_frame(20, 13, 193, 881), displaced(total=186))
    assert failures == [
        "terrain: check 1: 20 alpine hexes, expected 17 to 19",
        "terrain: check 1: 13 salt lake hexes, expected 14 to 16",
        "terrain: check 1: 193 mountain hexes, expected 198 within 2%",
        "terrain: check 1: 881 hill hexes, expected 863 within 2%",
        "terrain: check 1: 186 displaced hexes, expected 187",
    ]


# --- check 2: climate shares and places ---


def climate_frame(shares: dict[str, int], n: int = 100) -> pd.DataFrame:
    """`shares` gives how many of the `n` hexes have most cells in each class, in class order."""
    columns = {c: np.zeros(n, dtype=np.int64) for c in t.CLIMATE_COLUMNS}
    k = 0
    for column, count in shares.items():
        columns[column][k : k + count] = 5
        k += count
    return frame(n, **columns)


GOOD_SHARES = {"cells_desert": 40, "cells_grassland": 30, "cells_tropical": 12, "cells_subtropical": 8, "cells_temperate": 10}


def test_check_2_shares_count_alpine_hexes_under_their_climate_class():
    f = climate_frame(GOOD_SHARES)
    f.loc[95:, "terrain"] = t.ALPINE  # five temperate hexes are alpine; they still count as temperate
    places = {name: 0 for name in audit.CLIMATE_PLACES}
    for name, (_, _, cls) in audit.CLIMATE_PLACES.items():
        places[name] = {t.DESERT: 0, t.GRASSLAND: 40, t.TROPICAL: 70, t.SUBTROPICAL: 82, t.TEMPERATE: 90}[cls]
    text, failures = audit.check_terrain_climate(f, places)
    assert failures == []
    assert text == "Desert 40.0%, Grassland 30.0%, Tropical 12.0%, Subtropical 8.0%, Temperate 10.0%; 10 of 10 places"


def test_check_2_fails_on_a_share_out_of_range_or_a_place_in_the_wrong_class():
    f = climate_frame({**GOOD_SHARES, "cells_desert": 25, "cells_grassland": 45})
    places = {name: 0 for name in audit.CLIMATE_PLACES}  # every place on a desert hex
    _, failures = audit.check_terrain_climate(f, places)
    assert "terrain: check 2: Desert is 25.0% of land hexes, expected 30% to 50%" in failures
    assert "terrain: check 2: Grassland is 45.0% of land hexes, expected 20% to 40%" in failures
    assert "terrain: check 2: Longreach's hex 0 is Desert, expected Grassland" in failures
    assert "terrain: check 2: Coober Pedy's hex 0 is Desert, expected Desert" not in failures


# --- check 3: the Köppen file ---


def koppen_pair():
    major = np.array([[3.0, 4.0, 0.0, np.nan], [1.0, 2.0, 5.0, 5.0]])
    minor = np.array([[2.0, 12.0, 22.0, np.nan], [24.0, 27.0, 30.0, 42.0]])
    return major, minor


def test_check_3_passes_on_codes_0_to_5_with_minor_codes_in_their_blocks():
    text, failures = audit.check_koppen_file(*koppen_pair())
    assert failures == []
    assert text == (
        "major codes 0 to 5 only, in 7 cells; the minor grid has a value in the same cells; "
        "minor codes by major code: 0: 22; 1: 24; 2: 27; 3: 2; 4: 12; 5: 30, 42"
    )


def test_check_3_fails_on_a_code_outside_0_to_5_a_mismatch_or_a_minor_code_out_of_its_block():
    major, minor = koppen_pair()
    major[0, 0] = 7.0
    major[1, 3] = np.nan
    minor[1, 0] = 29.0  # a subtropical minor code under tropical 1
    _, failures = audit.check_koppen_file(major, minor)
    assert failures == [
        "terrain: check 3: the major grid holds codes outside 0 to 5: 7",
        "terrain: check 3: the two grids disagree on which cells have a value in 1 cells",
        "terrain: check 3: major code 1 holds minor codes outside 23 to 25: 29",
    ]


# --- check 4: the forest table ---


def test_check_4_counts_dense_forest_by_the_count_column():
    table = pd.DataFrame(
        {"VALUE": ["1", "2", "3", "4"], "COUNT": [900, 30, 40, 30], "FOR_TYPE": ["Non-forest", "x", "Rainforest", "y"],
         "COVER_CODE": [6, 1, 1, 3]}
    )  # fmt: skip
    text, failures = audit.check_forest_table(table)
    assert text == "dense forest 70 of 1,000 cells (7.00%)"
    assert failures == ["terrain: check 4: dense forest is 7.00% of cells, expected 4.5% to 5.5%"]
    table.loc[0, "COUNT"] = 1300
    assert audit.check_forest_table(table)[1] == []  # 70 of 1,400 = 5.00%


# --- check 5: the forest map ---


def test_check_5_wants_3_to_10_percent_forest_and_the_places_as_given():
    f = frame(100, feature=np.where(np.arange(100) < 5, t.FOREST, 0))
    places = {name: (0 if want else 50) for name, (_, _, want) in audit.FOREST_PLACES.items()}
    text, failures = audit.check_terrain_forest(f, places)
    assert failures == []
    assert text == "forest on 5 of 100 land hexes (5.0%); 7 of 7 places"
    f2 = frame(100, feature=np.where(np.arange(100) < 2, t.FOREST, 0))
    places["Birdsville"] = 0
    _, failures = audit.check_terrain_forest(f2, places)
    assert failures == [
        "terrain: check 5: forest on 2.0% of land hexes, expected 3% to 10%",
        "terrain: check 5: Birdsville's hex 0 has forest true, expected false",
    ]


# --- acceptance 2, 3 and 5 ---


def test_every_land_hex_has_a_class():
    assert audit.check_terrain_rows(frame(11329)) == []
    f = frame(11329)
    f.loc[3, "terrain"] = -1
    assert audit.check_terrain_rows(f) == ["terrain: 1 rows have a terrain outside 0 to 5"]
    assert audit.check_terrain_rows(frame(5)) == ["terrain: 5 rows, expected 11,329"]


def test_the_elevation_grid_is_checked_the_right_way_up():
    from ozciv.sources import b9_etopo_elevation as etopo

    cells = np.zeros((etopo.ROWS, etopo.COLS), dtype=np.float32)
    i, j = audit.nearest_elevation_cell(148.26, -36.46)
    cells[i, j] = 2100.0
    i2, j2 = audit.nearest_elevation_cell(137.37, -28.37)
    cells[i2, j2] = -12.0
    text, failures = audit.check_elevation_grid(cells)
    assert failures == []
    assert text == "2161 rows by 2581 columns; Mount Kosciuszko 2,100 m, Kati Thanda–Lake Eyre North -12 m"
    _, failures = audit.check_elevation_grid(cells[::-1])
    assert failures == [
        "terrain: the cell nearest Mount Kosciuszko is 0 m, expected above 1,800 m",
        "terrain: the cell nearest Kati Thanda–Lake Eyre North is 0 m, expected below 0 m",
    ]


def test_the_climate_grid_is_checked_the_right_way_up():
    major = np.full((691, 886), 3.0)
    transform = from_origin(111.975, -9.975, 0.05, 0.05)
    expect = {"Cairns": 1.0, "Alice Springs": 3.0, "Longreach": 4.0, "Melbourne": 5.0}
    for name, (lon, lat, code) in audit.KOPPEN_PLACES.items():
        row, col = int((transform.f - lat) // 0.05), int((lon - transform.c) // 0.05)
        major[row, col] = expect[name]
        assert code == expect[name]
    text, failures = audit.check_koppen_grid(major, transform)
    assert failures == []
    assert text == "886 columns by 691 rows; Cairns 1, Alice Springs 3, Longreach 4, Melbourne 5"
    assert audit.check_koppen_grid(major[::-1], transform)[1] != []


def test_the_terrain_table_lists_classes_features_checks_and_the_hash():
    f = frame(3, terrain=np.array([t.DESERT, t.ALPINE, t.DESERT]), feature=np.array([t.FOREST | t.HILLS, 0, t.SALT_LAKE]))
    rows = audit.terrain_table(f, [("1, elevation", "alpine 18", [])], "ab" * 32)
    assert rows[:6] == [
        ["Desert", "2"], ["Grassland", "0"], ["Tropical", "0"], ["Subtropical", "0"], ["Temperate", "0"], ["Alpine", "1"],
    ]  # fmt: skip
    assert rows[6:10] == [["Forest", "1"], ["Hills", "1"], ["Mountains", "0"], ["Salt lake", "1"]]
    assert rows[10] == ["Check 1, elevation", "alpine 18: pass"]
    assert rows[11] == ["sha256 of `terrain` (CSV of `hex`, `terrain`, `feature`, sorted by `hex`)", f"`{'ab' * 32}`"]


def test_the_terrain_hash_is_of_the_three_columns_sorted_by_hex():
    import hashlib

    from ozciv import hexes

    f = frame(3, terrain=np.array([2, 0, 1]))
    expected = hashlib.sha256(hexes.csv_text(f[["hex", "terrain", "feature"]], "hex").encode()).hexdigest()
    assert audit.terrain_hash(f.iloc[::-1]) == expected
    assert hexes.csv_text(f[["hex", "terrain", "feature"]], "hex").splitlines()[:2] == ["hex,terrain,feature", "0.0,2.0,0.0"]


def test_render_adds_the_terrain_table_after_the_hexes_table():
    from ozciv.audit import reconcile, render
    from ozciv.fetch import Manifest

    text = render(
        Manifest(()),
        [],
        reconcile(pd.DataFrame({"sa3_code": ["10102"], "has_geometry": [True]}),
                  pd.DataFrame({"sa3_code": ["10102"], "G01.Tot_P_P": [10]}), published=10),
        [],
        coverage=pd.DataFrame({"measure": [], "years": [], "regions": []}),
        terrain_table=[["Desert", "4"]],
    )  # fmt: skip
    assert "| Desert | 4 |" in text
    assert text.index("### Hexes") < text.index("### Terrain") < text.index("### Scoring")


def test_the_koppen_transform_must_be_ruling_8s_grid():
    good = from_origin(111.975, -9.975, 0.05, 0.05)
    assert audit.check_koppen_transform(good) == []
    lambert = from_origin(-2_400_000.0, 1_500_000.0, 5_000.0, 5_000.0)
    assert audit.check_koppen_transform(lambert) == [
        "terrain: the Köppen grid's first cell centre is (-2397500, 1497500) with steps (5000, -5000), "
        "expected (112.00, -10.00) with steps (0.05, -0.05)"
    ]


def test_a_failed_check_3_is_reported_before_terrain_runs(monkeypatch, tmp_path):
    """A code outside 0 to 5 would stop `terrain` with an error; check 3 reports it first."""
    major, minor = koppen_pair()
    major[0, 0] = 7.0
    grids = {audit.koppen.MAJOR: (major, from_origin(111.975, -9.975, 0.05, 0.05)), audit.koppen.MINOR: (minor, None)}
    monkeypatch.setattr(audit.koppen, "read_grid", lambda path: grids[path.name])

    def never(*args, **kwargs):
        raise AssertionError("terrain ran")

    monkeypatch.setattr(audit.terrain_mod, "terrain", never)
    rows, digest, failures, screen = audit.check_terrain({}, None, tmp_path, "0" * 64)
    assert failures == ["terrain: check 3: the major grid holds codes outside 0 to 5: 7"]
    assert digest == "" and rows[-1][0] == "Check 3, the Köppen file"
