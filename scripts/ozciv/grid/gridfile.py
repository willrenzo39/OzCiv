"""The candidate grid file, `grid.json`, and its JSON Schema (PHASES 2.1, outputs).

The file holds integers and strings only and is written with sorted keys and `\\n` line endings,
so two runs from the same inputs are byte-identical. It is validated on write and on load.
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np

from ozciv.grid.landmask import COAST, LAND, LANDMASS_NAMES

SCHEMA_PATH = Path(__file__).with_name("grid.schema.json")
SCHEMA_VERSION = 1


def document(mask, regions, seating, inset: list[str], weights: dict[str, str], names=LANDMASS_NAMES) -> dict:
    from ozciv.grid.inputs import lonlat

    n = len(mask.q)
    region = [""] * n
    displaced = np.zeros(n, dtype=np.int64)
    population = np.zeros(n, dtype=np.int64)
    for local, cell in enumerate(seating.hex_ids):
        region[cell] = regions.code[seating.assign[local]]
        displaced[cell] = seating.displaced[local]
        population[cell] = seating.population[local]
    hex_count = np.bincount(seating.assign, minlength=len(regions.code))

    landmasses = []
    for lm in mask.landmasses:
        c = lm.geometry.centroid
        lon, lat = lonlat(c.x, c.y)
        landmasses.append(
            {
                "id": lm.id,
                "name": names[lm.id] if lm.id < len(names) else "",
                "area_km2": int(round(lm.area / 1e6)),
                "lon_microdeg": int(round(lon * 1e6)),
                "lat_microdeg": int(round(lat * 1e6)),
            }
        )

    return {
        "schema_version": SCHEMA_VERSION,
        "crs": "EPSG:9473",
        "hex_width_m": int(round(mask.w)),
        "origin": {"i": int(mask.i), "j": int(mask.j)},
        "land_threshold_pct": int(mask.threshold),
        "cost_weights": dict(weights),
        "hexes": {
            "count": n,
            "q": [int(v) for v in mask.q],
            "r": [int(v) for v in mask.r],
            "kind": [int(v) for v in mask.kind],
            "region": region,
            "landmass": [int(v) for v in mask.landmass],
            "displaced": [int(v) for v in displaced],
            "population": [int(v) for v in population],
        },
        "regions": [
            {"code": code, "seat_hex": int(seating.hex_ids[seating.seat[k]]), "hex_count": int(hex_count[k])}
            for k, code in enumerate(regions.code)
        ],
        "inset_regions": sorted(inset),
        "landmasses": landmasses,
    }


def validate(doc: dict) -> None:
    """Check the schema and the cross-column rules a schema cannot express."""
    import jsonschema

    jsonschema.validate(doc, json.loads(SCHEMA_PATH.read_text(encoding="utf-8")))
    hexes = doc["hexes"]
    n = hexes["count"]
    for col in ("q", "r", "kind", "region", "landmass", "displaced", "population"):
        if len(hexes[col]) != n:
            raise ValueError(f"hexes.{col} has {len(hexes[col])} entries, expected {n}")
    keys = list(zip(hexes["r"], hexes["q"]))
    if keys != sorted(keys) or len(set(keys)) != n:
        raise ValueError("hexes must be unique and sorted by r, then q")
    for k in range(n):
        if hexes["kind"][k] == COAST:
            if (hexes["region"][k], hexes["landmass"][k], hexes["displaced"][k], hexes["population"][k]) != ("", -1, 0, 0):
                raise ValueError(f"coast-ring cell {k} carries data")
        elif hexes["kind"][k] == LAND and (hexes["region"][k] == "" or hexes["landmass"][k] < 0):
            raise ValueError(f"land hex {k} has no region or landmass")
    codes = [reg["code"] for reg in doc["regions"]]
    if codes != sorted(codes) or set(codes) & set(doc["inset_regions"]):
        raise ValueError("regions must be sorted by code and exclude the inset regions")
    counts: dict[str, int] = {}
    for code in hexes["region"]:
        if code:
            counts[code] = counts.get(code, 0) + 1
    for reg in doc["regions"]:
        if counts.get(reg["code"], 0) != reg["hex_count"] or hexes["region"][reg["seat_hex"]] != reg["code"]:
            raise ValueError(f"region {reg['code']}: hex count or seat hex does not match the hexes")
    if set(counts) - set(codes):
        raise ValueError("hexes name a region that is not in the region list")


def dumps(doc: dict) -> bytes:
    return (json.dumps(doc, sort_keys=True, separators=(",", ":"), ensure_ascii=False) + "\n").encode("utf-8")


def write(path: Path, doc: dict) -> None:
    validate(doc)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(dumps(doc))


def load(path: Path) -> dict:
    doc = json.loads(path.read_text(encoding="utf-8"))
    validate(doc)
    return doc
