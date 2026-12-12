// Test-only helper: a made-up grid of five cells on which the filter "the cell has a region"
// differs from every test of `kind` (tickets L5 and L6). Never imported by the site.
// Cell 1 is a coast-ring cell and cell 4 a sea wonder, each with a region, which PLAN §7 never
// writes. Only the fields that regionHexes, buildTopology, buildNameIndex and buildNoteCities
// read are filled.
import {
  KIND_COAST_RING,
  KIND_INSET,
  KIND_LAND,
  KIND_SEA_WONDER,
  type FirstStage,
} from "../lib/data";

export const madeUpGrid = {
  hexes: {
    count: 5,
    q: [0, 1, 2, 3, 0],
    r: [0, 0, 0, 0, -1],
    kind: [
      KIND_LAND,
      KIND_COAST_RING,
      KIND_COAST_RING,
      KIND_INSET,
      KIND_SEA_WONDER,
    ],
    region: [0, 0, -1, 1, 0],
    landmass: [0, -1, -1, -1, -1],
  },
  regions: {
    regions: [
      {
        code: "A",
        name: "Region A",
        state: "NSW",
        seatHex: 0,
        hexCount: 3,
        inset: false,
        metrics: { population: 2 },
      },
      {
        code: "B",
        name: "Region B",
        state: "OT",
        seatHex: 3,
        hexCount: 1,
        inset: true,
        metrics: { population: 1 },
      },
    ],
  },
  map: {
    landmasses: ["Mainland"],
    cities: [
      {
        shortName: "Alpha",
        regions: ["A"],
        population: 2,
        enlarged: true,
        factor: 2,
      },
    ],
    insets: [],
  },
} as unknown as FirstStage;
