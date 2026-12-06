# HANDOFF — 2026-12-07 — after 6.4 was merged: every session of Phase 6 is on `main`

## State now

- **6.4, the launch kit, is merged** (pull request 72; `main` at `3fb563b`). The drafts were merged as Fable checked them (493 checks; no line changed on the pull request). Nothing has been posted.
- **Every session of Phase 6 is merged or done**, and with it every session in `docs/PHASES.md`. The site is live at https://oz-civ.vercel.app. After the merge the host answered 200 for `/`, `/about` and `/r/molonglo`; the merge changed no site file.
- **The launch drafts** are in `docs/launch/`: `x-thread.md` (eight posts, the longest 277 of 280), `linkedin-post.md` (2,395 characters) and `product-profile.md` (ending in a 16-row figure trace). Every figure in them is on the page the trace names, or in `docs/retro.md` or `docs/DATA_AUDIT.md`.
- **Posting is Renzo's.** No session sends anything.
- The hand-off before this one (the build of 6.4 and Fable's check of it) is `docs/handoff-archive/2026-12-06-after-6.4-check.md`.

## What was not verified

- The card X draws for a link, and which copy of a picture LinkedIn uses in a real post. X shows no card in a draft and has no inspector; LinkedIn's Post Inspector drew three of five pictures from a small copy. Both are seen only at the launch post.
- How X and LinkedIn count characters in practice. The drafts' counts follow the ticket's rule (ruling 9).
- Real Safari, an iPad and a trackpad: the engines in every check are Playwright's, and Renzo has none of the three. His phone is checked (6.3 part d).

## Next session

There is no next build session in `docs/PHASES.md`. What follows is Renzo's, in this order:

1. Read the two drafts once more and post them when he chooses.
2. At the launch post, look at the card X draws and the picture LinkedIn uses. If either is wrong, that is a ticket for Fable to cut.
3. The Renzo-only list below.

Later work that needs its own Fable planning session before any build: the playable game (PLAN §2.2), and the refresh when the 2026 Census's first results are out (PLAN §14 names June 2027).

## Tier-tagged open items

- **Still-needs-Fable:** nothing open. A wrong card at the launch post, or a correction sent by a reader, comes here first.
- **Opus-ready:** none cut. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:**
  1. Posting the launch drafts.
  2. The five architecture proposals (`docs/AUDIT.md` §8): approve each or none. Fable's advice: none before the launch; then 3 and 2.
  3. Dependabot alerts are off on the repository (AUDIT C2). Fable's advice: turn them on.
  4. The two old commits that hold the home-network address and the account path (C3). Fable's advice: leave them.
  5. `docs/decisions/0011-data-licence-rule.md` is still "proposed", and its one check of the cyclone data's terms is not made (C4).
  6. `numpy`, `shapely` and `pyproj` are imported and not declared (D4).
  7. `DATA_AUDIT.md`'s empty Grid table (F3): before a post links there. No launch draft does.
  8. `task-progress.md` and two prompt files under `docs/` (F6): keep or delete.
  9. The retro entries marked `proposed` in `docs/retro.md`: approve or drop each. None is committed as a rule until he says so.
  10. The repository's monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.0 Readiness pass | Pass | Pull requests 54 and 55 |
| 6.1a to 6.1d | Pass: merged, each after Fable's check | Pull requests 56, 58, 59, 60 |
| 6.2 End-to-end audit | Pass: every finding ruled | `docs/AUDIT.md`; pull request 61 |
| 6.3 parts a to c, and 6.3a-1 to 6.3a-6 | Pass: merged and checked on the host | Pull requests 62 to 70 |
| 6.3 part d: phone, slow drag, share card, LinkedIn's previews | Pass | `docs/PHASES.md`, "Part d" |
| 6.3 part d: trackpad, iPad, Safari on a Mac | Accepted miss (Renzo, 2026-12-06: he has none of them) | `docs/PHASES.md`, "Part d" |
| 6.3 part d: the X card | Accepted miss (Renzo, 2026-12-06: left for the launch post) | `docs/PHASES.md`, "Part d" |
| 6.3 part d: the screen reader | Not answered; it was offered as optional | `docs/PHASES.md`, "Part d" |
| 6.4 Launch kit | Pass: three files, every figure traced, nothing posted | Pull requests 71 and 72 |

## Gotchas found this session

- A page's first-paint text is not all of its words: a badge's source note, with its period, is in the page's data and shown one tap away. A check that reads only stripped text misses it.
- "Characters" needs its rule beside it each time: X counts a link as 23, LinkedIn counts it in full.
- Python's text mode on this PC writes CRLF; the repository is LF. Use `open(..., newline="")`.
