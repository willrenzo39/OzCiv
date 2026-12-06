# HANDOFF — 2026-12-06 — after session 6.3 part c (the deployed site, checked; built, waits for Fable's check)

## State now

- **6.3a is merged:** 6.3a-1 to 6.3a-4 are pull requests 62 to 65; `main` is at `4432995`. The previous hand-off is `docs/handoff-archive/2026-12-06-after-6.3a-3.md` (it said 6.3a-3 waited for a push; it is merged as pull request 65).
- **6.3 part b is done**, by Renzo on 2026-12-06: the Vercel project `oz-civ`, created from the GitHub repository, on the free address `https://oz-civ.vercel.app`, built from `main` at `4432995`, no environment variable set. PLAN §14's domain line now records the decision.
- **6.3 part c is built**, on two local branches, each one commit, neither pushed:
  - `p6/6.3c-deployed` (this branch, from `main` at `4432995`): rows 1 to 9 run against the address, this hand-off, the session table in `docs/PHASES.md`, PLAN §14's domain line, `docs/retro.md`. No code or test changed.
  - `p6/6.3c-readme` (from `main` at `4432995`, not from this branch): row 10, `README.md` only.
- Nothing was done in Vercel's dashboard or through any Vercel tool. No dependency added; nothing under `data/frozen/` touched.

## Part c's rows, against https://oz-civ.vercel.app (2026-12-06, 12:58 to 13:09)

**Before row 7: the processor could not be sampled.** The session's permission classifier refused the five-second `Get-Process` sample at 13:05; it was not worked around, and row 7's numbers carry that caveat.

| Row | Asked for | What came back | Result |
| --- | --- | --- | --- |
| 1 | `/r/sydney-inner-city`, `/regions`, `/about` answer 200 with their pages, without `.html` | `curl`: 200 `text/html` each (102,110, 725,717 and 27,719 bytes); titles "Sydney Inner City · Finance District \| OzCiv", "All regions \| OzCiv", "About \| OzCiv"; headings "All regions" and "About OzCiv". `/` 200 too. No `cleanUrls` needed | Pass |
| 2 | `/r/no-such-region` answers 404 with the site's own page: its heading and its two links | `curl`: 404 `text/html`, 13,085 bytes, title "Page not found \| OzCiv"; `<main>` holds the heading "No such page", "Nothing lives at this address." and the links "Back to the map" (`/`) and "All regions" (`/regions`) | Pass |
| 3 | A page, the 404 and a file under `/data/` carry 6.1c's five headers and `Strict-Transport-Security`; a file under `/_next/static/` carries the cache header | `curl -D -` on `/r/sydney-inner-city` (200), `/r/no-such-region` (404) and `/data/regions.v1.json` (200): each carries `Content-Security-Policy` (the value in `vercel.json`, letter for letter), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` and `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`. `/_next/static/immutable/chunks/1q6rqvg3wqq2q.js` (200) carries `Cache-Control: public,max-age=31536000,immutable` (the host writes it without the spaces `vercel.json` has; same directives) and the same six | Pass |
| 4 | On `/` and three region pages, `og:image` is a full `https` address on the site's host and answers 200 with a 1,200 × 630 PNG | `/` → `https://oz-civ.vercel.app/share-card.png`; `/r/sydney-inner-city`, `/r/melbourne-city`, `/r/christmas-island` → `https://oz-civ.vercel.app/share/<slug>/card.png`. Each: 200 `image/png` (226,084, 143,858, 149,853, 76,803 bytes), PNG signature, 1200 × 630 read from the header | Pass |
| 5 | `/sitemap.xml` and `/robots.txt` answer 200, name the site's host, and are byte for byte row 6's local `out/` | `sitemap.xml` 200 `application/xml`, 22,895 bytes, 343 `<loc>`, every one on `https://oz-civ.vercel.app`; `robots.txt` 200 `text/plain`, 71 bytes, `Sitemap: https://oz-civ.vercel.app/sitemap.xml`. `cmp` with `out/sitemap.xml` and `out/robots.txt`: identical. Beyond the row: the ten files under `/data/` are also byte-equal to `out/data/` | Pass |
| 6 | `OZCIV_SITE_URL=<address> npm run build`, then the same with `OZCIV_E2E_URL=<address> npm run test:e2e` passes | build exit 0 (13:01:47 to 13:02:19), on this branch's tree, which is `main` at `4432995`, the commit the host built. `test:e2e` exit 0 (13:02:36 to 13:05:21): 416 passed, 328 skipped, none failed or flaky; the same counts as the local run in the last hand-off. `playwright.config.ts` takes its base address from `e2eTarget`, which with the variable set starts no server | Pass |
| 7 | `npm run lighthouse` pointed at the address; numbers beside 6.1d's | `OZCIV_E2E_URL=https://oz-civ.vercel.app npm run lighthouse` exit 0 (13:05:47 to 13:08:40). Table below. **Processor not sampled:** the session's permission classifier refused the five-second `Get-Process` sample; not worked around. Nothing else ran in a browser from this session during rows 6 and 7 | Pass (every page at or above the bar of 90, 95 and 2,500 ms), with that caveat |
| 8 | The deploy was not refused for `out/`'s 114 MB | Not refused, by the evidence I have: the site answers from the host (`X-Vercel-Cache: HIT`) on every address asked above, including four share images and all ten data files, byte-equal to a local build of `4432995`. I did not look in Vercel | Pass, by inference |
| 9 | On `/`, each of the ten data files is asked for once | Held by row 6's suite in Chromium (the `desktop` project; the `phone` project skips them): `load.spec.ts` "acceptance row 4: each file once, in two stages" and "6.3a-2 row 1: no preload", each on `/` and `/r/sydney-inner-city`, passed against the address. The second asserts the requests are exactly the seven first-stage files and `regions`, `national`, `sources`, once each | Pass |
| 10 | The README says the map is live, gives the address, "What it does" in the present tense; a pull request of its own | On branch `p6/6.3c-readme`, one commit, not pushed. Other places that still say the map is not live: below | Pass on the branch; its pull request waits for Renzo |

