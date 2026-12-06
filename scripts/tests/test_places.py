"""Facilities, wonders and hazards by region (PHASES 3.1c, rulings 4 to 13), on made-up inputs.

The made-up regions are lon/lat boxes near Alice Springs, projected to EPSG:9473 as the real
ones are. A tenth of a degree is about 10 km there.
"""

import geopandas as gpd
import numpy as np
import pandas as pd
import pytest
from shapely.geometry import LineString, MultiPolygon, Point, box

from ozciv import places

WEST, EAST, FAR = "10001", "10002", "20001"


def regions():
    gdf = gpd.GeoDataFrame(
        {"sa3_code": [WEST, EAST, FAR]},
        geometry=[box(133.0, -25.0, 133.5, -24.5), box(133.5, -25.0, 134.0, -24.5), box(140.0, -30.0, 140.5, -29.5)],
        crs="EPSG:4326",
    )
    return gdf.to_crs("EPSG:9473")


def gdf(rows, crs="EPSG:4326"):
    frame = pd.DataFrame(rows)
    geometry = frame.pop("geometry")
    return gpd.GeoDataFrame(frame, geometry=list(geometry), crs=crs)


def mines(rows=None):
    rows = rows or [
        {"objectid": "1", "name": "Pit A", "state": "NT", "status": "Operating mine", "commodity_group": "Coal",
         "geometry": Point(133.2, -24.8)},
        {"objectid": "2", "name": "Pit B", "state": "NT", "status": "Operating mine",
         "commodity_group": "Base metals - Zn, Pb (Cu, Ag)", "geometry": Point(133.7, -24.8)},
    ]  # fmt: skip
    return gdf(rows)


def power(rows=None):
    base = {"primary_fuel_type_descriptor": None, "state": "NT", "attribute_source_date": 0}
    rows = rows or [
        {"objectid": "10", "feature_name": "Hydro", "status": "Operational", "primary_fuel_type": "Water",
         "generation_capacity_mw": 300.0, "geometry": Point(133.1, -24.9)},
        {"objectid": "11", "feature_name": "Coal", "status": "Operational", "primary_fuel_type": "Fossil",
         "primary_fuel_type_descriptor": "Coal - Black Coal", "generation_capacity_mw": 100.0,
         "geometry": Point(133.2, -24.9)},
        {"objectid": "12", "feature_name": "Old", "status": "Decommissioned", "primary_fuel_type": "Fossil",
         "primary_fuel_type_descriptor": "Coal - Brown Coal", "generation_capacity_mw": 999.0,
         "geometry": Point(133.3, -24.9)},
        {"objectid": "13", "feature_name": "Diesel", "status": "Operational", "primary_fuel_type": "Fossil",
         "primary_fuel_type_descriptor": "Oil - Distillate", "generation_capacity_mw": None,
         "geometry": Point(133.7, -24.9)},
    ]  # fmt: skip
    return gdf([{**base, **r} for r in rows])


def curated_list(kind_rows):
    return pd.DataFrame(kind_rows)


def wonders():
    return pd.DataFrame(
        [
            {"id": "rock", "name": "Rock", "state": "NT", "at_sea": False, "lon": 133.25, "lat": -24.75},
            # About 0.2 degrees (20 km) off the eastern box, at sea: attached all the same.
            {"id": "reef", "name": "Reef", "state": "NT", "at_sea": True, "lon": 134.2, "lat": -24.75},
        ]
    )


def universities():
    return pd.DataFrame(
        [
            {"id": "uni-a", "name": "Uni A", "go8": True, "lon": 133.6, "lat": -24.6, "counted": "yes"},
            # Marked as not counted (PHASES 3.3a, ruling 2): no point, so no campus.
            {"id": "uni-old", "name": "Uni Old", "go8": False, "lon": 133.6, "lat": -24.6, "counted": "replaced"},
            {"id": "uni-none", "name": "Uni None", "go8": False, "lon": 133.6, "lat": -24.6, "counted": "no_campus"},
        ]
    )


