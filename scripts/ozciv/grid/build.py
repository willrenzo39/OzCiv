"""Build candidate grids and their reports (PHASES 2.1, task 4).

`build(config)` of PLAN §4.2: inputs → land mask → seating → `grid.json`, `metrics.json` and a
contact sheet under `reports/grid/<width>/`. Nothing here writes to `data/frozen/`.
"""

from __future__ import annotations

import json
import time
from dataclasses import dataclass
from pathlib import Path

from ozciv.grid import gridfile, landmask, metrics, seating
from ozciv.grid.inputs import GridInputs

FAILED = "failed.json"
CANDIDATE_WIDTHS_KM = (28, 32, 40, 48)
"""D3's 32, 40 and 48 km, plus 28 km (PHASES 2.1, ruling 2)."""


@dataclass
class Candidate:
    width_km: int
    mask: landmask.LandMask
    seating: seating.SeatingResult
    metrics: dict
    document: dict

    @property
    def ok(self) -> bool:
        return all(self.metrics["hard_invariants"].values())


def build_candidate(inputs: GridInputs, land: landmask.TrueLand, width_km: int, overrides, log=print) -> Candidate:
    w = width_km * 1000.0
    log(f"  {width_km} km: land mask (origin search over 64 offsets)")
    mask = landmask.build(land, w, overrides)
    log(f"  {width_km} km: origin i={mask.i} j={mask.j}, threshold {mask.threshold}%; seating")
    seated = seating.seat(mask, land, inputs.regions, inputs.pop_grid)
    log(f"  {width_km} km: {seated.arcs} candidate arcs, {len(seated.changes)} repair changes; metrics")
    m = metrics.compute(mask, land, inputs.regions, seated, inputs.hashes, inputs.inset)
    doc = gridfile.document(mask, inputs.regions, seated, inputs.inset, seating.COST_WEIGHTS)
    return Candidate(width_km, mask, seated, m, doc)


def write_candidate(c: Candidate, out_dir: Path, seconds: float, inputs: GridInputs, land, pictures: bool = True) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    gridfile.write(out_dir / "grid.json", c.document)
    (out_dir / "metrics.json").write_bytes(metrics_bytes(c.metrics))
    (out_dir / "run.json").write_text(json.dumps({"seconds": round(seconds, 1)}) + "\n", encoding="utf-8", newline="\n")
    if pictures:
        from ozciv.grid import contact

        for png in contact.write_sheet(c, inputs, land, out_dir):
            if png.stat().st_size >= contact.MAX_BYTES:
                print(f"  WARNING: {png} is {png.stat().st_size:,} bytes, over the {contact.MAX_BYTES:,} limit")


def metrics_bytes(m: dict) -> bytes:
    return (json.dumps(m, sort_keys=True, indent=2, ensure_ascii=False) + "\n").encode("utf-8")


def run(inputs: GridInputs, out_root: Path, widths, overrides, pictures: bool = True, log=print) -> int:
    """Build each width, write its reports and the summary. Non-zero if a hard invariant fails."""
    t0 = time.perf_counter()
    log("true land: union of the seated regions, landmasses, pieces")
    land = landmask.true_land(inputs.regions.geometry)
    log(f"true land: {land.area / 1e6:,.0f} km², {len(land.components)} landmasses, {time.perf_counter() - t0:.0f} s")
    failed = []
    for width in widths:
        start = time.perf_counter()
        folder = out_root / str(width)
        try:
            cand = build_candidate(inputs, land, width, overrides, log)
        except (seating.SeatingError, seating.RepairError) as err:
            # Record the failure, drop any older candidate for this width (its files and its contact
            # sheet), and go on to the next.
            folder.mkdir(parents=True, exist_ok=True)
            for name in ("grid.json", "metrics.json", "run.json"):
                (folder / name).unlink(missing_ok=True)
            for png in folder.glob("*.png"):
                png.unlink()
            (folder / FAILED).write_text(
                json.dumps({"width_km": width, "error": f"{type(err).__name__}: {err}"}, indent=2) + "\n",
                encoding="utf-8",
                newline="\n",
            )
            log(f"  {width} km: FAILED: {type(err).__name__}: {err}")
            failed.append(width)
            continue
        (folder / FAILED).unlink(missing_ok=True)
        write_candidate(cand, folder, time.perf_counter() - start, inputs, land, pictures)
        status = "ok" if cand.ok else "HARD INVARIANT FAILED"
        log(f"  {width} km: written to {out_root / str(width)} ({status}, {time.perf_counter() - start:.0f} s)")
        if not cand.ok:
            failed.append(width)
    write_summary(out_root)
    if failed:
        log(f"hard invariants failed for: {', '.join(f'{w} km' for w in failed)}")
        return 1
    return 0


