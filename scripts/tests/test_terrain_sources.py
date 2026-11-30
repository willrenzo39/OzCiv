"""The three terrain sources of PHASES 3.1f (rulings 1, 2 and 4). No network, made-up files."""

import struct
from urllib.parse import urlparse

import numpy as np
import pandas as pd
import pytest
import rasterio
from rasterio.transform import from_origin

from ozciv.sources import SOURCES
from ozciv.sources import b9_etopo_elevation as etopo

TERMS = {
    "b9-etopo-elevation": ("NOAA National Centers for Environmental Information", "CC0", "2022"),
    "b9-koppen-climate": ("Bureau of Meteorology", "CC BY 4.0", "1991 to 2020"),
    "b9-forests": ("Australian Bureau of Agricultural and Resource Economics and Sciences", "CC BY 4.0", "2023"),
}
KEYS = {"b9-etopo-elevation": "file", "b9-koppen-climate": "file", "b9-forests": "VALUE"}


@pytest.mark.parametrize("source_id", sorted(TERMS))
def test_each_terrain_source_is_registered_with_the_ruled_terms(source_id):
    cls = SOURCES[source_id]
    assert cls.id == source_id
    assert (cls.publisher, cls.licence, cls.reference_period) == TERMS[source_id]
    assert cls.region_keyed is False
    assert cls.key == KEYS[source_id]
    for d in cls().downloads():
        assert urlparse(d.url).scheme == "https"


def test_the_elevation_subset_is_fetched_by_script_from_noaa():
    [d] = SOURCES["b9-etopo-elevation"]().downloads()
    assert d.filename == "etopo_2022_60s_au.dods"
    assert not d.manual
    assert d.url == (
        "https://www.ngdc.noaa.gov/thredds/dodsC/global/ETOPO2022/60s/60s_surface_elev_netcdf/"
        "ETOPO_2022_v1_60s_N90W180_surface.nc.dods?z[2700:1:4860][17520:1:20100]"
    )


def test_the_two_koppen_grids_are_placed_by_hand():
    downloads = SOURCES["b9-koppen-climate"]().downloads()
    assert [d.filename for d in downloads] == [
        "koppen_major_AGCDv2_1991-2020.nc",
        "koppen_minor_AGCDv2_1991-2020.nc",
    ]
    assert all(d.manual for d in downloads)


def test_the_forest_raster_is_placed_by_hand_and_its_table_fetched():
    raster, table = SOURCES["b9-forests"]().downloads()
    assert (raster.filename, raster.manual) == ("aus_for23.tif", True)
    assert (table.filename, table.manual) == ("aus_for23_attributes.csv", False)
    assert table.url == (
        "https://data.gov.au/data/dataset/c426860e-9b55-404e-9892-e975794018d5/resource/"
        "849a0d00-577a-4eb2-b77f-4d63264201ae/download/aus_for23_attributes.csv"
    )


# --- ruling 2: the elevation answer ---


def dods_bytes(cells: np.ndarray) -> bytes:
    n = cells.size
    header = b"Dataset {\n    Grid {\n      ARRAY:\n        Float32 z[lat = 2][lon = 3];\n    } z;\n} x;\n"
    body = struct.pack(">ii", n, n) + cells.astype(">f4").tobytes()
    axes = struct.pack(">ii", 2, 2) + np.zeros(2, ">f8").tobytes()
    return header + b"\nData:\n" + body + axes


def test_the_cells_are_read_south_to_north_as_big_endian_floats(tmp_path):
    cells = np.array([[-10.5, 0.0, 1.0], [2228.0, 15.25, -4.0]], dtype=np.float32)
    path = tmp_path / "e.dods"
    path.write_bytes(dods_bytes(cells))
    got = etopo.read_cells(path, rows=2, cols=3)
    assert got.shape == (2, 3)
    np.testing.assert_array_equal(got, cells)  # row 0 is the southern row, as in the file


def test_a_file_with_another_number_of_cells_is_an_error(tmp_path):
    path = tmp_path / "e.dods"
    path.write_bytes(dods_bytes(np.zeros((2, 3), np.float32)))
    with pytest.raises(ValueError, match="cells"):
        etopo.read_cells(path, rows=2, cols=4)


def test_a_file_cut_short_is_an_error(tmp_path):
    path = tmp_path / "e.dods"
    path.write_bytes(dods_bytes(np.zeros((2, 3), np.float32))[:-40])
    with pytest.raises(ValueError, match="short"):
        etopo.read_cells(path, rows=2, cols=3)


