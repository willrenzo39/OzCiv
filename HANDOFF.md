# HANDOFF — 2026-12-02 — after session 5.1d (Opus), built; one frame-time target missed, waiting for Fable

## State now

- `main` is at `cd6b4e0` (Phases 1 to 4, the Phase 5 readiness pass, 5.1a, 5.1b and 5.1c merged). **Session 5.1d is built** on branch `p5/5.1d-search`, committed, not pushed; no pull request.
- **Stopped on ruling 9, as the ticket says:** the phone run of the fly misses 4.2b's targets (p95 39 to 52 ms against 22; longest the same, over 50 in two of six runs). The desktop run holds. Numbers and what causes them are below. Everything else is done: rows 1 to 10 pass as named tests, `review` and a `renzo-security` pass ran on the diff.
- **The ticket was not re-checked by Fable against 5.1c as merged** (its readiness line still says 2026-12-01). I checked it myself before building: no ruling conflicts with how 5.1c built the sheet. The two places where the ticket was written before ruling 13 (the sideways window) are judgment calls 1 and 2 below.
- What it wrote: `src/lib/search.ts` and `src/lib/arrows.ts` (pure, rulings 2 and 5); `src/components/map/Search.tsx` (the field, its list, Clear, the `/` hint); the fly, the arrow keys and `flyTo` in `controller.ts`; the wiring in `HexMap.tsx` (a result, the map's `tap()` for the list, the `/` key, the focus to the region's name); the field in `TopBar.tsx`, which is now `z-40` so the list lies over the panel; `whereLine` exported from `panel.ts` (the model is unchanged); `tabIndex={-1}` on the panel's `<h2>`. Tests: `src/lib/search.test.ts`, `src/lib/arrows.test.ts`, `e2e/search.spec.ts`, `tests/perf/fly.spec.ts`, three pictures.
- The hand-off before this one is `docs/handoff-archive/2026-12-02-after-5.1c.md`.

## Session 5.1d: the acceptance rows

Rows 1 to 3 in Vitest (`search.test.ts`, `arrows.test.ts`); rows 4 to 10 in `e2e/search.spec.ts`, each a test named `acceptance row N: …`, at the three sizes where the row asks (shared ruling 13). Rows 4 to 10 were run red on the unchanged build first (16 failed); rows 1 to 3 failed on the missing modules.

