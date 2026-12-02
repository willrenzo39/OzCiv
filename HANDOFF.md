# HANDOFF — 2026-12-02 — 5.1d merged; 5.1e's ticket re-checked by Fable and ready for its build

## State now

- `main` is at `eb28e8c` (Phases 1 to 4, the Phase 5 readiness pass, and 5.1a to 5.1d merged; 5.1d is PR #40). **5.1e is next**, on branch `p5/5.1e-compare`, cut from `main`, with one commit on it: Fable's re-check of the ticket against 5.1c and 5.1d as merged (ruling 9, row 11, a fifth picture, the sideways steps of the phone check). Not pushed. The rest of this file is 5.1d's hand-off as it was merged; the 5.1e build brings it up to date.
- **Built** (`ce3ac5e`), stopped on ruling 9 as the ticket said; **Fable checked it** and amended the ticket (`dc52438`: ruling 9's targets rewritten, notes in rulings 1 and 3 and row 5; judgment calls 1 to 7 accepted); **the follow-up applies that ruling** (`9e14e1b`); **Fable's final check passed** (its section below). The whole finish line now exits 0, `perf` included, and the phone fly's longest frame was 31.8 to 33.4 ms in six runs (Fable's stop line is 45). Next: Renzo's phone check, then the pull request.
- I checked the ticket against 5.1c as merged before building (no conflict); Fable re-read it in its check.
- What it wrote: `src/lib/search.ts` and `src/lib/arrows.ts` (pure, rulings 2 and 5); `src/components/map/Search.tsx` (the field, its list, Clear, the `/` hint); the fly, the arrow keys and `flyTo` in `controller.ts`; the wiring in `HexMap.tsx` (a result, the map's `tap()` for the list, the `/` key, the focus to the region's name); the field in `TopBar.tsx`, which is now `z-40` so the list lies over the panel; `NamesLayer.warm()` also shapes the names inside hexes (`hexNameLines` in `src/lib/names.ts`; `REGION_MAX_S` exported from `view.ts`); `whereLine` exported from `panel.ts` (the model is unchanged); `tabIndex={-1}` on the panel's `<h2>`. Tests: `src/lib/search.test.ts`, `src/lib/arrows.test.ts`, `e2e/search.spec.ts`, `tests/perf/fly.spec.ts`, three pictures.
- The hand-off before this one is `docs/handoff-archive/2026-12-02-after-5.1c.md`.

## Session 5.1d: the acceptance rows

Rows 1 to 3 in Vitest (`search.test.ts`, `arrows.test.ts`); rows 4 to 10 in `e2e/search.spec.ts`, each a test named `acceptance row N: …`, at the three sizes where the row asks (shared ruling 13). Rows 4 to 10 were run red on the unchanged build first (16 failed); rows 1 to 3 failed on the missing modules.

| # | Check | Result |
| --- | --- | --- |
| 1 | Normalising and matching (K'gari, kati thanda, opera; "ney" and "b" find nothing) | Pass |
| 2 | Order (Byron; syd's four; st's 23 and first eight) | Pass |
| 3 | Arrows from 11703 (10803, 11702, 12002, 11802); none north of 90101; all 340 reached | Pass |
| 4 | Journey 1 at three sizes: one option with both lines; Enter selects 11201, panel (sheet at half), region view for the bands, field empty, focus on the name | Pass |
| 5 | The keys in the list at three sizes; the listbox named "Search results"; `ArrowDown` opens the list closed by `Esc` with the first option active (the second made active before `Esc`); the Esc ladder; `/` from the map | Pass |
| 6 | "zzz", "st" (eight and "15 more. Keep typing."), "b" at three sizes | Pass |
| 7 | A tap (phone) or click (desktop, 1,440 × 900) on the map closes the list, takes the focus, keeps the selection and the view; Clear is at least 36 × 36 and empties the field | Pass |
| 8 | The phone's field: 16 px; the list inside the window and under the bar; options at least 44 px and on top with the sheet at half | Pass |
| 9 | Arrow keys at 1,440 × 900; the rail keeps its own; nothing selected picks the nearest seat hex to the map area's middle | Pass |
| 10 | The fly: an `s` strictly between first and last; under reduced motion the first view after Enter is the last | Pass |
| 11 | Numbers | Pass: every earlier test unedited; twelve perf runs to ruling 9's targets; `size`; the three pictures |

Also `ruling 6: the list takes the pointer and scrolls` (phone: `pointer-events` not `none`, `overflow-y: auto`, `touch-action: pan-y`).

**Finish line** on the final code, in order (`npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`): every step exit 0. 305 unit tests (290 before); e2e 130 passed, 92 skipped (rows meant for the other project); no earlier test edited.

**First load** (shared ruling 7): before this ticket **168.2 KB** (207.7 KB with the `nomodule` polyfills); after it **170.9 KB** (210.4 KB). 29.1 KB left under 200 KB for 5.1e to 5.2c.

**Frame time** (`npm run perf`, twelve runs; this PC, headless Chromium, no graphics card). The ten earlier runs hold 4.2b's targets: desktop p95 0.2 ms, longest 3.5 to 6.7 ms; phone ÷4 p95 0.3 to 0.5 ms, longest 17.2 to 19.1 ms. Ruling 9's two, to its rewritten targets (slowed phone: no frame over 50 ms, and at most 22 ms at the 95th percentile over the frames that did not redraw the base; desktop: at most 16.7 ms at the 95th percentile over every frame), in six runs of `npm run perf`:

| Run | p95, every frame | p95, frames with no redraw | Longest | Forced redraws, longest |
| --- | --- | --- | --- | --- |
| Desktop, the fly to 11703 (38 frames) | 4.0 to 4.6 ms | 0.2 ms | 6.3 to 7.1 ms | 6.3 to 7.1 ms |
| Phone ÷4, the fly to 11703 (14 frames) | 31.8 to 33.4 ms | 1.0 to 1.6 ms | **31.8, 32.0, 32.9, 33.0, 33.2, 33.4 ms** | 12.3 to 15.7 ms |

- The phone's longest frame is now always the first: the base redrawn at the national view when the panel's bands bring it inside the pan limit (5.1c, ruling 6), which Fable ruled stays. The slow redraw of the names inside hexes, 46 to 52 ms before, is 12 to 16 ms.
- **The load cost** of shaping the names inside hexes, measured by Fable on this build: about 9 ms on the desktop and 52 to 59 ms on the slowed phone, once, of the 0.9 to 1.0 s that phone takes to show the map.
- What it does not cover (the code review's note, left as ruled): only the two `s` Fable named, 44 and 62, are shaped. Between 44 and about 56 the names keep their 8.5 px floor while the width allowed grows, so a few lines broken at an `s` in between are not shaped beforehand; above about 56 they are drawn at sizes other than 8.5 px. The six runs hold with that.

**Pictures:** three new in `reports/panel/` (`1440x900-search-syd`, `1024x768-search-syd`, `390x844-search-syd`); every earlier picture re-taken (the top bar now shows the field).

## Judgment calls (5.1d)

1. **A sideways window gets the phone's field and list** (ruling 1 says "Phone", and a sideways window is the phone layout): the field fills the bar and the list runs from 10 px inside each edge. The list's height is held to the window (`100dvh` less the bar and 10 px) and it scrolls inside itself; ruling 10 and the Renzo-only check expect it to scroll. On the desktop and compact layouts it is held the same way.
2. **A result in a sideways window** sets the controller's sheet height to half, which does nothing there (no sheet).
3. **What ends a fly** is ruling 4's list; a fly cut short ends where it is and does not run shared ruling 4's check afterwards (the fly took that pan's place).
4. **The list's look where the ticket is silent**: 4 px under the field on a phone and 6 px on the larger layouts; the active option on `track`; the name 14 px bold and the where-line 11 px `muted`; the nothing-found heading 14 px bold. The field's text is 14 px from 900 px wide (16 px on a phone, ruling 1).
5. **The region's name takes the focus** through `tabIndex={-1}` and no focus ring (it is not a control).
6. **The arrow keys with the focus on nothing** means `document.body` or `<html>`.
7. `frontend-design` was not loaded: DESIGN.md and the mock fix the field; the list's details are call 4.

## Reviews of the diff (5.1d)

`review`, three reads in parallel.

- **Security** (`renzo-security`, OWASP): nothing. No new sink (all text through React), no regex built from the query, nothing new in the address, no network call, dependency or `window` write.
- **Quality**, fixed:
  - **After one result, every later selection moved the focus to the region's name**, which broke the arrow keys after one press. The focus now moves once per result. New test: `review: after a result, the arrow keys keep moving the selection`, run red first.
  - An arrow key whose quarter is empty no longer stops a fly; a zoom that cuts a fly short checks shared ruling 4 once the map settles, as for 5.1b's pan.
  - Choosing the region already selected re-anchors it at its seat hex.
  - A finger scrolling the list no longer moves the active option; Enter during an IME's composition does not choose; `aria-controls` is set only while the list is shown; no non-null assertions.
- **Spec**, fixed: the first option is active whenever the list opens again; row 10's reduced-motion check compares the whole view, not `s` alone; row 7 also runs at 1,024 × 768.
- **Left as they are:** a resize mid-fly that does not change the bands ends on a view worked out for the old size (one that changes them stops the fly); Shift with an arrow key moves the selection too.
- **Fable's rulings on what was left** (now on 5.3's list): no focus ring on the field or on the region's name; the arrow keys doing nothing while the focus is on that name; the list's look; no Home and End. Shared ruling 8's order (the legend card before the list) stands.
- **The follow-up** (Fable's four items), `review` and `renzo-security` again: security, nothing; the spec read found row 5's `ArrowDown` check would pass without the code (now the second option is made active before `Esc`, and `aria-activedescendant` is read) and the new unit test repeated the code (a hand-worked case added); the quality read's coverage note is under Frame time.
- **Shared ruling 10, not in the ticket:** the field is in the top bar at every size, so all sixteen pictures in `reports/renderer/` and 5.1b's and 5.1c's nine in `reports/panel/` changed. All were re-taken by `npm run shots`.

## Fable's check of 5.1d (2026-12-02), on `ce3ac5e` and again on `9e14e1b`

**The build passes and is ready for Renzo's phone.**

- **The frame-time ruling** is in the ticket (ruling 9). The first wording asked every redraw of a fly to take under 22 ms, which 4.2b asks of no gesture; the slowed phone's gate is now no frame over 50 ms, and 22 ms at the 95th percentile for the frames that only move the picture. The one frame that sat at the 50 ms line, the first drawing of the names inside hexes, was sent back and is fixed. Renzo may overrule the new targets.
- **The finish line re-run on `9e14e1b`**, ten commands in order, each exit 0: 305 unit tests; e2e 130 passed, 92 skipped; first load 170.9 KB; twelve perf runs to their targets; the pictures re-taken byte-identical.
- **The phone fly, six runs of my own:** longest frame 31.4 to 33.4 ms, always the first (the bands' redraw); the names' redraw 12 to 14 ms; the frames that only move the picture about 1 ms.
- **Rows 1 to 10 on a browser script of my own** (not in the repository), 13 checks, all pass on both commits. Among them:
  - The list for 95 queries is what my own working of ruling 2 gives from the site files, option for option, with the "more" line and the nothing-found sentence.
  - 60 region-and-key pairs go where my own whole-number working of ruling 5 says; all 340 regions are reached.
  - The fly: the middle of the map area stays within 0.4 px of a straight line and `s` keeps equal ratios along it; a press, a wheel turn, a zoom key, an arrow key and another result each end it; reduced motion is a cut.
  - On the phone the list is its own scroller with `pointer-events: auto` and `touch-action: pan-y`, and no ancestor of it has `pointer-events: none`; a result from the sheet at full puts it at half.
- **The 25 re-taken pictures** compared with `main`'s, pixel by pixel: only the field's box in the top bar differs, and at the widths that show the chips a few dozen pixels on the chip row's edges by one colour level.
- **Judgment calls 1 to 7 are accepted.** What the build left is ruled in the ticket: the items on 5.3's list, and shared ruling 8's order stands.
- **What I could not check, and Renzo's phone can:** that the page does not zoom when the field takes the focus; the list above the phone's keyboard (its height is held to `100dvh`, which the keyboard does not shorten); that the keyboard goes when a result is chosen.

## Not checked

- **Any real touch device or other browser**: everything ran in Chromium. Ruling 10's three checks are Renzo's (below).
- With a phone's keyboard open the visible area is shorter than `100dvh`; whether the list can be scrolled into view above it is the phone check.

## Renzo-only check before the pull request (shared ruling 6)

**Done, 2026-12-02: Renzo ran the check below on his phone (the build served by Fable from this PC) and said it passed.** He reported no step as failing. One thing he asked while doing it: what "15 more. Keep typing." wants him to type. The sentence stands unless he asks for other words on the pull request.

On your phone: tap the search field: the page must not zoom. Type "byron" on the phone's keyboard: the result shows above the keyboard. Tap it: the keyboard goes, the map flies and the sheet rises. Type "st", scroll the list with a finger, then tap the map to put it away. Use the Clear button.

**How to open this build on your phone.** On the PC, in the repository: `npm run build`, then `node e2e/serve-out.mjs 4173` (it listens on every interface; Windows may ask to allow Node through the firewall). On the phone, on the same home network, open the PC's address with `:4173` (it was `http://192.168.0.56:4173` on 2026-12-02; `ipconfig` shows the PC's IPv4 address). Stop the server with Ctrl+C when done. Fable starts and stops the server once Renzo says his phone is on the network.

## Tier-tagged open items

- **Still-needs-Fable:**
  - For Phase 6's performance work: whether shaping the names at load should wait until after the first paint (ruling 9 has the measured cost). No more `s` are to be shaped: ruled.
  - Carried for 5.3: the half sheet clips the yields' line at 390 × 844; the grabber has no spoken height; the Badges legend card in a sideways window; the chip row's sliver at full.
  - Carried: Chromium's lost tap after a fast drag (Renzo's iPhone does not do it); `roundHalfUp` on a negative half and the hyphen for a negative (5.1a, latent); the frame gap still not gated; Phase 6's readiness pass (`OZCIV_SITE_URL`, a sitemap, share previews, canvas memory, other browsers, a trackpad); search knows only region names, the 921 places and the 40 wonders, by ruling; ship-loop retro entries for 3.1f, 3.3e and 4.2a to 4.2e; `fetch` retries; the empty Grid table in `DATA_AUDIT.md`; the flaky first frame (`openMap` waits 15 s).
- **Opus-ready:** 5.1e now (5.1d is merged; the ticket is re-checked); then 5.2a to 5.2d in turn.
- **Renzo-only:**
  1. 5.1d is merged (PR #40). Ruling 9's rewritten frame-time targets are Fable's and yours to overrule. For 5.1e: Fable's ruling 9 there (a sideways window has no footer; a search result while picking does not fly) is yours to overrule before the build.
  2. On the pull request, the sentences this ticket put on the page: "Search regions and places", "Search a place: try Byron", "Search results" (the listbox's name, Fable's in ruling 1), "Clear search", "No region or place matches.", "Search knows the 340 regions, the 921 places listed inside them and the 40 wonders.", "15 more. Keep typing." (the number is counted).
  3. Carried: the frozen sentence that overstates (Tumut – Tumbarumba's "100%", 99.5%); the Roboto Condensed files before 5.2c; the Acknowledgement of Country before 5.2b's pull request; the phone checks for 5.1e to 5.2b; the retro entries marked `proposed`; the judgment calls of 4.2a to 4.2g; EarthCiv; `DATA_AUDIT.md` for the first post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## Next session

**5.1e, Opus, effort medium**, on `p5/5.1e-compare`. Kickoff: "Read HANDOFF.md, then session 5.1e in docs/PHASES.md and the PLAN.md sections it cites. Do that session only, to its acceptance checks, then hand off."

## Gotchas found this session

- Python's text mode on Windows writes CRLF; a file edited that way fails `format:check` until Prettier rewrites it.
- A press on the map moves the focus, and the search list closes with it, before the tap is known: whether the list was open is read at the press (as the legend card's focus is).
- A fly has about ten frames, so its 95th percentile is its longest frame; ruling 9 now gates the phone on the frames that did not redraw the base.
- In the Bash tool, `cat > file` with no heredoc waits on input until the timeout.
