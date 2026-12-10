"""The site files in `public/data/` (PLAN §7; PHASES 3.3b to 3.3e).

`load(raw_dir, grid_path)` gathers the inputs by calling what `ozciv audit` calls, in the same
order. One function per site file takes those inputs and returns the document. `build` makes every
document, validates each one and runs every build check before it writes the first file.
"""

from __future__ import annotations

import hashlib
import json
import math
import re
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from functools import cached_property
from pathlib import Path

import numpy as np
import pandas as pd
from pyproj import Geod, Transformer

from ozciv import audit, curated, hexes, passmark, places, report, score
from ozciv import terrain as terrain_mod
from ozciv import hexmath as hm
from ozciv.grid.inputs import POP_YEAR as POP_COLUMN
from ozciv.grid.inputs import capital_city
from ozciv.grid.landmask import COAST, LAND
from ozciv.metrics import DIVISIONS, region_metrics
from ozciv.metrics import METRIC_IDS as ABS_METRIC_IDS
from ozciv.sources import SOURCES

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_GRID = REPO_ROOT / "data" / "frozen" / "grid.v1.json"
DEFAULT_FROZEN = REPO_ROOT / "data" / "frozen"
DEFAULT_REPORT_TABLE = REPO_ROOT / "reports" / "region_metrics.csv"
DEFAULT_INSETS = Path(__file__).resolve().parent / "grid" / "insets.json"
DEFAULT_LABELS = curated.CURATED_DIR / "metric_labels.csv"
DEFAULT_RECEIPTS = curated.CURATED_DIR / "receipts.csv"
DEFAULT_MANIFEST = REPO_ROOT / "data" / "raw" / "manifest.json"
DEFAULT_PASS_MARK = REPO_ROOT / "reports" / passmark.NAME
SCHEMA_DIR = Path(__file__).resolve().parent / "schemas"
CURATED_LISTS = ("wonders", "universities", "research_facilities")
CONFIGS = {"badges.v1.json": "badges.config.json", "yields.v1.json": "yields.config.json"}
"""The two config copies (3.3c, ruling 9): site file, frozen file. Byte copies, with no schema."""
SITE_FILES = (
    "hexes.v1.json", "points.v1.json", "map.v1.json", "regions.v1.json", "national.v1.json", "sources.v1.json", "terrain.v1.json",
    *CONFIGS,
)  # fmt: skip
"""Every file `build` writes, in the order it writes them."""
HEX_COLUMNS = ("q", "r", "kind", "region", "landmass", "pop", "displaced")
SEA_WONDER, INSET = 2, 3
"""`kind` codes of PLAN §7 beyond the grid's own: 2 sea wonder, 3 inset hex."""
MIN_STEPS = 4
"""An inset's cell is at least this many steps from the grid and from another inset (ruling 4)."""
_TO_METRES = Transformer.from_crs(4326, 9473, always_xy=True)
_TO_DEGREES = Transformer.from_crs(9473, 4326, always_xy=True)
_GEOD = Geod(ellps="GRS80")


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
    sa2: pd.DataFrame | None = None
    """Table 1 of the A7 workbook, one row per SA2 (3.3c, ruling 3)."""
    centres: pd.DataFrame | None = None
    """Each region's population-weighted centre: `code`, `lon`, `lat` (3.3c, ruling 5)."""
    terrain: pd.DataFrame | None = None
    """`terrain.terrain`'s rows, one per land hex (3.3e, ruling 1)."""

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

    from ozciv.grid.inputs import POP_GRID_ZIP, read_population_grid
    from ozciv.sources.a7_regional_population import sa2_rows

    a7 = raw_dir / "a7-regional-population"
    centres = population_centres(regions, read_population_grid(a7 / POP_GRID_ZIP))
    grid_sha256 = hashlib.sha256(Path(grid_path).read_bytes()).hexdigest()  # as `audit.run` names the forest cache
    land_terrain = terrain_mod.terrain(grid, regions, raw_dir, grid_sha256=grid_sha256)
    return Inputs(tables, regions, pts, pm, grid, hz, placed, text, sa2_rows(a7), centres, land_terrain)