def research():
    return pd.DataFrame([{"id": "lab-a", "name": "Lab A", "lon": 133.4, "lat": -24.6}])


def segment(sid, time, lon0, lat0, lon1, lat1, *, bom=None, wmo=None, usa=None, track="main", file="SP"):
    return {"file": file, "SID": sid, "ISO_TIME": time, "TRACK_TYPE": track, "BOM_WIND": bom, "WMO_WIND": wmo,
            "USA_WIND": usa, "geometry": LineString([(lon0, lat0), (lon1, lat1)])}  # fmt: skip


def tracks(rows=None):
    rows = rows or [
        # Storm S1 crosses the western box at cyclone strength.
        segment("S1", "2000-01-01 00:00:00", 132.9, -24.7, 133.2, -24.7, bom=40),
        # Storm S2 is a tropical low near the box: never counted.
        segment("S2", "2001-01-01 00:00:00", 133.1, -24.6, 133.3, -24.6, bom=25),
    ]
    frame = gdf(rows)
    for col in ("BOM_WIND", "WMO_WIND", "USA_WIND"):
        frame[col] = pd.to_numeric(frame[col])
    return frame


def mesh_blocks():
    # Council 100 lies wholly in WEST; council 200 straddles WEST (10 people) and EAST (90 people).
    # Council 300 exists only in the 2021 edition. FAR has 50 people and no council here.
    return pd.DataFrame(
        {
            "mb_code": ["1", "2", "3", "4", "5"],
            "sa3_code": [WEST, WEST, EAST, FAR, EAST],
            **{f"lga_code_{y}": ["100", "200", "200", None, "300" if y == 2021 else "200"] for y in range(2021, 2026)},
            "persons": [30, 10, 90, 50, 0],
        }
    )


def declarations(rows=None):
    rows = rows or [
        ("LGA", "100", "1", "Flood", "2020-01-01"),
        ("LGA", "200", "1", "Flood, Storm", "2020-01-01"),
        ("LGA", "200", "2", "Bushfire", "2021-01-01"),
        ("SAL", "100", "3", "Cyclone", "2022-01-01"),
    ]
    return pd.DataFrame(rows, columns=["Location_Type", "Location_code", "agrn", "hazard_type", "disaster_start_date"])


def fire():
    # One burnt square in WEST's south-west quarter, and a big northern burn that the cut removes.
    shape = MultiPolygon([box(133.0, -25.0, 133.25, -24.75), box(130.0, -15.0, 131.0, -14.0)])
    return gpd.GeoDataFrame({"FID": ["1"]}, geometry=[shape], crs="EPSG:4326")


def agriculture(rows=None):
    rows = rows or [
        ("0", "Total agriculture", 1000.0, False),
        ("100011001", "Total agriculture", 400.0, False),
        ("100011002", "Total agriculture", np.nan, True),
        ("100011002", "Wheat", 50.0, False),
        ("100021001", "Total agriculture", np.nan, True),
        ("200011001", "Total agriculture", 0.0, False),
    ]
    return pd.DataFrame(rows, columns=["region_code", "commodity", "gross_value", "withheld"])


def tables(**override):
    t = {
        "b1-operating-mines": mines(),
        "b2-power-stations": power(),
        "b6-cyclone-tracks": tracks(),
        "b7-disaster-declarations": declarations(),
        "b8-fire-extent-2019-20": fire(),
        "b10-agricultural-value": agriculture(),
        "a3-mesh-blocks": mesh_blocks(),
        "wonders": wonders(),
        "universities": universities(),
        "research_facilities": research(),
    }
    t.update(override)
    return t


# --- ruling 4 and 5: points and their regions ---


