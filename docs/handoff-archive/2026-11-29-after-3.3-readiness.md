# HANDOFF — 2026-11-29 — after the 3.3 readiness pass (Fable) — 3.3 is five tickets; 3.3a can start now

## State now
- **Session 3.3 is now 3.3a to 3.3e** in `docs/PHASES.md`, each one ticket to the standard of 3.1c to 3.1e. 3.3a to 3.3d need no terrain. Only 3.3e does, and it also waits for the Bureau's terms.
- **Every expected value was measured in this pass**, from the committed files and from the pipeline's merged functions run once on the raw files. That run's region table, distribution report and both hex hashes matched the committed ones byte for byte. Each site file was mocked from the real data before its shape was ruled.
- **Docs changed:** `docs/PHASES.md` (the five tickets, §2, the carried lines); PLAN §7 and §4.2; DESIGN.md §2.1, §4.1 and §9; four glossary terms; a `DATA_AUDIT.md` field note; ADR-0014's status; `docs/retro.md`.
- **The readiness pass changed no code or data.** After it, on Renzo's yes, one frozen sentence changed: Remote Country's, in `data/frozen/badges.config.json` and in `reports/scoring_calibration.py`, the script that writes that file. Nothing else under `data/frozen/`, `data/curated/`, `scripts/` or `public/` changed. Tests: 295 collected, `pytest` exits 0. `npm run format:check` passes. Branch `p3/3.3-readiness`, from `main` at `a7ee680`. Merged as PR #18. The sentence change is on `p3/3.3-remote-country-sentence`, from `main` at `1f0d36e`. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.2.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` | session 3.2, merged as PR #17 on 2026-11-29; the Remote Country sentence changed on Renzo's yes, 2026-11-29 (it was `0038e2e995391b6eabe60b22454ae1e6d5623961f18cf24991901c96e2035bc3`) |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` | session 3.2, merged as PR #17 on 2026-11-29 |

The grid and the yields config were not touched. The badges config changed in one line, the Remote Country sentence. All three hashes were taken again after the change.

## Next session
- **3.3a** (Opus, effort medium): scoring. It can start now: PR #18 is merged. The sentence change should be merged before 3.3c, which copies the config. Kickoff: `docs/PHASES.md` §1.
- Then **3.3b**, **3.3c** and **3.3d**, in that order, each after the one before is merged.
- **3.1f** (Opus, effort medium) when Renzo's three files are in place. **3.3e** after 3.1f, 3.3d and the Bureau's terms.

## Tier-tagged open items
- **Opus-ready:**
  - 3.3a now. 3.3b, 3.3c and 3.3d as each one before it is merged. 3.3e when its three blockers clear.
  - 3.1f, once the three files are in place.
  - Carried: caching in `ozciv audit`; the place checks exercised only by the real-data audit; the names against the gazetteers; a test pinning `grid.v1.json`'s hash; long functions; input hashes against `manifest.json`.
- **Still-needs-Fable:**
  - 4.2's readiness pass, which must say what the terrain view draws if 3.3e is still blocked.
  - 5.1's readiness pass: how "higher than N% of regions" is worked out, which metrics the panel shows, each wonder's description. The items are under "Carried from the 3.3 readiness pass" in `docs/PHASES.md`.
  - 3.3e, only if 3.1f is built differently from its ticket.
  - Carried: readiness passes for phases 5 and 6; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Renzo-only:**
  1. Review and merge the pull request from `p3/3.3-remote-country-sentence`, before 3.3c.
  2. **Done on your yes of 2026-11-29: the frozen Remote Country sentence.** It printed "0.00 people live on each square kilometre here" for Blue Mountains – South. It now reads "{population|int} people live here: fewer than one for every two square kilometres." The change is one line in the config and one in the script that writes it; the yields config and the golden file came out byte for byte the same. The new hash is in the table above and in ADR-0014. The `dp2` format is still declared and no sentence uses it.
     - Every other sentence reads as meant. One to know about: Tumut – Tumbarumba's reads "100% of it from wind, solar and hydro", and the share is 99.5%.
  3. **Public wording to read on two pull requests.** I wrote it; it is yours to change, and a change is an edit to a CSV and a rebuild.
     - 3.3c, ruling 7: the 97 metric labels, units and periods.
     - 3.3d, ruling 3: each source's title, credit and notes.
     - Not checked in this pass: the periods of the Data by Region measures ("30 June 2025", "Year to June 2025") follow 3.1a's ruling 6 and were not read again from the ABS metadata. The ABS, Geoscience Australia and NEMA credits are each record's own copyright line, not a wording the publisher prescribes.
  4. **Calls in this pass you may want to overrule.** Each is argued in the ticket it sits in.
     - Terrain is its own site file, `terrain.v1.json`, and `map.v1.json` and `yields.v1.json` are new (PLAN §7).
     - A metric's entry lost `direction` and gained `sourceIds`, `table` and `counted`. A badge result gained `variant`.
     - The evaluator scores the region table as written, with ten significant digits, so the golden test runs in `pytest` and in CI.
     - The three universities are marked in a `counted` column, and they get no marker on the map.
     - Nearest wonders are measured along the ellipsoid, not in the map's projection.
     - `aka` is a mechanical rule on SA2 names. 17 regions get no name, and some results are dull.
     - A burnt share is held in thousandths, so 178 hexes with under 0.05% burnt read as 0.
     - ADR-0014 now says `accepted`, on the strength of your merge of PR #17.
  5. **The Bureau's terms** now hold up only 3.3e. When you have read them, the ticket needs three things in a field note in `docs/DATA_AUDIT.md` headed "The Bureau's terms for the Köppen grid": the licence wording, the credit the Bureau asks for, and the address of the page a visitor can open. Tell any session and it will file the note. It is a field note and not a line here because this file is overwritten every session.
  6. Carried from earlier handoffs: three files for 3.1f; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the builders' judgment calls of 3.1b to 3.1e.