def population_centres(regions: pd.DataFrame, pop_grid) -> pd.DataFrame:
    """Each region's population-weighted centre in longitude and latitude (3.3c, ruling 5): over the
    polygons of all 340 regions in region order, as seating works it out."""
    from ozciv.grid import seating

    ordered = regions.sort_values("sa3_code")
    geoms = list(ordered.geometry)
    cx, cy = seating.population_centres(geoms, pop_grid, seating.assign_points(geoms, pop_grid))
    lon, lat = _TO_DEGREES.transform(cx, cy)
    return pd.DataFrame({"code": list(ordered["sa3_code"]), "lon": lon, "lat": lat})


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
    if name == "terrain":
        for key in ("terrain", "feature"):
            if len(doc[key]) != doc["count"]:
                raise ValueError(f"terrain.{key} has {len(doc[key])} entries, expected {doc['count']}")
    if name == "regions" and len(doc["regions"]) != doc["count"]:
        raise ValueError(f"regions has {len(doc['regions'])} entries, expected {doc['count']}")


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


# --- regions.v1.json (3.3c, rulings 1 to 5) ---

TABLE_METRIC_IDS = [*ABS_METRIC_IDS, *places.METRIC_IDS]
"""The 93 metrics of the region table, in its order (ruling 2)."""
CAPITAL = "in_capital_city"
SKIP_SA2_ENDINGS = (" Surrounds", " Region", " Hinterland")
DIRECTIONS = frozenset(
    ("North", "South", "East", "West", "Central", "North East", "North West", "South East", "South West")
)
_BRACKET_AT_END = re.compile(r"\s*\([^()]*\)\s*$")
MAX_AKA = 3
TOP_INDUSTRIES = 3
NEAREST_WONDERS = 3


def metric_ids(yields: Mapping) -> list[str]:
    """The 97 ids: the table's 93 metrics, `in_capital_city`, then the quantities (ruling 2)."""
    return [*TABLE_METRIC_IDS, CAPITAL, *yields["quantities"]]


def _unbracket(part: str) -> str:
    return _BRACKET_AT_END.sub("", part.strip()).strip()


def aka_names(region_name: str, sa2s: Iterable[tuple[str, str, int]]) -> list[str]:
    """Up to three place names from a region's SA2s, `(code, name, 2025 population)` (ruling 3)."""
    seen = {region_name.casefold()} | {_unbracket(p).casefold() for p in re.split(r" - | and ", region_name)}
    taken: list[str] = []
    for _code, name, _pop in sorted(sa2s, key=lambda s: (-s[2], s[0])):
        if name.endswith(SKIP_SA2_ENDINGS):
            continue
        for raw in name.split(" - "):
            part = _unbracket(raw)
            if not part or part in DIRECTIONS or part.casefold() in seen:
                continue
            taken.append(part)
            seen.add(part.casefold())
            if len(taken) == MAX_AKA:
                return taken
    return taken


def top_industries(row: Mapping) -> list[dict]:
    """The three divisions with the largest share of local jobs, ties to the earlier letter (ruling 4)."""
    shares = [(d, row[f"industry_share_{d}"]) for d in DIVISIONS]
    if any(score.missing(v) for _, v in shares):
        return []
    top = sorted(shares, key=lambda pair: -pair[1])[:TOP_INDUSTRIES]  # stable: a tie keeps letter order
    return [{"division": d, "share": number(v), "lq": number(row[f"industry_lq_{d}"])} for d, v in top]


def whole_km(km: float) -> int:
    return int(math.floor(km + 0.5))


def nearest_wonders(lon: float, lat: float, wonders: pd.DataFrame) -> list[dict]:
    """The three nearest wonders along the GRS80 ellipsoid, by the unrounded distance, ties to the
    lower id (ruling 5)."""
    n = len(wonders)
    to_lon, to_lat = wonders["lon"].to_numpy(float), wonders["lat"].to_numpy(float)
    _, _, metres = _GEOD.inv(np.full(n, lon), np.full(n, lat), to_lon, to_lat)
    ids = list(wonders["id"])
    order = sorted(range(n), key=lambda i: (float(metres[i]), ids[i]))[:NEAREST_WONDERS]
    return [{"id": ids[i], "km": whole_km(float(metres[i]) / 1000)} for i in order]


