// Hex geometry in map units (PHASES 4.2, shared ruling 1). One map unit is one hex width.
// Hex (q, r) has its centre at x = q + r ÷ 2, y = r × √3 ÷ 2, with y growing to the south.
// Hexes are pointy-top, with corners 1 ÷ √3 from the centre.

export const SQRT3 = Math.sqrt(3);

export type Point = { x: number; y: number };
export type Axial = { q: number; r: number };

/**
 * Axial steps to the six neighbours, as in scripts/ozciv/hexmath.py: east, north-east, north-west,
 * west, south-west, south-east. Side `k` of a hex is the one it shares with neighbour `k`.
 */
export const HEX_DIRECTIONS: readonly (readonly [number, number])[] = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

/**
 * The six corners relative to a hex's centre, in map units. Corner `k` is at 60k − 30° measured
 * anticlockwise from east with north up, so side `k` runs from corner `k` to corner `k + 1`.
 */
export const HEX_CORNERS: readonly Point[] = Array.from(
  { length: 6 },
  (_, k) => {
    const a = ((60 * k - 30) * Math.PI) / 180;
    return { x: Math.cos(a) / SQRT3, y: -Math.sin(a) / SQRT3 };
  },
);

/** The centre of hex (q, r) in map units. */
export function hexCentre(q: number, r: number): Point {
  return { x: q + r / 2, y: (r * SQRT3) / 2 };
}

/** The hex that contains map point (x, y), by cube rounding (hexmath.py's `to_hex`). */
export function pointToHex(x: number, y: number): Axial {
  const rf = y / (SQRT3 / 2);
  const qf = x - rf / 2;
  const sf = -qf - rf;
  let q = Math.round(qf);
  let r = Math.round(rf);
  const s = Math.round(sf);
  const dq = Math.abs(q - qf);
  const dr = Math.abs(r - rf);
  const ds = Math.abs(s - sf);
  if (dq > dr && dq > ds) q = -r - s;
  else if (dr > ds) r = -q - s;
  return { q: q + 0, r: r + 0 }; // + 0 turns −0 into 0
}

/** The two ends of side `side` of hex (q, r), in map units. */
export function sideEnds(q: number, r: number, side: number): [Point, Point] {
  const c = hexCentre(q, r);
  const a = HEX_CORNERS[side];
  const b = HEX_CORNERS[(side + 1) % 6];
  return [
    { x: c.x + a.x, y: c.y + a.y },
    { x: c.x + b.x, y: c.y + b.y },
  ];
}
