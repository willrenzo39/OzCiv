# HANDOFF — 2026-11-30 — after session 3.1f (Opus) — terrain built; all five checks pass

## State now

- **Session 3.1f is built** on branch `p3/3.1f-terrain` (from `origin/main` at `7f04613`), in one commit, **not pushed**. `p3/3.3e-credits` was merged as PR #25, so `main` already has 3.3e's re-ruled credits.
- **Three sources** registered in `SOURCES`, all `region_keyed` false, with ruling 1's publisher, licence and period:
  - `b9-etopo-elevation`: NOAA's OPeNDAP subset, by script (22,348,378 bytes, sha256 `36bf5018…56e5`).
  - `b9-koppen-climate`: the two grids, `manual=True`. Their `url` is the Bureau's page, which is recorded and never requested.
  - `b9-forests`: `aus_for23.tif`, `manual=True` (3,088,632,982 bytes), and `aus_for23_attributes.csv` by script (45,329 bytes).
  - `data/raw/manifest.json` gains these five entries (29 in all). `source_rulings.csv`'s Köppen row has ruling 1's reason and the date 2026-11-30, and it stays `fallback`.
- **`fetch.py`**: one retry on an HTTP answer of 500 or above, after `RETRY_PAUSE_S = 10` (ruling 3). Any other HTTP error still ends the download at once.
- **`scripts/ozciv/terrain.py`**: `terrain(grid, regions, raw_dir)` returns 11,329 rows with `COLUMNS`. Its arithmetic is in array functions (`elevation_measures`, `climate_counts`, `terrain_class`, `feature_bits`, `Hexagons.members`, `cell_members`, `count_window`, `forest_counts`).
  - The forest raster is read in 256-row windows, with true land rasterised onto its own grid (`all_touched=False`). Its counts are cached as `data/interim/terrain/forest_counts_r<raster>_a<table>_g<grid>_v1.csv`, named from the first 16 hex characters of each sha256 (the raster's and the table's are taken from the manifest). `frame.attrs["forest_counts"]` says `cache` or `raster`.
  - Timing: the raster pass takes about 6 minutes. `ozciv audit` now takes about 13 minutes from the raster and about 7 from the cache.
- **`audit.py`**: a Terrain table, the five checks of DESIGN.md §4.4, and acceptance rows 2, 3 and 5. The CLI prints the terrain hash and three screen-only lines: the forest counts' origin, the elevation grid and the Köppen grid. None of them is written to `DATA_AUDIT.md`.
- **Terrain hash** (ruling 9): `3f35a647bf8f2721459fad8cac9cebc494c3d2e3239da3460e6af1901b416745`.
- **Tests**: 583 pass, up from 522. New files: `test_terrain.py`, `test_terrain_sources.py` and `test_audit_terrain.py`, plus three retry tests in `test_fetch.py`.
- Nothing is written to `public/data/` and no per-hex value is committed: the cache is under the ignored `data/interim/`. `data/frozen/`, `pyproject.toml` and `uv.lock` are untouched.
- The previous handoff is `docs/handoff-archive/2026-11-30-after-3.3d.md`.

## Frozen artifacts

| File                             | Hash (sha256)                                                      |
| -------------------------------- | ------------------------------------------------------------------ |
| `data/frozen/grid.v1.json`       | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (`git status` shows no change under `data/frozen/`).

## Next session

- **Renzo:** review `p3/3.1f-terrain`; when you say so, it is pushed and a PR opened.
- **3.3e** is Opus-ready once 3.1f is merged. It reproduces the hash above from `terrain()`. The Köppen grids' headers carry no licence line, so its licence blocker stays cleared.

## Gate status

Session 3.1f: **done**, on the real files. Finish line, in order: `uv sync --locked` 0, `pytest` 0 (583), `ozciv fetch` 0 (the first try in the clean run timed out; see open items), `ozciv audit` 0, `ozciv audit` 0 (`DATA_AUDIT.md` unchanged by both runs; the committed file's sha256 is `dd6e6246…2203`, corrected in Fable's review, which re-ran both audits and got the committed file byte for byte), `npm run format:check` 0.

