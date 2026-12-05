// Every hex's fill on every layer (PHASES 4.2a, rulings 3 to 5; DESIGN.md §2.1, §2.2 and §3.3).
// Fills are real-valued Rgb; colour.ts rounds them when they are written out.
import { applyShade, mix, parseHex, type Rgb } from "./colour";
import {
  FEATURE_FOREST,
  FEATURE_HILLS,
  FEATURE_MOUNTAINS,
  FEATURE_SALT_LAKE,
  KIND_COAST_RING,
  KIND_SEA_WONDER,
  type FirstStage,
} from "./data";
import { layerYield, rampFor, type LayerChoice } from "./layers";
import { CORE, MAP, TERRAIN_CLASSES, TERRAIN_FEATURES } from "./tokens";

const SHALLOW = parseHex(MAP.shallow);
const NEUTRAL = parseHex(MAP.neutral);
const NODATA = parseHex(MAP.nodata);
const SALT_LAKE = parseHex(TERRAIN_FEATURES.saltLake);
const CLASS_FILLS = TERRAIN_CLASSES.map((c) => parseHex(c.fill));
const FOREST_FILLS = TERRAIN_CLASSES.map((c) => parseHex(c.forest));

/** The grain's fixed number from 0 to 1 for a hex id: DESIGN.md §2.1's `u`, in 32-bit integer arithmetic. */
export function grain(id: number): number {
  let x = Math.imul(id + 1, 2654435761);
  x ^= x >>> 15;
  x = Math.imul(x, 2246822519);
  x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}

/**
 * The terrain fill of a land or inset hex (ruling 3): a salt lake is #f6efdf and nothing more;
 * otherwise the class fill, or the "with forest" fill, shaded −0.15 with mountains, else −0.06
 * with hills, plus the grain. A coast-ring or sea-wonder cell is `shallow`.
 */
export function terrainFill(data: FirstStage, id: number): Rgb {
  const kind = data.hexes.kind[id];
  if (kind === KIND_COAST_RING || kind === KIND_SEA_WONDER) return SHALLOW;
  const feature = data.terrain.feature[id];
  if (feature & FEATURE_SALT_LAKE) return SALT_LAKE;
  const cls = data.terrain.terrain[id];
  const base = feature & FEATURE_FOREST ? FOREST_FILLS[cls] : CLASS_FILLS[cls];
  const relief =
    feature & FEATURE_MOUNTAINS
      ? -TERRAIN_FEATURES.mountainsShade
      : feature & FEATURE_HILLS
        ? -TERRAIN_FEATURES.hillsShade
        : 0;
  return applyShade(base, relief + (grain(id) - 0.5) * TERRAIN_FEATURES.grain);
}

/** The settlement core's opacity (ruling 4): 0.88 × clamp((log10(pop + 1) − 3.3) ÷ 1.9, 0, 1). */
export function coreOpacity(pop: number): number {
  const t = (Math.log10(pop + 1) - 3.3) / 1.9;
  return CORE.maxOpacity * Math.min(1, Math.max(0, t));
}

/** A core under opacity 0.04 is not drawn. */
export function coreDrawn(pop: number): boolean {
  return coreOpacity(pop) >= CORE.minDrawn;
}

/** The ink's strength on a region layer: 0.14 + 0.86 × min(1, log10(pop + 1) ÷ 4.3)^1.5. */
export function fadeStrength(pop: number): number {
  return 0.14 + 0.86 * Math.min(1, Math.log10(pop + 1) / 4.3) ** 1.5;
}

const POPULATION_BREAKS = [10, 30, 100, 300, 1000, 3000, 10000, 30000, 100000];
/** Cyclone counts at which steps 2 to 10 start; step 1 is 1. */
const CYCLONE_BREAKS = [2, 3, 4, 6, 8, 11, 15, 20, 30];

/** Population step 1 to 10: 1 plus the number of breaks that `pop` is at or above. */
export function populationStep(pop: number): number {
  return 1 + POPULATION_BREAKS.filter((b) => pop >= b).length;
}

/** Cyclones step: 0 (drawn `muted`) for none; then 1, 2, 3, 4–5, 6–7, 8–10, 11–14, 15–19, 20–29, 30 or more. */
export function cycloneStep(count: number): number {
  if (count <= 0) return 0;
  return 1 + CYCLONE_BREAKS.filter((b) => count >= b).length;
}

/** Black Summer step from thousandths burnt: 0 (drawn `muted`) for none; else thousandths ÷ 100, rounded up. */
export function fireStep(thousandths: number): number {
  if (thousandths <= 0) return 0;
  return Math.min(10, Math.ceil(thousandths / 100));
}

/** The terrain fill mixed 80% towards `neutral`. */
export function mutedFill(data: FirstStage, id: number): Rgb {
  return mix(terrainFill(data, id), NEUTRAL, 0.8);
}

const badgeColours = new WeakMap<FirstStage, Map<string, Rgb>>();

function badgeColour(data: FirstStage, badgeId: string): Rgb {
  let colours = badgeColours.get(data);
  if (!colours) {
    colours = new Map(
      [...data.badges.badges, ...data.badges.fallbacks].map((b) => [
        b.id,
        parseHex(b.colour),
      ]),
    );
    badgeColours.set(data, colours);
  }
  return colours.get(badgeId) ?? NODATA;
}

const step = (ramp: readonly string[], n: number) => parseHex(ramp[n - 1]);

/**
 * A hex's fill on a layer (ruling 5): one function of the layer, the Hazards choice and the hex id.
 * Coast-ring and sea-wonder cells are `shallow` on every layer; an inset hex is coloured like land.
 */
export function hexFill(
  data: FirstStage,
  choice: LayerChoice,
  id: number,
): Rgb {
  const { hexes } = data;
  const kind = hexes.kind[id];
  if (kind === KIND_COAST_RING || kind === KIND_SEA_WONDER) return SHALLOW;
  const { layer, hz } = choice;

  if (layer === "terrain") return terrainFill(data, id);

  const region = data.regions.regions[hexes.region[id]];

  if (layer === "badges") {
    const own = region.badge.variant ?? region.badge.id;
    if (choice.badge !== null && choice.badge !== own) return NEUTRAL;
    return badgeColour(data, region.badge.id); // a variant keeps its badge's colour
  }

  const ramp = rampFor(layer, hz)!;

  if (layer === "population") return step(ramp, populationStep(hexes.pop[id]));
  if (layer === "hazards" && hz === "cyclones") {
    const n = cycloneStep(hexes.hazard.cyclones[id]);
    return n === 0 ? mutedFill(data, id) : step(ramp, n);
  }
  if (layer === "hazards" && hz === "fire") {
    const n = fireStep(hexes.hazard.blackSummer[id]);
    return n === 0 ? mutedFill(data, id) : step(ramp, n);
  }

  const value = region.yields[layerYield(layer, hz)!];
  if (value === null) return NODATA;
  return mix(
    mutedFill(data, id),
    step(ramp, value),
    fadeStrength(hexes.pop[id]),
  );
}
