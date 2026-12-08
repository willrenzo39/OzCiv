# HANDOFF — 2026-12-09 — ticket L2 built and checked, its pull request open, CI on Linux not yet recorded

## State now

- **Ticket L2 is built** on the branch `l2-tests-no-network`, cut from `main` at `eadf0c7`. Two new files: `scripts/tests/conftest.py` (one session-scoped autouse fixture, `no_network`, replacing `socket.socket.connect`, `connect_ex` and `socket.getaddrinfo` with `pytest.fail`) and `scripts/tests/test_no_network.py` (acceptance rows 1 to 5). No earlier test and nothing under `scripts/ozciv/` changed.
- **Fable checked the build on 2026-12-09** (Windows): rows 1 to 7 pass, each run again, and nothing went back to the builder. Renzo gave the word to push the same day ("Yes, push it"), for one push and the pull request. The merge is Renzo's.
- **Row 7's message**, measured by hand on 2026-12-08: `a test reached the network: getaddrinfo 'www.abs.gov.au'`. The run's temporary folder held no file; line 53 of `test_cli.py` was put back and `git diff` of it is empty.
- **Not recorded here:** CI's result on the pull request (Linux). The ticket asks for it before calling L2 done, and this file was committed before the push. Read it on the pull request.

- **Every session of Phase 6 is on `main`** (pull request 73, `a1fa8e6`). The site is live at https://oz-civ.vercel.app. **The LinkedIn post went out on 2026-12-07**, on Renzo's word, from his profile through Chrome; its text and link are in `docs/launch/linkedin-post.md`. The X thread is not posted.
- **All 26 retro rules are in force** (Renzo, 2026-12-07 and 2026-12-08; rules 4 and 9 with a change of wording). They are written into six files under `~/.claude/`, outside this repository. `docs/retro-rules-draft.md` holds each ruling, the file it went to, and where the backups are (`<file>.bak-2026-12-08` beside each file that existed).
- **The rulings are on `main`** (pull request 77, `a8a9366`).
- **Section D's two chores were started on Renzo's word of 2026-12-08**, in the session that put the rules into force (it could not start a new one: a session started by another session cannot, while Renzo is on Remote Control).
  - **Ticket L2 is cut** in `docs/PHASES.md`, "Later ticket L2": one session-wide fixture in `scripts/tests/conftest.py` that fails any test that reaches the network. It is built since (the first line above).
  - **The skill repair is written**, on Renzo's yes of 2026-12-08. `grill-me` was broken the same way as `grill-with-docs`: both called `grilling`, which was archived on 2026-08-23. Now `grill-me` holds the interview, `grill-with-docs` calls `grill-me` and uses the project's own glossary and decision folder. Four files changed under `~/.claude/skills/`, each with a `.bak-2026-12-08` copy beside it. The change as approved is in the shared notes folder, `grill-skills-proposal.md` (the folder is `%APPDATA%\Claude\side-session-notes\local_8e27c7c5-9d3e-4776-8c1a-77269ad5f3e4`).
- **Section D's branch is on `main`** (pull request 78, `eadf0c7`). It changed three documents: `docs/PHASES.md` (ticket L2 and its row), the draft's section D, and this file.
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
- Ticket L2's build has run on this PC only (Windows): the build session's runs and Fable's check. Its result on Linux is CI's, on the pull request, and is not recorded in this file. That the tests were red before `conftest.py` existed is the build session's word: one commit holds both.
- The skill repair has not been seen loaded. This session loaded both skills after the edit and was served the old text, which it had read at its start. On disk, the edits match the approved text, neither skill calls `grilling`, and everything they name exists.
- Carried: the card X draws in a real post; real Safari, an iPad and a trackpad. LinkedIn's card was seen in the live post and is right: the map picture and the page's title.

## Next session

In order:

0. Load `grill-me` and `grill-with-docs` once each and confirm the new text is what is served: `grill-me` opens with "Interview the user relentlessly", and `grill-with-docs` says to call `grill-me`. Record the result in section D of the draft and here. Do not start an interview.
1. Read CI ("Pipeline" and "Site") on ticket L2's pull request. Green: the merge is Renzo's. Red on Linux only: name the test and its message here as still-needs-Fable; do not add a way out of the fixture.
2. After the merge, mark L2 merged in `docs/PHASES.md` (its heading and its row in the table), on the next branch.
3. The X thread (`docs/launch/x-thread.md`) is not posted, and it is still in the first draft's voice. Renzo found the LinkedIn draft did not sound like him, so ask whether the thread gets the same rewrite before it goes out. After it is posted, look at the card X draws. A wrong one is a ticket for Fable to cut.
4. Ticket L1, before or with the next data refresh.

Later work that needs its own Fable planning session: the playable game (PLAN §2.2), and the refresh when the 2026 Census's first results are out (PLAN §14 names June 2027).

## Tier-tagged open items

