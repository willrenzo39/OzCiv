// The board on the map's own hexes (GAME-TICKETS.md, G2), on the committed site files.
import { describe, expect, it } from "vitest";
import { boardFile, makeBoard } from "../../game/board";
import { endTurn, levelText, lookAt, openGame } from "../../game/look";
import { parseHex, relativeLuminance } from "../../lib/colour";
import { MAP, RAMPS } from "../../lib/tokens";
import { nationalView, type Viewport } from "../../lib/view";
import { near } from "../../lib/names";
import { siteData } from "../../test/site-files";
import {
  boardMap,
  boardNames,
  boardScene,
  namePlate,
  placeAt,
  placePlates,
  readHexFile,
} from "./board-scene";
import { FULL, servedColour, SHORT, STRUCK } from "./tokens";

const data = siteData();
const file = boardFile(data);
const board = makeBoard(file.places);
const map = boardMap(board, file.placeOf, data.hexes);
const game = openGame(board, 22);
for (let turn = 1; turn < 5; turn++) endTurn(game);
const look = lookAt(game);
const index = (name: string) => board.places.findIndex((p) => p.name === name);

describe("the board on the map's hexes", () => {
  it("finds each place at the hex it is measured from, and nothing at sea or off the board", () => {
    map.centres.forEach(({ x, y }, i) => expect(placeAt(map, x, y)).toBe(i));
    expect(placeAt(map, 0, 0)).toBe(-1);
    const reserve = data.regions.regions.find(
      (r) => r.name === "Illawarra Catchment Reserve",
    )!;
    const { q, r } = data.hexes;
    const x = q[reserve.seatHex] + r[reserve.seatHex] / 2;
    const y = (r[reserve.seatHex] * Math.sqrt(3)) / 2;
    expect(placeAt(map, x, y)).toBe(-1);
    // An inset region's hex is not drawn at all.
    const { hex } = data.map.insets[0];
    expect(placeAt(map, q[hex] + r[hex] / 2, (r[hex] * 3 ** 0.5) / 2)).toBe(-1);
  });

  it("makes each capital one place, with all its regions' hexes and no border inside it", () => {
    const sydney = index("Sydney");
    const hexes = data.regions.regions
      .filter((r) => r.capitalCity === "Greater Sydney" || r.code === "11703")
      .reduce((sum, r) => sum + r.hexCount, 0);
    expect(map.topo.regionHexes[sydney]).toHaveLength(hexes);
    const mine = new Set(map.topo.regionHexes[sydney]);
    for (const edge of [...map.topo.edges.territory, ...map.topo.edges.state])
      expect(
        mine.has(edge.hex) &&
          mine.has(map.topo.neighbours[edge.hex * 6 + edge.side]),
      ).toBe(false);
  });

  it("fills every land hex once, each place in its served colour", () => {
    const { landFills } = boardScene(map, look);
    const fillOf = new Map<number, string>();
    for (const { style, ids } of landFills)
      for (const id of ids) {
        expect(fillOf.has(id)).toBe(false);
        fillOf.set(id, style);
      }
    expect(fillOf.size).toBe(map.kind.filter((k) => k === 0).length);
    look.places.forEach((place, i) => {
      for (const id of map.topo.regionHexes[i])
        expect(fillOf.get(id)).toBe(servedColour(place));
    });
  });

  it("refuses a grid that is malformed", () => {
    for (const bad of [
      null,
      { version: 1 },
      { ...data.hexes, q: [] },
      { ...data.hexes, region: data.hexes.region.map(() => 999) },
    ])
      expect(() => readHexFile(bad, file.placeOf)).toThrow("hexes.v1.json");
    expect(readHexFile(data.hexes, file.placeOf)).toBe(data.hexes);
  });
});

