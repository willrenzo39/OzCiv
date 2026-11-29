"""The site files in `public/data/` (PLAN §7; PHASES 3.3b).

`load(raw_dir, grid_path)` gathers the inputs by calling what `ozciv audit` calls, in the same
order. One function per site file takes those inputs and returns the document. `build` makes every
document, validates each one and runs every build check before it writes the first file.
"""

from __future__ import annotations

import json
import math
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from functools import cached_property
from pathlib import Path

import numpy as np
import pandas as pd
from pyproj import Transformer

from ozciv import curated, hexes, places, report, score
from ozciv import hexmath as hm
from ozciv.grid.landmask import COAST, LAND
from ozciv.metrics import region_metrics
from ozciv.sources import SOURCES

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_GRID = REPO_ROOT / "data" / "frozen" / "grid.v1.json"
DEFAULT_REPORT_TABLE = REPO_ROOT / "reports" / "region_metrics.csv"
DEFAULT_INSETS = Path(__file__).resolve().parent / "grid" / "insets.json"
SCHEMA_DIR = Path(__file__).resolve().parent / "schemas"
CURATED_LISTS = ("wonders", "universities", "research_facilities")
HEX_COLUMNS = ("q", "r", "kind", "region", "landmass", "pop", "displaced")
SEA_WONDER, INSET = 2, 3
"""`kind` codes of PLAN §7 beyond the grid's own: 2 sea wonder, 3 inset hex."""
MIN_STEPS = 4
"""An inset's cell is at least this many steps from the grid and from another inset (ruling 4)."""
_TO_METRES = Transformer.from_crs(4326, 9473, always_xy=True)


@dataclass
class Inputs:
    """What every site file is made from."""

    tables: dict[str, pd.DataFrame]
    """Every source's parse and the three curated lists, by id."""
    regions: pd.DataFrame
    points: pd.DataFrame
    place_metrics: pd.DataFrame
    grid: dict
    hazards: pd.DataFrame
    placed: pd.DataFrame
    table_text: str
    """The region table as `ozciv audit` writes it to `reports/region_metrics.csv`."""

    @cached_property
    def table(self) -> pd.DataFrame:
        return score.read_table(self.table_text)


def load(raw_dir: Path, grid_path: Path = DEFAULT_GRID) -> Inputs:
    """Parse every source and run the pipeline functions `audit.run` runs, in its order."""
    from ozciv.grid import gridfile

    parsed = {sid: SOURCES[sid]().parse(raw_dir / sid) for sid in sorted(SOURCES)}
    tables = {**parsed, **{name: curated.load(name) for name in CURATED_LISTS}}
    metrics = region_metrics(parsed)
    boundaries = parsed["a1-sa3-boundaries"]
    regions = places.project_regions(boundaries)
    pts = places.points(tables, regions)
    pm = places.place_metrics(tables, regions)
    grid = gridfile.load(grid_path)
    hz = hexes.hex_hazards(grid, tables, regions, pm)
    placed = hexes.point_hexes(grid, pts, regions)

    spatial = set(boundaries.loc[boundaries["has_geometry"], "sa3_code"])
    allocation = parsed["a2-sa3-allocation"]
    in_map = allocation[allocation["sa3_code"].isin(spatial)].sort_values("sa3_code")
    names = dict(zip(in_map["sa3_code"], in_map["SA3_NAME_2021"], strict=True))
    combined = metrics.merge(pm, on="sa3_code", how="inner", validate="one_to_one")
    text = report.to_csv(report.region_table(combined, names))
    return Inputs(tables, regions, pts, pm, grid, hz, placed, text)


# --- how a number is written, how a site file is written ---


def number(v: object) -> int | float | bool | None:
    """A whole number as an integer; any other to six significant digits; a missing value as None."""
    if v is None:
        return None
    if isinstance(v, (bool, np.bool_)):
        return bool(v)
    if isinstance(v, (int, np.integer)):
        return int(v)
    f = float(v)  # type: ignore[arg-type]
    if math.isnan(f):
        return None
    if f.is_integer():
        return int(f)
    f = float(f"{f:.6g}")
    return int(f) if f.is_integer() else f


