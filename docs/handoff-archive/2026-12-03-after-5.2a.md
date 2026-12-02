# HANDOFF — 2026-12-03 — 5.2a merged; ticket 5.1f (the map makes room for the panel) written and ready to build

## State now

- **2026-12-03: 5.2a is merged** (PR #42, `main` at `9bc685c`, CI green). On the pull request one of ruling 10's tests failed in CI and was fixed there (`4414271`): it asserted the pill's height in px, which another font changes; it now reads that the button's padding does not change the pill's box. **Next: build 5.1f**, a ticket Fable wrote on branch `p5/5.1f-map-makes-room` from Renzo's request at the phone check (below), to the reading he confirmed. Everything below this bullet is 5.2a's record, kept for the builder.
- **5.2a was built** on `p5/5.2a-receipts`: Fable's ticket commit `efc0060`, the build `e9f1e63`, Fable's check written as ruling 10 (`cb6520a`), then the fix commit on top. Not pushed, no pull request (that waits for Renzo's phone check, shared ruling 6). `main` is still `4668aba`.
- **Ruling 10's three fixes**, each with a `fable: …` test run red first (unit file and `e2e/receipts.spec.ts`):
  1. A file's size says its unit: "20,000,485 bytes" (in `sourcesModel`; my row 1 test updated to match).
  2. The pill's note button is at least 36 px high (37.75 px at 1,024 × 768, 51.75 px on the phone project; it was 15.75 and 29.75), by 11 px padding a negative margin takes back. The pill keeps its box: 31.75 px at 1,024, 45.75 px on the phone, as measured on `e9f1e63`.
  3. With the focus on the page's body, the drawer still stops every key from reaching the map but prevents only `Esc` and `Tab`: `Ctrl+R`, `F5`, `Alt+ArrowLeft` and `Ctrl+F` come back not prevented; `c` and `2` still do nothing to the map.
- What it wrote:
  - `src/lib/receipts.ts`: `sourcesModel(data)` and `bendsModel(data)`, pure, from the site files (rulings 3 and 4). `src/lib/site.ts`: `REPO_URL` alone.
  - `src/lib/urlstate.ts`: `sourcesParam(search)` (ruling 6). `HexMap.tsx` reads it before the controller writes the address, so 5.1e's write drops it.
  - `src/components/sources/Receipts.tsx`: the drawer, loaded with `lazy(() => import())` on first open. `context.ts`: `ReceiptsContext` (what opens it), `LINK` and `TALL_LINK`. `Guard.tsx`: an error boundary round the drawer (from the review).
  - Link words made buttons: `LayerRail.tsx` (the new foot), `Legend.tsx`, `Pill.tsx` (the whole note line), `Panel.tsx` ("Where the map bends"), `SourceNote.tsx` ("Open in Data & Sources", so the compare view's rows too). `noteLine` returns `link` apart from `text`.
- Tests: `src/lib/receipts.test.ts` (rows 1 and 2), `e2e/receipts.spec.ts` (rows 3 to 13, six `review: …` tests and four `fable: …` tests), four pictures in `tests/shots/shots.spec.ts`.
- The previous hand-off is `docs/handoff-archive/2026-12-03-after-5.1e.md`.

## Session 5.2a: the acceptance rows

Rows 1 and 2 in Vitest; rows 3 to 13 in `e2e/receipts.spec.ts`, each test named `acceptance row N: …`, at three sizes unless the row names one. Before any code: 36 e2e tests failed on the unchanged build (3 passed that check an absence: `/?sources=x`, and row 10's script check), and the unit file failed on the missing module.

| # | Check | Result |
| --- | --- | --- |
| 1 | 20 entries in order; `a4-census-gcp` 12 / 335, four notes, "Fetched by script on 28 November 2026."; `a1` all 340; `b10` 1 / 264; `b9-forests` terrain, by hand; `b3` curated, 44 rows; `a3` 8 files; `b6`'s two DOIs; `b2`'s last note | Pass |
| 2 | Eleven rows in order; Sydney 47, ×2.6, 18.2, 47; Adelaide ×4.0; the six sentences from the data | Pass |
| 3 | Journey 2 at three sizes: tile, income row, "Open in Data & Sources"; entry in view, focused, scrolled (`scrollTop` > 0), its four texts | Pass |
| 4 | Rail button → first tab; legend link, panel link, "All 11 enlarged cities" → second; pill line at 1,024 and phone; phone links ≥ 36 px | Pass |
| 5 | Close 36 × 36, focus back; Esc keeps the selection; scrim click misses the field; pill + open card, one Esc; phone tap; `?sources=1` → focus on the map | Pass |
| 6 | Two tabs, ArrowRight/Left, heading, table, "Not about the drawing"; Tab and Shift+Tab stay inside | Pass |
| 7 | Sydney's outlined bar widest; solid = 18.2 ÷ 47 within 1 px; Newcastle = 3 ÷ 47 within 1 px | Pass |
| 8 | Phone: body `overflow-y: auto`, takes the pointer; a slow swipe raises `scrollTop`; `data-cx` unchanged | Pass |
| 9 | `?sources=bends` and `?sources=1` open their tabs and leave the address | Pass |
| 10 | 20 titles: `target=_blank`, `rel` noopener noreferrer; no script of `out/index.html` holds "Files and checksums" | Pass |
| 11 | Earlier tests pass (one edit, judgment call 1); perf, size; the four pictures exist | Pass |
| 12 | Under the drawer `c`, `2`, `+`, `/`, ArrowUp and the wheel do nothing; Esc leaves the compare view; `r&sources=1`; `sources=x` | Pass |
| 13 | 888 × 378: the drawer is the window; Close 36 × 36, focus back to the link; panel 344 px | Pass |

**Finish line** on the final code (after ruling 10's fixes), in order (`npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`): every step exited 0. **335 unit tests** (315 before 5.2a). **E2e: 203 passed, 147 skipped** (rows meant for the other project).

**First load:** 172.9 KB before 5.2a; **174.0 KB** after (213.6 KB with the `nomodule` polyfills). The drawer and its model are in their own chunk.

**Frame time** (`npm run perf`, twelve runs, final code; this PC, headless Chromium, no graphics card):

| Run | p95 | Longest frame | Target |
| --- | --- | --- | --- |
| Desktop gestures ×5 | 0.2 ms | 3.7 to 7.8 ms | p95 ≤ 16.7 ms |
| Phone ÷4 gestures ×5 | 0.3 to 0.6 ms | 17.6 to 24.1 ms | p95 ≤ 22 ms, none over 50 ms |
| Desktop fly to 11703 (37 frames) | 6.3 ms, 0.2 ms without redraws | 8.5 ms | p95 ≤ 16.7 ms |
| Phone ÷4 fly to 11703 (13 frames) | 1.9 ms without redraws | 32.5 ms (the bands' redraw) | none over 50 ms; 45 ms stop line |

**Pictures:** four new in `reports/panel/`: `1440x900-sources`, `1440x900-bends`, `390x844-sources`, `390x844-bends` (opened from the address). **Re-taken and changed** (ruling 9: the rail's foot and the underlines): all sixteen in `reports/renderer/`, and in `reports/panel/` sixteen: `1440x900-` and `1024x768-` `sydney`, `sydney-money`, `compare`, `search-syd`; `1440x900-christmas-housing`, `1440x900-picking`; `390x844-` `compare`, `search-syd`, `sydney-half`, `sydney-peek`; `888x378-` `compare`, `sydney`. Unchanged: `390x844-sydney-full-money` (the pill is hidden at full). Fable compared them with `main` pixel by pixel (ruling 10): only the foot and the underlines differ. **After ruling 10's fixes** no picture changed but `1440x900-search-syd`, in 21 pixels inside the wordmark's hexagon (x 18 to 33, y 17 to 20), which these fixes do not touch: re-take noise, so the committed picture was restored.

## Judgment calls (5.2a), for 5.3 unless marked

1. **An earlier test edited** (shared ruling 12; row 11 does not list it): `e2e/panel.spec.ts`'s `rowButton` takes `.first()`, because an open note now holds a second button. Nothing else in it changed.
2. **Type and spacing**, from the panel's scale and the mock's `.bends`: heading "Data & Sources" 26 px display capitals; tabs 11.5 px capitals, the chosen one with a 3 px `accent` underline over a 2 px `ink` rule; padding 20 px (16 under 900 px). An entry: title 15 px bold link, the line 13 px, method and coverage 12 px `muted`, notes a bulleted list 12.5 px, credit 12 px `muted`; the file list is a `<details>` styled like "Why this badge", each file's name a link, then its size, then its `sha256` in 10.5 px monospace. The second tab: heading 19 px display, paragraph `muted`, the mock's table (bars 5 px solid, 6 px outlined with a 1.5 px edge), each bar's number at its right in a 34 px column.
3. ~~The file's size as the bare number~~: ruled by Fable (ruling 10), now "20,000,485 bytes". Calls 1, 4 to 7 and the error boundary were ruled "as built, and it stays"; call 8 is left for Phase 6.
4. **Plural forms** in sentences 1 and 3 ("1 hex", "1 region") and the number word of sentence 6 ("One" … "Ten") are worked out for other counts; today's data gives the ticket's sentences.
5. **The panel's two links** are inline blocks 12 px taller each way, taken back by a negative margin: measured, the "On this map" paragraph keeps its 17.5 px lines. As blocks, the words do not break across lines. The same at every size.
6. **The tablist** is named "Data & Sources"; both tabs share one tab panel, which goes back to its top when the tab changes.
7. **Focus:** the scrim does not take the focus on a press; the dialog itself can take it (a click on plain text inside). Tab keeps the browser's order and wraps only at the ends.
8. **The first open has no stand-in**: until the drawer's code arrives (a few ms here), a key still reaches the map. Not fixed (needs a slow network to see).

## Reviews of the diff (5.2a)

I ran `review` as three parallel reads; the security read used `renzo-security` (OWASP).

- **Security:** nothing to fix. Links carry `noopener noreferrer`; every `href` is from the site files (checked `https:` by the zod schema in tests) or `REPO_URL`; `sources` is an allow-list; the entry is found with `CSS.escape`; no new dependency; nothing on `window`.
- **Quality, fixed** (each with a `review: …` test in `e2e/receipts.spec.ts`, run red first):
  - Tab stuck at the first closed "Files and checksums" (Chromium gives a closed `<details>`' links boxes that cannot take the focus);
  - Tab reached the unselected tab; Tab from a focused entry went to the Close button, not the entry's title; Shift+Tab from the heading;
  - a failed load of the drawer's code took the whole page down (now `Guard.tsx`);
  - a new tab opened part-way down.
- **Spec, fixed:** the file list's name included its "+" (`content: '+' / ''` now; tested).
- **Left:** judgment call 8; an opener under `visibility: hidden` would lose the focus (only if the sheet changes while the drawer is open); the page behind is not `inert` (relies on `aria-modal`); a key with Ctrl while the focus is on the page body is swallowed.

## Fable's check of 5.2a, `e9f1e63` then `1aec678` (2026-12-03)

Done in the planning session, with its own script written from the ticket before the build handed off; not the build's tests.

- **The finish line re-ran green** on both commits, in the ticket's order, every step exit 0. On `1aec678`: 335 unit tests; e2e 203 passed, 147 skipped; first load 174.0 KB (213.6 KB with the `nomodule` polyfills); twelve perf runs, the phone fly's longest frame 33.9 ms; `shots` left every picture byte-identical.
- **The Sources tab against Fable's own working** from `sources.v1.json` and `national.v1.json`: all 20 entries, in order; title and link, the line, how it was fetched, how much it covers, every note, the credit whole, and each file's name, link, size and checksum, or the rows of a curated list. **None differs.**
- **The second tab against Fable's own working** from `map.v1.json`, `regions.v1.json` and the panel's models: the paragraph, the eleven rows, all 22 bars on one scale within 1 px, the six sentences (187 panels do say "outside its true boundary"), the census note and the audit link. **None differs.**
- **What the rulings say that no row asks**, all pass: every control that opens it and the tab each opens, a compare row's note included; the drawer's box at 1,440, 1,024, 900, 899 and 640 px wide; the scrim over the top bar and the map; a scrim click that reaches neither the field nor a tile; the focus back on its opener, or on the map when opened from the address; `c`, `2`, `+`, `−`, `/`, the arrows, `9` and the wheel changing nothing under it; picking still on after it opens and closes; `sources` dropped from the address with `r` and `vs` kept, and four values that open nothing; Tab and Shift+Tab kept inside over 70 presses each way; the first load fetching the drawer's code only when it first opens.
- **What a finger needs:** on the phone project the body is `overflow-y: auto`, `touch-action: pan-y`, `overscroll-behavior: contain`, with no `pointer-events: none` on it or above it or above Close; an emulated swipe scrolled it (617 to 980 px) and at its foot moved neither the map, the page nor the sheet's body; taps landed on both tabs (36 px high), a "Files and checksums" and Close; nothing reaches past the window's right edge. The sideways window by mouse and by emulated touch. Chromium only: Renzo's phone is the check.
- **Pictures against `main`, pixel by pixel:** see the ticket's ruling 10. The fix commit changed no picture.
- **Out of scope, confirmed:** nothing under `data/`, `public/data/`, `scripts/` or the package files changed; the frozen hashes are as below; one earlier test edited by one line (ruled allowed).
- **Faults found:** one in the build (the browser's keys prevented with the focus on the page's body), fixed in `1aec678` and re-checked: `Ctrl+R`, `F5`, `Alt+ArrowLeft` and `Ctrl+F` are no longer prevented, inside the drawer or on the body. Two gaps in the ticket, ruled and fixed there too: the pill's note button (now 38 px high at 1,024 and 52 px on the phone, the pill still 32 and 46 px) and "bytes". Four of Fable's own checks failed first and were Fable's (the four inset regions counted as "outside"; a mark read as a width where it is a colour; a point taken for the scrim that lies in the drawer; "bytes" compared with its space).

## Not checked

- Any real touch device or other browser: everything ran in Chromium. Ruling 7's checks are Renzo's (below).
- A screen reader beyond names and roles. A slow or failing network (ruling 10 leaves two items for Phase 6).

## Renzo-only check before the pull request (shared ruling 6)

**Done on 2026-12-03**, on the build served from this PC (`1aec678`'s code): Renzo was given the steps below and reported "everything works". He did not say which step was tried how often, and did not comment on the second tab's sentences.

The steps: open a region, tap a figure, tap "Open in Data & Sources"; scroll the drawer with a finger; switch tabs; open a "Files and checksums"; close it; hold the phone sideways once, open the drawer from "Where the map bends" and close it with its cross; with no region selected, tap the pill's note line; read the second tab's sentences.

**His one request, in his words:** "when you flip the phone sideways can the map auto center, and also when he panel opens on the right can the map automatically move to the left". This is not 5.2a's: it changes shared ruling 4 (the map moves only when the selection would be hidden), which was Fable's call and his to overrule. He confirmed Fable's reading the same day ("Yes, as you read it"): the map slides by half the panel's width when the panel opens or closes at the right, and a turned phone keeps the place in the middle, with the whole country still fitted if that was the view. That is session 5.1f in `docs/PHASES.md`.

## Tier-tagged open items

- **Still-needs-Fable:**
  - Fable's check of 5.1f's build. Three things in the ticket Renzo did not ask for and may overrule: a double click zooms about the tile it started on (5.1f, ruling 5); the upright phone's sheet is left as it is; a turn keeps the zoom but for the national view and a region's own view (ruling 4).
  - Nothing else for 5.2a: Fable checked the build and the fix commit (above). After the merge, a re-check of ticket 5.2b against 5.2a as merged, then Fable's check of that build.
  - For 5.3: the drawer's type and spacing (call 2); no focus ring on a focused entry or heading. For Phase 6: call 8, and the buttons doing nothing once the drawer's code has failed to load.
  - Carried from 5.1e: calls 1 to 3 and ruling 10's three items for 5.3; from 5.1d: names shaped at load (Phase 6), the half sheet clipping the yields' line at 390 × 844, the grabber's spoken height, the Badges legend card sideways, the chip row's sliver at full; Chromium's lost tap after a fast drag; `roundHalfUp` on a negative half; the frame gap not gated; Phase 6's readiness list; ship-loop retro entries for 3.1f, 3.3e and 4.2a to 4.2e; `fetch` retries; the empty Grid table in `DATA_AUDIT.md`; the flaky first frame.
- **Opus-ready:** 5.1f. Then 5.2b, once 5.1f is merged.
- **Renzo-only:**
  1. Done: 5.2a's pull request is merged. For 5.1f: your phone check before its pull request. Sentences this build puts on the page: every string of rulings 3 and 4 (a file's size with "bytes"), "Data & Sources", "Close Data & Sources", "Sources", "Where the map bends the truth", and the note's link words "Where the map bends" and "All 11 enlarged cities".
  2. Carried: the frozen sentence that overstates (Tumut – Tumbarumba's "100%"); the Roboto Condensed files before 5.2c; the Acknowledgement of Country before 5.2b's pull request; the phone check for 5.2b; the retro entries marked `proposed`; the judgment calls of 4.2a to 4.2g; EarthCiv; `DATA_AUDIT.md` for the first post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (`git status` shows nothing under `data/`, `public/data/`, `scripts/` or the package files).

## Next session

**5.1f, Opus, effort medium**, on `p5/5.1f-map-makes-room` (already cut from `main`, with Fable's ticket commit on it). Kickoff: "Read HANDOFF.md, then session 5.1f in docs/PHASES.md and the shared rulings it amends. Do that session only, to its acceptance checks, then hand off." Then Fable's check, Renzo's phone check, the pull request on his word; then a re-check of ticket 5.2b and **5.2b**.

## Gotchas found this session

- A key stopped at the drawer's root never reaches React's own listener higher up, so the drawer's keys (the tabs' arrows, Tab, Esc) are native listeners, not `onKeyDown`.
- Chromium gives the links in a closed `<details>` client rects; filter on the `details` ancestor, not on boxes, when working out what Tab reaches.
- `next build` type-checks the test files too: a unit test written before its module stops the build (move it aside for the red run).

## How Renzo opens this build on his phone

On the PC, in the repository, run `npm run build`, then `node e2e/serve-out.mjs 4173`. The server listens on every interface; Windows may ask to allow Node through the firewall. On the phone, on the same home network, open the PC's address with `:4173` (it was `http://192.168.0.56:4173` on 2026-12-02; `ipconfig` shows the PC's IPv4 address). Stop the server with Ctrl+C when done.
