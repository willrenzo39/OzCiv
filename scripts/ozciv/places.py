"""Facilities, wonders and hazards by region (PHASES 3.1c, rulings 4 to 13).

Two functions are the interface `ozciv audit` uses:
- `points(tables, regions)`: one row per facility and wonder, with the region it belongs to.
- `place_metrics(tables, regions)`: one row per region, a column per metric id and `flag_<id>`.

`cyclone_segments` and `fire_extent` are kept apart because session 3.1e needs them again.

`tables` holds the parsed table of each source by id, and the three curated lists under `wonders`,
`universities` and `research_facilities`. `regions` is a GeoDataFrame of the regions in EPSG:9473
with `sa3_code` and `geometry`. Every distance and area is measured in EPSG:9473.
"""

from __future__ import annotations

import logging
from collections.abc import Mapping

import geopandas as gpd
import numpy as np
import pandas as pd
import shapely

from ozciv import bridge
from ozciv.metrics import STATES

log = logging.getLogger(__name__)

CRS = "EPSG:9473"
OUTSIDE_LIMIT_KM = 5.0
"""A facility farther than this outside every region is not counted (ruling 5)."""
CYCLONE_START = "1980-01-01"
CYCLONE_KNOTS = 34
CYCLONE_RADIUS_M = 100_000
FIRE_NORTH_LIMIT = -20.0
"""North of this latitude the 2019–20 extent maps the savanna's yearly burning (ruling 10)."""
DECLARATION_SHARE = 0.25
OTHER_TERRITORIES = next(code for code, state in STATES.items() if state == "OT")
"""The first digit of a region of the Other Territories, which the declarations file does not reach."""
COAST_M = 1_000
COAST_PIECE_VERTICES = 64
"""The outer edge is cut into pieces of this many vertices for the spatial index (ruling 11)."""

MINE_GROUPS = {
    "Coal": "coal",
    "Precious metals - Au, Ag": "gold",
    "Iron ore": "iron_ore",
    "Base metals - Cu (Zn, Pb, Mo, Ag, Au)": "base_metals",
    "Base metals - Zn, Pb (Cu, Ag)": "base_metals",
    "Base metals - Cu, Au, U, Ag": "base_metals",
    "Heavy mineral sands - Ti, Zr": "mineral_sands",
    "Heavy mineral sands - Ti, Zr, REE": "mineral_sands",
    "Bauxite": "bauxite",
    "Battery/alloy metals - Li, Ta": "battery_minerals",
    "Battery/alloy metals - Ni (Co, Cu, PGE, Sc)": "battery_minerals",
    "High-purity elements - Al, Si": "other",
    "Fertiliser elements - P,K": "other",
    "Magnesium": "other",
    "Tin, Tungsten": "other",
    "Manganese": "other",
    "Uranium": "other",
    "Rare earth elements": "other",
}
MINE_GROUP_IDS = ["coal", "gold", "iron_ore", "base_metals", "mineral_sands", "bauxite", "battery_minerals", "other"]
FUEL_IDS = ["coal", "gas", "other_fossil", "hydro", "wind", "solar", "biomass", "other"]
RENEWABLE = ("hydro", "wind", "solar")
_FUELS = {"Water": "hydro", "Wind": "wind", "Wind/solar": "wind", "Solar": "solar", "Biomass Or Waste": "biomass"}
HAZARDS = {
    "Flood": "flood",
    "Rainfall": "flood",
    "Storm": "storm",
    "Storm surge": "storm",
    "Tornado": "storm",
    "Bushfire": "bushfire",
    "Cyclone": "cyclone",
    "Low/tropical low": "cyclone",
    "Tropical low": "cyclone",
    "Earthquake": "other",
    "": "other",
}
HAZARD_IDS = ["flood", "storm", "bushfire", "cyclone", "other"]
DECLARED_IDS = ["declared_disasters", *(f"declared_{h}" for h in HAZARD_IDS)]

METRIC_IDS = [
    "mines",
    *(f"mines_{g}" for g in MINE_GROUP_IDS),
    "power_stations",
    "generation_mw",
    *(f"generation_mw_{f}" for f in FUEL_IDS),
    "renewable_share",
    "cyclones_100km",
    "declared_disasters",
    *(f"declared_{h}" for h in HAZARD_IDS),
    "black_summer_share",
    "coastal",
    "agricultural_value_2020_21",
    "campuses",
    "research_facilities",
    "wonders",
]
POINT_COLUMNS = ["id", "kind", "name", "lon", "lat", "region", "outside_km", "group", "mw", "at_sea"]
CURATED_KINDS = {"universities": "campus", "research_facilities": "research_facility", "wonders": "wonder"}