def quantity_flag(row: Mapping, parts: Iterable[str]) -> str | None:
    """A missing quantity takes the flag of the first of its listed parts that is missing (ruling 2)."""
    for p in parts:
        if score.missing(row[p]):
            return row[f"flag_{p}"]
    return None


def sa2_by_region(sa2: pd.DataFrame, codes: Iterable[str]) -> dict[str, list[tuple[str, str, int]]]:
    """Each region's SA2s as `(code, name, 2025 population)`; raises if one has a missing population or
    a region has no SA2 at all (ruling 3 measured all 340 covered)."""
    absent = sa2.loc[sa2[POP_COLUMN].isna(), "sa2_code"].tolist()
    if absent:
        raise ValueError(f"Table 1 of the A7 workbook has no {POP_COLUMN} for SA2s {absent}")
    out = {
        code: list(zip(g["sa2_code"], g["sa2_name"], g[POP_COLUMN].astype(int), strict=True))
        for code, g in sa2.groupby("sa3_code")
    }
    uncovered = [c for c in codes if c not in out]
    if uncovered:
        raise ValueError(f"Table 1 of the A7 workbook has no SA2 for regions {uncovered}")
    return out


def _metrics_and_flags(rec: Mapping, row: Mapping, quantities: Mapping) -> tuple[dict, dict]:
    """The 97 values and the flags (ruling 2): the table's, then each quantity's from the evaluator."""
    values = {m: number(rec[m]) for m in [*TABLE_METRIC_IDS, CAPITAL]}
    values.update({q: number(row[q]) for q in quantities})
    flags = {m: rec[f"flag_{m}"] for m in TABLE_METRIC_IDS if rec[f"flag_{m}"] is not None}
    for q, spec in quantities.items():
        if row[q] is None and (flag := quantity_flag(rec, spec["of"])) is not None:
            flags[q] = flag
    return values, flags


def _badge_result(row: Mapping) -> dict:
    """The evaluator's badge, with margin to three decimals and each number through `number` (ruling 1)."""
    margin = row["margin"]
    return {
        "id": row["badge"],
        "variant": row["variant"],
        "margin": None if margin is None else number(float(f"{margin:.3f}")),
        "checks": [
            {"metric": c["metric"], "op": c["op"], "threshold": number(c["threshold"]), "value": number(c["value"]), "pass": c["pass"]}
            for c in row["checks"]
        ],
        "runnerUp": row["runner_up"],
    }


def regions_doc(inputs: Inputs, hex_doc: Mapping, result: score.Result, badges: Mapping, yields: Mapping) -> dict:
    if inputs.sa2 is None or inputs.centres is None:
        raise ValueError("the inputs carry no SA2 table or no population-weighted centres")
    codes = _codes(inputs)
    allocation = inputs.tables["a2-sa3-allocation"].set_index("sa3_code")
    seats = {reg["code"]: (reg["seat_hex"], reg["hex_count"]) for reg in inputs.grid["regions"]}
    inset_hex = _inset_hexes(inputs, hex_doc)
    sa2s = sa2_by_region(inputs.sa2, codes)
    c = inputs.centres
    centre = dict(zip(c["code"], zip(c["lon"], c["lat"], strict=True), strict=True))
    rows = {r["code"]: r for r in result.rows}
    records = {rec["code"]: rec for rec in inputs.table.to_dict("records")}

    out = []
    for code in codes:
        rec, row = records[code], rows[code]
        name = str(allocation.at[code, "SA3_NAME_2021"])
        values, flags = _metrics_and_flags(rec, row, yields["quantities"])
        seat, count = (inset_hex[code], 1) if code in inset_hex else seats[code]
        out.append(
            {
                "code": code,
                "slug": curated.make_id(name),
                "name": name,
                "aka": aka_names(name, sa2s[code]),
                "state": rec["state"],
                "capitalCity": capital_city(str(allocation.at[code, "GCCSA_NAME_2021"])),
                "inset": code in inset_hex,
                "seatHex": int(seat),
                "hexCount": int(count),
                "areaKm2": number(float(allocation.at[code, "AREA_ALBERS_SQKM"])),
                "metrics": values,
                "flags": flags,
                "yields": {y["id"]: row[f"yield_{y['id']}"] for y in yields["yields"]},
                "badge": _badge_result(row),
                "traits": row["traits"][: badges["max_traits"]],
                "topIndustries": top_industries(rec),
                "wonders": nearest_wonders(*centre[code], inputs.tables["wonders"]),
            }
        )
    return {"version": 1, "count": len(out), "regions": out}


