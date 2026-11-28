# HANDOFF — 2026-11-28 — after session 2.2 (grid sign-off, the Fable gate)

## State now
- **The hex width is 28 km and the grid is frozen.** `data/frozen/grid.v1.json` has 11,329 land hexes and 730 coast-ring cells, with 336 regions seated and 4 inset. The decision record is `docs/decisions/0012-hex-width-and-grid-freeze.md`.
- **One cost weight changed.** The centre weight in the seating cost went from 0.05 to 0.0005. With the old value, large outback regions held hexes up to 150 km inside their neighbours, and the Northern Territory's borders were drawn as curves. That was true at every width, and no check in session 2.1 measured it. Displaced hexes fell from 1,298 to 187, and all 187 are city districts.
- **Eight overrides**, each with its reason in `scripts/ozciv/grid/overrides.json`: seven force land (the toe of the Mornington Peninsula, the Tasman Peninsula, two in Shark Bay, Dirk Hartog Island, the tip of Cape York, the Torres Strait) and one forces water (Western Port). No region is split by water any more.
- **Configuration only.** No generator code changed. Changed: `COST_WEIGHTS` in `seating.py`, `overrides.json`, `LANDMASS_NAMES` in `landmask.py` (fifteen names), one description in `grid.schema.json`, and a new `scripts/ozciv/grid/insets.json` that no code reads yet. Five tests that depended on the old state were updated (listed in the decision record).
- **Docs.** PLAN §1, §5, §7 and §11, the glossary (new term: enlarged city), PHASES (session 2.2 result, "Carried from session 2.2", gate status), a DATA_AUDIT field note, and the retro.
- Branch `p2/2.2-grid-sign-off`, cut from `main` at `a4735e0`. Committed locally. Not pushed, and no PR.
- The previous handoff is in `docs/handoff-archive/2026-11-28-after-2.1.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

`uv run --project scripts ozciv grid --width 28` rebuilds it byte for byte into `reports/grid/28/grid.json`. Changing the centre weight, `overrides.json` or `LANDMASS_NAMES` changes the file, so each needs Renzo's yes.

## Next session
**3.1a — ABS core** (Opus, effort medium). The kickoff is the default prompt in `docs/PHASES.md` §1; the spec is in §5. It does not need the frozen grid and was already unblocked.

**4.1 — Visual direction** (Fable) can run at any time and must finish before 3.1b. It now also decides how an inset hex is framed and whether traditional island names are shown.

## Tier-tagged open items
- **Renzo-only:**
  1. **Look at the frozen grid, then say yes or no to 28 km.** Open `reports/grid/28/national.png`, `national_silhouette.png`, `melbourne.png` and `sydney.png`. Recommended: yes. What you give up is in the decision record under "The width": twice the hexes of the 40 km default, and a hex is about 10 px wide on a desktop at national zoom and under 3 px on a phone. If it reads too fine for a strategy board, say so before merging. The fallback is 32 km, where two Adelaide districts cross the gulf.
  2. **Where the four inset hexes sit** (`scripts/ozciv/grid/insets.json`). Cocos and Christmas Island are off the north-west coast; Lord Howe and Norfolk are in the Tasman Sea off Sydney. All are inside the map's own extent, so the map is no wider. Recommended: accept. The file is not frozen, so a later change is cheap.
  3. **Names and the Torres Strait hex.** Landmass names follow the gazetteer, with two gazetted dual names (K'gari; truwana / Cape Barren Island). One hex stands for the Torres Strait Islands although no island there passes the land rule. Recommended: accept both, and have the names checked against the gazetteer once before launch.
  4. **Push `p2/2.2-grid-sign-off`, open the PR and merge it.** Merging is your sign-off on the freeze.
  5. **Retro fixes.** `docs/retro.md` now has nine ship-loop entries marked `proposed`; the two new ones are for sessions 2.1 and 2.1b. Approve or reject each. None is committed.
  6. Items 2 to 5 and 7 to 9 of `docs/handoff-archive/2026-11-28-after-ship-loop-retrofit.md` still stand: the licence rule, FIRMS, Köppen, the retro fixes, two decision records to read, `ruff`, and two stale lines. Its item 6, the 28 km candidate, is settled by this session.
- **Opus-ready:**
  - Session 3.1a.
  - A small chore, with 3.1a or on its own: a test that loads `data/frozen/grid.v1.json`, validates it against `grid.schema.json` and checks its sha256 against the hash above. It needs no data files, so it runs in CI.
  - Still open from the 2.1 review: five functions over 50 lines; input hashes are recorded but not compared with `manifest.json`.
- **Still-needs-Fable:**
  - Session 4.1.
  - The readiness pass for 3.1b, after 4.1. PHASES §4 "Carried from session 2.2" lists what it must add: 11,329 hexes, terrain for the inset hexes, and a rule for wonders and facilities on land with no hex.
  - Readiness passes for 3.2 onward, each before it starts. 3.3, 4.2 and 5.x also have carried items.
  - A ship-loop retro entry after each build session hands off.
  - Only if Renzo wants the harbour cases fixed: a `grid.v2` with a seating distance that goes round water. It is a code change and a new freeze. Not scheduled.

## Gate status
Session 2.2 acceptance: **pass**, subject to Renzo's merge.

| Check | Result | Evidence |
|---|---|---|
| Silhouette checklist (PLAN §5.6), every item | ticked, below | the 28 km contact sheet in `reports/grid/28/`, read by Fable; gaps measured on the frozen file |
| Soft targets met, or each miss accepted in writing | six met; one restated and missed by one region, accepted | decision record, "Soft targets" and "Enlarged cities" |
| `ozciv grid --width 28` reproduces `grid.v1.json` byte for byte | pass | two runs by the freeze subagent, same sha256 for `grid.json` and for `metrics.json`; `cmp` of the frozen copy; re-hashed by Fable |
| sha256 recorded here | pass | table above |
| Phase 2 → 3: record written; factor recorded for every enlarged city | pass | decision record: eleven enlarged cities, plus Darwin at 0.9× |

Silhouette checklist on the frozen grid:
- Cape York reads as a peninsula, and now reaches its tip. The Gulf of Carpentaria is a clear bite.
- The Top End and Arnhem Land, the Kimberley coast with King Sound, and North West Cape with Exmouth Gulf are all there.
- The Great Australian Bight curves. Spencer Gulf is a notch with the Eyre and Yorke peninsulas either side.
- Port Phillip is a bay with a narrow mouth, and Western Port is a bay.
- Tasmania is detached, with eight sea cells between it and the mainland at the narrowest.
- Kangaroo Island (7 hexes), the Tiwi Islands (Melville 7, Bathurst 2) and Groote Eylandt (3) are present. Each has at least one sea cell between it and the mainland.
- Every capital's cluster is compact and on the correct side of its coast; Adelaide is wholly east of the gulf. Two single districts sit on the wrong side of a harbour inside their own cluster: Eastern Suburbs – North in Sydney, and the Port Phillip region in Melbourne. Both are accepted in the decision record.

Finish line:
- `pytest`: 136 passed, after the freeze.
- `ozciv --help` lists `grid`. `npm run format:check`: pass.
- Fable's own checks on the frozen file: it validates against the schema; every region has its hexes and its seat hex; the counts above; the eleven factors; no displaced hex in a region of two or more hexes.
- The freeze subagent did not look at the pictures. Fable looked at all 13 views of the final contact sheet.
- The fresh-clone test run is recorded in `task-progress.md`.

## Gotchas found this session
- A total can hide the problem. "Displaced hexes: 1,298" looked like city districts; split by size of region, 1,109 of them were in the outback.
- `reports/grid/28/` is now the frozen grid's report. `32/`, `40/` and `48/` are still the session 2.1 sweep, with the old weight and no overrides, so `summary.md` mixes two configurations. The 28 km candidate as swept is in commit `a4735e0`.
- `LANDMASS_NAMES` is a list in landmass-id order. It is only right for this grid.
- Config-coupled tests: changing a weight, filling `overrides.json` and creating `data/frozen/` broke five tests, found one at a time (papercuts).
- Inside an enlarged city every region gets exactly one hex, so its large fringe regions are drawn smaller than life. Ipswich Hinterland has nine hexes of true area and one on the map.
