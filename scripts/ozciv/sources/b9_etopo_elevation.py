"""B9 — NOAA ETOPO 2022, 60 arc-second surface elevation, as an OPeNDAP subset (PHASES 3.1f, rulings 1, 2, 4)."""

from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd

from ozciv.sources.base import Download, Source

URL = (
    "https://www.ngdc.noaa.gov/thredds/dodsC/global/ETOPO2022/60s/60s_surface_elev_netcdf/"
    "ETOPO_2022_v1_60s_N90W180_surface.nc.dods?z[2700:1:4860][17520:1:20100]"
)
FILE = "etopo_2022_60s_au.dods"
ROW0, COL0 = 2700, 17520
"""The subset's first row and column in the whole 60 arc-second grid."""
ROWS, COLS = 2161, 2581
CRS = "EPSG:4326"
"""The file states no CRS; NOAA's grid is in latitude and longitude (ruling 4)."""
DATA = b"\nData:\n"


class EtopoElevation(Source):
    id = "b9-etopo-elevation"
    publisher = "NOAA National Centers for Environmental Information"
    licence = "CC0"
    reference_period = "2022"
    key = "file"
    region_keyed = False

    def downloads(self):
        return [Download(URL, FILE)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """One row for the file; counting its cells is the check that it is the ruled subset."""
        read_cells(raw_dir / FILE)
        return pd.DataFrame([{"file": FILE, "width": COLS, "height": ROWS, "crs": CRS, "nodata": ""}])


def read_cells(path: Path, rows: int = ROWS, cols: int = COLS) -> np.ndarray:
    """The cells as float32, shape (rows, cols), row 0 the southernmost (ruling 2).

    After the line `Data:` the answer holds the number of cells as a 4-byte big-endian integer,
    twice, then the cells as big-endian 32-bit floats, row by row from south to north. The axis
    vectors that follow are not read."""
    raw = path.read_bytes()
    at = raw.find(DATA)
    if at < 0:
        raise ValueError(f"{path.name}: no `Data:` line; not an OPeNDAP answer")
    start = at + len(DATA)
    counts = np.frombuffer(raw, dtype=">i4", count=2, offset=start) if len(raw) >= start + 8 else []
    expected = rows * cols
    if len(counts) != 2 or counts[0] != counts[1] or counts[0] != expected:
        raise ValueError(f"{path.name}: holds {list(map(int, counts))} cells, expected {expected:,}")
    if len(raw) < start + 8 + 4 * expected:
        raise ValueError(f"{path.name}: is cut short")
    cells = np.frombuffer(raw, dtype=">f4", count=expected, offset=start + 8)
    return cells.astype(np.float32).reshape(rows, cols)


def cell_centres() -> tuple[np.ndarray, np.ndarray]:
    """Latitude of each row and longitude of each column. NOAA's grid is cell-registered: the
    centre of row `i` of the whole grid is at −90 + (i + 0.5) ÷ 60 (ruling 2)."""
    lat = -90.0 + (ROW0 + np.arange(ROWS) + 0.5) / 60.0
    lon = -180.0 + (COL0 + np.arange(COLS) + 0.5) / 60.0
    return lat, lon