# --- national.v1.json (3.3c, rulings 6 and 7) ---

LABEL_COLUMNS = ("id", "label", "unit", "sources", "table", "period", "counted")
SHARE_SUFFIX = " share of local jobs"


def read_labels(path: Path = DEFAULT_LABELS) -> pd.DataFrame:
    """The hand-written labels, one row per id (ruling 7)."""
    df = pd.read_csv(path, dtype=str, keep_default_na=False, encoding="utf-8")
    if tuple(df.columns) != LABEL_COLUMNS:
        raise ValueError(f"{path.name}: columns {list(df.columns)}, expected {list(LABEL_COLUMNS)}")
    return df


def figures(values: Iterable[object]) -> dict:
    """`published`, min, median, max and deciles over the values present; a true-or-false id has
    `trueCount` and null figures (ruling 6)."""
    present = [v for v in values if not score.missing(v)]
    out: dict = {"published": len(present), "min": None, "median": None, "max": None, "deciles": None}
    if present and all(isinstance(v, (bool, np.bool_)) for v in present):
        out["trueCount"] = sum(bool(v) for v in present)
    elif present:
        a = np.array(present, dtype="float64")
        out["min"] = number(a.min())
        out["median"] = number(np.percentile(a, 50))
        out["max"] = number(a.max())
        out["deciles"] = [number(x) for x in np.percentile(a, score.DECILES)]
    return out


def national_doc(inputs: Inputs, result: score.Result, yields: Mapping, labels: pd.DataFrame) -> dict:
    ids = metric_ids(yields)
    if list(labels["id"]) != ids:
        raise ValueError(f"{DEFAULT_LABELS.name} lists other ids or another order than the 97 of ruling 2")
    by_id = labels.set_index("id")
    divisions = {}
    for d in DIVISIONS:
        label = by_id.at[f"industry_share_{d}", "label"]
        if not label.endswith(SHARE_SUFFIX):
            raise ValueError(f"the label of industry_share_{d} does not end {SHARE_SUFFIX!r}")
        divisions[d] = label[: -len(SHARE_SUFFIX)]
    table = inputs.table
    quantities = set(yields["quantities"])
    entries = []
    for lab in labels.itertuples(index=False):
        column = [r[lab.id] for r in result.rows] if lab.id in quantities else table[lab.id].tolist()
        entries.append(
            {
                "id": lab.id,
                "label": lab.label,
                "unit": lab.unit,
                "sourceIds": lab.sources.split(" "),
                "table": lab.table,
                "period": lab.period,
                "counted": lab.counted,
                **figures(column),
            }
        )
    return {"version": 1, "regions": len(table), "divisions": divisions, "metrics": entries}


# --- the build checks of 3.3c (rulings 8 and 10) ---

_SENTENCE_FIELD = re.compile(r"\{([^{}]*)\}")


