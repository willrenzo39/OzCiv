# HANDOFF — 2026-12-08 — after the retro rules went into force

## State now

- **Every session of Phase 6 is on `main`** (pull request 73, `a1fa8e6`). The site is live at https://oz-civ.vercel.app. **The LinkedIn post went out on 2026-12-07**, on Renzo's word, from his profile through Chrome; its text and link are in `docs/launch/linkedin-post.md`. The X thread is not posted.
- **All 26 retro rules are in force** (Renzo, 2026-12-07 and 2026-12-08; rules 4 and 9 with a change of wording). They are written into six files under `~/.claude/`, outside this repository. `docs/retro-rules-draft.md` holds each ruling, the file it went to, and where the backups are (`<file>.bak-2026-12-08` beside each file that existed).
- **This branch, `p6/6.4-retro-rules-in-force`, changes two documents**: the draft, with the rulings, and this file. It is committed and not pushed. On Renzo's word, push it and open a pull request; Renzo merges.
- **The LinkedIn post's documents are on `main`** (pull request 76, `7ed9202`).
- **The retro rules' second pass is on `main`** (pull request 75, `9117513`).
- **The loose ends before the launch post are on `main`** (pull request 74, `0bf327e`). They changed documents and the pipeline's dependency list:
  - **ADR 0011 is accepted** (Renzo, 2026-12-07), with IBTrACS as its one named exception. The terms NOAA states are in the record and in `docs/DATA_AUDIT.md`'s field note of that date. The cyclone layer stays.
  - **`DATA_AUDIT.md`'s Grid table has its row**, written by hand from `data/frozen/grid.v1.json` and `reports/grid/28/metrics.json`. A field note keeps the values.
  - **`numpy`, `shapely` and `pyproj` are declared** in `scripts/pyproject.toml` (Renzo approved `numpy`; PLAN §4.4). No locked version changed.
  - **The retro is ruled**: 55 entries approved and 16 dropped, each marked in `docs/retro.md`. The approved ones are gathered into 26 rules in `docs/retro-rules-draft.md` (24 at first; Renzo's changes of 2026-12-07 are applied).
  - **Ticket L1 is cut** in `docs/PHASES.md`: `ozciv audit` writes the Grid row.
- **Done on GitHub and on this PC, outside the branch:** the repository's description is Renzo's wording; Dependabot alerts and security updates are on; 60 local branches whose pull requests were merged are deleted.
- The hand-off before this one is `docs/handoff-archive/2026-12-07-after-6.4-merged.md`. It holds Phase 6's gate table.

## What was not verified

- WMO's list of the conditions countries have set on commercial re-export, and the Bureau of Meteorology's own terms for its cyclone database. Neither was read (the Bureau's site refuses automated requests).
- `ozciv audit` was not run. The Grid row was checked by script against the two files it was copied from.
- No session has run with the edited global files yet. They load at the next session's start, so nothing has shown that the `ship-loop` checklist's new line sends a planning session to `READINESS.md`.
- Carried: the card X draws in a real post; real Safari, an iPad and a trackpad. LinkedIn's card was seen in the live post and is right: the map picture and the page's title.

## Next session

There is no build session to start. This session ended at 47% of its context (a 400K window, read from `get_usage`), just under the hand-off line. Start the next piece of work in a fresh session. In order:

0. Renzo merges this branch's pull request. Then pull `main` and read its CI.
1. The X thread (`docs/launch/x-thread.md`) is not posted, and it is still in the first draft's voice. Renzo found the LinkedIn draft did not sound like him, so ask whether the thread gets the same rewrite before it goes out. After it is posted, look at the card X draws. A wrong one is a ticket for Fable to cut.
2. The two chores in section D of `docs/retro-rules-draft.md` are not started: repairing the `grill-with-docs` skill, and this project's network fixture. Ask Renzo before either. The fixture is a code change and needs its own ticket.
3. Ticket L1, before or with the next data refresh.

Later work that needs its own Fable planning session: the playable game (PLAN §2.2), and the refresh when the 2026 Census's first results are out (PLAN §14 names June 2027).

## Tier-tagged open items

- **Still-needs-Fable:** nothing open.
- **Opus-ready:** ticket L1 (`docs/PHASES.md`, "Later ticket L1"). The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged; so is the fixture that blocks the network in tests (rule 24 of the draft), approved to be built after the launch.
- **Renzo-only:**
  1. Posting the X thread, or telling a session to.
  2. Before any paid version: NCEI's answer on commercial use of IBTrACS, in writing (ADR 0011).
  3. Section D of `docs/retro-rules-draft.md`: whether and when each of the two chores is done.
  4. The five architecture proposals (`docs/AUDIT.md` §8): approve each or none. Fable's advice: none before the launch; then 3 and 2.
  5. The two old commits that hold the home-network address and the account path (AUDIT C3). Fable's advice: leave them.
  6. `task-progress.md` and two prompt files under `docs/` (AUDIT F6): keep or delete.
  7. Stale local branches are left for Renzo to delete (the two below, the branches of pull requests 75 and 76, and this one once it is merged), because `git branch -D` is denied to a session on this PC: `p3/3.3-remote-country-sentence` (its tip is the head of merged pull request 19; its old worktree is removed) and `p3/3.3d-receipts` (one commit past pull request 23's head; the same work merged as pull request 24). A reminder is set for Friday 11 December 2026.
  8. The repository's monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gate status

Phase 6's gate is in the archived hand-off named above; nothing in it changed. This session's own checks:

| Check | Result | Evidence |
| --- | --- | --- |
| A ruling on every rule in the draft | Pass: 26 inserted, 26 counted | the insert script's own assert, then `grep -c` |
| Each global file against its backup | Pass: only the approved lines differ | `diff` of each file with its `.bak-2026-12-08` copy |
| `READINESS.md` holds the 16 rules meant for it | Pass: 16 lines | `grep -c` |
| Formatting | Pass | `npm run format:check` |

## Gotchas found this session

- `ozciv audit` rebuilds everything between `DATA_AUDIT.md`'s AUTO markers. A row written there by hand lasts until the next run; put what must last in a field note.
- A branch that was squash-merged cannot be deleted with `git branch -d`. The safe test is that its tip equals the head of its merged pull request.
- "No licence, citation requested" was a reading of a metadata record. The product page had a terms paragraph beside it.
- A session started from another session begins well into its window: this one read 34% used (of 400K) before its first edit, most of it the app's tools, connectors and the brief.
- In the desktop app, read the context figure from `get_usage` or the Context panel. The token countdown ran down from 1M while this session's window was 400K, and the session was compacted at 92% before it noticed.