## Gate status
The 3.3 readiness pass: **done.** Not a phase gate.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Is 3.3 one session's work | no: five tickets, cut so only the last needs terrain | `docs/PHASES.md`, "Sessions 3.3a to 3.3e" |
| 2 | Every acceptance value measured, with its source | done | scratch scripts on the committed files and on one cached run of the pipeline; the field note of this date in `DATA_AUDIT.md` |
| 3 | The configs alone reproduce the golden file | pass: 5,100 of 5,100 cells | a second evaluator written from the two configs, this session |
| 4 | Every formula run once on the real data | done: quantities, yield breaks, margins (0.000 to 9.147), the twelve spread units (12 of 12 reproduce), sentences for all 340 regions, `aka`, top industries, nearest wonders (1 to 2,128 km), the twelve cities' factors (ADR-0012's, to the decimal), the number format, file sizes | this session |
| 5 | The tickets' own tables read back | pass: the label table expands to the 97 ids in order; the Receipts table covers the 14 manifest sources and three curated lists | a script that parsed `docs/PHASES.md`, this session |
| 6 | Every page a row cites opened with the honest client | 25 pages, all 200; TEQSA's register not requested, read from the saved copy | this session |
| 7 | Ship-loop checklist | all ten boxes for each ticket | `docs/PHASES.md` §2 |
| 8 | An independent read as the builder | done, twice. The first read found one acceptance row that failed on correct output (a figure rounded twice, in seven regions), four rulings with two readings and five checks that could not fail; every one was fixed. The second read, of the fixed text, found them all closed and two smaller slips, also fixed. Its spot checks of over twenty figures all matched | one Opus subagent, this session |
| 9 | After the pass: the Remote Country sentence | changed on Renzo's yes. One line differs in `badges.config.json`; `yields.config.json` and `reports/scoring_calibration.csv` are byte for byte the same; the sentence was filled for all eight Remote Country regions (5 people to 59,399) | `reports/scoring_calibration.py --write` and `git diff`, 2026-11-29 |
| — | `pytest` (295), `format:check` | pass | this session |

**Not checked:**
- No ticket has been built. The mocks in this pass followed the rulings, but they are not `score.py` or `export.py`.
- The two pages for 3.3e's Receipts rows that the honest client can open were opened (ETOPO and the forests dataset, both 200). The Bureau's page was not requested: it refuses the client.
- 3.3e's expected values are the Terrain table that 3.1f will write. They do not exist yet.
- `ozciv audit` was not run in this pass. No code changed, and the cached run matched its committed outputs.
- The label periods against the ABS metadata, as item 3 says.
- `docs/` is in `.prettierignore`, so the format check does not cover these files.

## Gotchas found this session
- `in_capital_city` is a lead column of `reports/region_metrics.csv`, not one of its 93 metrics. The 97 exported ids put it 94th.
- A power station's `attribute_source_date` is a count of milliseconds.
- A scratch script that prints "≥" to Git Bash on Windows dies under cp1252. Prefix the command with `PYTHONUTF8=1`.
- A script can read a ticket's own tables back out of `docs/PHASES.md`. Doing so found two numbers I had quoted without measuring them.