def test_a_file_with_no_data_line_is_an_error(tmp_path):
    path = tmp_path / "e.dods"
    path.write_bytes(b"<html>Service unavailable</html>")
    with pytest.raises(ValueError, match="Data:"):
        etopo.read_cells(path, rows=2, cols=3)


def test_parse_checks_the_full_grid_and_returns_one_row(tmp_path):
    (tmp_path / etopo.FILE).write_bytes(dods_bytes(np.zeros((2, 3), np.float32)))
    with pytest.raises(ValueError, match="cells"):
        SOURCES["b9-etopo-elevation"]().parse(tmp_path)


def test_parse_of_a_full_size_file_gives_the_ruled_row(tmp_path):
    n = etopo.ROWS * etopo.COLS
    (tmp_path / etopo.FILE).write_bytes(b"Dataset {} x;\n\nData:\n" + struct.pack(">ii", n, n) + bytes(4 * n))
    [row] = SOURCES["b9-etopo-elevation"]().parse(tmp_path).to_dict("records")
    assert row == {"file": etopo.FILE, "width": 2581, "height": 2161, "crs": "EPSG:4326", "nodata": ""}


def test_cell_centres_are_cell_registered():
    lat, lon = etopo.cell_centres()
    assert len(lat) == 2161 and len(lon) == 2581
    assert lat[0] == pytest.approx(-90 + 2700.5 / 60)
    assert lon[-1] == pytest.approx(-180 + 20100.5 / 60)
    assert round(lat[0], 2) == -44.99 and round(lat[-1], 2) == -8.99
    assert round(lon[0], 2) == 112.01 and round(lon[-1], 2) == 155.01


# --- ruling 4: what a raster source's parse returns ---


def write_grid(path, values: np.ndarray, west=112.0, north=-10.0, step=0.05):
    with rasterio.open(
        path, "w", driver="GTiff", width=values.shape[1], height=values.shape[0], count=1,
        dtype="float64", nodata=np.nan, transform=from_origin(west, north, step, step),
    ) as ds:  # fmt: skip
        ds.write(values, 1)


def test_the_koppen_parse_gives_one_row_per_grid(tmp_path):
    for name in ("koppen_major_AGCDv2_1991-2020.nc", "koppen_minor_AGCDv2_1991-2020.nc"):
        write_grid(tmp_path / name, np.array([[1.0, np.nan, 3.0], [5.0, 0.0, 4.0]]))
    rows = SOURCES["b9-koppen-climate"]().parse(tmp_path).to_dict("records")
    assert rows == [
        {"file": "koppen_major_AGCDv2_1991-2020.nc", "width": 3, "height": 2, "crs": "EPSG:4326", "nodata": "nan"},
        {"file": "koppen_minor_AGCDv2_1991-2020.nc", "width": 3, "height": 2, "crs": "EPSG:4326", "nodata": "nan"},
    ]


def test_the_forest_parse_returns_the_attribute_table_keyed_by_value_as_text(tmp_path):
    pd.DataFrame(
        {"VALUE": [1, 2], "COUNT": [10, 20], "FOR_TYPE": ["Non forest", "Rainforest"], "COVER_CODE": [0, 3]}
    ).to_csv(tmp_path / "aus_for23_attributes.csv", index=False)
    table = SOURCES["b9-forests"]().parse(tmp_path)
    assert list(table.columns[:4]) == ["VALUE", "COUNT", "FOR_TYPE", "COVER_CODE"]
    assert table["VALUE"].tolist() == ["1", "2"]
    assert table["COUNT"].tolist() == [10, 20]


def test_the_forest_parse_reads_the_published_header_with_its_bom_and_key_marker(tmp_path):
    """The published table starts with a byte-order mark and names its key column `VALUE *`."""
    text = "﻿Rowid,VALUE *,COUNT,FOR_CATEGORY,FOR_TYPE,FOR_CODE,COVER_CODE\n0,1,121022073,Non-forest,Non-forest,0,6\n"
    (tmp_path / "aus_for23_attributes.csv").write_text(text, encoding="utf-8")
    table = SOURCES["b9-forests"]().parse(tmp_path)
    assert list(table.columns) == ["VALUE", "COUNT", "FOR_TYPE", "COVER_CODE", "Rowid", "FOR_CATEGORY", "FOR_CODE"]
    assert table.loc[0, "VALUE"] == "1"


def test_the_forest_parse_refuses_a_table_missing_a_ruled_column(tmp_path):
    pd.DataFrame({"VALUE": [1], "COUNT": [10], "FOR_TYPE": ["x"]}).to_csv(
        tmp_path / "aus_for23_attributes.csv", index=False
    )
    with pytest.raises(ValueError, match="COVER_CODE"):
        SOURCES["b9-forests"]().parse(tmp_path)
