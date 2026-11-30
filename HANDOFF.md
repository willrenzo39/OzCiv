# HANDOFF — 2026-12-01 — after session 4.2a (Opus) — the data loader and the pure modules

## State now

- **Session 4.2a is built** on branch `p4/4.2a-pure-modules`, from `origin/main` at `7f58077`, in one commit, **not pushed**, no pull request.
- `src/lib/` holds eleven modules and their Vitest tests; `src/test/site-files.ts` is a test-only helper that reads `public/data/` with Node's `fs`. Nothing in `src/app/`, `public/data/`, `scripts/` or `data/frozen/` changed.
- The one new dependency is `zod` **4.6.7**, a devDependency pinned exact (PLAN §4.4). Only `src/lib/schemas.ts` imports it, and only tests import that file.
- **All fifteen acceptance rows pass**, each as a named test (`acceptance row N: …`).
- **The finish line exits 0, in order:** `npm ci`, `format:check`, `lint`, `typecheck`, `npm test` (10 files, 141 tests), `build`, `test:e2e` (2 passed). `uv run --project scripts pytest scripts/tests`: 602 passed, so the pipeline is untouched.
- Every expected value in the ticket was reproduced by the code as written; none was changed.
- The previous handoff is `docs/handoff-archive/2026-11-30-after-4.2-readiness.md`.

## Frozen artifacts

| File                             | Hash (sha256)                                                      |
| -------------------------------- | ------------------------------------------------------------------ |
| `data/frozen/grid.v1.json`       | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched.

## What 4.2b can call (one line each; types are in the files)

- **`data.ts`** — `SITE_FILES`; types `SiteData`, `HexFile`, `TerrainFile`, `Region`, `MapFile`, `Point`, `MetricMeta`, `Source`, `BadgeDef`, `YieldDef`…; `KIND_*` and `FEATURE_*` constants; `class DataError` (`.file` names the file); `checkSiteData(raw)` → `SiteData` or throws; `loadSiteData(fetchFn?, base = "/data/")` → `Promise<SiteData>`, fetches all nine and checks them.
- **`schemas.ts`** (tests only) — `SITE_FILE_SCHEMAS[name]`, one `zod` schema per file; `METRIC_IDS`.
- **`hex.ts`** — `SQRT3`; `HEX_DIRECTIONS` (E, NE, NW, W, SW, SE); `HEX_CORNERS` (offsets, side k runs corner k → k+1); `hexCentre(q, r)` → `{x, y}`; `pointToHex(x, y)` → `{q, r}` by cube rounding; `sideEnds(q, r, side)` → the side's two ends.
- **`topology.ts`** — `buildTopology(data)` → `Topology` (`neighbours: Int32Array` of `id*6+k`, −1 for none; `edges.{coastline, coastEdge, state, territory}` as `{hex, side}[]`; `regionHexes`; `cellAt(q, r)`); `regionIndexOf(topo, code)` → index or −1; `regionBoundary(topo, index)` → `Edge[]`, cached; `hexAtPoint(topo, x, y)` → cell id or −1.
- **`tokens.ts`** — `MAP`, `TERRAIN_CLASSES`, `TERRAIN_FEATURES`, `RAMPS`, `UI`, `INK`, `TEXT_LIGHT`, `ZOOM` (14, 44, 90, sea dots 16, glyphs 20, territory borders 3.5), `CORE`, `BORDERS` with `lineWidth(width, s)`, `GLYPHS`, `FONTS`, `MAP_TYPE`, `MARKER`, `INSET_RING`, `MOTION`.
- **`colour.ts`** — `type Rgb` (real-valued); `parseHex`, `mix(a, b, t)`, `applyShade(c, shade)`, `rgbCss(c)` → `"rgb(205, 89, 51)"` (rounds), `rgbHex(c)`, `relativeLuminance(c)`, `textColourOn(fill)` → `INK` or `TEXT_LIGHT`.
- **`fills.ts`** — `hexFill(data, {layer, hz, badge}, id)` → `Rgb`, the one fill function for every layer; `terrainFill(data, id)`; `mutedFill(data, id)`; `grain(id)`; `coreOpacity(pop)`, `coreDrawn(pop)`; `fadeStrength(pop)`; `populationStep`, `cycloneStep`, `fireStep` (0 = `muted`).
- **`layers.ts`** — `LAYER_IDS`, `LAYERS` (`{id, name, key, icon}`, keys 1–9), `HAZARD_CHOICES`, `HAZARDS` (legend names), `type LayerChoice`; `layerYield(layer, hz)`; `rampFor(layer, hz)`; `layerForKey("1"…"9")`.
- **`format.ts`** — `formatValue(value, format)` for `dollars`, `pct`, `rank`, `times`, `count`; `roundHalfUp(value, decimals)`.
- **`urlstate.ts`** — `type UrlState` `{layer, hz, badge, r, vs, v}`; `DEFAULT_URL_STATE`; `parseUrlState(search, {badges?, regions?})`, never throws; `writeUrlState(state)` → `"?layer=gold&r=11703"` or `""`.
- **`view.ts`** — `type View {cx, cy, s}`, `Viewport {width, height, bands: {top, bottom}, windowWidth}`, `MapBox`; `CELL_BOX`; `cellBox(hexes)`; `territoryBox(data, topo, index)`; `nationalView(vp)`; `regionView(vp, territoryBox)`; `clampView(view, vp)`; `initialView(vp, v | null, regionBox | null)`; `zoomTier(s)`; `mapToScreen(view, vp, x, y)`, `screenToMap(view, vp, px, py)`.

