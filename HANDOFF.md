# HANDOFF — 2026-12-09 — tickets L3 and L4 cut; the NCEI email drafted

## State now

- **`main` is at `11fea65`** (pull request 81, Renzo's rulings of 2026-12-09). The site is live at https://oz-civ.vercel.app. Every session of Phase 6 and ticket L2 are merged. Each merge to `main` is a production deploy.
- **This branch, `p6/6.4-two-tickets`**, is documents only. It is this branch's pull request, number 82; the merge is Renzo's. It changes `docs/PHASES.md` (tickets L3 and L4, a note on what CI holds them to, two table rows, L1's "Blocked by"), `docs/AUDIT.md` (§8, rows D1 and E3, §10), `docs/GLOSSARY.md` ("Pass mark"), `docs/retro-rules-draft.md` (section D), `docs/retro.md` and this file.
- **Ticket L3 is cut** ("Later ticket L3"): the hexes of each region from one function in `topology.ts`. Blocked by nothing.
- **Ticket L4 is cut** ("Later ticket L4"): a failed `ozciv audit` stops `ozciv build`, through a pass mark, `reports/audit_pass.json`. Blocked by L1 merged.
- **The order of the three open tickets:** L1, then L4. L3 at any time. Reasons: L1 and L4 both edit `scripts/ozciv/audit.py`; and L4's finish line runs `ozciv audit` for real, which removes the hand-written Grid row until L1 is in (measured: see below).
- **The email to NCEI is drafted**, in the planning session's report to Renzo, not in the repository. Nothing was sent.
- **Both launch posts are out.** LinkedIn on 2026-12-07 (`docs/launch/linkedin-post.md`). The X thread is posted, by Renzo's word of 2026-12-09; its link, date and text as posted are not recorded.
- The hand-off before this one is in the history of this file at `11fea65`. It holds Renzo's four rulings of 2026-12-09, which are also in `docs/AUDIT.md` §8 and §9.

## What the two tickets rest on

Measured on 2026-12-09 on `main` at `11fea65`. The scripts are in the session's scratchpad, outside the repository, and are not kept.

- **L3.** Of the 12,064 cells in `public/data/hexes.v1.json`, 11,329 land hexes and 4 inset hexes have a region; 729 coast-ring cells and 2 sea wonders have none. So the two filters of finding E3 give the same 340 lists today, and PLAN §7 says they must. The ticket rules one filter, a cell that has a region. No product decision was needed.
- **L4.** D1 is in the code as the audit described it: `audit.run` writes its reports whatever it found, and `build_from` checks the region table alone. The design is Fable's; it needed no product decision.
- **A real audit run, output sent to a temporary folder** (about 8 minutes): the region table and the distribution report came out byte for byte as committed, and the three hashes in `docs/DATA_AUDIT.md` came out the same. In the generated section the run removed three lines and changed no other: the Grid row and the line under it, which were written by hand. That is ticket L1's premise, seen.
- **The same run passed** (the reconciliation passed, no check failed), and the build's inputs (`export.load`, about 7 minutes) hash to the same four values the audit checked. So the mark a passing audit writes is the mark the build expects. The figures are under "Measured" in ticket L4.

## What was not verified

- **Ticket L4 was written past the hand-off line** (see "Context"). No independent read as the builder was made of L3 or L4. L4 says so in its readiness line.
- That today's `ozciv build` gives the committed site files byte for byte. L4's row 7 expects it; the audit of 2026-12-06 measured it, before 6.3a-3 changed the data.
- The card X drew for the thread, and the thread's text as posted.
- `grill-me` and `grill-with-docs` are served with the repaired text (checked this session, recorded in `docs/retro-rules-draft.md` section D). Neither has run a whole interview since the repair.
- Carried: whether a cloud thread in `tavrell-review` loads the root `CLAUDE.md`; WMO's list of countries' conditions on commercial re-export; the Bureau of Meteorology's terms for its cyclone database.

## Next session

In order:

1. If pull request 82 is not merged yet, it waits for Renzo.
2. A fresh planning session settles ticket L4's open ruling, written under its readiness line: the mark's four hashes do not cover what the audit alone reads (the review of pull request 82 found it). Then it reads L4 once as the builder would, starting with row 4 (the three stand-ins) and row 8 (does a failed spot value change any committed file?). L4 is not Opus-ready until both are done.
3. Ticket L1's build session (Opus), on Renzo's word. Then L4's, after L1 is merged. L3's at any time; it can run beside either.
4. When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`, and the address it went to.
5. When Renzo gives the X thread's link and date, record the thread as posted in `docs/launch/x-thread.md`, the way `linkedin-post.md` records the LinkedIn post. Looking at the card X drew needs a browser, and is done only if his own message asks for one. A wrong card is a ticket for Fable to cut.

Later work that needs its own Fable planning session: the playable game (PLAN §2.2), which also rules on proposals 1, 2 and 4; and the refresh when the 2026 Census's first results are out (PLAN §14 names June 2027).

## Tier-tagged open items

- **Opus-ready:** L1 and L3. The "Opus-ready, later" list in `docs/AUDIT.md` §10, less D1.
- **Still-needs-Fable:** L4's open ruling and one read of L4 as the builder (step 2). After both, L4 is Opus-ready once L1 is merged.
- **Renzo-only:**
  1. The merge of pull request 82.
  2. Sending the email to NCEI. The address: NOAA's product page for IBTrACS names no email; its "Email by topic" link, and the dataset's own metadata record ("Dataset Point of Contact"), both give `ncei.orders@noaa.gov`.
  3. The X thread's link and date.
  4. Stale local branches, left for him because `git branch -D` is denied to a session on this PC: `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, and this branch once it is merged.
  5. The two old commits that hold the home-network address and the account path (AUDIT C3). Fable's advice: leave them.
  6. The `/handoff` hook, which measures against the 1M countdown: his configuration, under `~/.claude/`.
  7. In `tavrell-review`, two tickets are not cut (one shared network fixture for the four browser checks; runs in WebKit and Firefox). That project's own planning thread cuts them, on his word.
  8. The repository's monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

This session read 82% of its context used (328,036 of a 400,000 window, from `get_usage`) at its first reading, which it took only after ticket L3 was written. It was past the 50% line by then and did not know it. Ticket L4 and this file were written after that reading. `/handoff` was not tried; this file was written by hand.

## Gotchas found this session

- **`npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`** (`.prettierignore`). A finish line that names it "for this file and `HANDOFF.md`", as ticket L2's did, checks nothing there. It passes on this branch because it has nothing to read.
- **Do not run `ozciv audit` in the repository before L1 is merged** unless the Grid row is put back by hand: the run removes it. `audit.run` takes `doc_path` and `reports_dir`, so a measuring run can write to a temporary folder.
- One `ozciv audit` takes about 8 minutes on this PC, and prints nothing until it ends.
- Reading three long files and four modules for two tickets filled the window to 82% before any ticket was written. Read the gauge after the reading, before the writing.
- Carried: a session started from another session cannot start a session while Renzo is on Remote Control. An approval passed to another session is quoted word for word, with the question it answered. The Codex review bot is never re-triggered.