| # | Check | Result |
| --- | --- | --- |
| 1 | Normalising and matching (K'gari, kati thanda, opera; "ney" and "b" find nothing) | Pass |
| 2 | Order (Byron; syd's four; st's 23 and first eight) | Pass |
| 3 | Arrows from 11703 (10803, 11702, 12002, 11802); none north of 90101; all 340 reached | Pass |
| 4 | Journey 1 at three sizes: one option with both lines; Enter selects 11201, panel (sheet at half), region view for the bands, field empty, focus on the name | Pass |
| 5 | The keys in the list at three sizes; the Esc ladder; `/` from the map | Pass |
| 6 | "zzz", "st" (eight and "15 more. Keep typing."), "b" at three sizes | Pass |
| 7 | A tap (phone) or click (desktop, 1,440 × 900) on the map closes the list, takes the focus, keeps the selection and the view; Clear is at least 36 × 36 and empties the field | Pass |
| 8 | The phone's field: 16 px; the list inside the window and under the bar; options at least 44 px and on top with the sheet at half | Pass |
| 9 | Arrow keys at 1,440 × 900; the rail keeps its own; nothing selected picks the nearest seat hex to the map area's middle | Pass |
| 10 | The fly: an `s` strictly between first and last; under reduced motion the first view after Enter is the last | Pass |
| 11 | Numbers | **Not met**: the phone fly run (below). The rest pass: every earlier test unedited, `size`, eleven of twelve perf runs, the three pictures |

Also `ruling 6: the list takes the pointer and scrolls` (phone: `pointer-events` not `none`, `overflow-y: auto`, `touch-action: pan-y`).

**Finish line** on the final code, in order (`npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`): every step exit 0 **except `perf`** (exit 1: the phone fly run only). 303 unit tests (290 before); e2e 130 passed, 92 skipped (rows meant for the other project); no earlier test edited.

**First load** (shared ruling 7): before this ticket **168.2 KB** (207.7 KB with the `nomodule` polyfills); after it **170.8 KB** (210.3 KB). 29.2 KB left under 200 KB for 5.1e to 5.2c.

**Frame time** (`npm run perf`, twelve runs; this PC, headless Chromium, no graphics card). The ten earlier runs hold 4.2b's targets: desktop p95 0.2 ms, longest 3.6 to 6.7 ms; phone ÷4 p95 0.3 to 0.6 ms, longest 20.2 to 22.9 ms (the sheet-at-the-peek run 22.9). Ruling 9's two:

| Run | Fly frames | p95 | Longest | Forced redraws (longest) | Target |
| --- | --- | --- | --- | --- | --- |
| Desktop, population, the fly to 11703 | 38 | 6.7 ms | 8.1 ms | 3 (8.1) | Holds |
| **Phone ÷4, population, the fly to 11703** | 14 | **39.0 ms** | 39.0 ms | 2 (39.0) | **Missed** (p95 ≤ 22) |

**Pictures:** three new in `reports/panel/` (`1440x900-search-syd`, `1024x768-search-syd`, `390x844-search-syd`); every earlier picture re-taken (the top bar now shows the field).

## The phone fly run misses its targets (ruling 9) — still-needs-Fable

`tests/perf/fly.spec.ts`, phone project (Pixel 7, processor ÷4), `layer=population` at the national view, "sydney inner", Enter, recorded until the settle. Six runs: p95 51.7, 46.0, 50.1, 46.0, 49.1 and 39.0 ms; the longest frame the same each time (so the 50 ms limit is missed on two of six); 9 to 14 frames. The desktop run: p95 6.7 to 7.9 ms, longest under 9 ms.

What the frames show (one run, ms after Enter: why the base was redrawn, duration):
`180: bands 35.1; 314: forced 14.0; 447: – 1.5; 464: forced 49.1; 647 … 797: overlay only, 0.5 to 1.4; 1014: settle 10.9`.

- **With only about ten frames in a fly, the 95th percentile is the longest frame**, so the 22 ms target asks every frame of the fly to be under 22 ms. The gesture runs have about 260 frames and absorb their few slow ones.
- **The 49 ms frame is the names layer** the first time it lays out the city tier: with the test switch `names=0` the same forced redraw takes 4 to 11 ms, and the settle redraw at the same view, with names, takes 11 ms.
- **The 35 ms first frame is the selection itself**: the half sheet's bands pull the national view inside the new pan limit (5.1c, ruling 6), which redraws the base, with the new outline; it is 33 to 35 ms with names off too. The 180 ms before it is React mounting the sheet, outside any frame.
- Not tried, since each is a design or target call: gating the fly on its longest frame only; warming the names layer's city tier before the fly; starting the fly a frame after the sheet mounts.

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
- **Spec**, fixed: the first option is active whenever the list opens again; row 10's reduced-motion check compares the whole view, not `s` alone; row 7 also runs at 1,024 × 768; the listbox's name "Search results" is removed (shared ruling 9: no sentence was given).
- **Left as they are**, for Fable:
  - With the pill's legend card open, `Esc` in the field closes the card first: shared ruling 8's order (card, then list).
  - The region's name takes the focus with no focus ring, and the field has none of its own beyond its caret (the mock draws none). A keyboard user lands on the name with nothing drawn round it.
  - The list cannot be reopened with `ArrowDown` after `Esc` (typing or refocusing does it); no Home and End; Shift with an arrow key moves the selection too.
  - A resize mid-fly that does not change the bands ends on a view worked out for the old size (a resize that changes them stops the fly).
- **Shared ruling 10, not in the ticket:** the field is in the top bar at every size, so all sixteen pictures in `reports/renderer/` and 5.1b's and 5.1c's nine in `reports/panel/` changed. All were re-taken by `npm run shots`.

## Not checked

- **Any real touch device or other browser**: everything ran in Chromium. Ruling 10's three checks are Renzo's (below).
- With a phone's keyboard open the visible area is shorter than `100dvh`; whether the list can be scrolled into view above it is the phone check.

## Renzo-only check before the pull request (shared ruling 6)

**Waits for Fable's ruling on the phone fly run.** Then, on your phone: tap the search field: the page must not zoom. Type "byron" on the phone's keyboard: the result shows above the keyboard. Tap it: the keyboard goes, the map flies and the sheet rises. Type "st", scroll the list with a finger, then tap the map to put it away. Use the Clear button.

**How to open this build on your phone.** On the PC, in the repository: `npm run build`, then `node e2e/serve-out.mjs 4173` (it listens on every interface; Windows may ask to allow Node through the firewall). On the phone, on the same home network, open the PC's address with `:4173` (it was `http://192.168.0.56:4173` on 2026-12-02; `ipconfig` shows the PC's IPv4 address). Stop the server with Ctrl+C when done. Fable starts and stops the server once Renzo says his phone is on the network.