describe("the served colours", () => {
  it("are pale when fully served and darken with every tenth that is short", () => {
    const at = (served: number) =>
      servedColour({ served, full: served === 1, struck: false });
    expect(at(1)).toBe(FULL);
    expect(at(0.9996)).toBe(SHORT[0]);
    expect(at(0.47)).toBe(SHORT[5]);
    expect(at(0)).toBe(SHORT[9]);
    expect(servedColour({ served: 0, full: false, struck: true })).toBe(STRUCK);
    const light = [FULL, ...SHORT].map((c) => relativeLuminance(parseHex(c)));
    expect(light).toEqual([...light].sort((a, b) => b - a));
  });

  it("are no layer's", () => {
    const ramps = Object.values(RAMPS).flat() as string[];
    for (const colour of [FULL, ...SHORT, STRUCK])
      expect(ramps).not.toContain(colour);
  });
});

describe("the names on the board", () => {
  const measure = (text: string, style: { size: number }) =>
    text.length * style.size * 0.62;
  // The map's room between the two columns, in the smallest window and two larger.
  it.each([
    [680, 668],
    [840, 848],
    [1320, 1028],
  ])("show all eight capitals with their level at %i x %i", (width, height) => {
    const size = { width, height };
    const vp: Viewport = {
      ...size,
      bands: { top: 0, right: 0, bottom: 0 },
      windowWidth: width + 600,
    };
    const names = boardNames(map, look);
    const { capitals, banners } = placePlates(
      names,
      nationalView(vp),
      size,
      measure,
    );
    capitals.forEach((a, i) =>
      capitals
        .slice(i + 1)
        .forEach((b) => expect(near(a.box, b.box, 0)).toBe(false)),
    );
    expect(capitals.map((p) => [p.text, p.chip?.text]).sort()).toEqual(
      board.places
        .flatMap((p, i) =>
          p.capital
            ? [[p.name.toUpperCase(), levelText(look.places[i].served)]]
            : [],
        )
        .sort(),
    );
    expect(banners).toEqual([]);
  });

  it.each([
    [680, 668],
    [840, 848],
    [1320, 1028],
  ])(
    "put the name of a place pointed at clear of the capitals' labels at %i x %i",
    (width, height) => {
      const size = { width, height };
      const view = nationalView({
        ...size,
        bands: { top: 0, right: 0, bottom: 0 },
        windowWidth: width + 600,
      });
      const names = boardNames(map, look);
      const { capitals } = placePlates(names, view, size, measure);
      const hidden = board.places.flatMap((place, i) => {
        if (place.capital) return [];
        const plate = namePlate(
          map,
          { place: i, pointedAt: false },
          view,
          size,
          measure,
          capitals,
        )!;
        expect(plate.text).toBe(place.name.toUpperCase());
        const [x0, y0, x1, y1] = plate.box;
        expect(Math.min(x0, y0, width - x1, height - y1)).toBeGreaterThan(0);
        return capitals.some((c) => near(plate.box, c.box, 0))
          ? [place.name]
          : [];
      });
      expect(hidden).toEqual([]);
    },
  );

  it("name a place off the map only while it is pointed at", () => {
    const size = { width: 840, height: 848 };
    const i = index("Kimberley");
    const { x, y } = map.centres[i];
    // Its hex is 75 px past the left edge.
    const view = { cx: x + (420 + 75) / 9, cy: y, s: 9 };
    const named = (pointedAt: boolean) =>
      namePlate(map, { place: i, pointedAt }, view, size, measure, []);
    expect(named(false)).toBeNull();
    expect(named(true)!.box[0]).toBeGreaterThan(0);
  });

  it("keep a capital's level close in, after its name", () => {
    const names = boardNames(map, look).cityTierBanners;
    const sydney = index("Sydney");
    expect(names[0].name).toBe(
      `Sydney ${levelText(look.places[sydney].served)}`,
    );
    expect(names).toHaveLength(157);
  });

  it("use no colour of the sea for land", () => {
    expect([FULL, ...SHORT, STRUCK]).not.toContain(MAP.sea);
  });
});
