# HANDOFF — 2026-11-28 — after session 4.1 (visual direction)

## State now
- **The look is decided.** Renzo picked direction C, "Screenprint", on 2026-11-28, and ruled that only gazetted place names are shown ([ADR-0013](docs/decisions/0013-visual-direction-and-place-names.md)).
- **`docs/DESIGN.md` is the spec** for appearance, the panel and terrain: design tokens, map rules by zoom tier, six terrain classes and four terrain features with their rules, the panel's first, second and never, desktop and phone layouts, the share card.
- **`design/`** holds the pictures: `mock.html` (the key screen: terrain view and the Gold layer, in the desktop, compact and phone layouts), `share-card.html`, `icons.svg` (32 icons) and `directions-4.1.jpg` (the three directions Renzo chose from). Both HTML files are self-contained and make no network request. The mock's views are in the comment at its top.
- **The mock is drawn from real data**: the frozen grid, ABS figures from `metrics.py`, and relief from ETOPO 2022. Its climate zones and forest are placeholders (DESIGN.md §10).
- **Terrain rules.** The elevation rules were measured on the real grid: 18 alpine, 198 mountain, 863 hill and 15 salt-lake hexes. The forest rule comes from the raster's real attribute table. The forest threshold per hex and the climate grid's codes could not be tested against their files, so DESIGN.md §4.4 gives session 3.1b five checks to run.
- PLAN §7, §8.3 and §11.1 now point at DESIGN.md. PHASES has the 4.1 result, "Carried from session 4.1" (§6) and an updated readiness table.
- **Three layouts, not two.** After the session, the mock was opened at 800 and 1,024 px and neither layout held, so DESIGN.md §8 now has a compact layout from 900 to 1,279 px (the desktop panel with the phone's chips and pill). Desktop starts at 1,280 px and phone ends at 899 px.
- Branch `p4/4.1-visual-direction`, cut from `main` at `ceede83`, committed and pushed as PR #9. The previous handoff is `docs/handoff-archive/2026-11-28-after-3.1a.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/`, `scripts/` or `src/` changed in this session. The hash was re-checked.

## Next session
**Readiness pass for 3.1b** (Fable, short), once Renzo has done item 2 below. It writes 3.1b's out-of-scope list and finish line and folds in "Carried from session 2.2" (PHASES §4) and "Carried from session 4.1" (PHASES §6). Then **3.1b** (Opus), then **3.2** (Fable).

## Tier-tagged open items
- **Renzo-only:**
  1. **This branch.** Look over `design/mock.html` on a desktop, in a window about 1,000 px wide and on your phone, and `design/share-card.html`. Then merge PR #9. If something in the mock reads wrong, say so before session 4.2 builds on it.
  2. **Three things 3.1b waits for.**
     - *The climate grids.* On the Bureau's climate classification page, choose "1991–2020" and download the grid twice: "Köppen – major zones" and "Köppen – minor zones" (product IDCJCM0006). The second is the fallback if the first one's codes cannot be read. The page says its "maps, graphs and diagrams" are CC BY 4.0; decide whether that covers the grid, against the licence rule.
     - *The forest raster.* `geo_tiff.zip` is Deflate64, which Python cannot unpack. Either unpack `aus_for23.tif` (3.1 GB) once by hand, or approve a package that reads Deflate64. Recommended: by hand, recorded in the manifest as a manual step.
     - *FIRMS (C2).* Recommended: cut it. Nothing in PLAN §8 uses it.
  3. **Salt lakes.** The map draws Kati Thanda–Lake Eyre only, because it is the one salt lake below sea level. Drawing Lake Torrens and Lake Gairdner needs a lake-outline source. Say so if you want it; the default is no.
  4. **Still open from earlier handoffs:** the data licence rule (`docs/decisions/0011-data-licence-rule.md`, proposed); ten proposed retro fixes in `docs/retro.md`, the 3.1a one included; `ruff` as a dev dependency for the pipeline; two stale lines of rule text (`CLAUDE.md` on pushing derived data, PHASES §1 rule 3); decision records 0009 and 0010 to read. New: a line for the project `CLAUDE.md` under "Where things are", proposed as "**Look**: `docs/DESIGN.md` is the spec for appearance, the panel and terrain; `design/` holds the reference mock and share card."
- **Still-needs-Fable:**
  - The 3.1b readiness pass above. It also rules where a wonder or facility goes when its land has no hex (carried from 2.2).
  - A short look if 3.1b fails DESIGN.md §4.4 check 3 (climate codes) or check 5 (forest threshold).
  - 3.2 scoring calibration. It now also writes each badge's one-sentence reason. Still waiting from 3.1a: whether near-empty regions show published medians; the long tails (`jobs_per_employed_resident` 36, mining LQ 31); the 100 threshold.
  - Compare mode is specified in words only (DESIGN.md §5.7), and search results not at all. If session 5.1 finds that thin, it is a short Fable pass, not a guess.
  - A fidelity pass after 4.2, only if Renzo's comparison with the mock says the build reads wrong.
- **Opus-ready:**
  - A test that pins `grid.v1.json`'s hash and schema (carried from 2.2).
  - Check the fifteen landmass names against the gazetteer (Sonnet, needs the web). ADR-0013 makes this the check that the map's names are gazetted.
  - Still open from the 2.1 review: five functions over 50 lines; input hashes not compared with `manifest.json`.
  - `ozciv audit` takes about 3 minutes; `pyarrow` is approved for a cache if the wait matters.

## Gate status
Session 4.1 acceptance: **pass**.

| Check | Result | Evidence |
|---|---|---|
| Every token the renderer needs has a value | pass | DESIGN.md §2 (colours, ramps, type, shape, icons, motion) and §3 (zoom tiers, fills, line widths, names, small measures). An independent reviewer compared every stated value with the mock: first pass "not met", with about 25 mismatches or values that lived only in the mock; all were fixed and the second pass says met |
| Every terrain class has a rule a pipeline session can compute without asking | pass | DESIGN.md §4: classes, features, the three measures, inset hexes, five checks. Elevation rules measured on the real grid. The same reviewer read §4 as the 3.1b builder: first pass "not met" (seven gaps, among them an ambiguous vote between climate classes and no test of the displaced-hex rule); second pass met |
| The mock shows the terrain view and one data layer | pass | `design/mock.html` rendered in Chromium at `#view=sydney`, `#view=national` and `#layer=gold`: no script error, no network request |
| Desktop and phone layouts both specified | pass, after a fix | DESIGN.md §5.5, §5.6 and §8; the mock rendered at 1,440 × 900 and 390 × 844, with the sheet at peek, half and full. The widths between were not looked at in the session; the compact layout was added on the pull request and the mock checked at 390, 809, 900, 1,024, 1,279, 1,280 and 1,440 px wide |
| The "cities enlarged" disclosure and the inset hexes each have a designed home | pass | DESIGN.md §6 and §6.1; in the mock: the enlargement chip on city labels, the on-map note, the "Where the map bends the truth" card (`#notes=1`), "On this map" in the panel, and the inset rings (`#view=insets`) |
| `npm run format:check` | pass | this session's run, with `design/` included |
| The mock works when driven | pass | a scripted run in Chromium at desktop and phone sizes: zoom, pan, select a tile, switch layer, change view, open the note, resize the sheet. No script error, no network request, no HTML text under 10 px |
| Renzo's taste calls recorded | done | DESIGN.md §1, §6.2 and §11; ADR-0013 |

## Gotchas found this session
- `design/*.html` is checked by Prettier in CI. After editing either file, run `npx prettier --write design/`.
- The mock and share card were assembled by scratch scripts that are not in the repo. Their grid data is a few long strings near the top of the script; edit the HTML around them directly.
- The forest zip is Deflate64. Windows `tar` fails on it and leaves zero-filled files of the full size that look unpacked.
- NCEI's elevation server answered 503 once, then worked. The Bureau's pages open in a browser and refuse script clients, as before.
- A terrain glyph of two dots over a curve reads as a face. DESIGN.md §2.1 bans it.