def project_regions(boundaries: pd.DataFrame) -> gpd.GeoDataFrame:
    """The `a1-sa3-boundaries` parse, kept where it has geometry and projected (the `regions` argument)."""
    kept = boundaries[boundaries["has_geometry"]]
    return gpd.GeoDataFrame(kept[["sa3_code"]], geometry=kept.geometry, crs=boundaries.crs).to_crs(CRS)


# --- points (rulings 4 to 7) ---


def fuel(fuel_type: object, descriptor: object) -> str:
    """The fuel of ruling 7, from `primary_fuel_type` and, for "Fossil", its descriptor."""
    if fuel_type is None or (isinstance(fuel_type, float) and np.isnan(fuel_type)):
        return "other"
    if fuel_type == "Fossil":
        text = descriptor if isinstance(descriptor, str) else ""
        if text.startswith("Coal"):
            return "coal"
        if text.startswith("Natural Gas"):
            return "gas"
        return "other_fossil"
    if fuel_type in _FUELS:
        return _FUELS[fuel_type]
    raise ValueError(f"power station fuel type {fuel_type!r} is not in PHASES 3.1c, ruling 7")


def points(tables: Mapping[str, pd.DataFrame], regions: gpd.GeoDataFrame) -> pd.DataFrame:
    """One row per mine, operational power station, counted campus, research facility and wonder."""
    rows = pd.concat([_mine_rows(tables), _power_rows(tables), *_curated_rows(tables)], ignore_index=True)
    # Sorted, so a point on a shared border goes to the same region whatever order `regions` is in.
    located = _locate(rows, regions.sort_values("sa3_code").reset_index(drop=True))
    facility = located["kind"] != "wonder"
    far = facility & (located["outside_km"] > OUTSIDE_LIMIT_KM)
    located.loc[far, "region"] = ""
    return located[POINT_COLUMNS]


