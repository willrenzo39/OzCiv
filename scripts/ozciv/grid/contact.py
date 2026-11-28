"""Contact sheet of a candidate grid: PNG views for the 2.2 sign-off (PHASES 2.1, outputs).

A diagnostic, not the site's design. Every view except the silhouette draws the true coastline
as a thin line over the hexes, plus territory borders, coast edges and a dot on each seat hex.
City views (and south-east Queensland) also label each territory and hatch displaced hexes.
"""

from __future__ import annotations

import textwrap
from pathlib import Path

import numpy as np
import shapely

from ozciv import hexmath as hm
from ozciv.grid.landmask import LAND

MAX_WIDTH_PX = 2000
MAX_BYTES = 500_000
DPI = 100
PALETTE = [
    "#8dd3c7", "#ffffb3", "#bebada", "#fb8072", "#80b1d3", "#fdb462", "#b3de69", "#fccde5",
    "#d9d9d9", "#bc80bd", "#ccebc5", "#ffed6f",
]
COAST_RING = "#dbe9f6"
SEA = "#f4f8fc"
TOP_END_LONLAT = (129.0, -16.0, 137.5, -10.8)
SEQ_SA4 = ("Gold Coast", "Sunshine Coast")


def write_sheet(cand, inputs, land, out_dir: Path) -> list[Path]:
    import matplotlib

    matplotlib.use("Agg")
    sheet = _Sheet(cand, inputs, land)
    regions = inputs.regions
    views: list[tuple[str, object, bool]] = [("national", None, False)]
    for city in sorted({c for c in regions.capital if c}):
        views.append((_slug(city), [k for k, c in enumerate(regions.capital) if c == city], True))
    seq = [k for k in range(len(regions.code)) if regions.capital[k] == "Greater Brisbane" or regions.sa4[k] in SEQ_SA4]
    views.append(("south_east_queensland", seq, True))
    views.append(("tasmania", [k for k, code in enumerate(regions.code) if code.startswith("6")], False))
    views.append(("top_end", "top_end", False))

    written = [sheet.silhouette(out_dir / "national_silhouette.png")]
    for name, members, labels in views:
        written.append(sheet.view(out_dir / f"{name}.png", name, members, labels))
    return written


def _slug(city: str) -> str:
    if city == "Australian Capital Territory":
        return "canberra"
    return city.removeprefix("Greater ").lower().replace(" ", "_")


