"""B6 — NOAA IBTrACS v04r01 track lines, South Pacific and South Indian (PLAN §6.2, §6.9; PHASES 3.1c, ruling 8)."""

from __future__ import annotations

from pathlib import Path

import geopandas as gpd
import pandas as pd

from ozciv.sources.base import Download, Source

BASE = (
    "https://www.ncei.noaa.gov/data/international-best-track-archive-for-climate-stewardship-ibtracs/"
    "v04r01/access/shapefile/"
)
FILES = ("IBTrACS.SP.list.v04r01.lines.zip", "IBTrACS.SI.list.v04r01.lines.zip")
COLUMNS = ["SID", "ISO_TIME", "TRACK_TYPE", "BOM_WIND", "WMO_WIND", "USA_WIND"]
WINDS = ("BOM_WIND", "WMO_WIND", "USA_WIND")


class CycloneTracks(Source):
    id = "b6-cyclone-tracks"
    publisher = "NOAA National Centers for Environmental Information (IBTrACS)"
    # NOAA's ISO record (read 2026-11-29) asks for these two citations and states no licence;
    # IBTrACS merges other agencies' tracks, so "public domain" is not claimed.
    licence = "Citation requested (Knapp et al. 2010; Gahtan et al. 2024)"
    reference_period = "1980 to the newest fix in the files"
    key = "SID"
    region_keyed = False

    def downloads(self):
        return [Download(BASE + f, f) for f in FILES]

    def parse(self, raw_dir: Path) -> gpd.GeoDataFrame:
        """Every segment of both files, as read; repeats, spurs and old storms are dropped in `places`.

        `file` names the basin file a row came from. Winds are in knots; an empty wind is missing.
        """
        frames = []
        for name in FILES:
            gdf = gpd.read_file(f"zip://{(raw_dir / name).as_posix()}")
            missing = [c for c in COLUMNS if c not in gdf.columns]
            if missing:
                raise ValueError(f"{name}: missing fields {missing}")
            part = gdf[[*COLUMNS, "geometry"]].copy()
            part.insert(0, "file", name.split(".")[1])
            frames.append(part.to_crs("EPSG:4326"))
        out = gpd.GeoDataFrame(pd.concat(frames, ignore_index=True), crs="EPSG:4326")
        for col in WINDS:
            out[col] = pd.to_numeric(out[col], errors="coerce")
        for col in ("SID", "ISO_TIME", "TRACK_TYPE"):
            out[col] = out[col].astype(str)
        return out
