// Colour arithmetic (PHASES 4.2a, rulings 3 and 6). Mixing is linear in sRGB, channel by channel,
// kept as real numbers, and rounded to whole numbers only when a colour is written out.
import { INK, TEXT_LIGHT, TEXT_LUMINANCE_THRESHOLD } from "./tokens";

/** Red, green and blue on 0–255, as real numbers. */
export type Rgb = readonly [number, number, number];

/** "#rrggbb" to Rgb. */
export function parseHex(hex: string): Rgb {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) throw new Error(`not a #rrggbb colour: ${hex}`);
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

/** `a` mixed towards `b` by `t` (0 gives `a`, 1 gives `b`). */
export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

const BLACK: Rgb = [0, 0, 0];
const WHITE: Rgb = [255, 255, 255];

/** A negative `shade` mixes towards black by that much, a positive one towards white (DESIGN.md §2.1). */
export function applyShade(c: Rgb, shade: number): Rgb {
  return shade < 0 ? mix(c, BLACK, -shade) : mix(c, WHITE, shade);
}

const channel = (v: number) => Math.min(255, Math.max(0, Math.round(v)));

/** Written out for a canvas: "rgb(205, 89, 51)", each channel rounded. */
export function rgbCss(c: Rgb): string {
  return `rgb(${channel(c[0])}, ${channel(c[1])}, ${channel(c[2])})`;
}

/** Written out as "#rrggbb", each channel rounded. */
export function rgbHex(c: Rgb): string {
  return `#${c.map((v) => channel(v).toString(16).padStart(2, "0")).join("")}`;
}

/** WCAG 2 relative luminance. */
export function relativeLuminance(c: Rgb): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
}

/** The text colour on a fill (ruling 6): `ink` where its relative luminance is above 0.19, else #fff7e6. */
export function textColourOn(fill: Rgb): typeof INK | typeof TEXT_LIGHT {
  return relativeLuminance(fill) > TEXT_LUMINANCE_THRESHOLD ? INK : TEXT_LIGHT;
}