| #   | Check                     | Result                                                                                                                                                                                                                                              | Evidence                                                   |
| --- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| 1   | The five checks of §4.4   | pass. (1) alpine 18, salt lake 15, mountains 198, hills 863; displaced: mountains 8, hills 54. (2) Desert 38.8%, Grassland 37.1%, Tropical 10.3%, Subtropical 5.5%, Temperate 8.4%; 10 of 10 places. (3) codes 0–5 only, same 277,751 cells in both grids, every minor code in its block. (4) 5.02%. (5) forest on 581 hexes (5.1%); 7 of 7 places | Terrain table in `DATA_AUDIT.md`; `test_audit_terrain.py`  |
| 2   | Every land hex has a class | pass: 11,329 rows, `terrain` 0–5 in all, sorted and unique                                                                                                                                                                                          | `check_terrain_rows`; audit exit 0                         |
| 3   | Elevation the right way up | pass: 2161 × 2581; Kosciuszko cell 2,063 m; Kati Thanda cell −16 m                                                                                                                                                                                 | audit screen line; `test_the_elevation_grid_is_checked_…`  |
| 4   | Rebuild is deterministic  | pass: the cache was set aside, then audit 1 read the raster and audit 2 the cache. Both printed `3f35a647…`, and the rebuilt cache was byte-identical to an earlier scratch run's                                                                    | finish-line log; cache-key tests                           |
| 5   | Climate the right way up  | pass: 886 × 691; Cairns 1, Alice Springs 3, Longreach 4, Melbourne 5. The transform is checked against ruling 8 (centres from 112.00, −10.00; step 0.05)                                                                                             | audit screen line; `check_koppen_transform`                |

**Review:** `verification-discipline`, `review` and `renzo-security` were applied inline, not invoked as skills. One read-only subagent (Read, Grep and Glob only) reviewed the diff before the final finish line. It found two bugs, both fixed test-first:

1. A Köppen code outside 0–5 would have raised inside `terrain()` before check 3 could report it. The audit now checks the file first and does not run `terrain()` if the file fails.
2. Nothing checked the Köppen transform against ruling 8. Now `check_koppen_transform` does.

`terrain()` also turns off PROJ's network now. Security: the only network calls are `ozciv fetch`'s two downloads, and no `bom.gov.au` address is ever requested (fetch's manual branch only checksums). No new dependency, no secrets.

**Not checked:** the test suite in a fresh clone is reported in the session's final message, not here. No picture of the map was drawn or looked at. The Bureau's `legend-mapping.csv` is still unread. The raster's `.ovr` overview is not used. No web page was opened.

## Judgment calls you may want to overrule

1. `b9-forests` `parse` renames the published header `VALUE *` to `VALUE` and strips the BOM (field note of 2026-11-30). It returns all 11 columns, the ruled four first.
2. Two 3.3d tests in `test_site_files.py` now skip `b9-` manifest entries, as 3.3d ruling 5 skips them. Without that they fail, because 3.3d assumed no `b9-` entry was in the manifest yet. 3.3e should remove the skip with ruling 5's.
3. The raster's manual `url` is the dataset page on data.gov.au, because the zip's own address was never recorded.
4. Alpine's "south of 40°S" is judged at the centre of the hexagon being measured, which for a displaced hex is its footprint. Using the drawn centre instead changes 0 hexes.
5. The nearest-cell fallback takes any cell with a value, on true land or not, as DESIGN.md §4.2 reads. Six hexes have exactly one climate cell.
6. The 10-second pause applies only to a server error. The broken-file retry stays immediate.
7. A failed Köppen file check stops terrain in the audit: the table then shows check 3 alone and the hash is empty.

## Tier-tagged open items

- **Opus-ready:**
  - 3.3e, after 3.1f is merged.
  - From the review, not done:
    - `forest_nearest` ignores the affine's rotation terms (zero for this raster) and raises if a hexagon's centre is outside the raster.
    - `grid_sha256` defaults to the frozen grid's even if another grid is passed.
    - No test drives the forest nearest-cell wiring inside `terrain()`. The fallback never fires on the real data (every hex has forest cells).
  - `ozciv audit` builds true land twice (about 80 s each, in 3.1e's and 3.1f's code). Carried: everything under Opus-ready in the archived handoff.
- **Still-needs-Fable:**
  - New: should `fetch` retry a read timeout as well as a 5xx? It happened once today, and ruling 3 covers only HTTP answers.
  - Carried: 5.2's licence notice on Receipts and `/about`; the readiness passes of 4.2 and 5.1; phases 5 and 6; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Renzo-only:**
  1. Review and merge `p3/3.1f-terrain` (push and PR when you say).
  2. The judgment calls above.
  3. Optional: save `legend-mapping.csv` from the Bureau's page into `data/interim/curated/bureau/`.
  4. Carried from the archived handoff, item 5.

## Gotchas found this session

- The forest table's key column is `VALUE *`, and the file starts with a BOM.
- The first `ozciv audit` after a raster or grid change takes about 13 minutes. Run it in the background.
- `true_land` takes about 80 s on the real regions. Time-boxed probes should allow for it.
