"""The evaluator (PHASES 3.3a, rulings 4 to 9; acceptance 4 to 6).

Made-up metric names (`zeta`, `omega`, ...) are used on purpose: `score.py` must know none of them.
"""

import csv
import io
import json
import math
from pathlib import Path

import pytest

from ozciv import score

ROOT = Path(__file__).resolve().parents[2]
FROZEN = ROOT / "data" / "frozen"
REPORTS = ROOT / "reports"


def table_text(columns: list[str], rows: list[list[str]]) -> str:
    """A region table as `report.to_csv` writes it: code, name, state, then each column and its flag."""
    header = ["code", "name", "state"]
    for c in columns:
        header += [c, f"flag_{c}"]
    lines = [",".join(header)]
    for i, row in enumerate(rows):
        cells = [f"{10001 + i}", f"Region {i + 1}", "NSW"]
        for v in row:
            cells += [v, ""]
        lines.append(",".join(cells))
    return "\n".join(lines) + "\n"


def config(badges=(), fallbacks=None, traits=(), units=None, max_traits=3):
    return {
        "spread_unit": {"units": units or {}},
        "badges": list(badges),
        "fallbacks": list(fallbacks) if fallbacks is not None else [{"id": "plain", "conditions": []}],
        "traits": list(traits),
        "max_traits": max_traits,
    }


def yields_config(quantities=None, yields=()):
    return {"quantities": quantities or {}, "yields": list(yields)}


def cond(metric, op, threshold):
    return {"metric": metric, "op": op, "threshold": threshold}


def badge(bid, conditions, margin_on, replaces=(), variant=None):
    b = {"id": bid, "conditions": conditions, "margin_on": margin_on, "replaces": list(replaces)}
    if variant:
        b["variant"] = variant
    return b


def run(columns, rows, badges_cfg, yields_cfg=None):
    table = score.read_table(table_text(columns, rows))
    return score.evaluate(table, badges_cfg, yields_cfg or yields_config())


# --- ruling 4: reading the table ---


def test_read_table_types_each_cell_as_the_region_table_writes_it():
    text = "code,name,state,in_capital_city,flag_in_capital_city,zeta,flag_zeta\n01001,A,NSW,true,,1.5,\n01002,B,VIC,false,,,not_published\n"
    t = score.read_table(text)
    assert t["code"].tolist() == ["01001", "01002"]
    assert t["in_capital_city"].tolist() == [True, False]
    assert t.at[0, "zeta"] == 1.5 and math.isnan(t.at[1, "zeta"])
    assert score.missing(t.at[0, "flag_zeta"]) and t.at[1, "flag_zeta"] == "not_published"


# --- ruling 7: quantities ---


def test_sum_is_missing_when_any_part_is_missing():
    t = score.read_table(table_text(["zeta", "omega"], [["1", "2"], ["3", ""]]))
    q = score.quantities(t, yields_config({"both": {"kind": "sum", "of": ["zeta", "omega"]}}))
    assert q.at[0, "both"] == 3.0 and score.missing(q.at[1, "both"])


def test_mean_percentile_rank_counts_each_metric_over_its_own_regions_with_a_value():
    rows = [["10", "1"], ["20", "2"], ["20", "3"], ["", "4"], ["40", "5"]]
    t = score.read_table(table_text(["zeta", "omega"], rows))
    spec = {"kind": "mean_percentile_rank", "of": ["zeta", "omega"], "weights": [1, 3]}
    q = score.quantities(t, yields_config({"rank": spec}))["rank"].tolist()
    # zeta ranks over 4 regions: 25, 75, 75, -, 100; omega over 5: 20, 40, 60, 80, 100.
    assert q[0] == pytest.approx(21.25) and q[1] == pytest.approx(48.75) and q[2] == pytest.approx(63.75)
    assert score.missing(q[3]) and q[4] == pytest.approx(100.0)


# --- acceptance 5: the config drives it ---


def test_a_made_up_config_gives_the_result_worked_out_by_hand():
    rows = [["0.5", "0.5", "true"], ["1", "1", "true"], ["1", "2", "true"], ["2", "2", "false"], ["2", "3", "true"]]
    badges_cfg = config(
        badges=[badge("alpha", [cond("both", ">=", 3), cond("ok", "is", True)], "both")],
        fallbacks=[{"id": "plain", "conditions": []}],
        traits=[{"id": "tall", "any_of": [[{"yield": "y1", "op": ">=", "threshold": 8}]]}],
        units={"both": {"op": ">=", "unit": 2.0}},
    )
    yields_cfg = yields_config({"both": {"kind": "sum", "of": ["zeta", "omega"]}}, [{"id": "y1", "quantity": "both"}])
    result = run(["zeta", "omega", "ok"], rows, badges_cfg, yields_cfg)
    # Quantities 1..5: breaks 1.4, 1.8, ..., 4.6; yields 1, 3, 5, 8, 10.
    assert result.breaks["y1"] == pytest.approx([1.4, 1.8, 2.2, 2.6, 3.0, 3.4, 3.8, 4.2, 4.6])
    got = [(r["badge"], r["margin"], r["runner_up"], r["passing"], r["traits"], r["yield_y1"]) for r in result.rows]
    assert got == [
        ("plain", None, None, [], [], 1),
        ("plain", None, None, [], [], 3),
        ("alpha", 0.0, None, ["alpha"], [], 5),
        ("plain", None, None, [], ["tall"], 8),
        ("alpha", 1.0, None, ["alpha"], ["tall"], 10),
    ]
    assert [r["both"] for r in result.rows] == [1.0, 2.0, 3.0, 4.0, 5.0]
    assert result.rows[2]["checks"] == [
        {"metric": "both", "op": ">=", "threshold": 3, "value": 3.0, "pass": True},
        {"metric": "ok", "op": "is", "threshold": True, "value": True, "pass": True},
    ]
    assert result.rows[0]["checks"] == []
    assert [r["code"] for r in result.rows] == ["10001", "10002", "10003", "10004", "10005"]


