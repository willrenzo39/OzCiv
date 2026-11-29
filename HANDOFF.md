# HANDOFF — 2026-11-29 — after session 3.1e (Opus) — 3.1e done

## State now
- **`scripts/ozciv/hexes.py`**: `hex_hazards(grid, tables, regions, region_values)` (one row per land hex: `hex`, `cyclones`, `black_summer`, `black_summer_drawn`) and `point_hexes(grid, points, regions)` (one row per point with a region: `id`, `hex`, `inset`, `q`, `r`, `cell_kind`), plus `land_area` and `csv_text`. Built on `places.cyclone_segments` (through the new `places.projected_segments`, which now holds the antimeridian filter both counts share), `places.fire_extent`, `landmask.true_land`, `landmask.overlaps` and `hexmath.to_hex`.
- **`ozciv audit`** loads `data/frozen/grid.v1.json` (read only), runs both functions, adds a **Hexes** table with the two sha256 hashes to the generated section of `DATA_AUDIT.md`, prints the hashes, and runs the seven acceptance rows. Exit 0. The audit now takes about 6 minutes (was 4.5): `hex_hazards` takes about 72 s.
- **Hashes for 3.3 to pin:** `hex_hazards` `5cb3abbb7c8ebfec2287596f0bae0ce5278b517ccd00454bba9574d31609e5f2`, `point_hexes` `2f3f0bb448ebd4575b93c38d22c6cf5a780e2cba400009e36e83059538a8065b`.
- **Tests:** 295 passed (274 + 21), test-first. Branch `p3/3.1e-hexes`, from `main` at `06e60aa`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.1d.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched (hash rechecked after both audit runs). Nothing written to `public/data/`; no per-hex file committed; no new dependency.

## Next session
**3.2** (Fable, effort high): kickoff in `docs/PHASES.md` §5, session 3.2, unchanged by this session. **3.1f** (Opus) is unblocked by 3.1e once this branch is merged and Renzo's terrain files are in place.

## Tier-tagged open items
- **Still-needs-Fable:**
  - *Answered by Fable on 2026-11-29: the distance is from the wonder's true position, as built (3.1e, ruling 3).* Ruling 3, wonders at sea: "use the nearest cell that is not, by centre distance" does not say distance *from what*. Built as the distance from the wonder's true position to each cell's centre, ties to the lower `q`, then `r`. The two-level tie rule hints at distance from the land cell's centre instead (ties are common there). **It makes no difference today:** neither at-sea wonder lies in a land hex's cell (Great Barrier Reef is open sea, Ningaloo a coast-ring cell, hex 4700). Settle it before a wonder at sea lands on a land cell.
  - *Answered: as built; a second build inside the audit is not wanted (3.1e, acceptance 7).* Acceptance 7 within one run: `hex_hazards` takes 72 s, so the audit builds it once and checks that its rows come back sorted and unique; `point_hexes` is rebuilt from the points in reverse order and hashed again. The cross-run check is the finish line's second run (done, below). Say if the ticket meant a full second build inside the audit.
  - Carried from the 3.1d handoff: the 3.2 items (ties in Cyclone Alley and Disaster-Prone, Housing Squeeze at 63, Knowledge Suburb overlap, 94 coastal capital regions, the zero-MAD case), the Adelaide university question, readiness passes for 3.3 onward, and the other carried items (see the archived handoff).
- **Opus-ready:**
  - `ozciv audit` builds the true-land overlay twice (inside `hex_hazards` and again in `land_area` for acceptance 2); fold into the existing caching item (cyclone selection, fire repair).
  - Carried: the place checks exercised only by the real-data audit; caching; the names against the gazetteers; a test pinning `grid.v1.json`'s hash; long functions; input hashes against `manifest.json`.
- **Renzo-only:**
  1. Review and push this branch and open the PR.
  2. **Judgment calls in this session you may want to overrule.**
     - Integer columns in the hashed CSVs (`hex`, `q`, `r`, `cyclones`, `cell_kind`) are written as floats ("11356.0", "-1.0"), because ruling 4 points at 3.1d ruling 2, which says every number is the repr of a float.
     - The Christmas Island mine is found as the one mine with `state` "IOT"; the check also wants exactly one such mine.
     - The audit also checks that each place the acceptance rows name (by lon/lat) lies in the cell of the hex the ticket gives it. All 17 do.
     - `point_hexes` raises on a point whose region is missing from `regions`, or whose region is seated but has no land hex; the ticket is silent on both, and neither happens today.
     - The Hexes table sits between the Grid table and Go / fallback / cut.
  3. Carried from earlier handoffs: three files for 3.1f; the Bureau's terms; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the judgment calls of 3.1b, 3.1c and 3.1d.

## Gate status
3.1e: **passed**. All seven acceptance rows pass inside `ozciv audit` on the real files, every expected value a literal from the ticket.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Fire, hex by hex | pass: Flinders Chase 0.985, Batemans Bay 0.988, Mallacoota 0.877, Corryong 0.859, Cobargo 0.580, Stirling Range 0.139 (all within 0.001 of the ticket); Alice Springs, Melbourne, Jabiru 0 | `ozciv audit`, this session |
| 2 | Fire, in total | pass: 126,325 km² of burnt true land; 134 hexes at 0.5 or more; none north of 19.5°S | same |
| 3 | Displaced-hex rule | pass: Wollemi (hex 10872) displaced, drawn 0.438, carries its region's share; 187 displaced hexes, all with their region's two values | same |
| 4 | Cyclones, hex by hex | pass: all nine exact (19, 18, 17, 11, 9, 7, 3, 2, 0) | same |
| 5 | Cyclones against the region | pass: no hex with its centre in its region has more storms | same |
| 6 | Every point has a home | pass: 863 on a hex of their own region, 1 inset (the Christmas Island mine), 2 at sea; 40 wonders placed | same |
| 7 | Rebuild is deterministic | pass: two runs print the same two hashes; `DATA_AUDIT.md` (`39b75f61…`), `region_metrics.csv` (`6444552f…`) and `distribution_report.md` (`16042baf…`) byte-identical after the second run | two runs, this session |
| — | `uv sync --locked`, `pytest` (295), `format:check` | pass | this session |
| — | Session rule 5: `review` (quality, security, spec) | done. Security: nothing material. Fixes applied: checks report a missing hex instead of raising; at-sea test before the land test; a sorted-rows check replaced a re-hash that could not fail; hashes printed; `lat` renamed `lattice` | this session |
| — | Fresh clone of the branch | 295 passed (at `8b6b16d`) | this session |
| — | Fable's check of this hand-off | 295 passed; `ozciv audit` exit 0 with the same two hashes, and `DATA_AUDIT.md`, both report files, the manifest and `grid.v1.json` unchanged; the checks' expected values are the ticket's | 2026-11-29, run again by Fable |

## Gotchas found this session
- `hexes.csv_text` sorts before hashing, so hashing a reversed frame can never differ; check the function's own row order instead (the review caught it).
- `ozciv audit` takes about 6 minutes now; run it in the background.