### Row 7 beside 6.1d's

Performance, middle of five (the five runs); Accessibility 100 on every run of every page here and in 6.1d.

| Page | Here: the host | 6.1d, Fable, quiet PC (local `out/`, gzip 9) | Here: largest paint, phone run / ordinary line | 6.1d: ordinary line |
| --- | --- | --- | --- | --- |
| `/` | 98 (98, 98, 98, 98, 98) | 96 (94, 96, 96, 96, 95) | 2,227 / 775 ms | 895 to 1,011 ms (map pages) |
| `/r/sydney-inner-city` | 98 (98, 98, 97, 98, 98) | 95 (96, 95, 95, 96, 95) | 2,365 / 823 ms | 895 to 1,011 ms (map pages) |
| `/regions` | 98 (98, 97, 98, 96, 98) | 99 (99, 99, 99, 94, 98) | 1,546 / 578 ms | 481 or 482 ms |
| `/about` | 100 (all five) | 100 | 939 / 398 ms | 301 or 302 ms |

- Blocking time here, middle run: 101, 75, 140 and 11 ms. 6.1d's quiet-PC phone-run largest paint on the map pages was 2,728 and 2,873 ms; the host reads 2,227 and 2,365. On the ordinary line the host is faster on the map pages (775 and 823 against 895 to 1,011 ms) and slower on `/regions` (578 against 481 or 482 ms) and `/about` (398 against 301 or 302 ms); all are far inside 2,500 ms. `/regions` scores 98 against 99.
- Chromium 159.0.8154.6 (Playwright's); 6.1d's quiet run used the Chromium of that day. The host's numbers are not a like-for-like comparison: they include the real network to Vercel's edge. Session 6.0's note said what the host reads would be found here, and a miss would be Fable's; there is none.

## What was not verified

- Which processes held the processor during row 7 (sample refused).
- That the deploy logs show no warning about size (row 8 rests on the site answering; Vercel was not opened).
- The phone project's copies of row 9's tests (skipped by design, `desktopOnly`).
- A real phone, a real iPad, the share previews in LinkedIn and X: part d, Renzo's.

## Finish line (branch 1)

`npm run format:check` 0 · `npm run lint` 0 · `npm run typecheck` 0 · `npm test` 0. No code changed, so the local `test:e2e`, `perf` and `shots` were not re-run; row 6 ran the suite against the host on the same tree.

## Review (the `review` skill, on branch 1's diff)

Three sub-agents (quality, security, spec), on the uncommitted diff before the commit.

- **Security:** no Critical, no Warning. Two informational notes, both on text carried from earlier hand-offs (the C3 commits and Dependabot alerts are named in a public file); left, as the carry is required unchanged. It confirmed the headers again with its own `curl`; it noted the host also sends `Access-Control-Allow-Origin: *` on pages (harmless for a static public site, not in any row).
- **Quality, Critical, both expected at review time:** the review section was a placeholder (now this section), and neither branch was committed yet (they are committed after this review).
- **Quality, Warnings, fixed:** row 8 marked "by inference"; the gate row carries both caveats; row 7 names its bar; the ordinary line's slower `/regions` and `/about` are said; item 11 (a duplicate of item 2's iPad check) folded into a note beside the carried list.
- **Quality, Warning, left:** item 10's "at 6.3, the domain, the Vercel project" is stale, but the ticket says to carry the list unchanged; the note beside the list says what is done.
- **Spec, fixed:** the processor statement now stands before the table; row 10 reads pass on its branch; the seventh part d bullet is labelled as the table's row d.
- **Spec, drift left as is:** row 3's cache-header note under still-needs-Fable; the second grep for row 10; the extra sections: gate status and gotchas are PHASES §9's template; the finish line and row 7's table are the task's own.

## Row 10: other places that still say the map is not live

