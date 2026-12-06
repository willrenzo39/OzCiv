# HANDOFF — 2026-12-06 — after 6.4, the launch kit, was built and checked

## State now

- **6.4 is built and checked** on `p6/6.4-launch-kit`, cut from `main` at `9fe18da`. Not pushed; no pull request (both wait for Renzo's word). Nothing was posted, and no browser, X or LinkedIn was opened.
- Three new files, drafts in Renzo's voice for him to paste:
  - `docs/launch/x-thread.md`: eight posts, each in one `text` block with its `Characters:` line.
  - `docs/launch/linkedin-post.md`: one post, 2,395 characters.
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
| 5 | Pass | The script: 2,395 characters (the line first read 2,392; see Fable's check); "OzCiv" in the first 200, which say what it is; one link, `https://oz-civ.vercel.app/`, as the last line |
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

## Fable's check, 2026-12-06

Run with Fable's own script (`p6-check-scripts/fable-6.4/kit.mjs`, written before the build) on `a6155b4`, with no build session working, against the built `out/` and the host.

- **492 checks pass and 1 failed:** the LinkedIn post's `Characters:` line read 2,392, which counts its link as 23. Ruling 10 counts every character: 2,395. Fable corrected the line. After the two edits below the script passes in full (493).
- **What the script covers:** the three files and no fourth; eight posts in ruling 9's order, each with its link and no other, each at most 280 with a right `Characters:` line; posts 2 to 4 holding the built page's sentence word for word, with name, badge and period; the LinkedIn post's length, its first 200 characters, its one link at the end; Claude Code named once in each draft; none of ruling 7's words; every figure in the drafts with a trace row; every quote in a site row found in a page the row names; the profile's headings; the branch's reach; and the six links answering 200 on the host, each region page there carrying the built page's sentence.
- **One edit of wording, Fable's:** "Just the drawing bends" is now "Only the drawing bends" in post 5 and in the LinkedIn post. They are the About page's own words, and ruling 6 forbids "only" as a claim about OzCiv, not as a word. The counts do not change.
- **Ruled:** "one true thing" (PLAN §2.1) is not a figure and needs no trace row.
- **Read by Fable:** every sentence of the two drafts against its retro entry or its page. Each build figure is in the entry the trace names (136 tests, up to 150 km, one term of the seating cost, 0.05 to 0.0005, shares that sum to 1). No story says Renzo did what the record gives to someone else; "on my iPhone" is the record's.
- **A note on the trace:** five quotes in site rows (the home page's description and four badge source notes) are in the page's HTML but not in its first-paint text. Each row's main quote is in the text a visitor sees.

## What was not verified

- How X and LinkedIn count characters in practice: the counts are the ticket's rule, not the platforms'.
- The review and security skills were not run: the diff is documents only, with no code, input or dependency.

## Next session

- On Renzo's word, the push of `p6/6.4-launch-kit` and its pull request, where he reads every sentence. Posting is his.
- At the launch post: look at the card X draws and the picture LinkedIn uses.

## Tier-tagged open items

- **Still-needs-Fable:** nothing for 6.4.
- **Opus-ready:** none for 6.4. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:** push the branch and open the pull request; read the drafts; post them. Items 3 to 10 of the Renzo-only list are unchanged: see `docs/handoff-archive/2026-12-06-after-6.3a-5.md`, "Renzo-only".

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-6 | Merged; checked on the host | Pull request 69 |
| 6.3 part d | Answered; the X card left for the launch post | `docs/PHASES.md`, "Part d" |
| 6.4 | Built and checked (493 checks); awaiting Renzo's word to push, and his read | This file; `docs/launch/` |

## Gotchas found this session

- `python -I` ignores `PYTHONIOENCODING`; on this PC its console is cp1252, so call `sys.stdout.reconfigure(encoding="utf-8")` before printing page text.
- A badge's period is not in the visible panel text: it is in the source note's figure lines in the page's payload, with escaped quotes (`\"`).
