# HANDOFF — 2026-11-29 — after session 3.3d (Opus) — Receipts built; 3.3e and 3.1f still blocked on Renzo

## State now

- **Session 3.3d is built** on branch `p3/3.3d-receipts`, from `main` at `9e7231f` (PR #22). One commit, not pushed; no pull request.
- **`ozciv build`** now writes eight site files: the seven of 3.3b and 3.3c, byte for byte unchanged, plus `sources.v1.json`. As before, it makes every document and runs every check before it writes the first file. On any failure it writes no file and exits 1.
- **`data/curated/receipts.csv`** (new): the 17 rows of ruling 3. A script parsed both tables of ruling 3 straight from `docs/PHASES.md` and found 0 differences in `title`, `url`, `notes`, `credit`, and the curated rows' `publisher`, `licence` and `period`.
- **`scripts/ozciv/export.py`** gains `read_receipts`, `station_dates`, `check_receipts` (ruling 5's three stops), `_dataset_fields` and `sources_doc`, plus `_failure`. `documents` and `build_from` take `manifest_path` and `receipts_path`. `build` passes `raw_dir / "manifest.json"`. `SITE_FILES` lists eight files.
- **Schema**: `scripts/ozciv/schemas/sources.v1.schema.json`, draft 2020-12, with `additionalProperties: false` on every object.
- **Site file** (committed):

  | File                           | Bytes  | gzip -9 | sha256                                                             |
  | ------------------------------ | ------ | ------- | ------------------------------------------------------------------ |
  | `public/data/sources.v1.json`  | 17,792 | 5,329   | `301fc9ca10cd4990e2327537cb9cb07c9a55f098af9477c65225303eb84cf7bf` |

  Ruling 6: 5,329 is under 8,000 (measured "about 5,000" on the mock). All of `public/data/` is 234,580 gzipped, under 300,000 (measured "about 229,000" before this file; 229,251 + 5,329 = 234,580). The session's build wrote 17,678 bytes (`30be3141…`); the file changed on 2026-11-30 when the universities row took TEQSA's name (below).

- **Changed after the session, on Renzo's yes (2026-11-30, Fable):** the `b3-universities` row now credits TEQSA's National Register and gives its licence as "Register: CC BY 3.0 AU (TEQSA). Coordinates: CC0 (Wikidata)". Ruling 3 in `docs/PHASES.md`, `receipts.csv`, two tests in `test_site_files.py` and `sources.v1.json` changed with it; the other seven site files did not. `README.md` gained a licence notice: the figures are based on the publishers' datasets and changed from them, no publisher endorses OzCiv, and each licence is linked with its disclaimer of warranties.

- **Tests**: 522 pass, up from 479. New: `scripts/tests/test_export_sources.py` (made-up inputs) and the 3.3d rows in `test_site_files.py`.
- The previous handoff is `docs/handoff-archive/2026-11-29-after-3.3c.md`.

## Frozen artifacts

| File                             | Hash (sha256)                                                      | Frozen in                                                                                   |
| -------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `data/frozen/grid.v1.json`       | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28                                                                     |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` | session 3.2 (PR #17); the Remote Country sentence changed on Renzo's yes (PR #19), 2026-11-29 |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` | session 3.2 (PR #17), 2026-11-29                                                            |

None was touched. `sha256sum` was run after the finish line over these, the golden file, `reports/region_metrics.csv`, `data/raw/manifest.json` and the seven earlier site files: all unchanged.

## Next session

- **Nothing in phase 3 can start without Renzo.** **3.1f** waits for Renzo's three terrain files (two Köppen grids and the unpacked forest raster). **3.3e** waits for 3.1f and this branch merged. Its third blocker is cleared: Renzo read the Bureau's terms on 2026-11-30 (CC BY 4.0 on the Köppen page), and the field note "The Bureau's terms for the Köppen grid" is in `docs/DATA_AUDIT.md`. 3.1f reads the two grids' own headers; if one states different terms, stop before 3.3e.
- What can start: Renzo's review and merge of this branch. Session 4.2 needs 3.3a to 3.3d, so after this merge it is blocked only by its own readiness pass (still-needs-Fable, below).

## Tier-tagged open items

- **Opus-ready:**
  - 3.1f once its files are in place; 3.3e when its three blockers clear.
  - From this session's export review, not done: the eight files are not written atomically. A failed write (a file locked on Windows, a full disk) now returns a clean failure saying the folder may be mixed, but files written before it stay new. Writing to temp files and renaming at the end would fix it. `_dataset_fields` takes the file name after the last `/`; the manifest uses `/` today, so a backslash path would give a wrong name. `station_dates` casts to int64, so a fractional millisecond would be cut (the field is an integer today).
  - Carried: caching in `ozciv audit` and `ozciv build`; the place checks exercised only by the real-data audit; the names against the gazetteers; a test pinning `grid.v1.json`'s hash; long functions; input hashes against `manifest.json`; `ruff`; the 3.3c review items (a unit test of `regions_doc` and `national_doc`; `sa2_rows`'s bare `IndexError`; `pd.to_datetime` inferring the B7 format; error messages that name `metric_labels.csv` for any labels path).
- **Still-needs-Fable:** new on 2026-11-30: 5.2's readiness pass must make Receipts and `/about` link each licence and carry the README's licence notice (Renzo-only item 4). Carried: 4.2's readiness pass (what the terrain view draws if 3.3e is still blocked); 5.1's; phases 5 and 6; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Renzo-only:**
  1. Review and merge the pull request for `p3/3.3d-receipts` when you want it pushed. **Read the titles, credits and notes** in `data/curated/receipts.csv` (or `public/data/sources.v1.json`): public wording, and the credits are what each publisher's licence asks for. They are transcribed exactly from ruling 3 (0 differences by script); I found none I think wrong.
  2. **Judgment calls in this session you may want to overrule:**
     - Ruling 6's 8,000-byte limit is read as **gzip -9** bytes, because it cites 3.3b's ruling 8, which defines a size that way. Raw, the file is 17,792 bytes and would fail. The "measured about 5,000" matches gzip.
     - The schema goes beyond "every property required except `rows`": a `curated` row must have `rows`, `method` `curated` and no files; a `dataset` row must not have `rows` and its `method` is `script` or `manual`. Also an id pattern, `https://` urls, an ISO `retrieved`, a 64-hex `sha256`.
     - `read_receipts` refuses a dataset row whose `publisher`, `licence` or `period` is filled (ruling 3 says they are for the curated lists only), and a repeated id.
     - The manifest is read from `raw_dir / "manifest.json"` in `ozciv build` (the committed `data/raw/manifest.json` by default).
     - A curated row's `rows` counts every row of its CSV: 44 universities, including the three not counted as a campus (acceptance 6).
     - `build` now returns a clean failure when a raw file cannot be read, and a `KeyError` is reported as "missing key …" (review fixes; before, both were tracebacks).
  3. **Three files** hold up 3.1f. The Bureau's terms no longer hold up 3.3e (field note of 2026-11-30).
  4. **Two licence items found on 2026-11-30, both decided by Renzo that day** (Fable checked each credit against its publisher's page; field notes of that date):
     - TEQSA's site is CC BY 3.0 Australia and asks to be named as author. Done: the `b3-universities` row names TEQSA in its credit and licence.
     - The credits match what each publisher asks, but three Creative Commons conditions were met nowhere in the public repo: a link to each licence, a statement that the figures are changed from the publishers' own, and a reference to the disclaimer of warranties (Geoscience Australia asks for all three by name). Done for the repo: the notice in `README.md`. **Still open, for 5.2's readiness pass (still-needs-Fable):** Receipts and `/about` must carry the same notice and link each licence, because `sources.v1.json` holds a licence's name and no address.
  5. Carried from earlier handoffs: salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the builders' judgment calls of 3.1b to 3.1e, 3.3b and 3.3c.

## Gate status

Session 3.3d: **done.** Not a phase gate.

| #   | Check                       | Result                                                                                                                                                                  | Evidence                                    |
| --- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 1   | Every source has a row      | pass: 17 rows, 14 `dataset`, 3 `curated`; the 14 ids equal the manifest's                                                                                              | `test_3_3d_1_*`                             |
| 2   | The files are the manifest's | pass: 24 files, `a3-mesh-blocks` 8; every `bytes`, `sha256` and `url` equal                                                                                            | `test_3_3d_2_*`                             |
| 3   | Licences                    | pass: equal to the manifest; CC BY 4.0 ×11, CC BY 2.5 AU (b7), CC BY 3.0 AU (b8), b6 starts "Citation requested"                                                       | `test_3_3d_3_*`                             |
| 4   | The credits                 | pass: all ten B8 providers; both B6 DOIs; every row has a credit; the ©, en dashes, 20°S and straight quotes pinned                                                    | `test_3_3d_4_*`                             |
| 5   | The power stations' dates   | pass: "Station records are dated from June 2004 to March 2026."                                                                                                        | `test_3_3d_5_*`; unit test on milliseconds  |
| 6   | Curated lists               | pass: rows 44 / 23 / 40, `retrieved` 2026-11-29, no files                                                                                                               | `test_3_3d_6_*`                             |
| 7   | Metrics point at real rows  | pass                                                                                                                                                                    | `test_3_3d_7_*`                             |
| 8   | The three stops can fail    | pass: a manifest source with no row, a dataset row with no entry, an unknown metric source id; a `b9-` source is skipped                                                | `test_export_sources.py`                    |
| 9   | Schema, size, rebuild       | pass: validates; an extra key, a missing `credit`, a bad `method` (and `kind`, `rows`, files) fail; 5,329 < 8,000 and 234,580 < 300,000; the second build changed no byte | `test_3_3d_9_*`; finish line `git diff` exit 0 |

**Not checked:**

- `verification-discipline`, `review` and the `renzo-security` pass were applied **inline**, not invoked as skills (effort-low unattended session). The review was one read-only subagent (Read, Grep, Glob only) over `export.py`, the six schemas, `cli.py` and `receipts.csv`, before the finish line. Fixed from it: `TypeError` caught, `KeyError` named, `load` failures caught in `build`, the write loop's failure reported, `rows`/`kind` tied in the schema, dataset rows with a licence refused. Left: the items under Opus-ready.
- Security, inline: no network call (the build reads the committed manifest and parses local files only; no URL in the ticket was opened), no new dependency, no deserialisation of outside data, no secrets. Strings from `receipts.csv` reach the public JSON, so the site must escape them when it renders them (React does).
- I did not open any page the rows link to; the readiness pass checked them on 2026-11-29.

## Gotchas found this session

- Shell heredocs turn `\n` inside a Python string into a real newline; write test files with the Write or Edit tool.
- 3.3d ruling 6's "8,000 bytes" is gzip -9 bytes by 3.3b ruling 8; the raw file is 17,792.