def validate(name: str, doc: Mapping) -> None:
    """Check `doc` against `schemas/<name>.v1.schema.json`, then that every hex array has `count` entries."""
    import jsonschema

    schema = json.loads((SCHEMA_DIR / f"{name}.v1.schema.json").read_text(encoding="utf-8"))
    jsonschema.validate(doc, schema, cls=jsonschema.Draft202012Validator)
    if name == "hexes":
        columns = {k: doc[k] for k in HEX_COLUMNS} | {f"hazard.{k}": v for k, v in doc["hazard"].items()}
        for key, values in columns.items():
            if len(values) != doc["count"]:
                raise ValueError(f"hexes.{key} has {len(values)} entries, expected {doc['count']}")
    if name == "points" and len(doc["points"]) != doc["count"]:
        raise ValueError(f"points has {len(doc['points'])} entries, expected {doc['count']}")


def dumps(doc: Mapping) -> bytes:
    text = json.dumps(doc, sort_keys=True, separators=(",", ":"), ensure_ascii=False, allow_nan=False)
    return (text + "\n").encode("utf-8")


def write(path: Path, doc: Mapping) -> None:
    """Validate against the schema named by the file's name, then write; nothing is written on a failure."""
    validate(path.name.split(".")[0], doc)
    data = dumps(doc)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


# --- the build checks ---


def check_region_table(text: str, committed: Path) -> list[str]:
    """The site shows what the audit wrote (ruling 2)."""
    if committed.exists() and committed.read_bytes() == text.encode("utf-8"):
        return []
    return [f"the region table differs from {committed.name}: run `ozciv audit` and commit its reports first"]


def inset_cell(lon: float, lat: float, lattice: hexes.Lattice) -> tuple[int, int]:
    """The lattice cell holding `(lon, lat)`, projected to EPSG:9473, with the grid's origin and hex width."""
    x, y = _TO_METRES.transform(lon, lat)
    return hm.to_hex(x, y, lattice.w, lattice.x0, lattice.y0)


def check_insets(grid: Mapping, cells: Mapping[str, tuple[int, int]], sea_cells: Iterable[tuple[int, int]]) -> None:
    """Raise ValueError if an inset's cell is on the grid, within 3 steps of it or of another inset,
    or on a sea wonder's cell (ruling 4)."""
    grid_cells = list(zip(grid["hexes"]["q"], grid["hexes"]["r"], strict=True))
    sea = set(sea_cells)
    problems = []
    for code, cell in sorted(cells.items()):
        steps = min(hm.distance(cell, g) for g in grid_cells)
        if steps == 0:
            problems.append(f"inset {code} at {cell} is a cell of the grid")
        elif steps < MIN_STEPS:
            problems.append(f"inset {code} at {cell} is {steps} steps from the grid, fewer than {MIN_STEPS}")
        if cell in sea:
            problems.append(f"inset {code} at {cell} is a sea wonder's cell")
    codes = sorted(cells)
    for i, a in enumerate(codes):
        for b in codes[i + 1 :]:
            steps = hm.distance(cells[a], cells[b])
            if steps < MIN_STEPS:
                problems.append(f"insets {a} and {b} are {steps} steps apart, fewer than {MIN_STEPS}")
    if problems:
        raise ValueError("; ".join(problems))


# --- hexes.v1.json (rulings 3 to 5) ---


def _thousandths(share: float) -> int:
    return int(math.floor(share * 1000 + 0.5))


def _sea_wonders(inputs: Inputs) -> pd.DataFrame:
    """The rows of `point_hexes` for wonders at sea: on a coast-ring cell or beyond the grid."""
    p = inputs.placed
    return p[p["cell_kind"].isin([COAST, hexes.OPEN_SEA])]