def data_periods(tables: Mapping[str, pd.DataFrame]) -> dict[str, str]:
    """The periods that a year or month in the data sets (ruling 8), by id."""
    dbr = tables["a6-data-by-region"]

    def latest(measure: str) -> int:
        return int(dbr.loc[dbr["measure"] == measure, "year"].max())

    dates = pd.to_datetime(tables["b7-disaster-declarations"]["disaster_start_date"].replace("", pd.NA).dropna())
    declared = f"{dates.min():%B %Y} to {dates.max():%B %Y}"
    houses = f"Year to June {latest('HOUSES_3')}"
    return {
        "businesses_per_1000": f"30 June {latest('CABEE_5')}",
        "median_house_price": houses,
        "house_sales": houses,
        "solar_installations_per_1000_dwellings": f"Year to June {latest('SOLAR_7')}",
        "cyclones_100km": places.cyclone_period(tables),
        **{f"declared_{h}": declared for h in ["disasters", *places.HAZARD_IDS]},
    }


def check_periods(tables: Mapping[str, pd.DataFrame], labels: pd.DataFrame) -> None:
    """Raise ValueError if a period in the labels differs from the one the data sets (ruling 8)."""
    written = dict(zip(labels["id"], labels["period"], strict=True))
    problems = [
        f"the period of {mid} is {written.get(mid)!r} in {DEFAULT_LABELS.name}, but the data gives {period!r}"
        for mid, period in data_periods(tables).items()
        if written.get(mid) != period
    ]
    if problems:
        raise ValueError("; ".join(problems))


def _rules(badges: Mapping) -> list[tuple[str, Mapping]]:
    """Every badge, fallback badge and variant that carries a sentence, by its id."""
    out = []
    for b in [*badges["badges"], *badges["fallbacks"]]:
        out.append((b["id"], b))
        if "variant" in b:
            out.append((b["variant"]["id"], b["variant"]))
    return out


def _sentence_ids(sentence: str) -> list[tuple[str, str | None]]:
    """Each `{id|format}` of a sentence as (id, format); a field with no format has None."""
    fields = []
    for m in _SENTENCE_FIELD.finditer(sentence):
        mid, _, fmt = m.group(1).partition("|")
        fields.append((mid, fmt or None))
    return fields


def check_cross_files(badges: Mapping, yields: Mapping, national: Mapping, regions: Mapping) -> None:
    """Raise ValueError unless every id the configs name has an entry in `national.v1.json`, every
    sentence names known ids and formats, and every region's own sentence has its values (ruling 10)."""
    known = {m["id"] for m in national["metrics"]}
    yield_ids = {y["id"] for y in yields["yields"]}
    formats = set(badges["sentence_formats"])
    problems: list[str] = []

    def need(mid: str, where: str) -> None:
        if mid not in known:
            problems.append(f"{where} names {mid!r}, which has no entry in national.v1.json")

    def conditions(owner: str, conds: Iterable[Mapping]) -> None:
        for c in conds:
            if "metric" in c:
                need(c["metric"], owner)
            elif c.get("yield") not in yield_ids:
                problems.append(f"{owner} names the yield {c.get('yield')!r}, which yields.config.json does not define")

    for b in [*badges["badges"], *badges["fallbacks"]]:
        conditions(b["id"], [*b["conditions"], *b.get("variant", {}).get("when", [])])
        if "margin_on" in b:
            need(b["margin_on"], f"{b['id']}'s margin_on")
    for t in badges["traits"]:
        for group in t["any_of"]:
            conditions(t["id"], group)
    for qid, spec in yields["quantities"].items():
        need(qid, "the quantities")
        for m in spec["of"]:
            need(m, f"the quantity {qid}")
    for y in yields["yields"]:
        need(y["quantity"], f"the yield {y['id']}")

    sentence_ids = {}
    for rid, rule in _rules(badges):
        fields = _sentence_ids(rule["sentence"])
        for mid, fmt in fields:
            need(mid, f"the sentence of {rid}")
            if fmt not in formats:
                problems.append(f"the sentence of {rid} uses the format {fmt!r}, which sentence_formats does not define")
        sentence_ids[rid] = [mid for mid, _ in fields]
    for reg in regions["regions"]:
        rid = reg["badge"]["variant"] or reg["badge"]["id"]
        for mid in sentence_ids.get(rid, []):
            if reg["metrics"].get(mid) is None:
                problems.append(f"region {reg['code']} ({rid}): its sentence names {mid!r}, which has no value")
    if problems:
        raise ValueError("; ".join(problems))


