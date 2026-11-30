"""B9 — the Bureau of Meteorology's Köppen climate grids for 1991–2020, product IDCJCM0006 (PHASES 3.1f, rulings 1, 4, 8).

The Bureau's site forbids automated extraction, so both grids are saved by hand; `fetch` only
checksums them and never requests the page named below.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd
import rasterio
from rasterio.transform import Affine

from ozciv.sources.base import Download, Source

PAGE = "https://www.bom.gov.au/climate/maps/averages/climate-classification/"
MAJOR = "koppen_major_AGCDv2_1991-2020.nc"
MINOR = "koppen_minor_AGCDv2_1991-2020.nc"
CRS = "EPSG:4326"
"""The files state no CRS. Their `projection` header line describes the Bureau's picture of the
map, not this grid, and is ignored (ruling 8)."""


class KoppenClimate(Source):
    id = "b9-koppen-climate"
    publisher = "Bureau of Meteorology"
    licence = "CC BY 4.0"
    reference_period = "1991 to 2020"
    key = "file"
    region_keyed = False

    def downloads(self):
        return [Download(PAGE, MAJOR, manual=True), Download(PAGE, MINOR, manual=True)]

    def parse(self, raw_dir: Path) -> pd.DataFrame:
        """One row per grid; no cell is read (ruling 4). A cell with no value is not-a-number."""
        rows = []
        for name in (MAJOR, MINOR):
            with rasterio.open(raw_dir / name) as ds:
                rows.append({"file": name, "width": ds.width, "height": ds.height, "crs": CRS, "nodata": "nan"})
        return pd.DataFrame(rows)


def read_grid(path: Path) -> tuple[np.ndarray, Affine]:
    """The grid's cells as float64, row 0 the northernmost, and the transform rasterio gives it."""
    with rasterio.open(path) as ds:
        return ds.read(1).astype(np.float64), ds.transform
