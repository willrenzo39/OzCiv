// Which characters a TrueType file holds, read from its `cmap` table (formats 4 and 12, the two a
// Unicode font carries). The card checks its text against the two Roboto Condensed files before
// drawing: next/og fetches any glyph they lack from Google Fonts, or an emoji from a CDN, and the
// build must make no network call.

/** Every code point the font maps to a glyph other than the missing-glyph box. */
export function cmapCodePoints(font: Uint8Array): Set<number> {
  const view = new DataView(font.buffer, font.byteOffset, font.byteLength);
  const tables = view.getUint16(4);
  let cmap = -1;
  for (let i = 0; i < tables; i++) {
    const at = 12 + i * 16;
    if (view.getUint32(at) === 0x636d6170) cmap = view.getUint32(at + 8); // "cmap"
  }
  if (cmap < 0) throw new Error("the font has no cmap table");
  const points = new Set<number>();
  const subtables = view.getUint16(cmap + 2);
  for (let i = 0; i < subtables; i++) {
    const at = cmap + view.getUint32(cmap + 4 + i * 8 + 4);
    const format = view.getUint16(at);
    if (format === 4) readFormat4(view, at, points);
    else if (format === 12) readFormat12(view, at, points);
  }
  return points;
}

function readFormat4(view: DataView, at: number, points: Set<number>) {
  const segments = view.getUint16(at + 6) / 2;
  const ends = at + 14;
  const starts = ends + segments * 2 + 2;
  const deltas = starts + segments * 2;
  const offsets = deltas + segments * 2;
  for (let s = 0; s < segments; s++) {
    const end = view.getUint16(ends + s * 2);
    const start = view.getUint16(starts + s * 2);
    const delta = view.getInt16(deltas + s * 2);
    const offsetAt = offsets + s * 2;
    const offset = view.getUint16(offsetAt);
    for (let c = start; c <= end && c !== 0xffff; c++) {
      const glyph =
        offset === 0
          ? (c + delta) & 0xffff
          : view.getUint16(offsetAt + offset + (c - start) * 2);
      if (glyph !== 0) points.add(c);
    }
  }
}

function readFormat12(view: DataView, at: number, points: Set<number>) {
  const groups = view.getUint32(at + 12);
  for (let g = 0; g < groups; g++) {
    const group = at + 16 + g * 12;
    const start = view.getUint32(group);
    const end = view.getUint32(group + 4);
    for (let c = start; c <= end; c++) points.add(c);
  }
}

/** The characters of `texts` that no font in `fonts` holds, each once, in order of appearance. */
export function missingGlyphs(texts: string[], fonts: Set<number>[]): string[] {
  const missing = new Set<string>();
  for (const text of texts)
    for (const ch of text) {
      const point = ch.codePointAt(0)!;
      if (/\s/.test(ch) || fonts.some((f) => f.has(point))) continue;
      missing.add(ch);
    }
  return [...missing];
}