## Gate status — the fifteen acceptance rows (`npm test`, 141 tests, all pass)

| #   | Row                            | Result | Evidence (test file: what it produced)                                                                                                                       |
| --- | ------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | The schemas                    | Pass   | `schemas.test.ts`: all nine files parse; 21 broken copies (3 × 7) refused, incl. a region `code` as a number; `{}` fails all nine                            |
| 2   | The loader's checks            | Pass   | `data.test.ts`: `version` 2 refused for each of the nine, message names the file; four arrays one short refused, naming file and array; a lying `count` refused |
| 3   | Geometry                       | Pass   | `hex.test.ts`: (0,0)→(0,0), (1,1)→(1.5, 0.866); 0 misses over 12,064 centres and 72,384 points 0.49 towards a neighbour                                       |
| 4   | The borders                    | Pass   | `topology.test.ts`: 1,462 coastline, 12 coast edges, 639 state, 3,035 territory; 0 land sides with no cell; no edge listed from both sides                   |
| 5   | A region's boundary            | Pass   | `topology.test.ts`: 11703 → 6; four insets → 6 each; all 340 regions = 6 × `hexCount` − 2 × inner edges                                                     |
| 6   | The grain                      | Pass   | `fills.test.ts`: `u(2469)` "0.297570", `u(11169)` "0.717573"                                                                                                 |
| 7   | Terrain fills                  | Pass   | `fills.test.ts`: the six hexes within 1 per channel; every salt-lake hex exactly `#f6efdf`                                                                   |
| 8   | The settlement core            | Pass   | `fills.test.ts`: < 0.001 at 2,000 and not drawn; 0.88 at 160,000 and at hex 11169 (248,588 people)                                                          |
| 9   | The Gold layer                 | Pass   | `fills.test.ts`: 2469, 1082, 11169 within 1; 11169 equals step 9 exactly; strength 0.72 at 2,000, 1 at 20,000                                                |
| 10  | The per-hex layers and no data | Pass   | `fills.test.ts`: every break in the row; 10 regions with no Housing yield, all their hexes `nodata`                                                         |
| 11  | The Badges layer               | Pass   | `fills.test.ts`: every region's seat hex its badge's colour; `powerhouse` ↔ `renewable_powerhouse` dim each other to `neutral`                               |
| 12  | Text colour                    | Pass   | `fills.test.ts`: `ink` on Gold steps 1–7, `#fff7e6` on 8–10                                                                                                  |
| 13  | Formats                        | Pass   | `format.test.ts`: all eight strings of the row exactly                                                                                                       |
| 14  | URL state                      | Pass   | `urlstate.test.ts`: the four cases of the row, plus 15 malformed inputs that fall back without throwing                                                     |
| 15  | The views                      | Pass   | `view.test.ts`: national `s` 5.58 at (4.00, 106.09); 11703 at (63.00, 136.83) `s` 62; `s` 500 → 90; (500, 500) → (76.00, 173.21)                              |

## Judgment calls Renzo may want to overrule

