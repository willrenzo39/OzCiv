"""Land mask: true land, the lattice, the land rule, overrides, landmasses and the coast ring.

PLAN §5.2–5.3; PHASES 2.1, rulings 4–9. All geometry is in projected metres (EPSG:9473 for the
real grid). True land is the union of the seated regions' polygons. To keep the overlay fast it
is held as small pieces, each tagged with its region and its landmass; summing the pieces inside
a hex gives the true land in it, its share per landmass and its share per region, in one pass.
"""

from __future__ import annotations

import json
import math
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import box
from shapely.geometry.base import BaseGeometry

from ozciv import hexmath as hm

LANDMASS_NAMES = (
    "Mainland",
    "Tasmania",
    "Melville Island",
    "Kangaroo Island",
    "Groote Eylandt",
    "Bathurst Island",
    "K'gari",
    "Flinders Island",
    "King Island",
    "Mornington Island",
    "Tasman Peninsula",
    "Dirk Hartog Island",
    "Curtis Island",
    "truwana / Cape Barren Island",
    "Torres Strait Islands",
)
"""Names by landmass id, for the 28 km grid frozen in session 2.2 (docs/decisions/0012). Ids follow
ruling 7: the mainland, Tasmania, then every other landmass that owns a hex, by falling true area.
The order is only right for that grid: a different hex width or override list needs a new list."""

LAND, COAST = 0, 1
"""`kind` codes of PLAN §7: 0 land hex, 1 coast-ring cell."""

ORIGIN_STEPS = 8
ORIGIN_THRESHOLD = 40
THRESHOLDS = range(35, 51)
MAX_OVERRIDES = 25
OVERRIDES_PATH = Path(__file__).with_name("overrides.json")


@dataclass(frozen=True)
class Override:
    """A forced-land or forced-water point, in projected metres."""

    x: float
    y: float
    force: str
    reason: str


def load_overrides(path: Path) -> list[Override]:
    """Read `overrides.json`: a list of {lon, lat, force: "land"|"water", reason}, in GDA2020."""
    from pyproj import Transformer

    items = json.loads(path.read_text(encoding="utf-8"))
    if len(items) > MAX_OVERRIDES:
        raise ValueError(f"{path.name} has {len(items)} overrides; the cap is {MAX_OVERRIDES}")
    to_albers = Transformer.from_crs(7844, 9473, always_xy=True)
    out = []
    for item in items:
        if item.get("force") not in ("land", "water"):
            raise ValueError(f"override force must be 'land' or 'water', got {item.get('force')!r}")
        if not str(item.get("reason", "")).strip():
            raise ValueError("every override needs a reason")
        x, y = to_albers.transform(float(item["lon"]), float(item["lat"]))
        out.append(Override(x, y, item["force"], item["reason"]))
    return out


def subdivide(geom: BaseGeometry, max_vertices: int = 256) -> list[BaseGeometry]:
    """Split a polygonal geometry into polygons of at most `max_vertices` coordinates each, by
    halving its bounding box along the longer side. The pieces partition the input."""
    out: list[BaseGeometry] = []
    stack = list(_polygons(geom))
    while stack:
        g = stack.pop()
        if shapely.get_num_coordinates(g) <= max_vertices:
            out.append(g)
            continue
        minx, miny, maxx, maxy = g.bounds
        if maxx - minx >= maxy - miny:
            mid = (minx + maxx) / 2
            halves = (box(minx, miny, mid, maxy), box(mid, miny, maxx, maxy))
        else:
            mid = (miny + maxy) / 2
            halves = (box(minx, miny, maxx, mid), box(minx, mid, maxx, maxy))
        for half in halves:
            stack.extend(_polygons(g.intersection(half)))
    return out


def _polygons(geom: BaseGeometry) -> list[BaseGeometry]:
    """The non-empty polygon parts of a geometry, dropping any lines or points an overlay leaves."""
    if geom.is_empty:
        return []
    if geom.geom_type == "Polygon":
        return [geom]
    if hasattr(geom, "geoms"):
        return [p for part in geom.geoms for p in _polygons(part)]
    return []