`git ls-files` text files (not `docs/handoff-archive/`, not `docs/PHASES.md`, not this file) grepped, ignoring case, for "not live", "under construction" and "will do". On `main`, `README.md` lines 5 and 7 (row 10's own lines, changed on `p6/6.3c-readme`). Elsewhere, listed, not edited:

- `docs/AUDIT.md:115`, finding F4: quotes the README's "is not live yet" as the finding; it is a record of the audit, not a claim.
- `docs/DATA_AUDIT.md:108`: "Under Construction" is a power station's status in the source data. Not about the map.
- `docs/retro.md:121`: "the build will do" in a proposed checklist line. Not about the map.

A second grep for "not yet live", "isn't live", "coming soon", "not deployed" and "before the launch" found only plans for the launch kit (`docs/PLAN.md:692`, `docs/AUDIT.md:178`), not claims that the map is not live. No other place says the map is not live.

## Frozen artifacts

Not touched by this session; unchanged from `docs/handoff-archive/2026-12-06-after-6.3a-3.md` (`git diff main -- data/frozen` is empty).

## Next session

- Fable checks part c (this table, and branch `p6/6.3c-readme`).
- Then, on Renzo's word, the push and pull requests of `p6/6.3c-deployed` and `p6/6.3c-readme`; Renzo merges them. Each merge to `main` is a production deploy.
- Then part d (Renzo) and 6.4.

## Tier-tagged open items

- **Still-needs-Fable:**
  - The check of part c.
  - Row 3: the host writes the cache header as `public,max-age=31536000,immutable`, without the spaces of `vercel.json`. Same directives; the row is marked pass. Fable to confirm that reading.
  - Row 7 was read without a processor sample (refused). The numbers pass the bar; whether they stand without one is Fable's.
- **Opus-ready:** none new. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:**
  1. The word to push `p6/6.3c-deployed` and `p6/6.3c-readme` and open their pull requests; their merges.
  2. **His checks, carried to 6.3 part d:** his minute as a stranger on his phone; a real trackpad; the frame gap on his phone; a share card where Housing is 10 (A10); the screen reader if he wants it; an iPad (B2) and Safari on a Mac (B7) if he has them.
  3. **The five architecture proposals** (`docs/AUDIT.md` §8): approve each or none. Fable's advice: none before the launch; then 3 and 2.
  4. **Dependabot alerts are off** on the repository (C2). Fable's advice: turn them on.
  5. **The two old commits** that hold the home-network address and the account path (C3): rewriting them is a force-push. Fable's advice: leave them; the address is a private one and says little.
  6. **`docs/decisions/0011-data-licence-rule.md`** is still "proposed", and its one check of the cyclone data's terms is not made (C4).
  7. **`numpy`, `shapely` and `pyproj`** are imported and not declared; PLAN §4.4 does not list `numpy` (D4).
  8. **`DATA_AUDIT.md`'s empty Grid table** (F3): before a post links there.
  9. **`task-progress.md`** and two prompt files under `docs/` (F6): keep or delete.
  10. **Unchanged from earlier hand-offs:** at 6.3, the domain, the Vercel project and the share previews; before 6.4, the name; the two things Fable ruled in 6.1d that he can overrule, and 6.1d's ruling 12; the retro entries marked `proposed`; the older list in `docs/handoff-archive/2026-12-05-after-6.0-lighthouse.md`, item 6.
  - Items 2 to 10 are carried unchanged from `docs/handoff-archive/2026-12-06-after-6.2-audit.md`. Two notes beside them, not edits: of item 10, the domain and the Vercel project are now done (part b) and the share previews remain; item 2's iPad check is to be made with total canvas memory in mind (6.3a-2's hand-off).

### Part d's checks (carried unchanged from `docs/PHASES.md`, each to be answered done or not done)

- His own minute as a stranger on his phone: is it obvious what the site is and what to do. `/` has no line saying what it is beyond the search prompt and the pill; if he wants one, that is a ticket.
- A real trackpad on the desktop map: a two-finger scroll and a pinch.
- The frame gap on his phone: a slow drag across the map, watching for a stutter.
- One share card where Housing is 10: is it clear that 10 is the most pressure (AUDIT A10).
- If he wants it: five minutes with his phone's screen reader on a region page.
- If he has one: the site on an iPad (AUDIT B2), and Tab through Data & Sources in Safari on a Mac (AUDIT B7).
- From the session table's row d: LinkedIn's Post Inspector and a draft post on X for `/` and three region pages; the site on his own phone; his yes before any post.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-1 to 6.3a-4 merged | Pass | `main` at `4432995` (pull requests 62 to 65) |
| 6.3 part b | Done (Renzo) | `https://oz-civ.vercel.app` answers; project `oz-civ` |
| 6.3 part c | **Built; rows 1 to 9 pass (row 7 without a processor sample, row 8 by inference), row 10 on its branch; waits for Fable's check** | The table above |
| 6.3 part d; 6.4 | Not run | |

## Gotchas found this session

- The host serves `/_next/static/` under `/_next/static/immutable/chunks/`; `vercel.json`'s `/_next/static/(.*)` still matches it.
- The processor sample before Lighthouse was refused by the permission classifier, as in 6.3a-3; a ticket that wants it should have Renzo run it.
