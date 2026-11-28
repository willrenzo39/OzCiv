"""Hex maths for the pointy-top axial lattice (PLAN §5.2; PHASES 2.1, ruling 4).

The centre of hex `(q, r)` is at `x = x0 + W·(q + r/2)`, `y = y0 − W·(√3/2)·r`, in projected
metres. `q` grows to the east and `r` grows to the south. `W` is the hex width: the distance
between neighbouring centres. Functions take plain numbers or numpy arrays alike, except where
a signature says otherwise.
"""

from __future__ import annotations

import math
from collections.abc import Callable

import numpy as np

SQRT3 = math.sqrt(3.0)

DIRECTIONS: tuple[tuple[int, int], ...] = ((1, 0), (1, -1), (0, -1), (-1, 0), (-1, 1), (0, 1))
"""Axial steps to the six neighbours, counter-clockwise from east: E, NE, NW, W, SW, SE.
Edge `k` of a hex is the one it shares with neighbour `k`."""


def area(w: float) -> float:
    """Area of one hex: (√3/2)·W²."""
    return SQRT3 / 2.0 * w * w


def centre(q, r, w: float, x0: float = 0.0, y0: float = 0.0):
    """Projected centre of hex `(q, r)`."""
    return x0 + w * (q + r / 2.0), y0 - w * (SQRT3 / 2.0) * r


def to_hex(x, y, w: float, x0: float = 0.0, y0: float = 0.0):
    """The hex containing point `(x, y)`, by cube rounding."""
    rf = (y0 - y) / (w * SQRT3 / 2.0)
    qf = (x - x0) / w - rf / 2.0
    sf = -qf - rf
    q, r, s = np.round(qf), np.round(rf), np.round(sf)
    dq, dr, ds = np.abs(q - qf), np.abs(r - rf), np.abs(s - sf)
    fix_q = (dq > dr) & (dq > ds)
    fix_r = ~fix_q & (dr > ds)
    q = np.where(fix_q, -r - s, q)
    r = np.where(fix_r, -q - s, r)
    q, r = q.astype(np.int64), r.astype(np.int64)
    if q.ndim == 0:
        return int(q), int(r)
    return q, r


def neighbours(q: int, r: int) -> list[tuple[int, int]]:
    """The six neighbours, in `DIRECTIONS` order."""
    return [(q + dq, r + dr) for dq, dr in DIRECTIONS]


def distance(a: tuple[int, int], b: tuple[int, int]) -> int:
    """Number of hex steps between two hexes."""
    dq, dr = a[0] - b[0], a[1] - b[1]
    return (abs(dq) + abs(dr) + abs(dq + dr)) // 2


def corners(q: int, r: int, w: float, x0: float = 0.0, y0: float = 0.0) -> list[tuple[float, float]]:
    """The six corners, counter-clockwise. Corner `k` is at angle 60k − 30°, so edge `k` runs
    from corner `k` to corner `k + 1`."""
    cx, cy = centre(q, r, w, x0, y0)
    radius = w / SQRT3
    out = []
    for k in range(6):
        angle = math.radians(60 * k - 30)
        out.append((cx + radius * math.cos(angle), cy + radius * math.sin(angle)))
    return out


def corner_offsets(w: float) -> np.ndarray:
    """Corner positions relative to the centre, shape (6, 2), in `corners` order."""
    angles = np.radians(60.0 * np.arange(6) - 30.0)
    return np.column_stack([np.cos(angles), np.sin(angles)]) * (w / SQRT3)


def edge(q: int, r: int, k: int, w: float, x0: float = 0.0, y0: float = 0.0):
    """End points of edge `k`, the edge shared with neighbour `k`."""
    pts = corners(q, r, w, x0, y0)
    return pts[k], pts[(k + 1) % 6]


def edge_mask(q: int, r: int, differs: Callable[[int, int], bool]) -> int:
    """Six bits, bit `k` set when `differs` is true for neighbour `k`."""
    mask = 0
    for k, (nq, nr) in enumerate(neighbours(q, r)):
        if differs(nq, nr):
            mask |= 1 << k
    return mask