def test_points_give_each_facility_and_wonder_an_id_kind_and_region():
    out = places.points(tables(), regions()).set_index("id")
    assert set(out.index) == {"mine-1", "mine-2", "power-10", "power-11", "power-13", "uni-a", "lab-a", "rock", "reef"}
    assert out.loc["mine-1", ["kind", "region", "group"]].tolist() == ["mine", WEST, "coal"]
    assert out.loc["mine-2", ["region", "group"]].tolist() == [EAST, "base_metals"]
    assert out.loc["power-11", ["kind", "group", "mw"]].tolist() == ["power_station", "coal", 100.0]
    assert out.loc["power-13", "group"] == "other_fossil"
    assert out.loc["uni-a", ["kind", "region", "group"]].tolist() == ["campus", EAST, ""]
    assert out.loc["lab-a", ["kind", "region"]].tolist() == ["research_facility", WEST]
    assert out.loc["rock", ["kind", "region", "outside_km", "at_sea"]].tolist() == ["wonder", WEST, 0.0, False]
    assert pd.isna(out.loc["uni-a", "mw"])
    assert list(places.points(tables(), regions()).columns) == [
        "id", "kind", "name", "lon", "lat", "region", "outside_km", "group", "mw", "at_sea",
    ]  # fmt: skip


def test_power_stations_that_are_not_operational_get_no_row():
    out = places.points(tables(), regions())
    assert "power-12" not in set(out["id"])


def test_a_wonder_outside_every_region_is_attached_to_the_nearest_with_its_distance():
    out = places.points(tables(), regions()).set_index("id")
    assert out.loc["reef", "region"] == EAST
    assert out.loc["reef", "outside_km"] == pytest.approx(20.2, abs=1.0)
    assert out.loc["reef", "at_sea"]


def test_a_facility_just_outside_is_attached_and_one_far_outside_is_left_without_a_region():
    near = {"objectid": "3", "name": "Near", "state": "NT", "status": "Operating mine", "commodity_group": "Coal",
            "geometry": Point(134.03, -24.8)}  # fmt: skip
    far = {**near, "objectid": "4", "name": "Far", "geometry": Point(134.2, -24.8)}
    out = places.points(tables(**{"b1-operating-mines": mines([near, far])}), regions()).set_index("id")
    assert out.loc["mine-3", "region"] == EAST
    assert 2 < out.loc["mine-3", "outside_km"] < places.OUTSIDE_LIMIT_KM
    assert out.loc["mine-4", "region"] == ""
    assert out.loc["mine-4", "outside_km"] > places.OUTSIDE_LIMIT_KM


def test_an_unknown_commodity_group_or_fuel_fails():
    odd = mines()
    odd.loc[0, "commodity_group"] = "Unobtainium"
    with pytest.raises(ValueError, match="Unobtainium"):
        places.points(tables(**{"b1-operating-mines": odd}), regions())
    odd_power = power()
    odd_power.loc[0, "primary_fuel_type"] = "Fusion"
    with pytest.raises(ValueError, match="Fusion"):
        places.points(tables(**{"b2-power-stations": odd_power}), regions())


@pytest.mark.parametrize(
    ("fuel", "descriptor", "group"),
    [
        ("Fossil", "Natural Gas - Coal Seam Gas", "gas"),
        ("Fossil", "Coal", "coal"),
        ("Fossil", None, "other_fossil"),
        ("Wind/solar", None, "wind"),
        ("Solar", None, "solar"),
        ("Biomass Or Waste", None, "biomass"),
        (None, None, "other"),
    ],
)
def test_fuels_follow_ruling_7(fuel, descriptor, group):
    assert places.fuel(fuel, descriptor) == group


def test_every_mine_group_value_of_ruling_6_maps_to_its_group():
    assert places.MINE_GROUPS["Heavy mineral sands - Ti, Zr, REE"] == "mineral_sands"
    assert places.MINE_GROUPS["Battery/alloy metals - Ni (Co, Cu, PGE, Sc)"] == "battery_minerals"
    assert places.MINE_GROUPS["Rare earth elements"] == "other"
    assert len(places.MINE_GROUPS) == 18
    assert set(places.MINE_GROUPS.values()) == set(places.MINE_GROUP_IDS)