def config_copies(frozen_dir: Path = DEFAULT_FROZEN) -> dict[str, bytes]:
    """The two config copies, byte for byte the frozen files (ruling 9)."""
    return {site: (frozen_dir / frozen).read_bytes() for site, frozen in CONFIGS.items()}


# --- sources.v1.json (3.3d, rulings 1 to 5) ---

RECEIPT_COLUMNS = ("id", "title", "url", "credit", "notes", "publisher", "licence", "period")
CURATED_SOURCES = {"b3-universities": "universities", "b4-research-facilities": "research_facilities", "b5-wonders": "wonders"}
"""The three curated lists' source ids, each tied to its list (ruling 3)."""
NOTE_BAR = " | "
_MANIFEST_FIELDS = {"publisher": "publisher", "licence": "licence", "period": "reference_period"}


def read_receipts(path: Path = DEFAULT_RECEIPTS) -> pd.DataFrame:
    """The hand-written table, one row per source (ruling 3)."""
    df = pd.read_csv(path, dtype=str, keep_default_na=False, encoding="utf-8")
    if tuple(df.columns) != RECEIPT_COLUMNS:
        raise ValueError(f"{path.name}: columns {list(df.columns)}, expected {list(RECEIPT_COLUMNS)}")
    repeated = sorted(set(df.loc[df["id"].duplicated(), "id"]))
    if repeated:
        raise ValueError(f"{path.name}: repeated id {repeated}")
    datasets = ~df["id"].isin(list(CURATED_SOURCES))
    filled = df.loc[datasets & (df[list(_MANIFEST_FIELDS)] != "").any(axis=1), "id"].tolist()
    if filled:
        raise ValueError(f"{path.name}: publisher, licence and period are the manifest's for datasets {filled}")
    return df


def station_dates(stations: pd.DataFrame) -> str:
    """The sentence of ruling 4: the months of the earliest and latest `attribute_source_date` among the
    operational stations, a count of milliseconds since 1970."""
    on = stations.loc[stations["status"] == "Operational", "attribute_source_date"].dropna()
    if on.empty:
        raise ValueError("no operational power station has an attribute_source_date")
    dates = on if pd.api.types.is_datetime64_any_dtype(on) else pd.to_datetime(on.astype("int64"), unit="ms")
    return f"Station records are dated from {dates.min():%B %Y} to {dates.max():%B %Y}."


def check_receipts(manifest_ids: Iterable[str], receipts: pd.DataFrame, national: Mapping) -> None:
    """Raise ValueError if a manifest source has no row, a dataset row has no manifest entry, or a
    metric names a source with no row (ruling 5)."""
    ids = set(receipts["id"])
    in_manifest = set(manifest_ids)
    problems = [f"the manifest's source {s} has no row in receipts.csv" for s in sorted(in_manifest - ids)]
    problems += [f"receipts.csv's dataset row {s} has no entry in the manifest" for s in sorted(ids - in_manifest - set(CURATED_SOURCES))]
    named = {s for m in national["metrics"] for s in m["sourceIds"]}
    problems += [f"national.v1.json names the source {s}, which has no row in receipts.csv" for s in sorted(named - ids)]
    if problems:
        raise ValueError("; ".join(problems))


def _dataset_fields(sid: str, entries: list[Mapping]) -> dict:
    """What a dataset row takes from its manifest entries (ruling 2); raises if they disagree."""
    fields = {}
    for key, field in _MANIFEST_FIELDS.items():
        values = {e[field] for e in entries}
        if len(values) != 1:
            raise ValueError(f"the manifest's entries of {sid} disagree on {field}: {sorted(values)}")
        fields[key] = values.pop()
    return {
        **fields,
        "retrieved": max(e["retrieved"] for e in entries),
        "method": "manual" if any(e["method"] == "manual" for e in entries) else "script",
        "files": [
            {"name": e["file"].rsplit("/", 1)[-1], "url": e["url"], "bytes": int(e["bytes"]), "sha256": e["sha256"]}
            for e in sorted(entries, key=lambda e: e["file"])
        ],
    }


