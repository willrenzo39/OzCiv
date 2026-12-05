# HANDOFF — 2026-12-06 — after session 6.2 (the end-to-end audit; documents only; the push waits for Renzo's word)

## State now

- **6.2 is done** on `p6/6.2-audit`, cut from `main` at `91f53a4` (pull request 60 merged, 2026-12-05). It changed documents only: no code, no data, nothing under `data/frozen/`. Not pushed.
- **`docs/AUDIT.md` is the audit:** 47 findings, each with a severity and a tier. The site reads as Australia, a stranger can use it, and 149 of 150 figures checked against the ABS match exactly. Nothing found is a security hole.
- **Five things told a visitor something that is not so, and two things are worse in Safari.** Each is ruled and is a row of a ticket; none is fixed yet (this session fixes no code).
- **Three tickets are cut** in `docs/PHASES.md` §8: 6.3a-1, 6.3a-2 and 6.3a-3. 6.3's parts c and d are amended.
- **Renzo's own checks were not done** (he answered "none now"). Each is carried to 6.3 part d.
- **The finish line was not run:** nothing it measures changed. `git diff --stat main` shows documents only.

## What the audit found (short; the detail and the evidence are in `docs/AUDIT.md`)

| Finding | Ticket |
| --- | --- |
| A1. "National median" is the median of the 340 regions, not Australia's figure (ABS: age 38, income $1,746; the site: 39, $1,682) | 6.3a-1 |
| A3. Two regions of 5 and 7 people are scored like any other | 6.3a-1 |
| A4. 17 regions' generation is understated: 21 stations have no recorded capacity | 6.3a-1 |
| A5. The drawer's list of what the map bends was three short | 6.3a-1 |
| A6, A7, A9, B3, C1, F4, F5: About's words, "1 declared disasters", licence links, the missing page, the triage skill, the README's Node line, Purnululu | 6.3a-1 |
| B1. Safari downloads each first-stage file twice (WebKit does not hand a `preload` to `fetch`) | 6.3a-2 |
| B2. On a large iPad the base canvas (21.5 million pixels) is over Safari's limit of 16,777,216 | 6.3a-2 |
| B4. A failed load on `?sources=` leaves the drawer's key guard on | 6.3a-2 |
| A2. Four Other Territories regions show 0 disasters and Hazard 1 where the file has no rows for them | 6.3a-3 |
| A8. The cyclone source's period reads "1980 to the newest fix in the files" | 6.3a-3 |

## Rulings made here (do not reopen without Renzo)