# --- ruling 8: cyclones ---


def test_cyclone_segments_drop_repeats_old_storms_spurs_and_weak_or_windless_segments():
    rows = [
        segment("A", "1990-01-01 00:00:00", 133.0, -24.7, 133.1, -24.7, bom=50, file="SP"),
        segment("A", "1990-01-01 00:00:00", 133.0, -24.7, 133.1, -24.7, bom=50, file="SI"),  # repeat
        segment("B", "1979-12-31 21:00:00", 133.0, -24.7, 133.1, -24.7, bom=80),  # before 1980
        segment("C", "1995-01-01 00:00:00", 133.0, -24.7, 133.1, -24.7, bom=80, track="spur-main"),
        segment("D", "1996-01-01 00:00:00", 133.0, -24.7, 133.1, -24.7, wmo=34),  # WMO when no BOM
        segment("E", "1997-01-01 00:00:00", 133.0, -24.7, 133.1, -24.7, usa=33),  # under 34
        segment("F", "1998-01-01 00:00:00", 133.0, -24.7, 133.1, -24.7),  # no wind
        segment("G", "1999-01-01 00:00:00", 133.0, -24.7, 133.1, -24.7, bom=20, usa=60),  # BOM wins
    ]
    kept = places.cyclone_segments(tables(**{"b6-cyclone-tracks": tracks(rows)}))
    assert sorted(kept["SID"]) == ["A", "D"]
    assert kept.set_index("SID").loc["D", "wind"] == 34
    drops = places.cyclone_drops(tables(**{"b6-cyclone-tracks": tracks(rows)}))
    assert drops == {
        "repeated in both files": 1,
        "before 1980": 1,
        "a spur track": 1,
        "no wind value": 1,
        "under 34 knots": 2,
    }


def test_cyclones_count_distinct_storms_at_strength_within_100_km():
    rows = [
        segment("S1", "2000-01-01 00:00:00", 132.9, -24.7, 133.2, -24.7, bom=40),
        segment("S1", "2000-01-01 06:00:00", 133.2, -24.7, 133.4, -24.7, bom=45),  # same storm again
        segment("S2", "2001-01-01 00:00:00", 133.1, -24.6, 133.3, -24.6, bom=25),  # a low
        # About 0.8 degrees (80 km) east of EAST: within 100 km of EAST, not of WEST.
        segment("S3", "2002-01-01 00:00:00", 134.8, -24.9, 134.8, -24.6, bom=60),
    ]
    out = places.place_metrics(tables(**{"b6-cyclone-tracks": tracks(rows)}), regions()).set_index("sa3_code")
    assert out.loc[WEST, "cyclones_100km"] == 1  # S1; S3 is 130 km off and S2 a low
    assert out.loc[EAST, "cyclones_100km"] == 2  # S1 ends 10 km short of it; S3
    assert out.loc[FAR, "cyclones_100km"] == 0


# --- ruling 10: the fire extent ---


def test_the_fire_extent_is_cut_at_20_degrees_south_and_shared_by_area():
    extent = places.fire_extent(tables())
    assert places.FIRE_NORTH_LIMIT == -20.0
    burnt = gpd.GeoSeries([box(133.0, -25.0, 133.25, -24.75)], crs="EPSG:4326").to_crs("EPSG:9473")
    assert extent.area == pytest.approx(burnt.area.iloc[0], rel=1e-6)
    out = places.place_metrics(tables(), regions()).set_index("sa3_code")
    assert out.loc[WEST, "black_summer_share"] == pytest.approx(0.25, abs=0.005)
    assert out.loc[EAST, "black_summer_share"] == 0.0


# --- ruling 9: declarations ---


