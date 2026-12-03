// URL state (PHASES 4.2, shared ruling 3). Every value from the URL is checked against a closed list
// or a strict pattern; an unknown or malformed value falls back to the default and is never an error.
// The caller rewrites the URL with history.replaceState; nothing here touches `window`.
import {
  HAZARD_CHOICES,
  LAYER_IDS,
  type HazardChoice,
  type LayerId,
} from "./layers";
import type { View } from "./view";

export type UrlState = {
  layer: LayerId;
  /** Read only when `layer` is "hazards". */
  hz: HazardChoice;
  /** A badge's id, or "renewable_powerhouse"; read only when `layer` is "badges". */
  badge: string | null;
  /** The selected region's code. */
  r: string | null;
  /** A second region's code, kept for session 5.1. */
  vs: string | null;
  /** The view; null leaves it to the map (the region view of `r`, else the national view). */
  v: View | null;
};

export const DEFAULT_URL_STATE: UrlState = {
  layer: "terrain",
  hz: "cyclones",
  badge: null,
  r: null,
  vs: null,
  v: null,
};

/** Lists to check `badge` and region codes against, once the site files are in. */
export type KnownValues = {
  badges?: ReadonlySet<string>;
  regions?: ReadonlySet<string>;
};

const CODE = /^[0-9]{5}$/;
const BADGE = /^[a-z_]{1,40}$/;
/** A plain decimal: no exponent, no hex, no "Infinity". */
const DECIMAL = /^-?[0-9]{1,6}(\.[0-9]{1,12})?$/;

function oneOf<T extends string>(
  list: readonly T[],
  value: string | null,
  fallback: T,
): T {
  return value !== null && (list as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function code(
  value: string | null,
  known: ReadonlySet<string> | undefined,
): string | null {
  return value !== null && CODE.test(value) && (!known || known.has(value))
    ? value
    : null;
}

function view(value: string | null): View | null {
  if (value === null) return null;
  const parts = value.split(",");
  if (parts.length !== 3 || !parts.every((p) => DECIMAL.test(p))) return null;
  const [cx, cy, s] = parts.map(Number);
  return s > 0 ? { cx, cy, s } : null;
}

/** Reads the state from a query string, with or without its "?". */
export function parseUrlState(
  search: string,
  known: KnownValues = {},
): UrlState {
  const params = new URLSearchParams(search);
  const layer = oneOf(LAYER_IDS, params.get("layer"), "terrain");
  const badge = params.get("badge");
  return {
    layer,
    hz:
      layer === "hazards"
        ? oneOf(HAZARD_CHOICES, params.get("hz"), "cyclones")
        : "cyclones",
    badge:
      layer === "badges" &&
      badge !== null &&
      BADGE.test(badge) &&
      (!known.badges || known.badges.has(badge))
        ? badge
        : null,
    r: code(params.get("r"), known.regions),
    vs: code(params.get("vs"), known.regions),
    v: view(params.get("v")),
  };
}

/**
 * PHASES 5.2a, ruling 6: `sources` opens the Receipts drawer on load, "1" on the first tab and
 * "bends" on the second; any other value opens nothing. Read on load only, never written back.
 */
export function sourcesParam(search: string): "sources" | "bends" | null {
  const value = new URLSearchParams(search).get("sources");
  return value === "1" ? "sources" : value === "bends" ? "bends" : null;
}

/** A number to two decimals, never "-0.00". */
function two(n: number): string {
  const text = n.toFixed(2);
  return text === "-0.00" ? "0.00" : text;
}

/**
 * Writes the state as a query string: "?layer=gold&r=11703", or "" when everything is the default.
 * Parameters come in a fixed order (layer, hz, badge, r, vs, v); a default is left out; `v` is
 * written cx,cy,s to two decimals each.
 */
export function writeUrlState(state: UrlState): string {
  const pairs: string[] = [];
  if (state.layer !== "terrain") pairs.push(`layer=${state.layer}`);
  if (state.layer === "hazards" && state.hz !== "cyclones")
    pairs.push(`hz=${state.hz}`);
  if (state.layer === "badges" && state.badge !== null)
    pairs.push(`badge=${encodeURIComponent(state.badge)}`);
  if (state.r !== null) pairs.push(`r=${encodeURIComponent(state.r)}`);
  if (state.vs !== null) pairs.push(`vs=${encodeURIComponent(state.vs)}`);
  if (state.v !== null)
    pairs.push(`v=${two(state.v.cx)},${two(state.v.cy)},${two(state.v.s)}`);
  return pairs.length ? `?${pairs.join("&")}` : "";
}

/** What the address pair needs of a region (PHASES 5.2c, ruling 2). */
export type AddressRegion = { readonly code: string; readonly slug: string };

const REGION_PATH = /^\/r\/([a-z0-9-]{1,80})$/;

/**
 * PHASES 5.2c, ruling 2: reads the state from the whole address. The selected region is the one
 * whose slug is in a path `/r/<slug>`; an `r=<code>` in the query is still read and wins over the
 * path, and one that names no region is ignored, so the path stands. Everything else is the query,
 * as parseUrlState reads it.
 */
export function parseAddress(
  pathname: string,
  search: string,
  regions: readonly AddressRegion[],
  known: Omit<KnownValues, "regions"> = {},
): UrlState {
  const codes = new Set(regions.map((r) => r.code));
  const state = parseUrlState(search, { ...known, regions: codes });
  if (state.r !== null) return state;
  const slug = REGION_PATH.exec(pathname)?.[1];
  const region = slug ? regions.find((r) => r.slug === slug) : undefined;
  return { ...state, r: region?.code ?? null };
}

/**
 * PHASES 5.2c, ruling 2: writes the whole address: `/r/<slug>` with a region selected, else `/`,
 * then the rest of the state as writeUrlState writes it, without `r`.
 */
export function writeAddress(
  state: UrlState,
  regions: readonly AddressRegion[],
): string {
  const region =
    state.r === null ? undefined : regions.find((r) => r.code === state.r);
  const path = region ? `/r/${region.slug}` : "/";
  return `${path}${writeUrlState({ ...state, r: null })}`;
}