@dataclass
class TrueLand:
    """The union of the seated regions' polygons, its landmasses, and the pieces it is held as."""

    union: BaseGeometry
    area: float
    components: list[BaseGeometry]
    """Landmasses on true geography, largest first."""
    pieces: np.ndarray
    piece_region: np.ndarray
    """Index into the region list given to `true_land`."""
    piece_landmass: np.ndarray
    """Index into `components`."""
    tree: shapely.STRtree = field(repr=False)
    component_tree: shapely.STRtree = field(repr=False)

    def pieces_area(self) -> np.ndarray:
        return shapely.area(self.pieces)


def true_land(regions, max_vertices: int = 256) -> TrueLand:
    """Build true land from the seated regions' polygons (ruling 5), dissolved into landmasses
    (ruling 7) and cut into tagged pieces."""
    regions = list(regions)
    union = shapely.union_all(regions)
    comps = _polygons(union)
    # largest first; ties (never seen on real data) by the centre position, so the order is fixed
    comps.sort(key=lambda c: (-c.area, c.centroid.x, c.centroid.y))
    comp_tree = shapely.STRtree(comps)

    pieces, piece_region = [], []
    for idx, geom in enumerate(regions):
        for part in subdivide(geom, max_vertices):
            pieces.append(part)
            piece_region.append(idx)
    pieces_arr = np.array(pieces, dtype=object)
    reps = shapely.point_on_surface(pieces_arr)
    pidx, cidx = comp_tree.query(reps, predicate="within")
    piece_landmass = np.full(len(pieces), -1, dtype=np.int64)
    piece_landmass[pidx] = cidx
    if (piece_landmass < 0).any():
        raise RuntimeError("a piece of true land lies in no landmass")
    return TrueLand(
        union=union,
        area=float(union.area),
        components=comps,
        pieces=pieces_arr,
        piece_region=np.array(piece_region, dtype=np.int64),
        piece_landmass=piece_landmass,
        tree=shapely.STRtree(pieces_arr),
        component_tree=comp_tree,
    )


@dataclass
class Cells:
    """Lattice cells, with their hex polygons."""

    q: np.ndarray
    r: np.ndarray
    polygons: np.ndarray


def hex_polygons(q: np.ndarray, r: np.ndarray, w: float, x0: float, y0: float) -> np.ndarray:
    cx, cy = hm.centre(np.asarray(q, dtype=float), np.asarray(r, dtype=float), w, x0, y0)
    off = hm.corner_offsets(w)
    coords = np.stack([cx[:, None] + off[None, :, 0], cy[:, None] + off[None, :, 1]], axis=-1)
    return shapely.polygons(coords)


def lattice_cells(land: TrueLand, w: float, x0: float, y0: float) -> Cells:
    """Every lattice cell whose hex touches true land."""
    minx, miny, maxx, maxy = land.union.bounds
    row = w * hm.SQRT3 / 2
    r_lo = math.floor((y0 - (maxy + w)) / row)
    r_hi = math.ceil((y0 - (miny - w)) / row)
    qs, rs = [], []
    for r in range(r_lo, r_hi + 1):
        q_lo = math.floor((minx - w - x0) / w - r / 2)
        q_hi = math.ceil((maxx + w - x0) / w - r / 2)
        qq = np.arange(q_lo, q_hi + 1)
        qs.append(qq)
        rs.append(np.full(len(qq), r))
    q, r = np.concatenate(qs), np.concatenate(rs)
    polys = hex_polygons(q, r, w, x0, y0)
    touching = np.unique(land.tree.query(polys, predicate="intersects")[0])
    return Cells(q[touching], r[touching], polys[touching])


@dataclass
class Overlap:
    """True land inside cells: one row per (cell, piece) pair with a positive area."""

    cell: np.ndarray
    piece: np.ndarray
    area: np.ndarray


def overlaps(land: TrueLand, polygons: np.ndarray) -> Overlap:
    cell, piece = land.tree.query(polygons, predicate="intersects")
    area = shapely.area(shapely.intersection(polygons[cell], land.pieces[piece]))
    keep = area > 0
    return Overlap(cell[keep], piece[keep], area[keep])


