# HANDOFF — 2026-11-29 — after session 3.3c (Opus) — the region files built; 3.3d can start once this is merged

## State now
- **Session 3.3c is built** on branch `p3/3.3c-region-files`, from `main` at `2db2a83`. One commit, not pushed; no pull request.
- **`ozciv build`** now writes seven site files: the three of 3.3b, byte for byte unchanged, plus `regions.v1.json`, `national.v1.json` and the two config copies `badges.v1.json` and `yields.v1.json`. Before it writes anything it makes every document and runs every check: the region table against `reports/region_metrics.csv`, the insets, ruling 8's eleven periods, ruling 10's cross-file checks and the five schemas. On any failure it writes no file and exits 1.
- **`scripts/ozciv/export.py`** gains:
  - the region file: `metric_ids`, `aka_names`, `sa2_by_region`, `top_industries`, `nearest_wonders`, `whole_km`, `quantity_flag`, `population_centres`, `regions_doc`;
  - the national file: `read_labels`, `figures`, `national_doc`;
  - the checks: `data_periods`, `check_periods`, `check_cross_files`;
  - the copies: `config_copies`, and `SITE_FILES`.

  `Inputs` gains `sa2` (Table 1 of the A7 workbook) and `centres` (each region's population-weighted centre). `load` now also reads the population grid.
- **`sources/a7_regional_population.py`** gains `sa2_rows`, the Table 1 reader (2,454 SA2 rows). `parse` is unchanged.
- **`data/curated/metric_labels.csv`**: the 97 rows of ruling 7, families written out. A script expanded ruling 7 straight from `docs/PHASES.md` and found 0 differences against the CSV; the spec reviewer checked it independently and also found none.
- **Schemas**: `scripts/ozciv/schemas/regions.v1.schema.json` and `national.v1.schema.json`, draft 2020-12, with `additionalProperties: false` on every object.
- **Site files** (committed):

  | File | Bytes | gzip -9 | sha256 |
  |---|---|---|---|
  | `public/data/regions.v1.json` | 1,132,342 | 177,847 | `706e77d99011984593e2847cd2d5da58eef90430e01c163c6e5f6dd1b7e9c966` |
  | `public/data/national.v1.json` | 31,118 | 6,695 | `19c67a9409a7bd5afc4c5e3915731fec36b3a8c12fe9aa718e7616b4d18ba1a7` |
  | `public/data/badges.v1.json` | 14,678 | 3,018 | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` (= frozen) |
  | `public/data/yields.v1.json` | 2,961 | 1,012 | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` (= frozen) |

  The four together come to 188,572 bytes gzipped, against a limit of 215,000 (measured "about 188,500"). `regions.v1.json` is 177,847, against a limit of 200,000 (measured 177,830 on the readiness mock; the 17-byte gap is traced, see "Not checked"). `national.v1.json` matches the measured 6,695 exactly. The seven site files together come to 229,251 bytes gzipped, against the 500,000 budget.
- **Tests**: 479 pass, up from 391. New are `scripts/tests/test_export_regions.py` (made-up inputs) and the 3.3c rows in `test_site_files.py`; `test_parsers.py` and `test_cli.py` gained one test each.
- The previous handoff is `docs/handoff-archive/2026-11-29-after-3.3b.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` | session 3.2 (PR #17); the Remote Country sentence changed on Renzo's yes (PR #19), 2026-11-29 |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` | session 3.2 (PR #17), 2026-11-29 |

None was touched; `sha256sum` was run after the finish line. The golden file, `reports/region_metrics.csv` and the three 3.3b site files are unchanged too.

## Next session
- **3.3d** (Opus, effort low): Receipts, `sources.v1.json`. It can start once `p3/3.3c-region-files` is merged. Kickoff: `docs/PHASES.md` §1. Its source ids must cover every id in `national.v1.json`'s `sourceIds`, which are the 14 sources plus `b3-universities`, `b4-research-facilities` and `b5-wonders`.
- Then **3.1f** when Renzo's three files are in place, and **3.3e** after 3.1f, 3.3d and the Bureau's terms.

## Tier-tagged open items
- **Opus-ready:**
  - 3.3d once this branch is merged. 3.3e when its three blockers clear. 3.1f once its files are in place.
  - Carried: caching in `ozciv audit` and `ozciv build`; the place checks exercised only by the real-data audit; the names against the gazetteers; a test pinning `grid.v1.json`'s hash; long functions; input hashes against `manifest.json`; `ruff`.
  - From this session's review, not done (low value or beyond the ticket): a unit test of `regions_doc` and `national_doc` on a made-up table (the committed-file tests and the rebuild cover them today); `sa2_rows` raises a bare `IndexError` if Table 1 loses its header, a traceback like every other `load` failure; `pd.to_datetime` infers the B7 date format (ISO today); the period and labels error messages name `metric_labels.csv` even when another labels path is passed.
- **Still-needs-Fable:** nothing new from this session. Carried: 4.2's readiness pass (what the terrain view draws if 3.3e is still blocked); 5.1's readiness pass; 3.3e only if 3.1f is built differently from its ticket; the readiness passes for phases 5 and 6; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Renzo-only:**
  1. Review and merge the pull request for `p3/3.3c-region-files` when you want it pushed. **Read the 97 labels** in `data/curated/metric_labels.csv`: they are public wording. They are transcribed exactly from ruling 7, and I found none I think wrong. Changing one is an edit to the CSV and a rebuild.
  2. **Judgment calls in this session you may want to overrule:**
     - `divisions` in `national.v1.json` is taken from the CSV's `industry_share_` labels, less " share of local jobs", not from a second copy of the names. So one edit changes both. The build stops if a label loses that ending. The test pins all 19 names as literals.
     - `flags` in the regions schema has no required keys: ruling 2 makes it sparse ("an entry wherever the `flag_` cell is set"), though "every property required" read literally would say otherwise.
     - The schemas go beyond the TypeScript types: `metrics` lists all 97 ids, each required (`coastal` and `in_capital_city` are true, false or null; the rest a number or null); a slug pattern; `hexCount` at least 1; `margin` at least 0; yields 1 to 10; `share` at most 1; `aka`, `traits`, `topIndustries` and `wonders` capped at 3 items; source ids match `^[a-c][0-9]+-`.
     - The deciles of a quantity are worked out again with `numpy.percentile` over the same values, not copied from `score.evaluate`'s breaks. They are equal by construction, and acceptance 9 pins `science`'s.
     - `build` also stops if a region has no SA2 in Table 1, if an SA2 has no 2025 population, or if the CSV's ids or their order differ from ruling 2's 97. `validate` also refuses a `regions` list whose length is not `count`.
     - In `aka`, the direction-only test is case-sensitive ("North", not "north"), as ruling 3 lists the words; every other comparison ignores case.
     - `ozciv build` prints all seven file names (`export.SITE_FILES`).
  3. Public wording to read on 3.3d (ruling 3: titles, credits and notes), as before.
  4. **The Bureau's terms** hold up only 3.3e (field note in `docs/DATA_AUDIT.md`, as before).
  5. Carried from earlier handoffs: three files for 3.1f; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the builders' judgment calls of 3.1b to 3.1e and 3.3b.

## Gate status
Session 3.3c: **done.** Not a phase gate.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | The regions are whole | pass: 340 in code order; 340 slugs; 186 capital; the inset seats are 12059 to 12062; `hexCount` 11,333; area 7,688,097 ± 2 | `test_3_3c_1_*` |
| 2 | Regions and hexes agree | pass | `test_3_3c_2_*` |
| 3 | The scores are the golden file's | pass: all 340 | `test_3_3c_3_*` |
| 4 | Sydney Inner City | pass: every value of the row | `test_3_3c_4_*` |
| 5 | Tumut – Tumbarumba | pass: 4,058 is within 0.5 (the ticket gives no tolerance) | `test_3_3c_5_*` |
| 6 | Three more regions | pass: Christmas Island at 1,605 km | `test_3_3c_6_*` |
| 7 | `aka` | pass: 289 / 20 / 14 / 17 | `test_3_3c_7_aka` |
| 8 | Missing values | pass: 435 null; flag counts 264, 219, 121 and 95 | `test_3_3c_8_*` |
| 9 | National figures | pass: all the `published` counts, medians and deciles, and both `trueCount`s; 97 ids in ruling 7's order, written out | `test_3_3c_9_*` |
| 10 | Labels | pass | `test_3_3c_10_*`; 0 differences from ruling 7 by script |
| 11 | Stale periods are caught | pass: a 2026 CABEE_5 year stops the build; on the real cache, a stale CSV period gave `build: FAILED` with no file written | `test_export_regions.py` |
| 12 | The config copies | pass: byte for byte | `test_3_3c_12_*` |
| 13 | The cross-file checks can fail | pass: an unknown id, an unknown format, a missing sentence value, a variant's sentence, and each kind of config reference | `test_export_regions.py` |
| 14 | Schemas, sizes, rebuild | pass: both files validate; the made-up documents fail on an extra key, a missing key and a flag outside the five; the sizes hold; the second build changed no byte | `test_3_3c_14_*`; finish line `git diff --exit-code` exit 0 |

**Not checked:**
- **The size gaps are traced** (Fable, after the session, by diffing the readiness pass's mock files against the committed ones). `regions.v1.json`: 29 values differ and no others, all where the ticket's rulings came after the mock: 7 margins written 0 where the mock wrote 0.0, 18 thresholds written 2 where it wrote 2.0 (ruling 1), and the 4 `low_count` flags on the missing quantities of 10702 and 12402 (ruling 2). Those are the 56 bytes, 17 gzipped. 3.3b's 52 gzipped bytes were all in `map.v1.json`: the mock gave all four insets Christmas Island's `shortName` and `truly`. In both cases the committed file is the one that follows the ticket.
- The security pass was done inline. The `security-auditor` subagent stalled on a Bash permission prompt and was stopped. The pass checked: no network call (pyproj's network is off, and `Geod` and the transformers are local), no deserialisation of outside data, fixed paths, no secrets, and no new dependency. Strings from the data reach the public JSON (names, labels), so the site must escape them when it renders them (React does).
- `verification-discipline` was applied inline, not invoked. Each claim in this file is checked against a tool result of this session: the finish-line log, `sha256sum`, the gzip sizes and the test run.
- The `review` skill ran: a code reviewer and a spec auditor, both before the finish line. Fixed from it: failure tests for the build path, `regions_doc` split into helpers, the SA2 join guard, and literals for all 97 ids and 19 divisions. The rest is listed under Opus-ready or under the judgment calls above.

## Gotchas found this session
- The first finish-line run had a red first `pytest`, because I had deleted the four new site files to prove the build makes them. All 21 failures were 3.3c site-file tests. The run was repeated in full on unchanged code, and every command exited 0.
- Region names in the data use " - " (a hyphen), not the en dash the ticket's prose shows; `aka` splits on " - ".
- An unattended session cannot answer a subagent's permission prompt: brief review agents to read only.