def sources_doc(manifest: Mapping, receipts: pd.DataFrame, tables: Mapping[str, pd.DataFrame], national: Mapping) -> dict:
    """One row per source of the manifest and per curated list, sorted by id (rulings 1 to 4)."""
    by_source: dict[str, list[Mapping]] = {}
    for e in manifest["entries"]:
        by_source.setdefault(e["source_id"], []).append(e)
    check_receipts(by_source, receipts, national)
    out = []
    for r in sorted(receipts.to_dict("records"), key=lambda r: r["id"]):
        sid = r["id"]
        notes = r["notes"].split(NOTE_BAR)
        row: dict = {"id": sid, "title": r["title"], "url": r["url"], "credit": r["credit"]}
        if sid in CURATED_SOURCES:
            df = tables[CURATED_SOURCES[sid]]
            row |= {"kind": "curated", "publisher": r["publisher"], "licence": r["licence"], "period": r["period"],
                    "retrieved": max(df["read_on"]), "method": "curated", "files": [], "rows": len(df)}  # fmt: skip
        else:
            row |= {"kind": "dataset", **_dataset_fields(sid, by_source[sid])}
            if sid == "b2-power-stations":
                notes.append(station_dates(tables[sid]))
            if sid == "b6-cyclone-tracks":  # the metric's period, not the module's words (6.3a-3, ruling 6)
                row["period"] = places.cyclone_period(tables)
        row["notes"] = notes
        out.append(row)
    return {"version": 1, "sources": out}


# --- session 3.3e: the terrain file ---

INSET_TERRAIN = {"10803": (3, 5), "90101": (2, 1), "90102": (2, 0), "90104": (3, 0)}
"""Each inset region's `terrain` and `feature`, by hand from DESIGN.md §4.3 (3.3e, ruling 2)."""


def terrain_doc(hex_doc: Mapping, frame: pd.DataFrame, codes: list[str]) -> dict:
    """`terrain` and `feature` per hex id (ruling 1): a land hex from `frame`, an inset hex from
    `INSET_TERRAIN`, every other cell −1 and 0. `codes` are the region codes in region-index order."""
    n = hex_doc["count"]
    land = [k for k in range(n) if hex_doc["kind"][k] == 0]
    if sorted(int(h) for h in frame["hex"]) != land:
        raise ValueError(f"terrain has {len(frame)} rows, which are not the {len(land)} land hexes of hexes.v1.json")
    terrain, feature = [-1] * n, [0] * n
    for h, t, f in frame[["hex", "terrain", "feature"]].itertuples(index=False):
        terrain[int(h)], feature[int(h)] = int(t), int(f)
    for k in range(n):
        if hex_doc["kind"][k] == INSET:
            code = codes[hex_doc["region"][k]]
            if code not in INSET_TERRAIN:
                raise ValueError(f"the inset hex {k} of region {code} has no terrain in ruling 2")
            terrain[k], feature[k] = INSET_TERRAIN[code]
    return {"version": 1, "count": n, "terrain": terrain, "feature": feature}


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


def documents(
    inputs: Inputs,
    insets_path: Path = DEFAULT_INSETS,
    frozen_dir: Path = DEFAULT_FROZEN,
    labels_path: Path = DEFAULT_LABELS,
    manifest_path: Path = DEFAULT_MANIFEST,
    receipts_path: Path = DEFAULT_RECEIPTS,
) -> dict[str, dict]:
    """Every site file that `write` writes, by file name, validated; raises on a failed check."""
    insets = placed_insets(inputs, insets_path)
    hx = hexes_doc(inputs, insets)
    badges = _json(frozen_dir / CONFIGS["badges.v1.json"])
    yields = _json(frozen_dir / CONFIGS["yields.v1.json"])
    labels = read_labels(labels_path)
    check_periods(inputs.tables, labels)
    result = score.evaluate(inputs.table, badges, yields)
    regions = regions_doc(inputs, hx, result, badges, yields)
    national = national_doc(inputs, result, yields, labels)
    check_cross_files(badges, yields, national, regions)
    docs = {
        "hexes.v1.json": hx,
        "points.v1.json": points_doc(inputs, hx),
        "map.v1.json": map_doc(inputs, insets, hx),
        "regions.v1.json": regions,
        "national.v1.json": national,
        "sources.v1.json": sources_doc(_json(manifest_path), read_receipts(receipts_path), inputs.tables, national),
        "terrain.v1.json": terrain_doc(hx, inputs.terrain, _codes(inputs)),
    }
    for name, doc in docs.items():
        validate(name.split(".")[0], doc)
        dumps(doc)  # refuses a NaN before anything is written
    return docs


