"""The mesh-block bridge (PHASES 3.1a, ruling 3), on made-up mesh blocks."""

import pandas as pd
import pytest

from ozciv import bridge


def mesh_blocks():
    # Council 100 lies wholly in region 10001. Council 200 straddles 10001 and 10002.
    # Council 300 has a mesh block but nobody in it. Postcode 2000 straddles both regions.
    return pd.DataFrame(
        {
            "mb_code": ["1", "2", "3", "4", "5"],
            "sa3_code": ["10001", "10001", "10002", "10002", "10002"],
            "lga_code_2021": ["100", "200", "200", "200", "300"],
            "lga_code_2022": ["100", "200", "200", "200", "300"],
            "poa_code": ["2000", "2000", "2000", "2001", "2002"],
            "persons": [50, 30, 60, 30, 0],
        }
    )


def test_weights_sum_to_the_mesh_block_total_and_each_unit_shares_sum_to_one():
    w = bridge.weights("lga", 2021, mesh_blocks=mesh_blocks())
    assert w["persons"].sum() == mesh_blocks()["persons"].sum()
    assert w.groupby("source_code")["share"].sum().tolist() == pytest.approx([1.0, 1.0])


def test_a_council_wholly_inside_one_region_maps_to_it_entirely():
    w = bridge.weights("lga", 2021, mesh_blocks=mesh_blocks())
    row = w[w["source_code"] == "100"]
    assert row[["sa3_code", "persons", "share"]].values.tolist() == [["10001", 50, 1.0]]


def test_a_straddling_council_is_split_by_the_people_in_each_region():
    w = bridge.weights("lga", 2022, mesh_blocks=mesh_blocks())
    row = w[w["source_code"] == "200"].set_index("sa3_code")
    assert row["persons"].to_dict() == {"10001": 30, "10002": 90}
    assert row["share"].to_dict() == pytest.approx({"10001": 0.25, "10002": 0.75})


def test_a_unit_with_no_people_gets_no_weights_and_is_reported_unmatched():
    mb = mesh_blocks()
    assert "300" not in set(bridge.weights("lga", 2021, mesh_blocks=mb)["source_code"])
    c = bridge.coverage("lga", 2021, mesh_blocks=mb)
    assert (c.units, c.weighted, c.unmatched) == (3, 2, ["300"])


def test_to_regions_spreads_additive_columns_by_the_shares():
    table = pd.DataFrame({"lga_code": ["100", "200"], "events": [2.0, 8.0], "label": ["a", "b"]})
    out = bridge.to_regions(table, "lga", 2021, ["events"], mesh_blocks=mesh_blocks())
    assert out.set_index("sa3_code")["events"].to_dict() == pytest.approx({"10001": 4.0, "10002": 6.0})
    assert list(out.columns) == ["sa3_code", "events"]


def test_to_regions_converts_postcodes():
    table = pd.DataFrame({"postcode": ["2000", "2001"], "n": [14.0, 1.0]})
    out = bridge.to_regions(table, "postcode", 2021, ["n"], mesh_blocks=mesh_blocks())
    # Postcode 2000: 80 people in 10001, 60 in 10002.
    assert out.set_index("sa3_code")["n"].to_dict() == pytest.approx({"10001": 8.0, "10002": 7.0})


def test_to_regions_drops_codes_with_no_weights():
    table = pd.DataFrame({"lga_code": ["300", "999"], "n": [5.0, 5.0]})
    out = bridge.to_regions(table, "lga", 2021, ["n"], mesh_blocks=mesh_blocks())
    assert out.empty


def test_to_regions_keeps_a_missing_value_missing_rather_than_zero():
    table = pd.DataFrame({"lga_code": ["100"], "n": [float("nan")]})
    out = bridge.to_regions(table, "lga", 2021, ["n"], mesh_blocks=mesh_blocks())
    assert out["n"].isna().all()


def test_to_regions_refuses_numeric_codes_that_would_lose_leading_zeros():
    table = pd.DataFrame({"postcode": [800, 2000], "n": [1.0, 2.0]})
    with pytest.raises(TypeError):
        bridge.to_regions(table, "postcode", 2021, ["n"], mesh_blocks=mesh_blocks())


@pytest.mark.parametrize(("from_", "edition"), [("postcode", 2022), ("lga", 2020), ("lga", 2026), ("suburb", 2021)])
def test_unsupported_editions_are_refused(from_, edition):
    with pytest.raises(ValueError):
        bridge.weights(from_, edition, mesh_blocks=mesh_blocks())
