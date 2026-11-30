// Session 4.2c's acceptance row 6: markers, on the committed points file.
import { describe, expect, it } from "vitest";
import { hexCentre } from "./hex";
import { buildMarkers, markerIcon, markersInView } from "./markers";
import { siteData } from "../test/site-files";

const data = siteData();
const markers = buildMarkers(data.points);
const size = { width: 1440, height: 900 };
const lowerHunter = () => markers.find((m) => m.hex === 10700)!;

describe("acceptance row 6: markers", () => {
  it("draws three of hex 10700's 14 points: the two power stations, then a mine, then +11", () => {
    expect(data.points.points.filter((p) => p.hex === 10700)).toHaveLength(14);
    const m = lowerHunter();
    expect(m.points.map((p) => p.id)).toEqual([
      "power-261",
      "power-260",
      "mine-1017",
    ]);
    expect(m.icons.map((i) => i.icon)).toEqual(["power", "power", "mine"]);
    expect(m.more).toBe(11);
  });

  it("orders wonders, campuses, research facilities, power stations by megawatts, then mines", () => {
    const pts = [
      { id: "m", kind: "mine", name: "", hex: 1, region: "" },
      {
        id: "p0",
        kind: "power_station",
        name: "",
        hex: 1,
        region: "",
        mw: null,
      },
      { id: "p1", kind: "power_station", name: "", hex: 1, region: "", mw: 5 },
      { id: "p2", kind: "power_station", name: "", hex: 1, region: "", mw: 50 },
      { id: "r", kind: "research_facility", name: "", hex: 1, region: "" },
      { id: "c", kind: "campus", name: "", hex: 1, region: "" },
      {
        id: "w",
        kind: "wonder",
        name: "",
        hex: 1,
        region: "",
        group: "natural",
      },
    ] as const;
    const [m] = buildMarkers({
      version: 1,
      count: pts.length,
      points: [...pts],
    });
    expect(m.points.map((p) => p.id)).toEqual(["w", "c", "r"]);
    expect(m.more).toBe(4);
    const [n] = buildMarkers({
      version: 1,
      count: 4,
      points: pts.filter(
        (p) => p.kind === "power_station" || p.kind === "mine",
      ),
    });
    expect(n.points.map((p) => p.id)).toEqual(["p2", "p1", "p0"]);
  });

  it("gives a built wonder wonder_built and a natural one wonder, both reversed", () => {
    const built = data.points.points.find(
      (p) => p.kind === "wonder" && p.group === "built",
    )!;
    const natural = data.points.points.find(
      (p) => p.kind === "wonder" && p.group === "natural",
    )!;
    expect(markerIcon(built)).toEqual({ icon: "wonder_built", reversed: true });
    expect(markerIcon(natural)).toEqual({ icon: "wonder", reversed: true });
    for (const [kind, icon] of [
      ["mine", "mine"],
      ["power_station", "power"],
      ["campus", "campus"],
      ["research_facility", "research"],
    ] as const) {
      const p = data.points.points.find((q) => q.kind === kind)!;
      expect(markerIcon(p)).toEqual({ icon, reversed: false });
    }
  });

  it("places no marker below the city tier", () => {
    const c = hexCentre(data.hexes.q[10700], data.hexes.r[10700]);
    const area = { x0: 0, y0: 0, x1: size.width, y1: size.height };
    expect(
      markersInView(
        markers,
        data.hexes,
        { cx: c.x, cy: c.y, s: 43.99 },
        size,
        area,
      ),
    ).toEqual([]);
    const placed = markersInView(
      markers,
      data.hexes,
      { cx: c.x, cy: c.y, s: 44 },
      size,
      area,
    );
    const here = placed.find((p) => p.hex === 10700)!;
    expect(here.row).toHaveLength(3);
    expect(here.more?.text).toBe("+11");
    // d = min(15, 0.3 × s) = 13.2; the row is centred 0.27 × s below the centre, d + 2 apart.
    expect(here.d).toBeCloseTo(13.2, 9);
    expect(here.row.map((r) => r.x)).toEqual(
      [720 - 15.2, 720, 720 + 15.2].map((x) => expect.closeTo(x, 9)),
    );
    expect(here.row[0].y).toBeCloseTo(450 + 0.27 * 44, 9);
    expect(here.more!.x).toBeCloseTo(720 + 15.2 + 6.6 + 2, 9);
  });
});