def _mine_rows(tables: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    mines = tables["b1-operating-mines"]
    unknown = sorted(set(mines["commodity_group"]) - set(MINE_GROUPS))
    if unknown:
        raise ValueError(f"commodity_group {unknown} is not in PHASES 3.1c, ruling 6")
    return pd.DataFrame(
        {
            "id": "mine-" + mines["objectid"],
            "kind": "mine",
            "name": mines["name"],
            "lon": mines.geometry.x,
            "lat": mines.geometry.y,
            "group": mines["commodity_group"].map(MINE_GROUPS),
            "mw": np.nan,
            "at_sea": False,
        }
    )


def _power_rows(tables: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    stations = tables["b2-power-stations"]
    on = stations[stations["status"] == "Operational"]
    fuels = [fuel(t, d) for t, d in zip(on["primary_fuel_type"], on["primary_fuel_type_descriptor"], strict=True)]
    return pd.DataFrame(
        {
            "id": "power-" + on["objectid"],
            "kind": "power_station",
            "name": on["feature_name"],
            "lon": on.geometry.x,
            "lat": on.geometry.y,
            "group": fuels,
            "mw": on["generation_capacity_mw"].astype("float64"),
            "at_sea": False,
        }
    )


def _curated_rows(tables: Mapping[str, pd.DataFrame]) -> list[pd.DataFrame]:
    frames = []
    for name, kind in CURATED_KINDS.items():
        df = tables[name]
        if "counted" in df.columns:
            # A university that is not counted gets no row (PHASES 3.3a, ruling 2).
            df = df[df["counted"] == "yes"]
        at_sea = df["at_sea"].astype(bool) if "at_sea" in df.columns else False
        frames.append(
            pd.DataFrame(
                {
                    "id": df["id"],
                    "kind": kind,
                    "name": df["name"],
                    "lon": df["lon"].astype(float),
                    "lat": df["lat"].astype(float),
                    "group": "",
                    "mw": np.nan,
                    "at_sea": at_sea,
                }
            )
        )
    return frames


def _locate(rows: pd.DataFrame, regions: gpd.GeoDataFrame) -> pd.DataFrame:
    """The region whose polygon holds each point, else the nearest, with the distance in km."""
    pts = gpd.GeoSeries(gpd.points_from_xy(rows["lon"], rows["lat"]), crs="EPSG:4326").to_crs(CRS)
    geoms = regions.geometry.to_numpy()
    codes = regions["sa3_code"].to_numpy()
    tree = shapely.STRtree(geoms)
    point_idx, region_idx = tree.query(pts.to_numpy(), predicate="intersects")
    region = pd.Series("", index=rows.index, dtype=object)
    outside = pd.Series(0.0, index=rows.index)
    first = pd.Series(region_idx, index=point_idx).groupby(level=0).min()  # a point on a border: lowest index
    region.iloc[first.index] = codes[first.to_numpy()]
    lost = np.setdiff1d(np.arange(len(rows)), first.index)
    if len(lost):
        (near_point, near_region), dist = tree.query_nearest(pts.to_numpy()[lost], return_distance=True, all_matches=False)
        region.iloc[lost[near_point]] = codes[near_region]
        outside.iloc[lost[near_point]] = dist / 1000
    return rows.assign(region=region.to_numpy(), outside_km=outside.to_numpy())


# --- cyclones (ruling 8) ---


def _cyclone_selection(tables: Mapping[str, pd.DataFrame]) -> tuple[gpd.GeoDataFrame, dict[str, int]]:
    """The segments at cyclone strength, and how many rows each step dropped, in order."""
    df = tables["b6-cyclone-tracks"]
    drops: dict[str, int] = {}

    def drop(mask: pd.Series, reason: str) -> None:
        nonlocal df
        drops[reason] = int(mask.sum())
        df = df[~mask]

    drop(df.duplicated(subset=["SID", "ISO_TIME", "TRACK_TYPE"]), "repeated in both files")
    drop(df["ISO_TIME"] < CYCLONE_START, "before 1980")
    drop(df["TRACK_TYPE"].str.startswith("spur"), "a spur track")
    wind = df["BOM_WIND"].fillna(df["WMO_WIND"]).fillna(df["USA_WIND"])
    drop(wind.isna(), "no wind value")
    wind = wind[wind.notna()]
    drop(wind < CYCLONE_KNOTS, "under 34 knots")
    kept = df.assign(wind=wind.reindex(df.index))
    return gpd.GeoDataFrame(kept, geometry=kept.geometry, crs=tables["b6-cyclone-tracks"].crs), drops


def cyclone_segments(tables: Mapping[str, pd.DataFrame]) -> gpd.GeoDataFrame:
    """Track segments at cyclone strength since 1980, in EPSG:4326, with their `wind` in knots."""
    return _cyclone_selection(tables)[0]


def cyclone_drops(tables: Mapping[str, pd.DataFrame]) -> dict[str, int]:
    """Rows not used, by the first reason that dropped them (the Joins table, ruling 3)."""
    return _cyclone_selection(tables)[1]


def cyclone_period(tables: Mapping[str, pd.DataFrame]) -> str:
    """January 1980 to the month of the newest fix in the files."""
    newest = pd.Timestamp(tables["b6-cyclone-tracks"]["ISO_TIME"].max())
    return f"January 1980 to {newest:%B %Y}"


def projected_segments(tables: Mapping[str, pd.DataFrame]) -> gpd.GeoDataFrame:
    """`cyclone_segments` in EPSG:9473, for the distance test. A segment that crosses the
    antimeridian lies near 180°, thousands of km from every region, but projected it would span
    the globe, so it is left out."""
    segments = cyclone_segments(tables)
    bounds = segments.geometry.bounds
    return segments[(bounds["maxx"] - bounds["minx"]) <= 180].to_crs(CRS)


def _cyclones(tables: Mapping[str, pd.DataFrame], regions: gpd.GeoDataFrame) -> pd.Series:
    segments = projected_segments(tables)
    tree = shapely.STRtree(segments.geometry.to_numpy())
    region_idx, seg_idx = tree.query(regions.geometry.to_numpy(), predicate="dwithin", distance=CYCLONE_RADIUS_M)
    pairs = pd.DataFrame({"sa3_code": regions["sa3_code"].to_numpy()[region_idx], "SID": segments["SID"].to_numpy()[seg_idx]})
    return pairs.groupby("sa3_code")["SID"].nunique()


# --- the fire extent (ruling 10) ---


def fire_extent(tables: Mapping[str, pd.DataFrame]) -> shapely.Geometry:
    """The 2019–20 extent south of `FIRE_NORTH_LIMIT`, repaired and projected to EPSG:9473."""
    return _fire_band(tables, -90.0, FIRE_NORTH_LIMIT)


def fire_cut_km2(tables: Mapping[str, pd.DataFrame]) -> float:
    """The area of the extent north of `FIRE_NORTH_LIMIT`, which the cut removes (the Joins table)."""
    return _fire_band(tables, FIRE_NORTH_LIMIT, 90.0).area / 1e6


def _fire_band(tables: Mapping[str, pd.DataFrame], south: float, north: float) -> shapely.Geometry:
    extent = tables["b8-fire-extent-2019-20"].to_crs("EPSG:4326").geometry.to_numpy()
    # The served polygon is not valid (rings cross), so cut with clip_by_rect, which tolerates
    # that, and repair afterwards, as the ruling orders.
    cut = shapely.clip_by_rect(extent, -180, south, 180, north)
    repaired = shapely.union_all(shapely.buffer(cut, 0))
    return gpd.GeoSeries([repaired], crs="EPSG:4326").to_crs(CRS).buffer(0).iloc[0]


def _burnt_share(tables: Mapping[str, pd.DataFrame], regions: gpd.GeoDataFrame) -> pd.Series:
    parts = shapely.get_parts(fire_extent(tables))
    tree = shapely.STRtree(parts)
    region_idx, part_idx = tree.query(regions.geometry.to_numpy(), predicate="intersects")
    areas = shapely.area(shapely.intersection(regions.geometry.to_numpy()[region_idx], parts[part_idx]))
    burnt = pd.Series(areas).groupby(regions["sa3_code"].to_numpy()[region_idx]).sum()
    total = pd.Series(regions.geometry.area.to_numpy(), index=regions["sa3_code"].to_numpy())
    return burnt.reindex(total.index).fillna(0.0) / total


# --- declarations (ruling 9) ---


def declaration_rows(tables: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    """The council rows, each with the newest council edition that contains its code (or none)."""
    df = tables["b7-disaster-declarations"]
    councils = df[df["Location_Type"] == "LGA"].copy()
    mb = tables["a3-mesh-blocks"]
    edition = pd.Series(pd.NA, index=councils.index, dtype="Int64")
    for year in sorted(bridge.LGA_EDITIONS, reverse=True):
        known = set(mb[f"lga_code_{year}"].dropna())
        edition = edition.mask(edition.isna() & councils["Location_code"].isin(known), year)
    lost = sorted(set(councils.loc[edition.isna(), "Location_code"]))
    if lost:
        log.warning("declarations: %d council codes are in no edition: %s", len(lost), lost)
    return councils.assign(edition=edition)


def declaration_period(tables: Mapping[str, pd.DataFrame]) -> str:
    dates = tables["b7-disaster-declarations"]["disaster_start_date"].replace("", pd.NA).dropna()
    return f"{dates.min()} to {dates.max()}"


def _event_hazards(councils: pd.DataFrame) -> pd.DataFrame:
    words = councils.assign(word=councils["hazard_type"].str.split(", ")).explode("word")
    words["word"] = words["word"].fillna("").str.strip()
    unknown = sorted(set(words["word"]) - set(HAZARDS))
    if unknown:
        raise ValueError(f"hazard_type {unknown} is not in PHASES 3.1c, ruling 9")
    return words.assign(hazard=words["word"].map(HAZARDS))[["agrn", "hazard"]].drop_duplicates()


def declared_events(tables: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    """Each pair of event (`agrn`) and region (`sa3_code`) where the event counts (ruling 9)."""
    matched = declaration_rows(tables).dropna(subset=["edition"])
    mb = tables["a3-mesh-blocks"]
    shared = []
    for year, group in matched.groupby("edition"):
        w = bridge.weights("lga", int(year), mesh_blocks=mb)
        pairs = group[["agrn", "Location_code"]].drop_duplicates()
        shared.append(pairs.merge(w, left_on="Location_code", right_on="source_code"))
    columns = ["agrn", "sa3_code", "persons"]
    people = pd.concat([pd.DataFrame(columns=columns), *(s[columns] for s in shared)])
    people = people.groupby(["agrn", "sa3_code"], as_index=False)["persons"].sum()
    region_people = mb.groupby("sa3_code")["persons"].sum()
    people["share"] = people["persons"] / people["sa3_code"].map(region_people)
    return people.loc[people["share"] >= DECLARATION_SHARE, ["agrn", "sa3_code"]].reset_index(drop=True)


def _declarations(tables: Mapping[str, pd.DataFrame], index: pd.Index) -> pd.DataFrame:
    councils = declaration_rows(tables)
    counted = declared_events(tables)
    out = pd.DataFrame(index=index)
    out["declared_disasters"] = counted.groupby("sa3_code")["agrn"].nunique()
    hazards = counted.merge(_event_hazards(councils), on="agrn")
    for h in HAZARD_IDS:
        out[f"declared_{h}"] = hazards[hazards["hazard"] == h].groupby("sa3_code")["agrn"].nunique()
    out = out.fillna(0).astype("float64")
    # The file's STATE column holds the six states, the ACT and the NT: for a region of the Other
    # Territories (code 9…) no row is no data, not no declaration (PHASES 6.3a-3, ruling 1).
    out.loc[index.str.startswith(OTHER_TERRITORIES)] = np.nan
    return out


# --- coastal (ruling 11) ---


def coastal(regions: gpd.GeoDataFrame) -> pd.Series:
    """True where the region's polygon lies within 1 km of the outer edge of the union of all regions."""
    union = shapely.union_all(regions.geometry.to_numpy())
    pieces = []
    for polygon in shapely.get_parts(union):
        ring = shapely.get_coordinates(shapely.get_exterior_ring(polygon))
        step = COAST_PIECE_VERTICES
        pieces += [shapely.linestrings(ring[i : i + step + 1]) for i in range(0, len(ring) - 1, step)]
    tree = shapely.STRtree(pieces)
    region_idx, _ = tree.query(regions.geometry.to_numpy(), predicate="dwithin", distance=COAST_M)
    near = np.zeros(len(regions), dtype=bool)
    near[np.unique(region_idx)] = True
    return pd.Series(near, index=regions.index)


# --- agricultural value (ruling 12) ---


def _agriculture(tables: Mapping[str, pd.DataFrame], index: pd.Index) -> pd.Series:
    rows = agriculture_rows(tables)
    sums = rows.groupby(rows["region_code"].str[:5])["gross_value"].sum(min_count=1)
    return sums.reindex(index)


def agriculture_rows(tables: Mapping[str, pd.DataFrame]) -> pd.DataFrame:
    """The SA2 "Total agriculture" rows (nine-digit codes), withheld ones included."""
    df = tables["b10-agricultural-value"]
    return df[(df["commodity"] == "Total agriculture") & df["region_code"].str.fullmatch(r"\d{9}")]


# --- the metrics table (ruling 13) ---


def place_metrics(tables: Mapping[str, pd.DataFrame], regions: gpd.GeoDataFrame) -> pd.DataFrame:
    """One row per region: every metric id of the ticket and its flag."""
    index = pd.Index(sorted(regions["sa3_code"]), name="sa3_code")
    regions = regions.set_index("sa3_code", drop=False).loc[index].reset_index(drop=True)
    pts = points(tables, regions)
    counted = pts[pts["region"] != ""]
    out = pd.DataFrame(index=index)
    _point_counts(out, counted)
    out["cyclones_100km"] = _cyclones(tables, regions).reindex(index).fillna(0).astype("int64")
    out = out.join(_declarations(tables, index))
    out["black_summer_share"] = _burnt_share(tables, regions).reindex(index)
    out["coastal"] = coastal(regions).to_numpy()
    out["agricultural_value_2020_21"] = _agriculture(tables, index)
    out = out[METRIC_IDS].copy()
    for m in METRIC_IDS:
        out[f"flag_{m}"] = None
    out.loc[out["generation_mw"] == 0, "flag_renewable_share"] = "not_applicable"
    for m in DECLARED_IDS:
        out.loc[out[m].isna(), f"flag_{m}"] = "not_published"
    agri = out["agricultural_value_2020_21"].isna()
    out["flag_agricultural_value_2020_21"] = np.where(agri, "not_published", "aggregated_from_sa2")
    return out.reset_index()


def _point_counts(out: pd.DataFrame, counted: pd.DataFrame) -> None:
    def count(rows: pd.DataFrame) -> pd.Series:
        return rows.groupby("region").size().reindex(out.index).fillna(0).astype("int64")

    def capacity(rows: pd.DataFrame) -> pd.Series:
        return rows.groupby("region")["mw"].sum().reindex(out.index).fillna(0.0)

    mines = counted[counted["kind"] == "mine"]
    out["mines"] = count(mines)
    for g in MINE_GROUP_IDS:
        out[f"mines_{g}"] = count(mines[mines["group"] == g])
    stations = counted[counted["kind"] == "power_station"]
    out["power_stations"] = count(stations)
    out["generation_mw"] = capacity(stations)
    for f in FUEL_IDS:
        out[f"generation_mw_{f}"] = capacity(stations[stations["group"] == f])
    renewable = sum(out[f"generation_mw_{f}"] for f in RENEWABLE)
    out["renewable_share"] = (renewable / out["generation_mw"]).where(out["generation_mw"] > 0)
    out["campuses"] = count(counted[counted["kind"] == "campus"])
    out["research_facilities"] = count(counted[counted["kind"] == "research_facility"])
    out["wonders"] = count(counted[counted["kind"] == "wonder"])