# --- acceptance 6: each branch of the procedure ---


def test_a_less_than_condition():
    cfg = config(fallbacks=[{"id": "sparse", "conditions": [cond("zeta", "<", 0.5)]}, {"id": "plain", "conditions": []}])
    result = run(["zeta"], [["0.4"], ["0.5"]], cfg)
    assert [r["badge"] for r in result.rows] == ["sparse", "plain"]


def test_is_with_false():
    cfg = config(badges=[badge("b", [cond("cap", "is", False), cond("zeta", ">=", 1)], "zeta")], units={"zeta": {"op": ">=", "unit": 1.0}})
    result = run(["cap", "zeta"], [["false", "2"], ["true", "2"], ["", "2"]], cfg)
    assert [r["badge"] for r in result.rows] == ["b", "plain", "plain"]


def test_a_yield_condition_reads_the_yield():
    yields_cfg = yields_config(yields=[{"id": "gold", "quantity": "zeta"}])
    cfg = config(traits=[{"id": "rich", "any_of": [[{"yield": "gold", "op": ">=", "threshold": 10}]]}])
    rows = [[str(v)] for v in range(1, 12)]
    result = run(["zeta"], rows, cfg, yields_cfg)
    assert [r["yield_gold"] for r in result.rows][-1] == 10
    assert [r["traits"] for r in result.rows] == [[]] * 10 + [["rich"]]


def test_a_missing_value_does_not_pass_and_has_no_yield():
    yields_cfg = yields_config(yields=[{"id": "gold", "quantity": "zeta"}])
    cfg = config(badges=[badge("b", [cond("zeta", ">=", 0)], "zeta")], units={"zeta": {"op": ">=", "unit": 1.0}})
    result = run(["zeta"], [["1"], [""], ["3"]], cfg, yields_cfg)
    row = result.rows[1]
    assert row["badge"] == "plain" and row["passing"] == [] and row["yield_gold"] is None
    assert result.breaks["gold"] == pytest.approx([1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.4, 2.6, 2.8])


def test_a_tie_goes_to_the_badge_listed_first():
    cfg = config(
        badges=[badge("first", [cond("zeta", ">=", 1)], "zeta"), badge("second", [cond("zeta", ">=", 1)], "zeta")],
        units={"zeta": {"op": ">=", "unit": 1.0}},
    )
    row = run(["zeta"], [["2"]], cfg).rows[0]
    assert (row["badge"], row["runner_up"], row["margin"]) == ("first", "second", 1.0)


def test_replaces_drops_a_badge_from_the_contest_but_not_from_passing():
    cfg = config(
        badges=[
            badge("small", [cond("zeta", ">=", 1)], "zeta"),
            badge("rare", [cond("omega", ">=", 1)], "omega", replaces=["small"]),
        ],
        units={"zeta": {"op": ">=", "unit": 1.0}, "omega": {"op": ">=", "unit": 1.0}},
    )
    row = run(["zeta", "omega"], [["9", "1.5"]], cfg).rows[0]
    assert (row["badge"], row["margin"], row["runner_up"], row["passing"]) == ("rare", 0.5, None, ["small", "rare"])


def test_margin_on_a_less_or_equal_condition_is_taken_below_the_threshold():
    cfg = config(badges=[badge("low", [cond("zeta", "<=", 0.45)], "zeta")], units={"zeta": {"op": "<=", "unit": 0.25}})
    row = run(["zeta"], [["0.2"]], cfg).rows[0]
    assert row["badge"] == "low" and row["margin"] == pytest.approx(1.0)


def test_a_variant_that_applies_and_one_that_does_not():
    variant = {"id": "green", "when": [cond("share", ">=", 0.5)]}
    cfg = config(badges=[badge("power", [cond("mw", ">=", 1000)], "mw", variant=variant)], units={"mw": {"op": ">=", "unit": 500.0}})
    result = run(["mw", "share"], [["1500", "0.6"], ["1500", "0.4"], ["1500", ""]], cfg)
    assert [(r["badge"], r["variant"]) for r in result.rows] == [("power", "green"), ("power", None), ("power", None)]
    assert [c["metric"] for c in result.rows[0]["checks"]] == ["mw", "share"]
    assert [c["metric"] for c in result.rows[1]["checks"]] == ["mw"]


