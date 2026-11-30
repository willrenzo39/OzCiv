# HANDOFF — 2026-11-30 — after session 3.3e (Opus) — the terrain file; all five acceptance rows pass

## State now

- **Session 3.3e is built** on branch `p3/3.3e-terrain-file` (from `origin/main` at `a5f7ada`), in one commit, **not pushed**.
- **`terrain.v1.json`** is written by `scripts/ozciv/export.py`: `{ version: 1, count, terrain, feature }`, 12,064 entries per array in hex-id order.
  - Land hexes (11,329) from `terrain.terrain(grid, regions, raw_dir)`, called in `export.load` with the same grid sha256 the audit uses, so it reads the forest cache.
  - The four inset hexes from `INSET_TERRAIN` (ruling 2). Every other cell is −1 and 0.
  - `terrain_doc` raises if the frame's hexes are not exactly the `kind` 0 hexes, or if an inset region has no ruling.
  - Schema: `scripts/ozciv/schemas/terrain.v1.schema.json` (`terrain` −1 to 5, `feature` 0 to 15). `validate` also checks both arrays have `count` entries.
- **The file:** 49,039 bytes, gzip -9 2,617 bytes (limit 12,000), sha256 `0228abcfcefd006715a2a53507d58b66ceb266ad0d049ed4799334e85c42cabe`.
- **All of `public/data/`:** 238,160 bytes gzip -9 (limit 320,000). `sources.v1.json` gzip -9: 6,292 (limit 8,000).
- **Receipts:** `data/curated/receipts.csv` has three new rows, exactly ruling 3's; the Köppen row's `url` and `credit` are from the field note "The Bureau's terms for the Köppen grid". `sources.v1.json` has 20 rows.
- **3.3d ruling 5's skip is gone:** `SKIPPED_PREFIX` removed from `export.py`, and the two 3.3d tests no longer filter `b9-` manifest entries.
- **Ruling 4:** the `b9-koppen-climate` module's licence was already `CC BY 4.0` (3.1f). `ozciv fetch b9-koppen-climate` ran; it stamped the same day as before, so neither `manifest.json` nor `DATA_AUDIT.md` changed by a byte.
- **Tests:** 602 pass, up from 583. New file `test_export_terrain.py`; 3.3e section in `test_site_files.py`.
- The seven other site files are unchanged (git shows only `sources.v1.json` modified and `terrain.v1.json` added under `public/data/`). `data/frozen/`, `pyproject.toml`, `uv.lock` untouched. No new dependency.
- Previous handoff: `docs/handoff-archive/2026-11-30-after-3.1f.md`.

## Frozen artifacts

| File                             | Hash (sha256)                                                      |
| -------------------------------- | ------------------------------------------------------------------ |
| `data/frozen/grid.v1.json`       | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched.

## Gate status

Session 3.3e: **done**, on the real files. Finish line, in order, all exit 0: `ozciv fetch b9-koppen-climate`, `ozciv audit` (terrain hash `3f35a647…6745`, forest counts from the cache, `DATA_AUDIT.md` unchanged), `ozciv build`, `git add -A public/data`, `ozciv build`, `git diff --exit-code -- public/data`, `pytest` (602), `npm run format:check`.

| #   | Check                  | Result | Evidence |
| --- | ---------------------- | ------ | -------- |
| 1   | Aligned with the hexes | pass: 12,064 in `count` and both arrays; −1/0 exactly on `kind` 1 or 2 | `test_3_3e_1_aligned_with_the_hexes` |
| 2   | The audited terrain    | pass: land hexes hash to `3f35a647bf8f2721459fad8cac9cebc494c3d2e3239da3460e6af1901b416745`, read from the Terrain table; counts per class and feature equal it | `test_3_3e_2_the_same_terrain_the_audit_wrote` |
| 3   | The inset hexes        | pass: 12059 (3,5), 12060 (2,1), 12061 (2,0), 12062 (3,0) | `test_3_3e_3_the_inset_hexes` |
| 4   | Receipts               | pass: 20 rows, three `b9-` with the manifest's files, Köppen licence `CC BY 4.0` = manifest's, credits character for character | `test_3_3e_4_receipts`, `test_3_3d_*` |
| 5   | Schema, size, rebuild  | pass: schema validates; one-short array and `terrain` 6 fail; 2,617 < 12,000; 238,160 < 320,000; second build changes no byte | `test_export_terrain.py`, `test_3_3e_5_*`, finish line |

**HANDOFF gate, Phase 3 → 4:** the site files of 3.3a to 3.3e are committed in `public/data/` on this branch, both configs frozen. **Met once this branch is merged.** "`DATA_AUDIT.md` complete enough to write the first build-in-public post from" is Renzo's judgment, not checked here.

**Review:** self-review of the diff against the ticket and for security, inline. No new network call (the export reuses `terrain()`, which turns off PROJ's network); no `bom.gov.au` address requested; no secrets; no dependency.

**Not checked:** no picture of the terrain drawn; the Receipts links were not opened (by rule); the suite was not run in a fresh clone; `audit` read the forest cache, not the raster.

## Judgment calls you may want to overrule

1. `export.load` now runs `terrain()`, so `ozciv build` takes several minutes longer (true land is rebuilt, about 80 s, plus the elevation and Köppen passes).
2. `terrain.v1.json` is written after `sources.v1.json` in `SITE_FILES`.
3. The schema caps `feature` at 15 (the four bits); the ticket names only the `terrain` bound.
4. Two 3.3d count tests were updated beyond the ticket's list: `read_receipts()` 17 → 20 and the manifest's file count 24 → 29; 3.3d's 300,000 total became 3.3e's 320,000.

## Tier-tagged open items

- **Opus-ready:** carried from the archived handoff (the `forest_nearest` affine and edge cases, `grid_sha256` default, no test of the forest fallback in `terrain()`, true land built twice in audit, and now a third time in build).
- **Still-needs-Fable:** carried: whether `fetch` retries a read timeout; 5.2's licence notice; readiness passes of 4.2 and 5.1; phases 5 and 6; DESIGN.md compare mode and search; the fidelity pass after 4.2.
- **Renzo-only:**
  1. Review and merge `p3/3.3e-terrain-file` (push and PR when you say).
  2. The judgment calls above.
  3. The Phase 3 → 4 gate's `DATA_AUDIT.md` readiness.
  4. Carried: TEQSA credit wording; optional `legend-mapping.csv`.

## Gotchas

- `ozciv build` now needs the three `b9-` raw folders on disk and takes minutes; run it in the background.
- `fetch` on a hand-placed file run the same day changes nothing, so ruling 4's expected `DATA_AUDIT.md` diff can be empty.
