# HANDOFF — 2026-12-12 — ticket L5 built on `l5-city-hex-tests`; not pushed

## State now

- **`main` is at `2aa09f8`** (pull request 91, merged: Renzo's ruling on L3's test gaps and ticket L5 cut). Each merge to `main` is a production deploy.
- **Ticket L5 is built** on branch `l5-city-hex-tests`, cut from `main`, committed, not pushed, no pull request. It adds four tests: one `describe` at the end of `src/lib/names.test.ts` (rows 1 and 2) and one at the end of `src/lib/topology.test.ts` (rows 3 and 4), whose import from `./data` gains `KIND_COAST_RING` and `type FirstStage`. No site code, data or other file changed, apart from this file, its archive and `docs/retro.md`.
- The tests are the ticket's prototype (`l5-prototype.patch` in the shared notes folder), applied unchanged after checking it line by line against rulings 1 to 7: names word for word, the fixture of ruling 5, the expected values of ruling 2, no write to `siteData()`'s shared object.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l5-cut.md`.

## What was verified (run on 2026-12-12, Windows, Vitest 5.1.2)

- Finish line, every command run: the three nearest files 59 passed; `npx prettier --check` on the two files clean; `npx eslint` on them printed nothing (exit 0); `npm run typecheck` passed; `npm test` 495 passed in 44 files.
- Row 5: `git diff --stat main -- src e2e tests scripts public data` names the two test files only (88 insertions, 1 deletion); `git diff main -- src` has one removed line, the old `./data` import in `topology.test.ts`.
- Faults planted again on the built tests, one at a time, each with the finish line's first command run whole, each file restored with `git restore`:
  - Row 2: `names.ts` line 87 filtering one id (from an env variable) out of every list. 11169 and 188: L5 row 2 red alone (58 passed). 120, 153, 154: L5 row 2 and L3 row 3 red (57 passed).
  - Row 3: the rejected filter in `regionHexes`: rows 3 and 4 red (`[[0], [3]]`), every other test green.
  - Row 4: `buildTopology` filling `regionHexes` from a loop of its own with the rejected filter: row 4 red alone.
  - `git status --short` afterwards showed only the two test files and the untracked root file named below.

## What was not verified

- Row 1's fault (a loop that skips a cell) was not planted; it holds by the literals, as the ticket says.
- `npm run format:check`, `npm run lint` (whole tree), `npm run build`, `npm run test:e2e` and the pipeline's tests were not run: the ticket leaves them to CI. For the pull request body, use the ticket's paragraph "What this finish line leaves out of CONTRIBUTING.md's checks" and leave the template's first box unticked.
- No independent read: the build is the ticket-writer's prototype, checked against the rulings by this session.
- The `review` and `renzo-security` passes of session rule 5 were not run as skills; the change is two test files with no input, network or secret.

## Next session

1. A fresh Fable session checks the build on `l5-city-hex-tests`.
2. On Renzo's word, push the branch and open its pull request; Renzo merges.
3. When Renzo gives the X thread's link and date, record them in `docs/launch/x-thread.md`.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable (proposed, each needs Renzo's word before a ticket is cut):**
  1. CI: cache the Playwright browsers or raise the Site job's 15-minute limit.
  2. A test that exercises the capitals' sort in the Grid row.
  3. A malformed grid metrics file should fail the audit, not crash it.
  4. A Python lint gate.
  5. A test of `kind` put back in `names.ts` or `legendModel.ts` (needs the names and the note run on a made-up grid). L5 does not see it.
  6. `npm run lint` fails in the main checkout on JavaScript inside `.claude/worktrees/dazzling-shamir-be8c00/scripts/.venv/`; ESLint's ignore list does not name `.claude/`. One line of config, so a ticket.
- **Renzo-only:**
  1. The word to push `l5-city-hex-tests` and open its pull request, and the merge.
  2. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Move it or say where it belongs. Untouched.
  3. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove.
  4. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  5. The X thread's link and date.
  6. Stale local branches (listed in the archived hand-off), plus `p6/6.4-l5-ticket` now merged.
  7. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  8. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  9. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  10. Twelve retro entries are "proposed" in `docs/retro.md` (this session's included).
  11. `tavrell-review`: two uncut tickets.
  12. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` and `npm run lint` fail for the two causes above, neither in the repository. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- `buildNameIndex` gives a city's `x` and `top` and no list of hexes: to see whether a hex reached the names, move it and read `top` (L5 ruling 2).
- `siteData()` returns one shared object per test file. A test that needs changed data copies it.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
