"""The whole grid build on made-up inputs: invariants, schema, byte-identical reruns, the CLI.

The made-up map is a mainland of fifteen 40 km squares with a "city" of nine 4 km squares cut out
of one of them, and an island of two regions. At a 10 km hex width the city is about 1.7 hexes of
true area, so seating must enlarge it. The map is turned 17° so its straight edges cross the lattice
at an angle, as a real coastline does; aligned with it, no land threshold gets within 1%.
"""

import hashlib
import json
import math

import numpy as np
import pytest
from shapely import affinity
from shapely.geometry import box

from ozciv import cli
from ozciv.grid import build, gridfile, landmask
from ozciv.grid.inputs import GridInputs, PopulationGrid, Regions

KM = 1000.0
WIDTH_KM = 10
CITY = "Greater Testville"
TURN_DEG = 17.0


def synthetic_inputs() -> GridInputs:
    city_box = box(100 * KM, 60 * KM, 112 * KM, 72 * KM)
    rows = []  # (code, name, capital, sa4, geometry, population)
    n = 0
    for col in range(5):
        for row in range(3):
            tile = box(col * 40 * KM, row * 40 * KM, (col + 1) * 40 * KM, (row + 1) * 40 * KM)
            if tile.intersects(city_box):
                tile = tile.difference(city_box)
            n += 1
            rows.append((f"1{n:04d}", f"Mainland {n}", None, f"Outer {col}", tile, 10_000))
    k = 0
    for i in range(3):
        for j in range(3):
            k += 1
            geom = box((100 + 4 * i) * KM, (60 + 4 * j) * KM, (104 + 4 * i) * KM, (64 + 4 * j) * KM)
            rows.append((f"3{k:04d}", f"City {k}", CITY, "Testville", geom, 50_000))
    rows.append(("60001", "Island West", None, "Island", box(260 * KM, 0, 280 * KM, 40 * KM), 3_000))
    rows.append(("60002", "Island East", None, "Island", box(280 * KM, 0, 300 * KM, 40 * KM), 2_000))
    rows.sort(key=lambda t: t[0])

    xs, ys, vs = [], [], []
    for i in range(12):
        for j in range(12):
            xs.append((100.5 + i) * KM)
            ys.append((60.5 + j) * KM)
            vs.append(100.0 + 7 * i + 3 * j)
    for x in range(10, 200, 20):
        for y in range(10, 120, 20):
            xs.append(x * KM)
            ys.append(y * KM)
            vs.append(5.0)
    xs += [270 * KM, 290 * KM]
    ys += [20 * KM, 20 * KM]
    vs += [40.0, 30.0]

    turn = math.radians(TURN_DEG)
    x, y = np.array(xs), np.array(ys)
    xs, ys = x * math.cos(turn) - y * math.sin(turn), x * math.sin(turn) + y * math.cos(turn)
    regions = Regions(
        code=[t[0] for t in rows],
        name=[t[1] for t in rows],
        capital=[t[2] for t in rows],
        sa4=[t[3] for t in rows],
        geometry=np.array([affinity.rotate(t[4], TURN_DEG, origin=(0, 0)) for t in rows], dtype=object),
        population=np.array([t[5] for t in rows], dtype=np.int64),
    )
    return GridInputs(
        regions=regions,
        inset=["90101"],
        pop_grid=PopulationGrid(np.array(xs), np.array(ys), np.array(vs)),
        hashes={"made-up/input": "0" * 64},
    )


@pytest.fixture(scope="module")
def built(tmp_path_factory):
    out = tmp_path_factory.mktemp("grid")
    data = synthetic_inputs()
    code = build.run(data, out, (WIDTH_KM,), overrides=[], pictures=True, log=lambda *_: None)
    return code, out, data


def _sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def test_the_build_passes_and_writes_every_output(built):
    code, out, _ = built
    assert code == 0
    folder = out / str(WIDTH_KM)
    for name in ("grid.json", "metrics.json", "run.json", "national.png", "national_silhouette.png", "testville.png",
                 "south_east_queensland.png", "tasmania.png", "top_end.png"):
        assert (folder / name).exists(), name
    assert (out / "summary.md").exists()
    summary = (out / "summary.md").read_text(encoding="utf-8")
    assert f"| {WIDTH_KM} km |" in summary and "Capacity-1 arc cost capped" in summary


def test_the_grid_file_validates_and_holds_the_hard_invariants(built):
    _, out, data = built
    doc = gridfile.load(out / str(WIDTH_KM) / "grid.json")
    hexes = doc["hexes"]
    land = [k for k in range(hexes["count"]) if hexes["kind"][k] == landmask.LAND]
    # every land hex has exactly one region, every seated region at least one hex
    assert all(hexes["region"][k] for k in land)
    assert {reg["code"] for reg in doc["regions"]} == set(data.regions.code)
    assert all(reg["hex_count"] >= 1 for reg in doc["regions"])
    # population per territory sums to the region's figure
    for reg, pop in zip(doc["regions"], data.regions.population):
        assert sum(p for p, c in zip(hexes["population"], hexes["region"]) if c == reg["code"]) == pop
    assert doc["inset_regions"] == ["90101"]
    assert [lm["name"] for lm in doc["landmasses"]] == ["Mainland", "Tasmania"]
    m = json.loads((out / str(WIDTH_KM) / "metrics.json").read_text(encoding="utf-8"))
    assert all(m["hard_invariants"].values())
    assert 0.99 <= m["land_area_ratio"] <= 1.01


