# HANDOFF — 2026-12-12 — ticket L5 built and checked on `l5-city-hex-tests`; not pushed

## State now

- **`main` is at `2aa09f8`** (pull request 91, merged). Each merge to `main` is a production deploy.
- **Ticket L5 is built (`479800f`) and checked** on branch `l5-city-hex-tests`, cut from `main`. Not pushed, no pull request. It adds four tests: one `describe` at the end of `src/lib/names.test.ts` (rows 1 and 2) and one at the end of `src/lib/topology.test.ts` (rows 3 and 4). No site code or data changed.
- **Fable's check, 2026-12-12: passed.** No fault in the build. One gap in the ticket (below), which is not the builder's. The check is the first independent read of these tests: the build is the ticket-writer's prototype, byte for byte on its changed lines.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l5-built.md`.

## What the check verified (each run by the check session, Windows, Vitest 5.1.2)

- **The diff against the ticket.** Rulings 1 to 7 and rows 1 to 5 hold. `git diff --stat main -- src e2e tests scripts public data` names the two test files only (88 insertions, 1 deletion); the one removed line is the old `./data` import. The six test names are ruling 6's, word for word. Outside `src`, the builder changed `HANDOFF.md`, its archive and `docs/retro.md`, and nothing else.
- **The finish line.** The three nearest files: 59 passed. `npx prettier --check` and `npx eslint` on the two files: clean. `npm run typecheck`: passed. `npm test`: 495 passed in 44 files.
- **Ruling 7's figures**, from a Node script of the check's own that reads the three JSON files and no site code: the twelve counts, 210 hexes in 210 regions (one hex each), Darwin's four ids and coordinates, hex 11169, Sydney's extent and top row. All as the ticket says. The lowest row in the grid is 45, so a hex moved 1,000 rows north is always the city's top.
- **Each test can fail.** Fifteen faults, one at a time, the finish line's first command run whole, the file restored with `git restore`, `git status --short` clean after each:
  - Row 1 (not planted before): the test's own loop skipping cell 188, skipping cell 11715, and never running. Row 1 red alone each time. Row 2 stays green with a short or empty list, so row 1 is what holds the loop, as ruling 3 says.
  - Row 2: one id dropped from every list in `names.ts`, with 12036 (Hobart), 11446 (Wollongong), 11715 (Melbourne) and 188: row 2 red alone. With 120: row 2 and L3's row 3 red. Not named by the ticket: `buildNameIndex` skipping region code 70104: row 2 red, with L3's row 3 and 4.2c's row 1.
  - Row 3: `regionHexes` dropping coast-ring cells only (the smallest of its kind): rows 3 and 4 red, all else green. Not named by the ticket: "has a landmass, or is an inset hex": rows 3 and 4 red. Dropping inset hexes: rows 3 and 4 red, with three earlier tests.
  - Row 4: `buildTopology` filtering the function's lists by `kind`, and the ticket's own loop with the rejected filter: row 4 red alone. Lists in descending order: row 4 and L3's row 2 red.
- **Nothing passes for the wrong reason.** The expected `top` is the same arithmetic as `hexCentre`, so `toBe` is exact. Row 2's loop runs 210 times and row 1 holds that count. A scratch test (written, run, deleted) hashed `siteData()` before and after row 2's 210 builds: unchanged, so the copy shares no written state with the original. `hexes.r` is a plain array.
- **The made-up grid.** `regionHexes` and `buildTopology` read only the fields it holds (read in `topology.ts`; `buildTopology` ran on it in the scratch test without throwing). No land hex has a land neighbour, so no region is looked up by −1. Apart from cell 1, it differs from the committed grid in two ways the code has no rule about: cell 2 is a coast-ring cell that touches no land hex (all 729 committed ones do), and the inset hex touches a coast-ring cell (the four committed ones touch nothing). It never goes through the loader, which would refuse it (no `version`, five per-hex arrays missing); ruling 5 says so.
- **`npm run build` and `npm run test:e2e`**, which the ticket leaves to CI: both run by the check. The build passed (exit 0) and left the tree clean. `npm run test:e2e` on it: 452 passed, 364 skipped, none failed (desktop and phone projects, 2.4 minutes).

## What the check found

- **A gap in the ticket, not a build fault.** With `&& kind[id] !== KIND_SEA_WONDER` added to `regionHexes`' condition, all 59 tests pass. Story 2 says a test of `kind` put back gives a red test; ruling 5's grid has no sea wonder that has a region, so this one does not. The committed grid has two sea wonders, both with region −1. Closing it is one more cell in the fixture, which needs a ruling.
- **Two faults in `names.ts` that stay green, both explained by the data:** keeping only the first hex of each region (every city region has one hex), and a test of `kind` over the function's lists (the ticket puts it out of scope; open item 5 below).
- Row 2 sees a hex lost from a city, not a hex added to one. L3's row 3 holds the twelve `x` and `top` figures against that.

## What was not verified

- The pipeline's tests, whole-tree `npm run format:check` and `npm run lint` were not run (the two known local causes below). CI runs them on the pull request.
- The made-up grid's edge counts were reasoned from the code, not printed.
- The `review` and `renzo-security` skills were not run: two test files, no input, network or secret.

## Next session

1. On Renzo's word, push `l5-city-hex-tests` and open its pull request, with the ticket's paragraph "What this finish line leaves out of CONTRIBUTING.md's checks" in the body (it can now add that the build and the e2e suite were run locally at the check); Renzo merges. Then record L5 as merged in `docs/PHASES.md`.
2. When Renzo gives the X thread's link and date, record them in `docs/launch/x-thread.md`.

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
  7. New from L5's check: a sea wonder that has a region, added to L5's made-up grid, so that a `kind` test that drops sea wonders alone goes red. Could be ruled together with item 5.
- **Renzo-only:**
  1. The word to push `l5-city-hex-tests` and open its pull request, and the merge.
  2. Whether item 7 above is worth a ticket, or is left like L3's gap 3.
  3. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Move it or say where it belongs. Untouched.
  4. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove.
  5. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  6. The X thread's link and date.
  7. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket` now merged.
  8. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  9. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  10. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  11. Thirteen retro entries are "proposed" in `docs/retro.md` (this session's included).
  12. `tavrell-review`: two uncut tickets.
  13. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` and `npm run lint` fail for the two causes above, neither in the repository. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- `buildNameIndex` gives a city's `x` and `top` and no list of hexes: to see whether a hex reached the names, move it and read `top` (L5 ruling 2).
- `siteData()` returns one shared object per test file. A test that needs changed data copies it.
- Every region in a city has exactly one hex, so a fault that loses a region's second hex cannot show on the cities.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