def pick_origin(scores: dict[tuple[int, int], float]) -> tuple[int, int]:
    """Highest overlap; ties by the smallest i + j, then the smallest j (ruling 6)."""
    return min(scores, key=lambda ij: (-scores[ij], ij[0] + ij[1], ij[1]))


def pick_threshold(areas: dict[int, float], true_area: float) -> int:
    """Total land-hex area closest to the true land area; ties towards 40, then the lower one."""
    return min(areas, key=lambda t: (abs(areas[t] - true_area), abs(t - ORIGIN_THRESHOLD), t))


def origin(i: int, j: int, w: float) -> tuple[float, float]:
    return i * w / ORIGIN_STEPS, j * (hm.SQRT3 / 2) * w / ORIGIN_STEPS


@dataclass
class Landmass:
    id: int
    geometry: BaseGeometry
    area: float


@dataclass
class LandMask:
    """Land hexes and coast-ring cells for one hex width, sorted by `r` then `q`."""

    w: float
    i: int
    j: int
    x0: float
    y0: float
    threshold: int
    q: np.ndarray
    r: np.ndarray
    kind: np.ndarray
    landmass: np.ndarray
    """Landmass id per cell; −1 for coast-ring cells."""
    land_area: np.ndarray
    """True land inside each cell, in m²."""
    overlap_cell: np.ndarray
    overlap_region: np.ndarray
    overlap_area: np.ndarray
    """a(h, r): true land of region r inside land hex h, one row per pair with a positive area."""
    landmasses: list[Landmass]
    unplaced: list[BaseGeometry]
    """Landmasses on true geography that own no hex."""
    origin_scores: dict[tuple[int, int], float]

    @property
    def polygons(self) -> np.ndarray:
        return hex_polygons(self.q, self.r, self.w, self.x0, self.y0)


def _cell_land(land: TrueLand, w: float, i: int, j: int):
    x0, y0 = origin(i, j, w)
    cells = lattice_cells(land, w, x0, y0)
    ov = overlaps(land, cells.polygons)
    per_cell = np.bincount(ov.cell, weights=ov.area, minlength=len(cells.q))
    return cells, ov, per_cell


