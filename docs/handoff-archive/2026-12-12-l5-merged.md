# HANDOFF — 2026-12-12 — ticket L5 merged and live; no ticket in flight

## State now

- **`main` is at `497b220`** (pull request 93, ticket L5, merged 2026-12-12). CI passed on `main` at that commit (`gh run list`, read 2026-12-12). The planning session reports that the Vercel deploy succeeded and that https://oz-civ.vercel.app returns 200; this session did not check either. Each merge to `main` is a production deploy.
- **Ticket L5 is done.** It added four tests: one `describe` at the end of `src/lib/names.test.ts` (rows 1 and 2) and one at the end of `src/lib/topology.test.ts` (rows 3 and 4). No site code or data changed. `git diff --stat l5-city-hex-tests main` names only `docs/launch/x-thread.md` (pull request 92), so the branch's work is all in `main`.
- **The X thread's link and date are recorded** in `docs/launch/x-thread.md` (pull request 92, `c973f82`): posted 2026-12-08, Brisbane time.
- **This branch, `p6/6.4-l5-merged`**, records the merge: documents only, cut from `main`. Not pushed, no pull request.
- No ticket is built or in flight. The hand-off before this one, with the full record of Fable's check of L5, is `docs/handoff-archive/2026-12-12-l5-checked.md`.

## What Fable's check of L5 found (2026-12-12; the full record is in the archive)

- **Passed, no fault in the build.** The diff against rulings 1 to 7; the finish line run again (59 and 495 unit tests); `npm run build` and 452 e2e tests; fifteen planted faults, each restored; ruling 7's figures printed again from the JSON.
- **A gap in the ticket.** With `&& kind[id] !== KIND_SEA_WONDER` added to `regionHexes`' condition, all 59 tests pass. Story 2 says a test of `kind` put back gives a red test; ruling 5's grid has no sea wonder that has a region. The committed grid has two sea wonders, both with region −1. Closing it is one more cell in the fixture, which needs a ruling (open item 7 below).
- **Two faults in `names.ts` stay green, both explained by the data:** keeping only the first hex of each region (every city region has one hex), and a test of `kind` over the function's lists (out of L5's scope; open item 5 below).
- Row 2 sees a hex lost from a city, not a hex added to one. L3's row 3 holds the twelve `x` and `top` figures against that.
- "What the rows cannot see", under "Later ticket L5" in `docs/PHASES.md`, says the same.

## What this session did not verify

- The Vercel deploy and the live site's response: the planning session's report, not checked here.
- Nothing was run but `npx prettier --check` on the changed documents: this branch changes no code.

## Next session

1. On Renzo's word, push `p6/6.4-l5-merged` and open its pull request (documents only); Renzo merges.
2. Nothing else is queued. A ticket for any still-needs-Fable item below needs Renzo's word first.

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
  7. From L5's check: a sea wonder that has a region, added to L5's made-up grid, so that a `kind` test that drops sea wonders alone goes red. Could be ruled together with item 5.
- **Renzo-only:**
  1. The word to push `p6/6.4-l5-merged` and open its pull request, and the merge.
  2. Whether item 7 above is worth a ticket, or is left like L3's gap 3.
  3. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Move it or say where it belongs. Untouched.
  4. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove.
  5. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  6. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket` and `l5-city-hex-tests`, both now merged.
  7. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  8. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  9. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  10. Thirteen retro entries are "proposed" in `docs/retro.md`.
  11. `tavrell-review`: two uncut tickets.
  12. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` and `npm run lint` fail for the two causes above, neither in the repository. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- `buildNameIndex` gives a city's `x` and `top` and no list of hexes: to see whether a hex reached the names, move it and read `top` (L5 ruling 2).
- `siteData()` returns one shared object per test file. A test that needs changed data copies it.
- Every region in a city has exactly one hex, so a fault that loses a region's second hex cannot show on the cities.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