- **"Median region"**, not "national median"; About says what it is. `docs/GLOSSARY.md` has the term.
- **A region under 100 people** keeps its figures and says so in one line. Growth is not added to the `low_count` rule: that would move a frozen spread unit (0.0935 to 0.0918).
- **Other Territories:** declared disasters and its parts are `not_published`, no Hazard yield. No other region's yield, decile or median moves (computed). Every other region's standing on that row is then among 336.
- **Early requests replace 6.1d's preloads.** Fable tried ten forms of the link in three engines; none is reused by all three. The prototype asks once in each engine and draws the map about 55 ms sooner in Chromium on the ordinary line.
- **The backing scale is lowered on a coarse pointer only.** A desktop keeps it (148 to 455 MB of canvas is left, with its reason).
- **The tests that read `out/` stay as they are** under `OZCIV_E2E_URL` (the question carried from 6.1c): 6.3 part c builds the deployed commit locally with the host's address and compares the host's sitemap and `robots.txt` byte for byte.
- **PLAN §10's one-line wonder description is dropped** (amended in PLAN). "Every number without the map" (PLAN §11.1) means every number the site prints.
- **Firefox and WebKit are not added to CI** (the ticket's own ruling). Fable's check of 6.3a-2 runs them.

## Documents changed here, beside the audit and the tickets

- `docs/GLOSSARY.md`: **Median region**, **Early request**, **Backing scale**; the percentile track's entry.
- `docs/PLAN.md` §10 (above). `docs/DATA_AUDIT.md`: one stale sentence of its preamble removed.
- Eight archived hand-offs: the PC's home-network address and a path with the account name are taken out (AUDIT C3). Two old commits still hold them.
- `docs/retro.md`: one entry, proposed.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked with `sha256sum` on 2026-12-06; unchanged.

## Next session

- **6.3a-1**, Opus, effort medium: kickoff in `docs/PHASES.md` §8, under "Session 6.3a-1". Blocked by this branch's pull request being merged.
- Then **6.3a-2** (Opus, effort high) and **6.3a-3** (Opus, effort medium; it needs `data/raw/`, so this PC). One at a time, each from `main`.
- **Each is checked by Fable with its own script before its pull request.** 6.2's probes are in the session's notes folder, `6.2-logs/scripts/`, with a README. 6.3a-2's check must run `/` in Firefox and WebKit.
- Resume prompt for planning: "Read HANDOFF.md in the OzCiv repository. You are the planning session. 6.2 is done on `p6/6.2-audit`, documents only, not pushed. If Renzo has merged it, start the build of 6.3a-1; if not, the push and the merge are his."

## Tier-tagged open items

- **Opus-ready:**
  - 6.3a-1, 6.3a-2, 6.3a-3.
  - Later, not in 6.3a (`docs/AUDIT.md` §10): C5, C6, D1, D2, D3, D5, E1, E2, E5 and three low items from 6.1d's review. D1 (a failed audit does not stop the build) before the next data refresh.
- **Still-needs-Fable:** nothing open from the audit. Fable's check of each 6.3a build; 6.3 part c's row 8 if the host refuses the deploy.
- **Renzo-only:**
  1. **This branch:** say when to push it and open its pull request; then merge it.
  2. **His checks, carried to 6.3 part d:** his minute as a stranger on his phone; a real trackpad; the frame gap on his phone; a share card where Housing is 10 (A10); the screen reader if he wants it; an iPad (B2) and Safari on a Mac (B7) if he has them.
  3. **The five architecture proposals** (`docs/AUDIT.md` §8): approve each or none. Fable's advice: none before the launch; then 3 and 2.
  4. **Dependabot alerts are off** on the repository (C2). Fable's advice: turn them on.
  5. **The two old commits** that hold the home-network address and the account path (C3): rewriting them is a force-push. Fable's advice: leave them; the address is a private one and says little.
  6. **`docs/decisions/0011-data-licence-rule.md`** is still "proposed", and its one check of the cyclone data's terms is not made (C4).
  7. **`numpy`, `shapely` and `pyproj`** are imported and not declared; PLAN §4.4 does not list `numpy` (D4).
  8. **`DATA_AUDIT.md`'s empty Grid table** (F3): before a post links there.
  9. **`task-progress.md`** and two prompt files under `docs/` (F6): keep or delete.
  10. **Unchanged from earlier hand-offs:** at 6.3, the domain, the Vercel project and the share previews; before 6.4, the name; the two things Fable ruled in 6.1d that he can overrule, and 6.1d's ruling 12; the retro entries marked `proposed`; the older list in `docs/handoff-archive/2026-12-05-after-6.0-lighthouse.md`, item 6.
- **Left, each with its reason** (`docs/AUDIT.md`, "Ruled: left"): canvas memory on a desktop (B5); Firefox's extra Tab stop (B6); the small things of the walk (B8); a window under 342 px tall (B9); Perth City's degree share, 0.1 of a point from QuickStats (A11); `/regions` without the "summed" chip (F7).

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.1a to 6.1d merged | Pass | Pull requests 56 to 60; `main` at `91f53a4` |
| 6.2: `docs/AUDIT.md` with severity and tier on every finding | Pass | 47 rows, each tagged |
| 6.2: no finding of the "misleading" kind left open | Ruled and cut, **not yet fixed** | A1 to A5 are rows of 6.3a-1 and 6.3a-3 |
| 6.2: every still-needs-Fable item resolved here | Pass | Each is "Ruled" in its row, with the ruling |
| 6.2: Renzo's own checks | **Not done**, carried | `docs/AUDIT.md` §9; 6.3 part d |
| 6.3a-1 to 6.3a-3 | Not built | |
| 6.3 parts b, c, d; 6.4 | Not run | |

## What was not verified

- Anything on the real host, and B1 and B2 on a real iPhone, iPad or Mac: both rest on Playwright's WebKit on Windows and on WebKit's own bug reports. B4 was traced, not reproduced.
- The tickets were not built. An independent read as the builder found 29 points in them (a row that could not fail, a finish line that always failed, earlier tests and pictures not named); all are closed in the tickets, and the read was not repeated after the edits.
- The backing scale (6.3a-2, ruling 4) has no prototype: its arithmetic was worked twice and it was not seen on a device.

## Gotchas found this session

- **React puts a removed preload link back** from a hint in its payload (`:HL[…]` in the page's inline scripts). Removing the `preload()` call removes both; patching built HTML does not.
- **WebKit does not hand `<link rel="preload" as="fetch">` to a later `fetch()`** (WebKit bug 268370). No form of the link works in all three engines.
- **The plain square root overshoots:** at 2,048 × 2,628 CSS px, a scale of 1.7656 rounds to 3,616 × 4,640 = 16,778,240 pixels, over the limit by 1,024.
- **In Playwright's Chromium, `hasTouch` makes `(pointer: coarse)` true.** In WebKit the suite's touch tests cannot run at all: they send touch through a Chromium-only channel.
- **A reader's count is a claim:** one report said 21 sources; the file holds 20.
- **`blob-report/test-results/`** (ignored by git, 340 KB) is left from the other-browsers run; it can be deleted.