- **Still-needs-Fable:** nothing open.
- **Opus-ready:** ticket L1 (`docs/PHASES.md`, "Later ticket L1"). After the push: read CI on L2's pull request and record it here. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:**
  1. Posting the X thread, or telling a session to.
  2. Before any paid version: NCEI's answer on commercial use of IBTrACS, in writing (ADR 0011).
  3. Merging ticket L2's pull request, once its CI is green.
  4. The five architecture proposals (`docs/AUDIT.md` §8): approve each or none. Fable's advice: none before the launch; then 3 and 2.
  5. The two old commits that hold the home-network address and the account path (AUDIT C3). Fable's advice: leave them.
  6. `task-progress.md` and two prompt files under `docs/` (AUDIT F6): keep or delete.
  7. Stale local branches are left for Renzo to delete (the two below, the branches of pull requests 75, 76 and 77, and this one once it is merged), because `git branch -D` is denied to a session on this PC: `p3/3.3-remote-country-sentence` (its tip is the head of merged pull request 19; its old worktree is removed) and `p3/3.3d-receipts` (one commit past pull request 23's head; the same work merged as pull request 24). A reminder is set for Friday 11 December 2026.
  8. The repository's monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Ticket L2's checks (2026-12-08, Windows)

| Row | Result | Evidence |
| --- | --- | --- |
| Red before the code | 5 failed in 7.8 s, none by downloading | `test_no_network.py` with no `conftest.py` |
| 1 to 5 | Pass | `uv run --project scripts pytest scripts/tests/test_no_network.py` |
| Each row fails on its named fault | Pass: no autouse → 5 fail; no `connect_ex` → row 2; no `getaddrinfo` → rows 3, 4 (`httpx.ConnectError`); `RuntimeError` → 5 fail; function scope → row 5 | temporary edits of `conftest.py`, restored (`cmp` equal) |
| 6 | Pass: 604 passed; `git status` shows two new files only | `--ignore=scripts/tests/test_no_network.py` |
| 7 | Pass: message above, no file written | by hand, not committed |
| Finish line | 41 passed (three files); 609 passed (whole suite); format check below | the ticket's commands |
| Fable's check, 2026-12-09 | Pass: every row above run again with the same results (the red run took 11.3 s); row 7's message the same; 16 attack tests | the faults in scratch copies outside the repo; the tree clean afterwards |
| CI on Linux | Not recorded here | on the pull request |

## Gate status

Phase 6's gate is in the archived hand-off named above; nothing in it changed. This session's own checks:

| Check | Result | Evidence |
| --- | --- | --- |
| The pipeline's tests as they are | Pass: 604 passed, 25 files | `uv run --project scripts pytest scripts/tests` |
| No test opens a connection today | Pass: 0 calls seen | a probe plugin, outside the repo, recording `connect`, `connect_ex` and `getaddrinfo` |
| Ticket L2's design, as a prototype outside the repo | Pass: its five tests pass with it and fail without it; one fails at function scope; all 604 earlier tests pass under it | the prototype's runs; the three messages in the ticket were printed by it |
| Session 1.2's incident under the prototype | Stopped at `getaddrinfo 'www.abs.gov.au'`; no file written | a scratch test running `fetch` with the real registry |
| The skill repair against its backups | Pass: only the approved lines differ; `grill-me`'s body equals the archived `grilling` body | `diff` of each file with its `.bak-2026-12-08` copy |
| The edited skills, loaded | Not shown: the old text was served | the Skill tool, once for each |
| Formatting | Pass | `npm run format:check` |

## Gotchas found this session

- `ozciv audit` rebuilds everything between `DATA_AUDIT.md`'s AUTO markers. A row written there by hand lasts until the next run; put what must last in a field note.
- A branch that was squash-merged cannot be deleted with `git branch -d`. The safe test is that its tip equals the head of its merged pull request.
- "No licence, citation requested" was a reading of a metadata record. The product page had a terms paragraph beside it.
- A skill that only other skills call looks "never invoked" to a clean-up that counts calls by name. Archiving `grilling` that way broke `grill-me` and `grill-with-docs` for three months. Before archiving a skill, grep the other skills for its name.
- `socket.create_connection` calls `getaddrinfo` before `connect`, even for a numeric address. A test of `connect` itself has to call it on a socket directly.
- Under `no_network`, a test that starts an asyncio event loop fails on Windows with `connect ('127.0.0.1', <port>)` and passes on Linux: Python on Windows builds `socket.socketpair()` from a local `connect`. No test does this today; one that needs it gets a ruling (ticket L2, ruling 4).
- `no_network` does not see `socket.gethostbyname`, UDP `sendto`, `_socket.socket` used directly, a child process, or a call made when a test module is imported. `socket.getaddrinfo(host=...)` by keyword is stopped, but with an `IndexError` that names no host.
- An edit to a skill does not reach the session that made it: the Skill tool serves what the session read at its start. Check a skill edit from a fresh session.
- A session started from another session cannot start a session while Renzo is on Remote Control. It can write the brief into the shared notes folder for a session he opens.
- A session started from another session begins well into its window: this one read 34% used (of 400K) before its first edit, most of it the app's tools, connectors and the brief.
- In the desktop app, read the context figure from `get_usage` or the Context panel. The token countdown ran down from 1M while this session's window was 400K, and the session was compacted at 92% before it noticed.