def hexes_doc(inputs: Inputs, insets: list[dict]) -> dict:
    grid = inputs.grid
    g = grid["hexes"]
    n = g["count"]
    codes = _codes(inputs)
    index = {code: i for i, code in enumerate(codes)}
    population = _population(inputs)
    values = inputs.place_metrics.set_index("sa3_code")

    kind = list(g["kind"])
    region = [index[c] if k == LAND else -1 for k, c in zip(g["kind"], g["region"], strict=True)]
    cyclones = [-1] * n
    black = [-1] * n
    for k, c, b in zip(inputs.hazards["hex"], inputs.hazards["cyclones"], inputs.hazards["black_summer"], strict=True):
        cyclones[int(k)] = int(c)
        black[int(k)] = _thousandths(float(b))
    doc = {
        "version": 1,
        "widthKm": grid["hex_width_m"] // 1000,
        "count": n,
        "q": list(g["q"]),
        "r": list(g["r"]),
        "kind": kind,
        "region": region,
        "landmass": list(g["landmass"]),
        "pop": list(g["population"]),
        "displaced": list(g["displaced"]),
        "hazard": {"cyclones": cyclones, "blackSummer": black},
    }

    def add(q: int, r: int, k: int, reg: int, pop: int, cyc: int, bs: int) -> None:
        for key, v in (("q", q), ("r", r), ("kind", k), ("region", reg), ("landmass", -1), ("pop", pop), ("displaced", 0)):
            doc[key].append(v)
        doc["hazard"]["cyclones"].append(cyc)
        doc["hazard"]["blackSummer"].append(bs)

    for entry in insets:
        code = entry["code"]
        q, r = entry["cell"]
        add(
            q, r, INSET, index[code], int(population[code]),
            int(values.at[code, "cyclones_100km"]), _thousandths(float(values.at[code, "black_summer_share"])),
        )  # fmt: skip

    sea = _sea_wonders(inputs)
    for k in sea.loc[sea["cell_kind"] == COAST, "hex"]:
        doc["kind"][int(k)] = SEA_WONDER
    beyond = sorted({(int(r), int(q)) for q, r in sea.loc[sea["cell_kind"] == hexes.OPEN_SEA, ["q", "r"]].itertuples(index=False)})
    for r, q in beyond:
        add(q, r, SEA_WONDER, -1, 0, -1, -1)
    doc["count"] = len(doc["q"])
    return doc


# --- points.v1.json (ruling 6) ---


def points_doc(inputs: Inputs, hex_doc: Mapping) -> dict:
    cell_ids = {(q, r): k for k, (q, r) in enumerate(zip(hex_doc["q"], hex_doc["r"], strict=True))}
    inset_hex = {
        _codes(inputs)[hex_doc["region"][k]]: k for k in range(hex_doc["count"]) if hex_doc["kind"][k] == INSET
    }
    pts = inputs.points.set_index("id")
    urls = {}
    wonder_kind = {}
    for name in CURATED_LISTS:
        df = inputs.tables[name]
        urls.update(zip(df["id"], df["source_url"], strict=True))
        if name == "wonders":
            wonder_kind = dict(zip(df["id"], df["kind"], strict=True))

    out = []
    for row in inputs.placed.sort_values("id", kind="stable").itertuples(index=False):
        p = pts.loc[row.id]
        if row.inset:
            k = inset_hex[p["region"]]
        elif row.cell_kind == LAND or row.cell_kind == COAST:
            k = int(row.hex)
        else:
            k = cell_ids[(int(row.q), int(row.r))]
        point = {"id": row.id, "kind": p["kind"], "name": p["name"], "hex": k, "region": p["region"]}
        if p["kind"] in ("mine", "power_station"):
            point["group"] = p["group"]
        if p["kind"] == "wonder":
            point["group"] = wonder_kind[row.id]
        if p["kind"] == "power_station":
            point["mw"] = number(p["mw"])
        if p["kind"] in ("campus", "research_facility", "wonder"):
            point["sourceUrl"] = urls[row.id]
        out.append(point)
    return {"version": 1, "count": len(out), "points": out}


# --- map.v1.json (ruling 7) ---

CITIES = (
    # name, short name, the allocation column that names its regions
    ("Greater Sydney", "Sydney", "GCCSA_NAME_2021"),
    ("Greater Melbourne", "Melbourne", "GCCSA_NAME_2021"),
    ("Greater Brisbane", "Brisbane", "GCCSA_NAME_2021"),
    ("Greater Perth", "Perth", "GCCSA_NAME_2021"),
    ("Greater Adelaide", "Adelaide", "GCCSA_NAME_2021"),
    ("Australian Capital Territory", "Canberra", "GCCSA_NAME_2021"),
    ("Greater Hobart", "Hobart", "GCCSA_NAME_2021"),
    ("Greater Darwin", "Darwin", "GCCSA_NAME_2021"),
    ("Gold Coast", "Gold Coast", "SA4_NAME_2021"),
    ("Sunshine Coast", "Sunshine Coast", "SA4_NAME_2021"),
    ("Newcastle and Lake Macquarie", "Newcastle", "SA4_NAME_2021"),
    ("Illawarra", "Wollongong", "SA4_NAME_2021"),
)
"""The twelve city labels, in this order (ruling 7): eight capital cities, then four city groups."""
ENLARGED = 1.5