def test_a_declaration_counts_where_its_councils_hold_a_quarter_of_the_people():
    out = places.place_metrics(tables(), regions()).set_index("sa3_code")
    # Event 1: councils 100 and 200. WEST shares 30 + 10 of its 40 people; EAST 90 of 90.
    # Event 2: council 200 only. WEST shares 10 of 40 (exactly 0.25); EAST 90 of 90.
    # Event 3 is a suburb row: dropped.
    assert out.loc[WEST, "declared_disasters"] == 2
    assert out.loc[EAST, "declared_disasters"] == 2
    assert out.loc[FAR, "declared_disasters"] == 0
    assert out.loc[EAST, ["declared_flood", "declared_storm", "declared_bushfire", "declared_cyclone"]].tolist() == [
        1, 1, 1, 0,
    ]  # fmt: skip


def test_a_council_only_in_an_older_edition_uses_that_edition():
    rows = [("LGA", "300", "9", "Earthquake", "2019-01-01"), ("LGA", "100", "8", "", "2019-01-01")]
    events = places.declaration_rows(tables(**{"b7-disaster-declarations": declarations(rows)}))
    assert events.set_index("Location_code")["edition"].to_dict() == {"300": 2021, "100": 2025}
    out = places.place_metrics(tables(**{"b7-disaster-declarations": declarations(rows)}), regions())
    # Council 300 has nobody in it, so event 9 counts nowhere; event 8 (empty hazard) is `other`.
    assert out.set_index("sa3_code").loc[WEST, ["declared_disasters", "declared_other"]].tolist() == [1, 1]


def test_6_3a_3_row_1_no_count_where_the_source_does_not_reach():
    # PHASES 6.3a-3, ruling 1: a region of the Other Territories (code 9…) has no count and no
    # parts, flagged `not_published`; a region of a state or of the ACT with no rows has 0.
    territory, act = "90101", "80101"
    gdf_ = gpd.GeoDataFrame(
        {"sa3_code": [WEST, EAST, FAR, act, territory]},
        geometry=[box(133.0, -25.0, 133.5, -24.5), box(133.5, -25.0, 134.0, -24.5), box(140.0, -30.0, 140.5, -29.5),
                  box(149.0, -35.5, 149.2, -35.3), box(105.5, -10.6, 105.7, -10.4)],  # fmt: skip
        crs="EPSG:4326",
    ).to_crs("EPSG:9473")
    out = places.place_metrics(tables(), gdf_).set_index("sa3_code")
    counts = ["declared_disasters", *(f"declared_{h}" for h in places.HAZARD_IDS)]
    for m in counts:
        assert pd.isna(out.loc[territory, m]), m
        assert out.loc[territory, f"flag_{m}"] == "not_published"
        assert out.loc[FAR, m] == 0
        assert out.loc[FAR, f"flag_{m}"] is None
        assert out.loc[act, m] == 0
        assert out.loc[act, f"flag_{m}"] is None
    assert out.loc[WEST, "declared_disasters"] == 2  # the counted regions are as before


def test_an_unknown_hazard_word_fails():
    rows = [("LGA", "100", "1", "Locusts", "2020-01-01")]
    with pytest.raises(ValueError, match="Locusts"):
        places.place_metrics(tables(**{"b7-disaster-declarations": declarations(rows)}), regions())


# --- rulings 6, 7, 11, 12 and 13: the metrics table ---


def test_place_metrics_has_one_row_per_region_and_33_metrics_with_flags():
    out = places.place_metrics(tables(), regions())
    assert list(out["sa3_code"]) == sorted([WEST, EAST, FAR])
    assert len(places.METRIC_IDS) == 33
    for m in places.METRIC_IDS:
        assert m in out.columns and f"flag_{m}" in out.columns
    assert "state" not in out.columns


