// The nine layers (PHASES 4.2a, ruling 8) and the ramp each one draws with (DESIGN.md §2.2).
import type { YieldId } from "./data";
import { RAMPS } from "./tokens";

export const LAYER_IDS = [
  "terrain",
  "gold",
  "food",
  "production",
  "science",
  "housing",
  "population",
  "hazards",
  "badges",
] as const;
export type LayerId = (typeof LAYER_IDS)[number];

export const HAZARD_CHOICES = ["cyclones", "fire", "declared"] as const;
export type HazardChoice = (typeof HAZARD_CHOICES)[number];

export type Layer = {
  readonly id: LayerId;
  readonly name: string;
  /** The number key that chooses it, 1 to 9. */
  readonly key: number;
  /** The icon's id in design/icons.svg. */
  readonly icon: string;
};

/** In order, with the keys 1 to 9. */
export const LAYERS: readonly Layer[] = [
  { id: "terrain", name: "Terrain", key: 1, icon: "terrain" },
  { id: "gold", name: "Gold", key: 2, icon: "gold" },
  { id: "food", name: "Food", key: 3, icon: "food" },
  { id: "production", name: "Production", key: 4, icon: "production" },
  { id: "science", name: "Science", key: 5, icon: "science" },
  { id: "housing", name: "Housing", key: 6, icon: "housing" },
  { id: "population", name: "Population", key: 7, icon: "population" },
  { id: "hazards", name: "Hazards", key: 8, icon: "hazard" },
  { id: "badges", name: "Badges", key: 9, icon: "badges" },
];

/** The Hazards layer's three choices, in the legend's order (4.2d, ruling 2). */
export const HAZARDS: readonly {
  readonly id: HazardChoice;
  readonly name: string;
}[] = [
  { id: "cyclones", name: "Cyclones" },
  { id: "fire", name: "Black Summer" },
  { id: "declared", name: "Declared disasters" },
];

/** What the map is showing: the layer, the Hazards choice, and the chosen badge on the Badges layer. */
export type LayerChoice = {
  layer: LayerId;
  hz: HazardChoice;
  /** A badge's id, or "renewable_powerhouse"; null when none is chosen. */
  badge: string | null;
};

/**
 * The yield a region layer is coloured by, or null for a layer coloured some other way
 * (terrain, population, cyclones, Black Summer, badges).
 */
export function layerYield(layer: LayerId, hz: HazardChoice): YieldId | null {
  switch (layer) {
    case "gold":
    case "food":
    case "production":
    case "science":
    case "housing":
      return layer;
    case "hazards":
      return hz === "declared" ? "hazard" : null;
    default:
      return null;
  }
}

/** The ten-step ramp a layer draws with, or null for terrain and badges. */
export function rampFor(
  layer: LayerId,
  hz: HazardChoice,
): readonly string[] | null {
  switch (layer) {
    case "gold":
    case "food":
    case "production":
    case "science":
    case "housing":
    case "population":
      return RAMPS[layer];
    case "hazards":
      return hz === "cyclones"
        ? RAMPS.cyclones
        : hz === "fire"
          ? RAMPS.blackSummer
          : RAMPS.declared;
    default:
      return null;
  }
}

/** The layer whose number key is `key` (1 to 9), or null. */
export function layerForKey(key: string): LayerId | null {
  const n = Number(key);
  return Number.isInteger(n) && n >= 1 && n <= 9 ? LAYERS[n - 1].id : null;
}