def build(land: TrueLand, w: float, overrides: list[Override]) -> LandMask:
    """Origin search, threshold, overrides, landmasses, coast ring, in that order (ruling 6)."""
    hex_area = hm.area(w)

    scores = {}
    for i in range(ORIGIN_STEPS):
        for j in range(ORIGIN_STEPS):
            _, _, per_cell = _cell_land(land, w, i, j)
            inside = per_cell[per_cell / hex_area >= ORIGIN_THRESHOLD / 100].sum()
            n_land = int((per_cell / hex_area >= ORIGIN_THRESHOLD / 100).sum())
            union = n_land * hex_area + land.area - inside
            scores[(i, j)] = float(inside / union) if union else 0.0
    i, j = pick_origin(scores)
    x0, y0 = origin(i, j, w)
    cells, ov, per_cell = _cell_land(land, w, i, j)
    frac = per_cell / hex_area

    areas = {t: float((frac >= t / 100).sum()) * hex_area for t in THRESHOLDS}
    threshold = pick_threshold(areas, land.area)

    is_land = {(int(q), int(r)) for q, r, f in zip(cells.q, cells.r, frac) if f >= threshold / 100}
    forced = _resolve_overrides(overrides, w, x0, y0)
    for cell, force in forced.items():
        if force == "land":
            is_land.add(cell)
        else:
            is_land.discard(cell)

    # Land area, a(h, r) and landmass shares come from the cells already overlaid; a forced cell
    # outside that set has no land in it.
    index = {(int(q), int(r)): k for k, (q, r) in enumerate(zip(cells.q, cells.r))}
    ring = {n for c in is_land for n in hm.neighbours(*c) if n not in is_land}
    ordered = sorted(is_land | ring, key=lambda c: (c[1], c[0]))
    q = np.array([c[0] for c in ordered], dtype=np.int64)
    r = np.array([c[1] for c in ordered], dtype=np.int64)
    kind = np.array([LAND if c in is_land else COAST for c in ordered], dtype=np.int64)
    src = np.array([index.get(c, -1) for c in ordered], dtype=np.int64)
    land_area = np.where(src >= 0, per_cell[np.maximum(src, 0)], 0.0)

    # map overlay rows (cell index in `cells`) to final ids, keeping land hexes only
    final_of = np.full(len(cells.q), -1, dtype=np.int64)
    land_ids = np.flatnonzero(kind == LAND)
    final_of[src[land_ids][src[land_ids] >= 0]] = land_ids[src[land_ids] >= 0]
    keep = final_of[ov.cell] >= 0
    hex_of_row = final_of[ov.cell[keep]]
    piece_rows = ov.piece[keep]
    area_rows = ov.area[keep]

    comp_of_hex = _landmass_owner(land, hex_of_row, piece_rows, area_rows, len(ordered))
    for h in land_ids:
        if comp_of_hex[h] < 0:  # a forced-land hex with no land inside it
            cx, cy = hm.centre(int(q[h]), int(r[h]), w, x0, y0)
            comp_of_hex[h] = _nearest_component(land, cx, cy)

    owned = set(comp_of_hex[land_ids].tolist())
    kept = sorted(owned | ({0, 1} & set(range(len(land.components)))))
    id_of = {c: k for k, c in enumerate(kept)}
    landmass = np.full(len(ordered), -1, dtype=np.int64)
    landmass[land_ids] = [id_of[c] for c in comp_of_hex[land_ids]]

    # a(h, r), summed over pieces
    region_rows = land.piece_region[piece_rows]
    n_regions = int(land.piece_region.max()) + 1
    key = hex_of_row * n_regions + region_rows
    ukey, inverse = np.unique(key, return_inverse=True)
    sums = np.bincount(inverse, weights=area_rows)

    return LandMask(
        w=w,
        i=i,
        j=j,
        x0=x0,
        y0=y0,
        threshold=threshold,
        q=q,
        r=r,
        kind=kind,
        landmass=landmass,
        land_area=land_area,
        overlap_cell=ukey // n_regions,
        overlap_region=ukey % n_regions,
        overlap_area=sums,
        landmasses=[Landmass(id_of[c], land.components[c], float(land.components[c].area)) for c in kept],
        unplaced=[land.components[c] for c in range(len(land.components)) if c not in id_of],
        origin_scores=scores,
    )


def _resolve_overrides(overrides: list[Override], w: float, x0: float, y0: float) -> dict:
    forced: dict[tuple[int, int], str] = {}
    for ov in overrides:
        cell = hm.to_hex(ov.x, ov.y, w, x0, y0)
        if cell in forced and forced[cell] != ov.force:
            raise ValueError(f"cell {cell} is forced to both land and water")
        forced[cell] = ov.force
    return forced


def _landmass_owner(land: TrueLand, hexes, pieces, areas, n_cells: int) -> np.ndarray:
    """For each hex, the landmass supplying most of its land; ties to the larger landmass.
    −1 where a hex has no land."""
    comps = land.piece_landmass[pieces]
    n_comp = len(land.components)
    key = hexes * n_comp + comps
    ukey, inverse = np.unique(key, return_inverse=True)
    sums = np.bincount(inverse, weights=areas)
    owner = np.full(n_cells, -1, dtype=np.int64)
    best = np.full(n_cells, -1.0)
    for k, s in zip(ukey, sums):  # ukey ascends by hex, then component: first max wins ties
        h, c = divmod(int(k), n_comp)
        if s > best[h]:
            best[h], owner[h] = s, c
    return owner


def _nearest_component(land: TrueLand, x: float, y: float) -> int:
    pt = shapely.Point(x, y)
    idx = land.component_tree.query_nearest(pt, all_matches=True)
    return int(np.min(idx[1] if idx.ndim == 2 else idx))