def test_counts_capacity_and_renewable_share():
    out = places.place_metrics(tables(), regions()).set_index("sa3_code")
    assert out.loc[WEST, ["mines", "mines_coal", "power_stations", "generation_mw"]].tolist() == [1, 1, 2, 400.0]
    assert out.loc[WEST, ["generation_mw_hydro", "generation_mw_coal"]].tolist() == [300.0, 100.0]
    assert out.loc[WEST, "renewable_share"] == pytest.approx(0.75)
    # EAST has one station with no capacity: it counts, adds 0 MW, and the share does not apply.
    assert out.loc[EAST, ["power_stations", "generation_mw"]].tolist() == [1, 0.0]
    assert pd.isna(out.loc[EAST, "renewable_share"])
    assert out.loc[EAST, "flag_renewable_share"] == "not_applicable"
    assert out.loc[FAR, ["mines", "power_stations", "generation_mw", "wonders", "campuses"]].tolist() == [0, 0, 0, 0, 0]
    assert pd.isna(out.loc[FAR, "flag_mines"])


def test_campuses_facilities_and_wonders_are_counted_by_region():
    out = places.place_metrics(tables(), regions()).set_index("sa3_code")
    assert out.loc[EAST, ["campuses", "research_facilities", "wonders"]].tolist() == [1, 0, 1]
    assert out.loc[WEST, ["campuses", "research_facilities", "wonders"]].tolist() == [0, 1, 1]


def test_agricultural_value_sums_published_sa2_totals_and_marks_the_rest_missing():
    out = places.place_metrics(tables(), regions()).set_index("sa3_code")
    assert out.loc[WEST, "agricultural_value_2020_21"] == 400.0
    assert out.loc[WEST, "flag_agricultural_value_2020_21"] == "aggregated_from_sa2"
    assert pd.isna(out.loc[EAST, "agricultural_value_2020_21"])  # its one SA2 is withheld
    assert out.loc[EAST, "flag_agricultural_value_2020_21"] == "not_published"
    assert out.loc[FAR, "agricultural_value_2020_21"] == 0.0  # a published zero stays zero


def test_coastal_means_within_1_km_of_the_outer_edge_of_all_regions():
    # Three boxes in a row with a fourth wrapped around the middle one's north: the middle box
    # touches the outer edge only on its south side; a box enclosed on all sides is not coastal.
    ring = gpd.GeoDataFrame(
        {"sa3_code": ["1", "2", "3", "4", "5"]},
        geometry=[
            box(0, 0, 10_000, 10_000),
            box(10_000, 0, 20_000, 10_000),
            box(20_000, 0, 30_000, 10_000),
            box(0, 10_000, 30_000, 20_000).difference(box(12_000, 12_000, 18_000, 18_000)),
            box(12_000, 12_000, 18_000, 18_000),
        ],
        crs="EPSG:9473",
    )
    assert places.coastal(ring).tolist() == [True, True, True, True, False]


def test_a_segment_across_the_antimeridian_is_not_counted_near_every_region():
    rows = [segment("X", "2000-01-01 00:00:00", 179.9, -24.7, -179.9, -24.7, bom=80)]
    out = places.place_metrics(tables(**{"b6-cyclone-tracks": tracks(rows)}), regions())
    assert out["cyclones_100km"].tolist() == [0, 0, 0]


def test_a_council_code_in_no_edition_is_logged(caplog):
    rows = [("LGA", "999", "1", "Flood", "2020-01-01")]
    with caplog.at_level("WARNING", logger="ozciv.places"):
        events = places.declaration_rows(tables(**{"b7-disaster-declarations": declarations(rows)}))
    assert events["edition"].isna().all()
    assert "999" in caplog.text


def test_a_point_on_a_shared_corner_gets_the_same_region_whatever_the_order_of_regions():
    corner = pd.DataFrame([{"id": "lab-c", "name": "Corner", "lon": 133.5, "lat": -25.0}])
    t = tables(research_facilities=corner)
    forward = places.points(t, regions()).set_index("id").loc["lab-c", "region"]
    backward = places.points(t, regions().iloc[::-1]).set_index("id").loc["lab-c", "region"]
    assert forward == backward == WEST