## Tier-tagged open items

- **Still-needs-Fable:**
  - **The phone fly run** (above): a ruling on the target or on a fix, before the pull request.
  - Fable's check of this build (it was not re-checked against 5.1c before it was built).
  - Carried for 5.3: the half sheet clips the yields' line at 390 × 844; the grabber has no spoken height; the Badges legend card in a sideways window; the chip row's sliver at full.
  - Carried: Chromium's lost tap after a fast drag (Renzo's iPhone does not do it); `roundHalfUp` on a negative half and the hyphen for a negative (5.1a, latent); the frame gap still not gated; Phase 6's readiness pass (`OZCIV_SITE_URL`, a sitemap, share previews, canvas memory, other browsers, a trackpad); search knows only region names, the 921 places and the 40 wonders, by ruling; ship-loop retro entries for 3.1f, 3.3e and 4.2a to 4.2e; `fetch` retries; the empty Grid table in `DATA_AUDIT.md`; the flaky first frame (`openMap` waits 15 s).
- **Opus-ready:** 5.1e once 5.1d is merged; then 5.2a to 5.2d in turn.
- **Renzo-only:**
  1. After Fable's ruling and check: the phone check above, then say when to push `p5/5.1d-search` and open its pull request.
  2. On the pull request, the sentences this ticket put on the page: "Search regions and places", "Search a place: try Byron", "Clear search", "No region or place matches.", "Search knows the 340 regions, the 921 places listed inside them and the 40 wonders.", "15 more. Keep typing." (the number is counted). One name of the build's own, for the listbox: "Search results".
  3. Carried: the frozen sentence that overstates (Tumut – Tumbarumba's "100%", 99.5%); the Roboto Condensed files before 5.2c; the Acknowledgement of Country before 5.2b's pull request; the phone checks for 5.1e to 5.2b; the retro entries marked `proposed`; the judgment calls of 4.2a to 4.2g; EarthCiv; `DATA_AUDIT.md` for the first post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## Next session

**Fable checks 5.1d** and rules on the phone fly run; then Renzo's phone check and the pull request. After the merge: **5.1e, Opus, effort medium**, on a branch from `main`. Kickoff: "Read HANDOFF.md, then session 5.1e in docs/PHASES.md and the PLAN.md sections it cites. Do that session only, to its acceptance checks, then hand off."

## Gotchas found this session

- Python's text mode on Windows writes CRLF; a file edited that way fails `format:check` until Prettier rewrites it.
- A press on the map moves the focus, and the search list closes with it, before the tap is known: whether the list was open is read at the press (as the legend card's focus is).
- A fly has about ten frames, so its 95th percentile is its longest frame.