1. **The loader also checks** that `terrain.v1.json`'s `count` equals `hexes.v1.json`'s (the ruling names only each file's own `count`). A mismatch would misalign every terrain lookup.
2. **An inset hex beside a land hex** (none in the committed grid): the land side would count as coastline. The ruling is silent; the grid never has it, and a test would catch the count changing.
3. **`parseUrlState` takes optional lists** of badge ids and region codes; without them it checks shape only (`^[0-9]{5}$`, `^[a-z_]{1,40}$`). 4.2b should pass both once the data is in, so an unknown `r` falls back as ruling 3 says.
4. **`writeUrlState` writes `v` whenever it is set.** Whether a view equal to the national view counts as "a default" and is left out is the caller's (4.2b's) choice: pass `v: null` for it.
5. **Rounding half up** is towards +∞ on the decimal as written (`2.675` → `2.68`). No yield format meets a negative number.
6. **`tokens.ts` also carries** DESIGN.md §2.4's map type sizes, §2.6's marker sizes, §6.1's ring and §2.7's motion, so 4.2b to 4.2d need not add them; badge colours are read from `badges.v1.json`, as ruling 5 says, not copied into tokens.

## Next session

- **4.2b** (Opus, effort high, branch `p4/4.2b-map-canvas` from `main`) once this branch is merged. Its ticket is in `docs/PHASES.md` §6.

## Tier-tagged open items

- **Opus-ready:**
  - 4.2b once this is merged; then 4.2c to 4.2e in order.
  - Carried, pipeline: everything under Opus-ready in `docs/handoff-archive/2026-11-30-after-3.3e.md` (the `forest_nearest` edge cases, the `grid_sha256` default, true land built three times, the 3.3 review items).
- **Still-needs-Fable:**
  - The ship-loop retro entries for 3.1f, 3.3e and 4.2a (`docs/retro.md` has the builders' lines only).
  - Whether `fetch` retries a read timeout (from 3.1f).
  - A ticket to fill the empty Grid table in `DATA_AUDIT.md` (Renzo said "not now").
  - The readiness passes of 5.1 and 5.2 (5.2's must link each licence in Receipts and `/about`, carry the README's notice, and make the on-map note's two phrases links).
  - The fidelity pass after 4.2e if Renzo's eyeball check asks for one; phases 5 and 6; DESIGN.md compare mode and search results.
  - DESIGN.md §2.2's prose says a hex of 50 people gets strength 0.35; the formula gives 0.355. Prose only; no row depends on it.
- **Renzo-only:**
  1. Review and merge `p4/4.2a-pure-modules` once pushed (push and PR wait for your word).
  2. The judgment calls above.
  3. Carried from the readiness pass: **reading EarthCiv** (say yes to leaving it out, or give the fork's address); **Fable's calls in the 4.2 tickets** you may want to overrule (listed under the shared rulings in PHASES §6); whether `DATA_AUDIT.md` is ready for the first build-in-public post; after 4.2e, the sixteen screenshots beside `design/mock.html` and a minute on your own phone.
  4. Carried: the judgment calls of 3.1f and 3.3e in their archived handoffs; optional `legend-mapping.csv`; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`.

## Not checked

- No module was used by a canvas or in a browser: 4.2b is the first caller. `loadSiteData` was tested with a fake `fetch` only.
- That `zod` stays out of the client bundle is trivially true today (nothing imports `src/lib/` yet; `grep zod out/` finds nothing). 4.2b should run the same grep after it imports the modules.
- The review was my own read of the diff against the ticket and for security (URL inputs, the one dependency, secrets); the `review` and `renzo-security` skills' sub-agents were not run.
- `zod`'s API was checked against the installed package (4.6.7), not Context7.
- The golden numbers are now matched by two implementations, Fable's script and these modules; both follow the same reading of DESIGN.md, so a shared misreading would not show.

## Gotchas found this session

- Vitest here does not read `tsconfig.json`'s `@/` alias, so tests import with relative paths (`../test/site-files`). Adding the alias to `vitest.config.ts` would be a one-line change if 4.2b wants it.
- A region can span two landmasses: the side between them is a coast edge, not "nothing", because the ruling tests the landmass before the region. A naive "same region → no border" check gets this wrong.
- `npm install zod` resolves to zod 4; its strict object is `z.strictObject`, the loose one `z.looseObject`.
