# HANDOFF — 2026-12-01 — after session 4.2d (Opus) — layers and the legend

## State now

- **Session 4.2d is built** on branch `p4/4.2d-layers-legend`, from `origin/main` at `c5bd68e` (4.2c merged, PR #31), in three commits, **not pushed**, no pull request: the build (`79e2098`), Fable's amendment of the ticket after checking it (`2f0ffa7`, docs only), and the follow-up for the amended ticket (rulings 5 and 7, rows 6 to 8).
- New in `src/components/map/`: `LayerRail.tsx` (the rail, a radio group), `Legend.tsx` (the legend card, the Hazards buttons, the on-map note), `legendModel.ts` (its words, pure, with `legendModel.test.ts`), `Icon.tsx` (an icon of `ICONS` as inline SVG). New `e2e/layers.spec.ts` (acceptance rows 1 to 5, 7 and 8).
- Changed: `controller.ts` (`setChoice`, scenes cached per layer, the 180 ms cross-fade, keys 1 to 9, a listener that tells React the layer and each base redraw's view), `names.ts` (badge icons on seat hexes on the Badges layer; `setChoice`), `HexMap.tsx` (rail at the left, map, legend over it), `tests/perf/frame-time.spec.ts` (four runs: terrain, `layer=gold`, `layer=population`, `layer=badges`), `draw.ts` (ruling 7: `fillHexes` fills in paths of at most `FILL_PATH_HEXES` = 128 hexagons; corners, `SEAM_PX` and order unchanged). **No new dependency.** `src/lib/`, `public/data/`, `scripts/` and `data/frozen/` are untouched.
- Two older tests changed because the map element is no longer the whole window (the ticket's desktop layout at every width): `e2e/home.spec.ts` (map is right of a 172 px rail; rail and legend visible) and 4.2b's zoom-limit test in `e2e/map.spec.ts` (20 wheel turns, not 12: on the phone the map is 240 px wide and its national `s` about 1.5).
- The previous handoff is `docs/handoff-archive/2026-12-01-after-4.2c.md`.

## Frozen artifacts

| File                             | Hash (sha256)                                                      |
| -------------------------------- | ------------------------------------------------------------------ |
| `data/frozen/grid.v1.json`       | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## Finish line (last run, this commit's code)

After the follow-up for the amended ticket. All exit 0, in order:

| Command | Result |
| --- | --- |
| `npm ci` | exit 0 |
| `npm run format:check` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run typecheck` | exit 0 |
| `npm test` | exit 0: 17 files, 206 tests |
| `npm run build` | exit 0 |
| `npm run test:e2e` | exit 0: 49 passed, 15 skipped (the 14 tests of `layers.spec.ts` on the phone project, desktop only by the ticket; the phone-only pinch test on desktop) |
| `uv run --project scripts pytest scripts/tests` | exit 0: 602 passed |
| `npm run perf` | exit 0: 8 passed (terrain, Gold, Population, Badges; desktop and phone) |

## Gate status — the eight acceptance rows

| #   | Row             | Result | Evidence |
| --- | --------------- | ------ | -------- |
| 1   | Every layer     | Pass   | `layers.spec.ts`: each of the nine layers chosen in the rail sets `data-layer`, `aria-checked` and the URL (`layer` left out for terrain); the middle pixel at `v=16.00,76.21,30.00&names=0` is `hexFill` of hex 2469 for that layer, within 3; Gold is rgb(216, 183, 148); the three Hazards choices in the legend set `hz` (left out for cyclones), `aria-pressed` and the fill |
| 2   | The keys        | Pass   | `2` … `9`, then `1`, give the nine layers in 4.2a's order; `0` changes nothing |
| 3   | The legend      | Pass   | Gold: "Gold", "Median weekly household income", "August 2021", `$900`, `$1,682` at the tick, `$3,272`, "Australian Bureau of Statistics", "Colour fades …"; Housing `2.9×` / `12.2×` / `52.9×`; Black Summer the 20°S sentence, "up to 10%" / "over 90%", no tick, "none"; Population "0 to 9" / "100,000 or more" |
| 4   | The on-map note | Pass   | National view: the general line; `/?r=11703`: "×2.6" and "Sydney is drawn 2.6 times its true area"; eleven `note-city` spans equal to `map.v1.json`'s enlarged cities; "Darwin is drawn at about true size"; no "Darwin ×" |
| 5   | Badges          | Pass   | 20 list items, badges then fallbacks, Renewable Powerhouse under Powerhouse; "Mining Hub" sets `badge=mining_hub` and `aria-pressed`, middle pixel rgb(217, 207, 182) within 3; a second press clears `badge` |
| 6   | Frame time      | Pass   | Table below: the four runs, names on |
| 7   | No seams        | Pass   | At `v=-28.00,79.67,30.00&layer=population&names=0`, every pixel of the 120 × 120 px square at the middle of the map element is within 6 of rgb(239, 232, 213) in each channel, with paths of 128 |
| 8   | The note from Gosford | Pass | `/?r=10201`: "×2.6" and "Sydney is drawn 2.6 times its true area" (failed before the fix: it named Newcastle) |

## Frame time (`npm run perf`, headless Chromium on Renzo's desktop, no graphics card, names on)

| Run | Gesture frames | p95 | Longest | Forced mid-gesture redraws | Redraw after settling | Frame gap p95 (not gated) | Margin (each side) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1,440 × 900, mouse and wheel, terrain | 272 | 0.2 ms | 6.8 ms | 3 (longest 6.8 ms) | 5.9, 4.4, 4.4 ms | 50.0 ms | 634 × 450 px |
| 1,440 × 900, mouse and wheel, `layer=gold` | 268 | 0.2 ms | 3.8 ms | 3 (longest 3.8 ms) | 5.8, 3.0, 2.7 ms | 50.0 ms | 634 × 450 px |
| 1,440 × 900, mouse and wheel, `layer=population` | 271 | 0.2 ms | 4.2 ms | 3 (longest 4.2 ms) | 6.8, 3.1, 3.0 ms | 50.0 ms | 634 × 450 px |
| 1,440 × 900, mouse and wheel, `layer=badges` | 271 | 0.2 ms | 5.1 ms | 3 (longest 5.1 ms) | 7.8, 3.2, 3.1 ms | 50.0 ms | 634 × 450 px |
| Pixel 7, processor ÷ 4, CDP touch, terrain | 281 | 0.3 ms | 16.1 ms | 5 (longest 16.1 ms) | 9.9, 4.5, 5.3, 4.5 ms | 50.0 ms | 120 × 420 px |
| Pixel 7, processor ÷ 4, CDP touch, `layer=gold` | 283 | 0.3 ms | 17.8 ms | 5 (longest 17.8 ms) | 13.3, 6.3, 6.7, 5.5 ms | 50.0 ms | 120 × 420 px |
| Pixel 7, processor ÷ 4, CDP touch, `layer=population` | 289 | 0.4 ms | 16.0 ms | 5 (longest 16.0 ms) | 14.5, 4.4, 4.4, 5.5 ms | 50.0 ms | 120 × 420 px |
| Pixel 7, processor ÷ 4, CDP touch, `layer=badges` | 285 | 0.3 ms | 19.2 ms | 5 (longest 19.2 ms) | 12.1, 5.0, 4.7, 5.1 ms | 50.0 ms | 120 × 420 px |

Targets hold on all four layers: desktop p95 ≤ 16.7 ms; slowed phone p95 ≤ 22 ms and no frame over 50 ms. The redraw after settling stays under 50 ms, so nothing goes to 6.1 from this ticket. The phone forces more redraws mid-gesture (5 to 7, was 3 before the rail), because its narrower map gets a 120 px margin.

**A whole-country redraw** (not part of the perf run, whose gestures start at `s` = 14): at the national view, 1,440 × 900, `names=0`, three resizes each, the base redraw's callback took Gold 8.0 to 8.5 ms, Population 8.7 to 8.9 ms and Badges 8.7 to 9.4 ms with paths of 128 (Fable measured about 10, 195 and 80 ms before ruling 7).

Beside 4.2c's (archived): desktop p95 0.2 / longest 8.7 ms; slowed phone p95 0.3 / longest 25.6 ms. Under 4.2d's rail the map element is 1,268 × 900 on the desktop run (was 1,440 × 900) and 240 × 839 on the phone (was 412 × 839), so less is drawn than in 4.2b's and 4.2c's runs. The phone's 300 px drag now starts 8 px inside the map's right edge and ends over the rail (the map holds the pointer); the desktop's is centred as before.

### Fable's check (2026-12-01), on the built site, separate from the build session

- **Finish line** re-run on `d5ccbb4`: every command exits 0 (206 unit tests; 49 browser tests passed, 15 skipped; 602 pipeline tests; 8 perf runs).
- **Colours:** on the nine layers, the three Hazards choices and two chosen badges, the centre pixel of about 12,000 hexes at nine views (`names=0`) matches Fable's own colours, worst difference 0.5 of a channel; the same when the layer is chosen in the page by key or button.
- **A whole-country redraw's callback**, 1,440 × 900, by changing layer at `s` = 14: Population 195 ms before ruling 7 and 7 ms after; Badges 80 and 6; Cyclones 30 and 6; Gold 10 and 6. A graphics card did not help before: it is processor time. On the slowed phone, Population's redraws mid-gesture went from 110 ms to 17 ms.
- **Seams:** deep inside one colour, paths of 128 move no pixel by more than 4 of 255 in a channel (stand-alone benchmark at `s` = 6.31, 14, 30 and 62); none seen in the Population picture.
- **The note:** each enlarged city's own view names it; Gosford (`r=10201`) names Sydney; under the amended rule no region of an enlarged city names another city (206 regions, worked out from the site files).
- **Gaps between animation frames** (input faster than frames, as for 4.2b and 4.2c): without a graphics card the pattern is unchanged, one skipped frame at a base redraw on the desktop, 50 to 83 ms on the slowed phone and at double density; with the desktop's graphics card, no gap over 17 ms on Terrain or Gold. Renzo's own phone is still the check.

## Judgment calls Renzo may want to overrule

1. **The on-map note** (ruling 5 as amended) names, of the enlarged cities with a hex centre inside the map area, the one with a hex centre nearest the middle of the map area; a tie keeps the earlier in `map.v1.json`. It is worked out each time the base is redrawn (first draw, settle, resize, layer change, a redraw forced mid-gesture), not on every gesture frame.
2. **The cross-fade** is of the base canvas only: a copy of the last base drawing, laid under the overlay, fades out over 180 ms with `ease`. Names, markers and badge icons switch at once. No fade mid-gesture (the copy would not line up) or under reduced motion.
3. **Terrain legend**: heading "Terrain" alone (the mock's "· climate, relief and forest" left out, the ruling lists no subtitle); the ruling's words "Hills and mountains" with the `terrain` icon; the Forest swatch is the temperate forest fill, as in the mock.
4. **Ramp captions**: only the values under the ramp (no "yield 1", "national median", "yield 10" as in the mock); small print is "{publishers}. Colour fades where few people live." The heading reads "{name} · {label} · {period}" in capitals, as the mock's.
5. **Per-hex ramps** are headed by the layer's name: "Population", "Hazards".
6. **Badges legend**: two columns of ten in column order (Renewable Powerhouse sits under Powerhouse). Each row's icon is drawn inside its colour hexagon in 4.2a's text colour on that colour, as seat hexes show it; a single column did not fit the 318 px card's height comfortably and icon-beside-swatch did not fit its width. When a badge is chosen the other rows drop to 45% opacity. Rows and the Hazards buttons are buttons with `aria-pressed`.
7. **Rail keyboard**: arrow keys, Home and End move the choice (the radio-group pattern) with a roving `tabindex`; the number key is hidden from the accessible name and given as `aria-keyshortcuts`.
8. **The note's general line** carries an outlined "×" box (as the mock); "Eleven" and "All 11" come from the count of enlarged cities; the true-size sentence names `map.v1.json`'s cities that are not enlarged (Darwin). The link words ("All 11 enlarged cities", "Where the map bends") are plain, not underlined, until 5.2.
9. **Switching layers keeps** the last Hazards choice and chosen badge; the URL writes `hz` and `badge` only on their own layer.
10. **On the Badges layer at the city tier no name is drawn inside any hex**, because every region has a badge and so every seat hex carries an icon. Markers in hexes that are not seat hexes are still drawn.
11. The rail is rendered before the data arrives (no row checked), so the map element has its final width when the controller first measures it.

## Next session

- **4.2e** (Opus, effort medium, branch `p4/4.2e-…` from `main`) once this branch is merged. Its ticket is in `docs/PHASES.md` §6. `Legend` is one component, ready for the pill's card; the rail and legend are laid out in `HexMap.tsx`.

## Tier-tagged open items

- **Opus-ready:** 4.2e once this is merged. Carried, pipeline: the Opus-ready list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - **New, for the fidelity pass:** Black Summer's heading repeats its period, because the metric's label already ends "July 2019 to June 2020, south of 20°S"; Cyclones ("since 1980") and Declared disasters ("2017 to 2026") do the same. The "none" swatch is the faded desert colour and does not match faded green country in the south-east. A number key pressed while focus is in the rail leaves focus on a row that is no longer the checked one. Until 4.2e the legend card (318 px) is wider than the phone's 240 px map and covers its foot.
  - **New, for 4.2e's check:** this ticket's phone perf runs draw a 240 px wide map; 4.2e's are the first on the full-width phone map with all layers built. Fable runs Population and Badges there too.
  - Carried from 4.2b's check: if Renzo's phone stutters at a base redraw, a ticket to cut that cost and a ruling 8 that gates the gap between frames. The names canvas adds paint cost there.
  - Carried for the fidelity pass after 4.2e: Newcastle, Wollongong and Sunshine Coast dropped at the national view (Newcastle also at `s` = 30); Norfolk Island's inset label runs into Lord Howe Island's ring; a name in a hex with a terrain glyph is hard to read (Uriarra - Namadgi at `s` = 62).
  - 6.1's readiness pass: the memory of two 2W × 2H canvases on a double-density screen, other browsers, a real touch screen and trackpad.
  - Carried: retro entries for 3.1f, 3.3e, 4.2a, 4.2b, 4.2c and now 4.2d; whether `fetch` retries a read timeout; the empty Grid table in `DATA_AUDIT.md`; readiness of 5.1 and 5.2; phases 5 and 6; DESIGN.md compare mode and search results; DESIGN.md §2.2's "0.35 at 50 people"; DESIGN.md §3.5's en dash against 4.2c's ruling 4.
- **Renzo-only:**
  1. Review and merge `p4/4.2d-layers-legend`.
  2. **Still open from 4.2b:** open the built site on your own phone and drag and pinch it. Does it catch when the map redraws?
  3. The judgment calls above, and 4.2a's to 4.2c's (archived handoffs).
  4. Carried: reading EarthCiv; Fable's calls in the 4.2 tickets (including the legend's words, 4.2d ruling 4); `DATA_AUDIT.md` for the first build-in-public post; after 4.2e the sixteen screenshots and a minute on your phone; 3.1f and 3.3e judgment calls; `legend-mapping.csv`; salt lakes; ADR-0011; retro fixes; `ruff`.

## Not checked

- Looked at by eye at 1,440 × 900 only: terrain, Gold, Black Summer, Badges at `s` = 30 and at `s` = 62 with Suburbia chosen, Sydney's region view. Not against `design/mock.html` side by side, and not at the phone width.
- The cross-fade by eye (the tests only wait for it to end); reduced motion not exercised.
- Screen readers: the roles and names are checked through Playwright's accessibility queries only.
- The `review` and `renzo-security` sub-agents were not run; the review was my own read of the diff (no `innerHTML`; legend text comes from the site files and React escapes it; no new URL parameter; `layer`, `hz` and `badge` still pass through 4.2a's `parseUrlState`; no dependency; no secrets).
- Next.js was read from `node_modules/next/dist/docs/` (Server and Client Components); the change stays inside the existing client component.

## Closed this session

- The colour of the "none" swatch: ruled by Fable on 2026-12-01 (ruling 4) as built, the desert class fill mixed 80% towards `neutral`, rgb(218, 194, 156) (`NONE_SWATCH` in `legendModel.ts`).

## Gotchas found this session

- `legend.ts` beside `Legend.tsx` breaks the build on Windows (TypeScript refuses two files differing only in case): the pure module is `legendModel.ts`.
- One path of thousands of hexagons is slow to fill (195 ms for Population's 8,043 hexes of one colour); the ticket's first perf run missed it because its gestures never redraw the whole country.
- Making the map element narrower changes every test that assumed a number of gestures reaches a limit: the national `s` scales with the map's width.