def map_doc(inputs: Inputs, insets: list[dict], hex_doc: Mapping) -> dict:
    grid = inputs.grid
    hex_km2 = hm.area(grid["hex_width_m"]) / 1e6
    allocation = inputs.tables["a2-sa3-allocation"].set_index("sa3_code").loc[_codes(inputs)]
    hex_count = {reg["code"]: reg["hex_count"] for reg in grid["regions"]}
    population = _population(inputs)

    cities = []
    for name, short, column in CITIES:
        regions = sorted(allocation.index[allocation[column] == name])
        hexes_drawn = sum(hex_count[c] for c in regions)
        true_hexes = sum(float(allocation.at[c, "AREA_ALBERS_SQKM"]) for c in regions) / hex_km2
        factor = hexes_drawn / true_hexes
        cities.append(
            {
                "id": short.lower().replace(" ", "-"),
                "name": name,
                "shortName": short,
                "regions": regions,
                "hexes": hexes_drawn,
                "trueAreaHexes": number(round(true_hexes, 1)),
                "factor": number(round(factor, 1)),
                "enlarged": bool(factor >= ENLARGED),
                "population": number(sum(population[c] for c in regions)),
            }
        )
    inset_hex = {
        _codes(inputs)[hex_doc["region"][k]]: k for k in range(hex_doc["count"]) if hex_doc["kind"][k] == INSET
    }
    landmasses = sorted(grid["landmasses"], key=lambda lm: lm["id"])
    return {
        "version": 1,
        "hexAreaKm2": number(round(hex_km2, 2)),
        "landmasses": [lm["name"] for lm in landmasses],
        "cities": cities,
        "insets": [
            {"region": e["code"], "hex": inset_hex[e["code"]], "shortName": e["short_name"], "truly": e["truly"]}
            for e in insets
        ],
    }


# --- build ---


def placed_insets(inputs: Inputs, insets_path: Path = DEFAULT_INSETS) -> list[dict]:
    """The entries of `insets.json`, sorted by region code, each with its cell; checked (ruling 4)."""
    lattice = hexes.Lattice.of(inputs.grid)
    entries = sorted(_json(insets_path), key=lambda e: e["code"])
    for e in entries:
        e["cell"] = inset_cell(float(e["lon"]), float(e["lat"]), lattice)
    if [e["code"] for e in entries] != sorted(inputs.grid["inset_regions"]):
        raise ValueError(f"insets.json names {[e['code'] for e in entries]}, the grid {inputs.grid['inset_regions']}")
    sea = _sea_wonders(inputs)
    beyond = [(int(q), int(r)) for q, r in sea.loc[sea["cell_kind"] == hexes.OPEN_SEA, ["q", "r"]].itertuples(index=False)]
    check_insets(inputs.grid, {e["code"]: e["cell"] for e in entries}, beyond)
    return entries


def documents(inputs: Inputs, insets_path: Path = DEFAULT_INSETS) -> dict[str, dict]:
    """Every site file of 3.3b by file name, validated; raises on a failed check."""
    insets = placed_insets(inputs, insets_path)
    hx = hexes_doc(inputs, insets)
    docs = {
        "hexes.v1.json": hx,
        "points.v1.json": points_doc(inputs, hx),
        "map.v1.json": map_doc(inputs, insets, hx),
    }
    for name, doc in docs.items():
        validate(name.split(".")[0], doc)
        dumps(doc)  # refuses a NaN before anything is written
    return docs


def build_from(
    inputs: Inputs, out_dir: Path, report_table: Path = DEFAULT_REPORT_TABLE, insets_path: Path = DEFAULT_INSETS
) -> list[str]:
    """Run every check and make every document; write the files only if nothing failed."""
    failures = check_region_table(inputs.table_text, report_table)
    if failures:
        return failures
    import jsonschema

    try:
        docs = documents(inputs, insets_path)
    except (ValueError, KeyError, jsonschema.ValidationError) as exc:
        return [str(exc) if not isinstance(exc, jsonschema.ValidationError) else f"schema: {exc.message}"]
    for name, doc in docs.items():
        write(out_dir / name, doc)
    return []


def build(raw_dir: Path, out_dir: Path) -> list[str]:
    return build_from(load(raw_dir), out_dir)


def _codes(inputs: Inputs) -> list[str]:
    """The 340 region codes in region-index order."""
    return sorted(inputs.table["code"])


def _population(inputs: Inputs) -> dict[str, int]:
    """Each region's `population`, read from the region table as the audit wrote it (ruling 2)."""
    t = inputs.table
    return {code: int(v) for code, v in zip(t["code"], t["population"], strict=True)}


def _json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))