def _fmt(value, places=3) -> str:
    if value is None:
        return "–"
    if isinstance(value, float):
        return f"{value:.{places}f}"
    return str(value)


def write_summary(out_root: Path) -> None:
    """One row per width found under `out_root`, from its metrics.json and run.json."""
    rows = []
    for path in sorted(out_root.glob("*/metrics.json"), key=lambda p: int(p.parent.name) if p.parent.name.isdigit() else 0):
        m = json.loads(path.read_text(encoding="utf-8"))
        run_file = path.parent / "run.json"
        seconds = json.loads(run_file.read_text(encoding="utf-8"))["seconds"] if run_file.exists() else None
        rows.append((path.parent.name, m, seconds))
    failures = []
    for path in sorted(out_root.glob(f"*/{FAILED}"), key=lambda p: int(p.parent.name) if p.parent.name.isdigit() else 0):
        failures.append(json.loads(path.read_text(encoding="utf-8")))

    t = [
        "# Grid sweep summary",
        "",
        "Generated by `ozciv grid`. One row per candidate hex width. Targets are PLAN §5.6; "
        "a miss is reported, not fixed (session 2.2 decides). Metric definitions: PHASES 2.1.",
        "",
    ]
    if failures:
        t += ["## Widths that failed", ""]
        t += [f"- **{f['width_km']} km**: {f['error']}" for f in failures]
        t += ["", "These widths have no grid, metrics or contact sheet.", ""]
    t += [
        "## Hard invariants",
        "",
        "| Width | One region per land hex | Every region seated | Connected per landmass | Land area within 1% | split_by_water | Capacity-1 arc cost capped |",
        "|---|---|---|---|---|---|---|",
    ]
    for name, m, _ in rows:
        inv = m["hard_invariants"]
        cells = ["pass" if inv[k] else "**FAIL**" for k in (
            "every_land_hex_has_one_region",
            "every_seated_region_has_a_hex",
            "territories_connected_per_landmass",
            "land_area_within_1pct",
        )]
        capped = {True: "yes", False: "no"}.get(m.get("capacity_one_cost_capped"), "–")
        t.append(f"| {name} km | " + " | ".join(cells) + f" | {', '.join(m['split_by_water']) or 'none'} | {capped} |")
    t += [
        "",
        "Byte-identical output between two runs is checked by running the sweep twice and comparing "
        "the sha256 of every `grid.json` and `metrics.json`. When the capacity-1 arc cost is capped at "
        "the solver's limit, the solve is still exact because every capacity-1 arc is asserted to be "
        "used (PHASES 2.1, ruling 11 and the confirmed choices).",
        "",
        "## Soft targets",
        "",
        "| Width | Land IoU (≥ 0.93) | Seat not displaced outside capitals (≥ 0.97) | City displacement median (≤ 1.5) | p95 (≤ 3.5) | Order kept (≥ 0.90) | Adjacent within two (≥ 0.85) | Repair changed (≤ 0.01) |",
        "|---|---|---|---|---|---|---|---|",
    ]
    for name, m, _ in rows:
        cd = m["city_displacement"]["overall"]
        vals = [
            (m["land_iou"], 0.93, ">="),
            (m["seat_not_displaced_outside_capitals"], 0.97, ">="),
            (cd["median"], 1.5, "<="),
            (cd["p95"], 3.5, "<="),
            (m["order_kept"], 0.90, ">="),
            (m["adjacent_within_two"], 0.85, ">="),
            (m["repair_changed_share"], 0.01, "<="),
        ]
        cells = []
        for v, target, op in vals:
            miss = v is None or (v < target if op == ">=" else v > target)
            cells.append(f"**{_fmt(v)}** (miss)" if miss else _fmt(v))
        t.append(f"| {name} km | " + " | ".join(cells) + " |")
    t += [
        "",
        "## Counts and settings",
        "",
        "| Width | Land hexes | Coast-ring cells | Districts | Displaced hexes | Smaller than a hex (capital / other) | Origin i, j | Land threshold | Hex land ÷ true land | Repair changes | Unplaced landmasses ≥ 200 km² | Run time |",
        "|---|---|---|---|---|---|---|---|---|---|---|---|",
    ]
    for name, m, seconds in rows:
        small = m["regions_smaller_than_one_hex"]
        t.append(
            f"| {name} km | {m['land_hexes']} | {m['coast_ring_cells']} | {m['districts']} | {m['displaced_hexes']} | "
            f"{small['capital_city']} / {small['other']} | {m['origin']['i']}, {m['origin']['j']} | "
            f"{m['land_threshold_pct']}% | {_fmt(m['land_area_ratio'], 4)} | {len(m['repair_changes'])} | "
            f"{len(m['unplaced_landmasses_200km2'])} | {_fmt(seconds, 0) if seconds is not None else '–'} s |"
        )
    t += [
        "",
        "## Enlargement factor per capital city",
        "",
        "Drawn area ÷ true land area.",
        "",
    ]
    cities = sorted({c for _, m, _ in rows for c in m["enlargement"]["capital_city"]})
    t.append("| City | " + " | ".join(f"{name} km" for name, _, _ in rows) + " |")
    t.append("|---|" + "---|" * len(rows))
    for city in cities:
        cells = []
        for _, m, _ in rows:
            e = m["enlargement"]["capital_city"].get(city)
            cells.append(f"{e['factor']:.1f}×" if e else "–")
        t.append(f"| {city} | " + " | ".join(cells) + " |")
    t += [
        "",
        "## City groups outside the capital cities",
        "",
        "Enlargement per SA4 for the four groups PHASES 2.2 task 4 rules on.",
        "",
    ]
    groups = ["Gold Coast", "Sunshine Coast", "Newcastle and Lake Macquarie", "Illawarra"]
    t.append("| SA4 | " + " | ".join(f"{name} km" for name, _, _ in rows) + " |")
    t.append("|---|" + "---|" * len(rows))
    for g in groups:
        cells = []
        for _, m, _ in rows:
            e = m["enlargement"]["sa4"].get(g)
            cells.append(f"{e['factor']:.1f}×" if e else "–")
        t.append(f"| {g} | " + " | ".join(cells) + " |")
    t += [
        "",
        "## Seats displaced outside capital cities",
        "",
    ]
    for name, m, _ in rows:
        listed = m["seat_displaced_outside_capitals"]
        by_sa4: dict[str, list[str]] = {}
        for item in listed:
            by_sa4.setdefault(item["sa4"], []).append(item["name"])
        parts = "; ".join(f"{sa4}: {', '.join(names)}" for sa4, names in sorted(by_sa4.items())) or "none"
        t.append(f"- **{name} km** ({len(listed)}): {parts}")
    t += [
        "",
        "## Files",
        "",
        "Each width has `grid.json`, `metrics.json` and a contact sheet: `national.png`, "
        "`national_silhouette.png`, one picture per capital city, `south_east_queensland.png`, "
        "`tasmania.png` and `top_end.png`.",
        "",
    ]
    (out_root / "summary.md").write_text("\n".join(t), encoding="utf-8", newline="\n")