def test_a_fallback_with_no_conditions_always_passes():
    cfg = config(fallbacks=[{"id": "never", "conditions": [cond("zeta", ">=", 100)]}, {"id": "always", "conditions": []}])
    row = run(["zeta"], [[""]], cfg).rows[0]
    assert (row["badge"], row["margin"], row["runner_up"], row["variant"], row["checks"]) == ("always", None, None, None, [])


def test_four_traits_are_all_returned_in_the_configs_order():
    traits = [
        {"id": "t1", "any_of": [[cond("zeta", ">=", 1)]]},
        {"id": "t2", "any_of": [[cond("zeta", ">=", 100)], [cond("omega", "<=", 5)]]},
        {"id": "t3", "any_of": [[cond("zeta", ">=", 1), cond("omega", ">=", 1)]]},
        {"id": "t4", "any_of": [[cond("omega", "<", 3)]]},
        {"id": "t5", "any_of": [[cond("zeta", ">=", 1), cond("omega", ">=", 9)]]},
    ]
    row = run(["zeta", "omega"], [["2", "2"]], config(traits=traits, max_traits=3)).rows[0]
    assert row["traits"] == ["t1", "t2", "t3", "t4"]


def test_a_margin_on_that_names_no_condition_raises():
    cfg = config(badges=[badge("b", [cond("zeta", ">=", 1)], "omega")], units={"omega": {"op": ">=", "unit": 1.0}})
    with pytest.raises(ValueError, match="margin_on"):
        run(["zeta", "omega"], [["1", "1"]], cfg)


def test_a_unit_whose_op_differs_raises():
    cfg = config(badges=[badge("b", [cond("zeta", ">=", 1)], "zeta")], units={"zeta": {"op": "<=", "unit": 1.0}})
    with pytest.raises(ValueError, match="op"):
        run(["zeta"], [["1"]], cfg)


def test_a_margin_on_with_no_unit_raises():
    cfg = config(badges=[badge("b", [cond("zeta", ">=", 1)], "zeta")])
    with pytest.raises(ValueError, match="unit"):
        run(["zeta"], [["1"]], cfg)


# --- ruling 9: the spread units ---


def test_spread_units_are_worked_out_over_the_regions_with_a_value_to_four_figures():
    rows = [[str(k / 3), str(k / 3)] for k in range(1, 12)] + [["", ""]]
    t = score.read_table(table_text(["zeta", "omega"], rows))
    units = {"zeta": {"op": ">=", "unit": 0}, "omega": {"op": "<=", "unit": 0}}
    got = score.spread_units(t, config(units=units))
    assert got == {"zeta": 1.333, "omega": 1.333}


# --- acceptance 4: the golden file ---


def test_golden_rows_reproduce_the_golden_file():
    table = score.read_table((REPORTS / "region_metrics.csv").read_text(encoding="utf-8"))
    badges_cfg = json.loads((FROZEN / "badges.config.json").read_text(encoding="utf-8"))
    yields_cfg = json.loads((FROZEN / "yields.config.json").read_text(encoding="utf-8"))
    got = score.golden_rows(table, score.evaluate(table, badges_cfg, yields_cfg))
    with open(REPORTS / "scoring_calibration.csv", encoding="utf-8", newline="") as f:
        want = list(csv.DictReader(f))
    assert len(want) == 340 and len(want[0]) == 15
    assert [list(r) for r in got] == [list(r) for r in want]
    diffs = [(w["code"], k, g[k], w[k]) for g, w in zip(got, want, strict=True) for k in w if g[k] != w[k]]
    assert diffs == []


def test_golden_rows_write_missing_values_as_empty_cells():
    quantities = {"production_share": {"kind": "sum", "of": ["zeta"]}, "science": {"kind": "sum", "of": ["omega"]}}
    yields_cfg = yields_config(quantities, [{"id": "y", "quantity": "zeta"}])
    t = score.read_table(table_text(["zeta", "omega"], [["", "50"], ["1", "2"]]))
    row = score.golden_rows(t, score.evaluate(t, config(), yields_cfg))[0]
    assert list(row) == ["code", "name", "badge", "margin", "runner_up", "passing", "traits", "yield_y", "production_share", "science"]
    assert (row["badge"], row["margin"], row["runner_up"], row["passing"], row["yield_y"]) == ("plain", "", "", "", "")
    assert row["production_share"] == "" and row["science"] == "50.0000"


def test_the_csv_writer_round_trips_through_read_table():
    text = io.StringIO()
    csv.writer(text, lineterminator="\n").writerows([["code", "name", "state"], ["10102", "A, B", "NSW"]])
    assert score.read_table(text.getvalue()).at[0, "name"] == "A, B"