def build_from(
    inputs: Inputs,
    out_dir: Path,
    report_table: Path = DEFAULT_REPORT_TABLE,
    insets_path: Path = DEFAULT_INSETS,
    frozen_dir: Path = DEFAULT_FROZEN,
    labels_path: Path = DEFAULT_LABELS,
    manifest_path: Path = DEFAULT_MANIFEST,
    receipts_path: Path = DEFAULT_RECEIPTS,
) -> list[str]:
    """Run every check and make every document; write the files only if nothing failed."""
    failures = check_region_table(inputs.table_text, report_table)
    if failures:
        return failures
    import jsonschema

    try:
        docs = documents(inputs, insets_path, frozen_dir, labels_path, manifest_path, receipts_path)
        copies = config_copies(frozen_dir)
    except (ValueError, KeyError, TypeError, OSError, jsonschema.ValidationError) as exc:
        return [_failure(exc)]
    try:
        for name, doc in docs.items():
            write(out_dir / name, doc)
        for name, data in copies.items():
            (out_dir / name).write_bytes(data)
    except OSError as exc:
        return [f"writing {out_dir} failed part way, so its files may be mixed: {exc}"]
    return []


def _failure(exc: Exception) -> str:
    """One line for a failed build: a schema error's message, a missing key named as such."""
    import jsonschema

    if isinstance(exc, jsonschema.ValidationError):
        return f"schema: {exc.message}"
    if isinstance(exc, KeyError):
        return f"missing key {exc}"
    return str(exc)


def expected_mark(inputs: Inputs, raw_dir: Path) -> dict:
    """The pass mark a passing `ozciv audit` would write for these inputs and these files (ticket L4, ruling 5)."""
    return passmark.mark(
        True,
        inputs.table_text,
        audit.hex_hashes(inputs.hazards, inputs.placed),
        audit.terrain_hash(inputs.terrain),
        passmark.input_hashes(raw_dir, audit.input_files()),
    )


def build(raw_dir: Path, out_dir: Path, pass_mark: Path = DEFAULT_PASS_MARK) -> list[str]:
    """Write the site files, only when the pass mark says the audit passed on the same data (ticket L4)."""
    try:
        inputs = load(raw_dir)
        expected = expected_mark(inputs, raw_dir)
    except (ValueError, KeyError, TypeError, OSError) as exc:
        return [f"reading the raw files failed: {_failure(exc)}"]
    failures = passmark.check(passmark.read(pass_mark), expected)
    if failures:
        return failures
    return build_from(inputs, out_dir, manifest_path=raw_dir / "manifest.json")


def _codes(inputs: Inputs) -> list[str]:
    """The 340 region codes in region-index order."""
    return sorted(inputs.table["code"])


def _inset_hexes(inputs: Inputs, hex_doc: Mapping) -> dict[str, int]:
    """Each inset region's inset hex id, by code."""
    codes = _codes(inputs)
    return {codes[hex_doc["region"][k]]: k for k in range(hex_doc["count"]) if hex_doc["kind"][k] == INSET}


def _population(inputs: Inputs) -> dict[str, int]:
    """Each region's `population`, read from the region table as the audit wrote it (ruling 2)."""
    t = inputs.table
    return {code: int(v) for code, v in zip(t["code"], t["population"], strict=True)}


def _json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))
