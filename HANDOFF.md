# HANDOFF — 2026-12-10 — ticket L4 built: the pass mark

## State now

- **`main` is at `591ea67`** (pull request 85, ticket L1, merged and green). The site is live at https://oz-civ.vercel.app; each merge to `main` is a production deploy.
- **This branch, `l4-pass-mark`**, cut from `main` at `591ea67`, holds ticket L4's build in one commit. Not pushed: the push and the pull request wait for Renzo's word.
- New: `scripts/ozciv/passmark.py` (`NAME`, `KEYS`, `input_hashes`, `mark`, `write`, `read`, `check`), `scripts/tests/test_passmark.py` (37 tests), `reports/audit_pass.json` (the first mark, from a real run).
- Changed: `scripts/ozciv/audit.py` (`input_files`; `run` removes the mark first and writes it last), `scripts/ozciv/export.py` (`DEFAULT_PASS_MARK`, `expected_mark`; `build` takes `pass_mark` and checks the mark before `build_from`), this file, `docs/retro.md`.
- `ozciv build` now writes no site file unless the committed mark says passed for the same four tables and nine input files.

## What was verified, and how (this session, 2026-12-10)

- Tests written first. Red on ImportError, then against a stub module whose functions raised: every row-1-to-5 and row-9-to-11 test red, row 5 red for the right reason (`run` raised, the old mark was still there). Then green. Row 6's five were red until row 7's run wrote the mark.
- Finish line, first command (`test_passmark`, `test_export*`, `test_cli`): before the run, 5 failed (row 6) and 173 passed; after it, **178 passed**.
- Short check: `sha256sum` of the nine files printed ruling 7's values, all nine.
- **Row 7** (real files): `ozciv audit` exit 0; `reports/audit_pass.json` equals ruling 7's fourteen values (compared by a script, `True`). `ozciv build` exit 0, wrote the nine site files to `public/data/`. `git status --short` then: the two code files, `passmark.py`, the test file, and `reports/audit_pass.json`. Nothing under `public/data/`, and no other file under `reports/` or `docs/`.
- **Row 8** (real files; not committed):
  - (a) `parramatta-rent` set to 421: `ozciv build --out <scratch>/build_a` exit 1, "build: FAILED the pass mark is for other data (differs in: spot_values): run `ozciv audit` and commit its reports first", then "build: no file written"; `build_a` does not exist. `test_passmark.py`: 1 failed (`test_committed_mark_names_the_seven_committed_files`), 36 passed.
  - (b) `ozciv audit` exit 1. Mark: `passed` false, `spot_values` `1c908df6ffe0aea371a96a3dcb67d9814b39d24da71e62fb913b6d5880318509`, the other twelve equal to ruling 7's. Its log line naming the spot value was cut off by the run script's `tail`. A second run of `audit.run` on the same inputs, with a copy of the 421 spots file and the document and reports sent to scratch (nothing in the repository), returned `passed` False with one failure: "spot value parramatta-rent: ABS page 421, pipeline 420.0 (12504)". That run went through `audit.run`, not `cli.py`.
  - (c) `ozciv build --out <scratch>/build_c` exit 1, "build: FAILED the last `ozciv audit` failed: fix what it reports and run it again", "build: no file written"; `build_c` does not exist. `test_passmark.py`: 1 failed (`test_committed_mark_is_a_pass_with_the_fourteen_keys`), 36 passed.
  - (d) 420 put back, `git diff data/curated/spot_values.csv` empty; `ozciv audit` exit 0; `git status --short` as in row 7; the mark is byte for byte row 7's.
- **Row 6 planted faults**: one character changed in `region_table`, then `terrain`, then `raw_files`. Each time exactly one test failed (the second, third and fourth of ruling 6 respectively), and the mark was put back (`cmp` same).
- Last: `uv run --project scripts pytest scripts/tests`: **657 passed** (620 before + 37 new).
- `ozciv fetch` was not run. Nothing in `data/frozen/` changed. No new dependency.

## What was not verified

- No ruff on this PC, so Python lint and format were not run. CI runs none on the pipeline.
- The Site checks were not run. The ticket leaves them out because no file the Site job reads has changed.
- Not read by a separate reader; Fable checks the build.

## Choices the ticket did not spell out (for Fable's check, not blocking)

1. `passmark` hashes each file through one private helper, `_file_sha256(path)`, which opens the file `rb` and calls `hashlib.file_digest(f, "sha256")`.
2. In `run`, the result is built as `result = AuditResult(...)` before the mark is written, so the mark's `passed` is `result.passed`, and `result` is returned afterwards.
3. `run` removes the old mark with `Path.unlink(missing_ok=True)`, which also covers a reports folder that is not there yet.
4. Row 5's test puts `{}\n` at the old mark's path (the ticket says only "a mark").
5. Row 3's variants and row 2's four unreadable cases are `pytest.mark.parametrize` cases. Row 4 is five test functions sharing one fixture. Ruling 6's five are one function each, as ruled.
6. Docstrings on `passmark.py`, `input_files`, `expected_mark` and `build`.
7. The stub module used to see the tests red was temporary and was replaced by the real one; it was never committed.

## Next session

1. Fable checks this build. Then, on Renzo's word, push `l4-pass-mark` and open the pull request; Renzo merges.
2. After the merge, Fable marks D1 in `docs/AUDIT.md`.
3. Ticket L3's build session, at any time.
4. When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`.
5. When Renzo gives the X thread's link and date, record them in `docs/launch/x-thread.md`.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14). From now on, after any `ozciv fetch` or any edit to one of the seven committed files, run `ozciv audit` (about 8 minutes) and commit its mark.

## Tier-tagged open items

- **Opus-ready:** L3; the "Opus-ready, later" list in `docs/AUDIT.md` §10, less D1.
- **Still-needs-Fable:** check this build, including the seven choices above; after the merge, mark D1 in `docs/AUDIT.md`.
- **Renzo-only:**
  1. The word to push this branch and open its pull request, then the merge.
  2. Sending the email to NCEI (the draft is in the shared notes folder, `two-tickets-handover.md`).
  3. The X thread's link and date.
  4. Stale local branches (sessions are not allowed `git branch -D`): `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, `p6/6.4-two-tickets`, `p6/6.4-l4-ruling`, `p6/6.4-l4-fold`, `l1-audit-grid-row`, and this branch once merged.
  5. A 4.1 GB copy of the raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). It can be deleted.
  6. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  7. The `/handoff` hook measures against the 1M countdown. The fix is in his config under `~/.claude/`.
  8. `tavrell-review`: two uncut tickets, for that project's planning thread.
  9. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

46% of a 400,000 window (`get_usage`, before the long runs).

## Gotchas

- `ozciv build` now refuses to write unless `reports/audit_pass.json` matches the data. A refused build says why and names the differing keys.
- In a background run's log, keep the whole output of `ozciv audit`: its failure lines come before its last lines.
- No ruff installed for `uv run --project scripts`.
- Carried: `npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`. Python output to a file is held until the script ends. The Codex review bot is never re-triggered.
