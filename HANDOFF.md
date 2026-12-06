# HANDOFF — 2026-12-06 — after 6.4, the launch kit, was built

## State now

- **6.4 is built** on `p6/6.4-launch-kit`, cut from `main` at `9fe18da`. Not pushed; no pull request. Nothing was posted, and no browser, X or LinkedIn was opened.
- Three new files, drafts in Renzo's voice for him to paste:
  - `docs/launch/x-thread.md`: eight posts, each in one `text` block with its `Characters:` line.
  - `docs/launch/linkedin-post.md`: one post, 2,392 characters.
  - `docs/launch/product-profile.md`: the marketing template's headings with ruling 11's answers, ending in `## Figure trace` (16 rows).
- Thread counts (a link counts 23, every other character 1, in code points): post 1 210, post 2 153, post 3 180, post 4 157, post 5 267, post 6 277, post 7 272, post 8 158.
- The three badge sentences on the built pages match the ticket's table word for word. Nothing was stopped on.
- Besides the three files: this file (the hand-off before it is `docs/handoff-archive/2026-12-06-after-6.4-ticket.md`), one entry in `docs/retro.md`, and 6.4's row in the session table of `docs/PHASES.md`.

## How the figures were read

`npm run build` (exit 0) on the branch, then each page's HTML in `out/` turned into text by a throwaway script (scripts outside the repository, in the session's scratchpad). For each figure the trace row was written, then its words were found on the page, then the sentence. A last script checked every site-figure quote in the trace table against `out/index.html`, `out/about.html` and the three region pages (22 strings, all found), and each build-figure quote against `docs/retro.md` and `docs/DATA_AUDIT.md` (6, all found).

- The periods: Sydney Inner City's and East Pilbara's badge notes in the page's payload read "…, August 2021." (written "2021 Census", as ruling 5 allows). Molonglo's growth row reads "June 2020 to June 2025".
- 340 is on `/` (its description) and on `/about`; "2021 boundaries" beside it is from `/about`. 11,329, 28 km, 679 km² and eleven have no period on their page; the trace says so.

## Acceptance rows

| Row | Result | How it was checked |
| --- | --- | --- |
| 1 | Pass | `ls docs/launch` shows three files; `git diff --stat main` lists only ruling 2's files |
| 2 | Pass | The counting script lists eight blocks in order, with links `/`, `/r/sydney-inner-city`, `/r/east-pilbara`, `/r/molonglo`, `/about`, none, none, the repository; at most one link each |
| 3 | Pass | The script counts each block (not the Markdown) with links at 23 and compares with the `Characters:` line: all eight equal, the largest 277 |
| 4 | Pass | Posts 2 to 4 hold the sentences as found in `out/r/*.html`, with the region's name, badge and period ("2021 Census"; "June 2020 to June 2025") |
| 5 | Pass | The script: 2,392 characters; "OzCiv" in the first 200, which say what it is; one link, `https://oz-civ.vercel.app/`, as the last line |
| 6 | Pass | Read: the three stories are ruling 10's three (2.1 grid, 3.1a checks, 4.2f chips), each with "Tried", "Broke", "Fixed", "Would do differently" |
| 7 | Pass | Every figure has a trace row; the quote check above found every site figure's words in the named built page |
| 8 | Pass | A scan of the blocks: none of ruling 7's words, no `!`, `#`, `@`, no character above U+2000, no "first", "only", "best", "worst", "most", "official", "Civilization", no model's name; links only ruling 8's |
| 9 | Pass | Read against ruling 11: every template heading present; personas unnamed with no age or income; no competitor; Success Metrics "None set" |

## Finish line

`npm run build` exit 0; `npm run format:check` "All matched files use Prettier code style!"; `git diff --stat main` before the commit listed only ruling 2's files.

## Choices made inside the rules (for Fable's check and Renzo's read)

- Post 6 tells the 2.1 story in four parts in 277 characters. "A ruler showed" says how the bent borders were seen without saying who saw them (the retro says Fable found it).
- The 4.2f story says "on my iPhone": the retro's entry is Renzo's check and names his iPhone. It says "the early guess at the cause was wrong" without saying whose (the retro: Fable's).
- "first", "only" and "most" were reworded out of the drafts even in their ordinary sense ("an early hex grid", "just the drawing bends", "above all one backed by a source"), so a word scan cannot misread them. The profile's "How we DON'T sound" uses "first" and "official" on purpose; the profile's objection handler keeps About's "only the drawing bends".
- "one true thing" (PLAN §2.1's words) is in the LinkedIn post and the profile without a trace row: it is the record's motive, not a figure. Fable may rule otherwise.

## What was not verified

- The links were not opened on the host: no browser was opened in this session (Fable's check does it).
- How X and LinkedIn count characters in practice: the counts are the ticket's rule, not the platforms'.
- The review and security skills were not run: the diff is documents only, with no code, input or dependency.

## Next session

- Fable's check of 6.4 (`p6-check-scripts/fable-6.4/kit.mjs`), then Renzo reads every sentence on the pull request.
- At the launch post: look at the card X draws and the picture LinkedIn uses.

## Tier-tagged open items

- **Still-needs-Fable:** the check of 6.4's build; whether "one true thing" needs a trace row.
- **Opus-ready:** none for 6.4. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:** push the branch and open the pull request; read the drafts; post them. Items 3 to 10 of the Renzo-only list are unchanged: see `docs/handoff-archive/2026-12-06-after-6.3a-5.md`, "Renzo-only".

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-6 | Merged; checked on the host | Pull request 69 |
| 6.3 part d | Answered; the X card left for the launch post | `docs/PHASES.md`, "Part d" |
| 6.4 | Built; not checked, not pushed | This file; `docs/launch/` |

## Gotchas found this session

- `python -I` ignores `PYTHONIOENCODING`; on this PC its console is cp1252, so call `sys.stdout.reconfigure(encoding="utf-8")` before printing page text.
- A badge's period is not in the visible panel text: it is in the source note's figure lines in the page's payload, with escaped quotes (`\"`).