def test_every_metric_of_the_ticket_is_in_metrics_json(built):
    _, out, _ = built
    m = json.loads((out / str(WIDTH_KM) / "metrics.json").read_text(encoding="utf-8"))
    for key in ("land_iou", "land_area_ratio", "seat_not_displaced_outside_capitals", "seat_displaced_outside_capitals",
                "city_displacement", "order_kept", "adjacent_within_two", "repair_changed_share", "land_hexes",
                "coast_ring_cells", "districts", "displaced_hexes", "regions_smaller_than_one_hex", "enlargement",
                "unplaced_landmasses_200km2", "origin", "land_threshold_pct", "input_sha256", "split_by_water"):
        assert key in m, key
    assert m["capacity_one_cost_capped"] in (True, False)
    assert CITY in m["city_displacement"]["by_city"]
    assert m["enlargement"]["capital_city"][CITY]["factor"] > 1
    assert m["regions_smaller_than_one_hex"] == {"capital_city": 9, "other": 0}


def test_two_runs_give_byte_identical_grid_and_metrics(built, tmp_path):
    _, out, data = built
    assert build.run(synthetic_inputs(), tmp_path, (WIDTH_KM,), overrides=[], pictures=False, log=lambda *_: None) == 0
    for name in ("grid.json", "metrics.json"):
        assert _sha(tmp_path / str(WIDTH_KM) / name) == _sha(out / str(WIDTH_KM) / name)
    raw = (tmp_path / str(WIDTH_KM) / "grid.json").read_bytes()
    assert b"\r\n" not in raw and raw.endswith(b"\n")


def test_the_grid_file_holds_integers_and_strings_only(built):
    _, out, _ = built
    doc = json.loads((out / str(WIDTH_KM) / "grid.json").read_text(encoding="utf-8"))

    def walk(v):
        if isinstance(v, dict):
            for x in v.values():
                walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)
        else:
            assert isinstance(v, (int, str)) and not isinstance(v, bool), v

    walk(doc)


def test_a_failed_hard_invariant_makes_the_run_fail(tmp_path, monkeypatch):
    real = build.metrics.compute

    def broken(*args, **kwargs):
        m = real(*args, **kwargs)
        m["hard_invariants"]["land_area_within_1pct"] = False
        return m

    monkeypatch.setattr(build.metrics, "compute", broken)
    assert build.run(synthetic_inputs(), tmp_path, (WIDTH_KM,), overrides=[], pictures=False, log=lambda *_: None) == 1
    assert "**FAIL**" in (tmp_path / "summary.md").read_text(encoding="utf-8")


def test_cli_grid_width_and_sweep(tmp_path, monkeypatch):
    monkeypatch.setattr(cli, "load_grid_inputs", lambda raw_dir: synthetic_inputs())
    empty_overrides = tmp_path / "overrides.json"
    empty_overrides.write_text("[]")
    monkeypatch.setattr(landmask, "OVERRIDES_PATH", empty_overrides)
    assert cli.main(["grid", "--width", str(WIDTH_KM), "--out", str(tmp_path), "--no-pictures"]) == 0
    assert (tmp_path / str(WIDTH_KM) / "grid.json").exists()
    monkeypatch.setattr(build, "CANDIDATE_WIDTHS_KM", (12, 14))
    assert cli.main(["grid", "--sweep", "--out", str(tmp_path), "--no-pictures"]) == 0
    assert (tmp_path / "12" / "grid.json").exists() and (tmp_path / "14" / "grid.json").exists()
    assert not (tmp_path.parent / "data" / "frozen").exists()


def test_cli_grid_needs_a_width_or_sweep():
    with pytest.raises(SystemExit) as exit_info:
        cli.main(["grid"])
    assert exit_info.value.code == 2


def test_cli_grid_refuses_to_write_under_data_frozen(monkeypatch):
    monkeypatch.setattr(cli, "load_grid_inputs", lambda raw_dir: pytest.fail("must not load inputs"))
    frozen = cli.REPO_ROOT / "data" / "frozen"
    assert cli.main(["grid", "--width", "40", "--out", str(frozen / "x")]) == 2
    assert not (frozen / "x").exists()


def test_a_width_whose_repair_fails_is_recorded_and_the_sweep_goes_on(tmp_path, monkeypatch):
    from ozciv.grid import seating

    real = seating.seat

    def failing_at_12(mask, *args, **kwargs):
        if mask.w == 12_000:
            raise seating.RepairError("stray hexes left after the repair pass for: 10001")
        return real(mask, *args, **kwargs)

    (tmp_path / "12").mkdir()
    (tmp_path / "12" / "grid.json").write_text("stale")
    (tmp_path / "12" / "national.png").write_bytes(b"stale")
    monkeypatch.setattr(seating, "seat", failing_at_12)
    code = build.run(synthetic_inputs(), tmp_path, (12, WIDTH_KM), overrides=[], pictures=False, log=lambda *_: None)
    assert code == 1
    assert not (tmp_path / "12" / "grid.json").exists()
    assert not list((tmp_path / "12").glob("*.png"))
    assert "10001" in json.loads((tmp_path / "12" / build.FAILED).read_text(encoding="utf-8"))["error"]
    assert (tmp_path / str(WIDTH_KM) / "grid.json").exists()
    summary = (tmp_path / "summary.md").read_text(encoding="utf-8")
    assert "Widths that failed" in summary and "**12 km**" in summary