class _Sheet:
    def __init__(self, cand, inputs, land):
        self.c = cand
        self.inputs = inputs
        self.land = land
        mask = cand.mask
        self.w = mask.w
        self.cx, self.cy = hm.centre(mask.q.astype(float), mask.r.astype(float), mask.w, mask.x0, mask.y0)
        self.region = np.full(len(mask.q), -1, dtype=np.int64)
        self.region[cand.seating.hex_ids] = cand.seating.assign
        self.displaced = np.zeros(len(mask.q), dtype=bool)
        self.displaced[cand.seating.hex_ids] = cand.seating.displaced.astype(bool)
        self.seat_cells = cand.seating.hex_ids[cand.seating.seat]
        self.index = {(int(q), int(r)): k for k, (q, r) in enumerate(zip(mask.q, mask.r))}
        self.colour = self._colours()
        self.offsets = hm.corner_offsets(mask.w)

    def _colours(self) -> np.ndarray:
        """Greedy colouring in code order, so touching territories differ."""
        mask = self.c.mask
        n_reg = len(self.inputs.regions.code)
        touching: list[set[int]] = [set() for _ in range(n_reg)]
        for k in np.flatnonzero(mask.kind == LAND):
            for c in hm.neighbours(int(mask.q[k]), int(mask.r[k])):
                nb = self.index.get(c)
                if nb is not None and self.region[nb] >= 0 and self.region[nb] != self.region[k]:
                    touching[self.region[k]].add(int(self.region[nb]))
        colour = np.full(n_reg, -1, dtype=np.int64)
        for g in range(n_reg):
            used = {colour[n] for n in touching[g] if colour[n] >= 0}
            colour[g] = next(i for i in range(len(PALETTE) + n_reg) if i not in used) % len(PALETTE)
        return colour

    # ── geometry helpers ──
    def _polys(self, cells):
        cx, cy = self.cx[cells], self.cy[cells]
        return np.stack([cx[:, None] + self.offsets[None, :, 0], cy[:, None] + self.offsets[None, :, 1]], axis=-1)

    def _edges(self, cells, kind: str):
        """Edge segments of the given cells: 'border' between two regions on one landmass,
        'coast' between land and non-land or between two landmasses."""
        mask = self.c.mask
        segs = []
        for k in cells:
            if mask.kind[k] != LAND:
                continue
            for e, c in enumerate(hm.neighbours(int(mask.q[k]), int(mask.r[k]))):
                nb = self.index.get(c)
                nb_land = nb is not None and mask.kind[nb] == LAND
                if kind == "coast":
                    hit = not nb_land or mask.landmass[nb] != mask.landmass[k]
                else:
                    hit = nb_land and mask.landmass[nb] == mask.landmass[k] and self.region[nb] != self.region[k] and nb > k
                if hit:
                    p1 = (self.cx[k] + self.offsets[e, 0], self.cy[k] + self.offsets[e, 1])
                    p2 = (self.cx[k] + self.offsets[(e + 1) % 6, 0], self.cy[k] + self.offsets[(e + 1) % 6, 1])
                    segs.append((p1, p2))
        return segs

    def _figure(self, bounds, width_in=16.0):
        import matplotlib.pyplot as plt

        minx, miny, maxx, maxy = bounds
        aspect = (maxy - miny) / max(maxx - minx, 1.0)
        width_in = min(width_in, MAX_WIDTH_PX / DPI)
        fig = plt.figure(figsize=(width_in, max(width_in * aspect, 3.0) + 0.5), dpi=DPI)
        ax = fig.add_axes((0, 0, 1, 1 - 0.5 / (max(width_in * aspect, 3.0) + 0.5)))
        ax.set_xlim(minx, maxx)
        ax.set_ylim(miny, maxy)
        ax.set_aspect("equal")
        ax.set_axis_off()
        fig.patch.set_facecolor(SEA)
        return fig, ax

    def _save(self, fig, path: Path) -> Path:
        import matplotlib.pyplot as plt

        path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(path, dpi=DPI, facecolor=fig.get_facecolor(), pil_kwargs={"optimize": True})
        plt.close(fig)
        return path

    # ── views ──
    def silhouette(self, path: Path) -> Path:
        from matplotlib.collections import PolyCollection

        cells = np.flatnonzero(self.c.mask.kind == LAND)
        fig, ax = self._figure(self._bounds(cells, margin=1))
        ax.add_collection(PolyCollection(self._polys(cells), facecolors="#4d6b53", edgecolors="none", antialiased=False))
        return self._save(fig, path)

    def view(self, path: Path, name: str, members, labels: bool) -> Path:
        from matplotlib.collections import LineCollection, PolyCollection

        mask = self.c.mask
        zoom = members is not None
        if members is None:
            cells = np.arange(len(mask.q))
            bounds = self._bounds(cells, margin=1)
        elif members == "top_end":
            bounds = self._lonlat_bounds(TOP_END_LONLAT)
            cells = self._cells_in(bounds)
        else:
            territory = np.flatnonzero(np.isin(self.region, members))
            if not len(territory):  # no such regions (made-up test data): show the whole map
                territory = np.arange(len(mask.q))
            bounds = self._bounds(territory, margin=3)
            cells = self._cells_in(bounds)

        fig, ax = self._figure(bounds, width_in=16.0 if not zoom else 14.0)
        land_cells = cells[mask.kind[cells] == LAND]
        ring_cells = cells[mask.kind[cells] != LAND]
        ax.add_collection(PolyCollection(self._polys(ring_cells), facecolors=COAST_RING, edgecolors="none", antialiased=False))
        faces = [PALETTE[self.colour[g]] for g in self.region[land_cells]]
        ax.add_collection(PolyCollection(self._polys(land_cells), facecolors=faces, edgecolors="none", antialiased=False))
        if zoom:
            disp = land_cells[self.displaced[land_cells]]
            if len(disp):
                ax.add_collection(
                    PolyCollection(self._polys(disp), facecolors="none", edgecolors="#555555", hatch="///", linewidths=0)
                )
        ax.add_collection(LineCollection(self._edges(land_cells, "border"), colors="#333333", linewidths=0.6 if zoom else 0.25))
        ax.add_collection(LineCollection(self._edges(land_cells, "coast"), colors="#08306b", linewidths=1.6 if zoom else 0.6))
        self._coastline(ax, bounds, zoom)
        seats = self.seat_cells[np.isin(self.seat_cells, cells)]
        ax.scatter(self.cx[seats], self.cy[seats], s=9 if zoom else 1.5, c="#000000", zorder=5, linewidths=0)
        if labels:
            for g in members:
                k = self.seat_cells[g]
                text = "\n".join(textwrap.wrap(self.inputs.regions.name[g], 14))
                ax.text(self.cx[k], self.cy[k] - self.w * 0.12, text, fontsize=5.5, ha="center", va="top", zorder=6)
        title = name.replace("_", " ")
        m = self.c.metrics
        fig.suptitle(
            f"{self.c.width_km} km — {title}   ·   IoU {m['land_iou']:.3f}   ·   land hexes {m['land_hexes']}   ·   "
            + ("hatched = displaced, " if zoom else "")
            + "dot = seat hex, red line = true coastline, dark blue = coast edge",
            fontsize=10,
            y=0.995,
        )
        return self._save(fig, path)

    def _coastline(self, ax, bounds, zoom: bool):
        from matplotlib.collections import LineCollection

        boundary = self.land.union.boundary
        if zoom:
            boundary = shapely.clip_by_rect(boundary, *bounds)
            tolerance = 100.0
        else:
            tolerance = 2_000.0
        boundary = shapely.simplify(boundary, tolerance)
        lines = [np.asarray(g.coords) for g in getattr(boundary, "geoms", [boundary]) if not g.is_empty]
        ax.add_collection(LineCollection(lines, colors="#c0392b", linewidths=0.5 if zoom else 0.3, zorder=4))

    def _bounds(self, cells, margin: int):
        """Box around the given cells' hexes plus `margin` hexes on every side."""
        pad = self.w * margin + self.w / hm.SQRT3
        return (
            float(self.cx[cells].min() - pad),
            float(self.cy[cells].min() - pad),
            float(self.cx[cells].max() + pad),
            float(self.cy[cells].max() + pad),
        )

    def _cells_in(self, bounds):
        minx, miny, maxx, maxy = bounds
        return np.flatnonzero((self.cx >= minx - self.w) & (self.cx <= maxx + self.w) & (self.cy >= miny - self.w) & (self.cy <= maxy + self.w))

    @staticmethod
    def _lonlat_bounds(box_lonlat):
        from pyproj import Transformer

        t = Transformer.from_crs(7844, 9473, always_xy=True)
        lon0, lat0, lon1, lat1 = box_lonlat
        xs, ys = t.transform([lon0, lon0, lon1, lon1], [lat0, lat1, lat0, lat1])
        return (min(xs), min(ys), max(xs), max(ys))
