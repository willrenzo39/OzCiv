# OzCiv — the end-to-end audit (session 6.2)

Made on 2026-12-05 and 2026-12-06 by Fable, with fresh eyes, on `main` at `91f53a4`. Nothing in the code changed: this session wrote documents only. The fixes are session 6.3a's, cut in `docs/PHASES.md` §8.

## 1. The answer in short

- **The site reads as Australia, a stranger can use it, and its numbers are the ABS's.** 149 of 150 figures checked against the ABS match exactly.
- **Five things tell a visitor something that is not so.** Each is ruled here and none is left open: every one is a row of 6.3a.
  - "National median" is not Australia's figure (A1).
  - Four territories show zero disasters where the source does not cover them (A2).
  - Two regions of five and seven people are scored like any other (A3).
  - Seventeen regions' generation is understated without saying so (A4).
  - The drawer's list of what the map bends leaves three things out (A5).
- **Two things make the site worse on Apple devices,** which no test had run on: Safari downloads the first seven data files twice (B1), and the map is probably blank on a large iPad (B2). Both are in 6.3a.
- **Nothing found is a security hole.** `npm audit` is clean, the branch is protected, and the response policy holds.
- **Not done:** Renzo's three checks (section 9). Nothing here was measured on the real host or on a real Apple device.

## 2. How it was made

| Task of the ticket | Who | What was done |
| --- | --- | --- |
| 1. The stranger's walk | Fable | The built `out/`, served locally, at 390 × 844 and at 1,440 × 900, before any code was read |
| 2. Two-axis review | Fable, four Opus readers | Standards: the site's code, the pipeline, security. Spec: PLAN clause by clause, with the rulings that amend it |
| 3. ABS spot-check | A Sonnet reader | Ten figures for each of 15 regions, against the ABS's API, QuickStats and one workbook |
| 4. Other browsers | A Sonnet reader | The e2e suite once in Firefox 159 and once in WebKit 27.2 |
| 5. Architecture | Fable | Proposals only (section 8). The `improve-codebase-architecture` skill the ticket names was not in this session; the pass was made by judgment |
| 6. The items 6.0 left | Fable | Each looked at once more, with a script (section 7) |

- **Each reader's report** is in the session's notes folder, `6.2-logs/`, outside the repository.
- **Fable checked what it carries here** against the code or the data. Where a finding was traced and not reproduced, it says so.
- **Cost:** two Sonnet readers and four Opus readers, about US$18, said before they started.

**Severity.** *High*: a visitor is told something untrue, or loses the site. *Medium*: a visitor could be misled, or a class of visitors gets a worse site; fix before the first post. *Low*: small and real. *Note*: recorded, no action.

**Tier.** *Opus-ready* names the ticket that fixes it, or *later* for the list in section 10. *Renzo-only* is his to do or decide. *Ruled* was *still-needs-Fable* and is settled here: the ruling is in the row.

## 3. The punch list

### A. What a visitor is told

| # | Finding | Severity | Tier |
| --- | --- | --- | --- |
| A1 | **"National median" is the median of the 340 regions, not Australia's figure.** Every panel row, every compare row and the About page say it. The ABS's own figures for Australia: median age 38 (the site says 39), median weekly household income $1,746 (site $1,682), median weekly rent $375 (site $353). **Ruling:** the words become "median region", and About says what that is | High | Opus-ready, 6.3a-1 |
| A2 | **Zero declared disasters where the source has no rows.** The disaster file covers the six states, the ACT and the NT. Christmas Island, Cocos (Keeling) Islands, Jervis Bay and Norfolk Island show "0" and a Hazard yield of 1, "least pressure"; Christmas Island shows that beside eight cyclones. PLAN §2.3: a missing value is shown as missing. **Ruling:** for a region of the Other Territories the count is `not_published` and the Hazard yield is none. No other region's yield moves (computed); every other region's standing on that row is then among 336 regions, not 340 | Medium | Opus-ready, 6.3a-3 |
| A3 | **Two regions of 5 and 7 people are scored like any other.** Illawarra Catchment Reserve: Gold 10, the High Income trait, "$3,249 a week, higher than 99.4%". Blue Mountains – South: growth "+16.7%" (six people became seven), median age 70 "the highest of 340 regions". Each panel does open with "5 people live here". **Ruling:** the figures stay, as 3.1a ruling 4 has it for published medians; a region of under 100 people says so in one line above its yields, and the drawer names them. Growth is not added to the `low_count` rule: that would move the frozen spread unit of growth from 0.0935 to 0.0918 for a problem the line solves for every figure of the two regions | Medium | Opus-ready, 6.3a-1 |
| A4 | **Generation is understated where a station has no recorded capacity.** 21 of the 412 stations, in 17 regions, add no megawatts (3.1c ruling 7); the source's note says so, the region's row does not. Bundaberg shows 0% renewable and holds Childers Solar Farm. Central Highlands (Tas.) shows 952 MW against the Powerhouse rule's 1,000, without Cattle Hill Wind Farm. **Ruling:** the capacity row of such a region says how many of its stations have none recorded | Medium | Opus-ready, 6.3a-1 |
| A5 | **"Where the map bends the truth" leaves three things out** (PLAN §13.5: every distortion is listed). A marker sits on its region's nearest hex, not at its true place. A hex outside its region's true boundary shows its region's ground on Terrain, Cyclones and Black Summer. On Population, a hex's colour is OzCiv's own estimate. **Ruling:** three sentences are added | Medium | Opus-ready, 6.3a-1 |
| A6 | About says a yield rests "on one real figure". Science is an average rank on three measures; Housing divides one figure by another. **Ruling:** new words | Low | Opus-ready, 6.3a-1 |
| A7 | The Hazard yield reads "1 declared disasters" | Low | Opus-ready, 6.3a-1 |
| A8 | The drawer gives the cyclone source's period as "1980 to the newest fix in the files": a note to a maintainer, not a period. The metric's own label says "January 1980 to November 2026" | Low | Opus-ready, 6.3a-3 |
| A9 | The licences are named and not linked. CC BY asks for a link to the licence. About's "Licences" line and the README are the place; the README omits CC0 | Medium | Opus-ready, 6.3a-1 |
| A10 | A share card can read "HOUSING 10" with no word that 10 is the most pressure. The figure under it ("30.4× to income") says which way it runs | Low | Renzo-only: his eye on a card at 6.3 part d |
| A11 | Perth City's degree share is 48.2% here and 48.1% in QuickStats; the other fourteen regions match to the decimal. The ABS adjusts small cells differently from table to table | Note | Ruled: left |
| A12 | The four hazards of the Other Territories aside, a cyclone count in a southern region (Eyre Peninsula, 3) looked wrong and is right: the rule is a track at cyclone strength within 100 km since 1980, and the drawer says so | Note | Ruled: left |

### B. What the site does

| # | Finding | Severity | Tier |
| --- | --- | --- | --- |
| B1 | **Safari asks for each of the seven first-stage files twice.** WebKit does not hand a `preload` to a later `fetch` (its bug 268370 describes this page's exact markup). Playwright's WebKit: 17 requests for 10 files, and seven "preloaded but not used" warnings. An iPhone downloads 67.5 KB twice, beside the script. Fable's probe of ten forms of the link and the request found none that all three engines reuse. **Ruling:** the requests start from a small inline script instead; the prototype asks once in every engine and draws the map about 55 ms sooner in Chromium on the ordinary line | Medium | Opus-ready, 6.3a-2 |
| B2 | **On a large iPad the map's canvas is over Safari's limit.** iOS and iPadOS up to 17 refuse a canvas of more than 16,777,216 pixels. The map's base canvas is four times the map's area at double density: 21.5 million pixels at 1,024 × 1,366, 18.6 million sideways. An 11-inch iPad is just under (15.9 million). Not seen on a device. **Ruling:** on a coarse pointer the backing scale is lowered until the canvas fits | Medium | Opus-ready, 6.3a-2 |
| B3 | A missing address shows Next's bare "404" with no way back. 6.3 part c expects the site's own page | Low | Opus-ready, 6.3a-1 |
| B4 | If the map cannot start (no 2D canvas) on an address with `?sources=`, the drawer's key guard stays on, and no key but Esc reaches the page's own handlers on the failed page (the `/` that focuses the search, for one; the browser's own keys, Tab among them, still work). Traced in `HexMap.tsx`, not reproduced | Low | Opus-ready, 6.3a-2 |
| B5 | Canvas memory on a fine pointer: 148 MB at 1,440 × 900 double density, 247 MB at 1,920 × 1,080, 455 MB on a 5K screen; half as much again during a layer change. A phone holds 45 MB | Low | Ruled: left. A desktop has it, and a lower scale would blur the names on the screens that show them best |
| B6 | Firefox: Tab stops on the legend card's scrolling box before its buttons (Firefox makes every scrolling box a stop). Nothing is lost | Note | Ruled: left |
| B7 | WebKit: Tab does not walk the drawer's links. That is Safari's own default (links take Option-Tab); whether focus can leave the open drawer in real Safari was not established | Low | Renzo-only: one look on a Mac, if he has one |
| B8 | Small things from the walk: on a phone, compare flies the map to B and A is off screen; at city zoom a banner can cover hex names; the desktop legend card covers part of Kangaroo Island; after an arrow key the selected region can sit partly under the panel; `/regions` on a phone shows two columns at a time | Note | Ruled: left. None misleads |
| B9 | A window under about 342 px tall and upright gives the map a negative area (`view.ts`). No phone is that short | Note | Ruled: left |

### C. Security and the repository

| # | Finding | Severity | Tier |
| --- | --- | --- | --- |
| C1 | The triage skill tells an agent to "reproduce from the steps given" and "open the cited source" in an issue a stranger wrote, and nowhere says that text is data, not instruction | Medium | Opus-ready, 6.3a-1 |
| C2 | Dependabot alerts are off on the repository (`gh api …/vulnerability-alerts` answers 404). **Closed 2026-12-07:** alerts and security updates are on | Low | Done |
| C3 | Archived hand-offs held the PC's home-network address and a path with the Windows account name. **Fixed here** in the files. Two old commits still hold them; rewriting history is a force-push | Low | Renzo-only (the history) |
| C4 | `docs/decisions/0011-data-licence-rule.md` is still "proposed", and its one-time check of the cyclone data's terms against NOAA's has not been made. **Closed 2026-12-07:** the check is made (`DATA_AUDIT.md`, field note of that date) and Renzo accepted the record with IBTrACS as its one named exception | Low | Done |
| C5 | The policy could also say `script-src-attr 'none'`, drop `data:` from `img-src`, and add `Cross-Origin-Opener-Policy: same-origin` | Note | Opus-ready, later |
| C6 | `ozciv fetch` records each file's sha256 and nothing compares it again; a redirect from https to http is followed | Low | Opus-ready, later |
| C7 | 6.3 part c's header row looked at a page and a script only. **Fixed here:** it now also asks a missing address and a data file | Low | Done |

**Checked and sound:** `npm audit`, with and without development tools, finds nothing. `main` needs the `Site` and `Pipeline` checks and a review, for administrators too. Private vulnerability reporting is on. The address's parameters are parsed strictly; no page writes raw HTML; every outside link carries `rel="noopener noreferrer"`; all 20 sources are credited; the workflow's actions are pinned by hash.

### D. The pipeline

| # | Finding | Severity | Tier |
| --- | --- | --- | --- |
| D1 | A failed `ozciv audit` still rewrites its reports, and `ozciv build` checks only that its table equals the committed one. After a refresh the audit rejects, the build would still publish. **Closed 2026-12-10:** ticket L4 in `docs/PHASES.md` (pull request 86). `ozciv audit` writes a pass mark, `reports/audit_pass.json`, and `ozciv build` writes no site file unless the mark says passed for the same tables and the same files | Low | Done |
| D2 | A source's period in the drawer is a constant in its module, copied at fetch time; only the metric labels are checked against the data | Low | Opus-ready, later |
| D3 | "The newest year a measure has" is written twice, and the check tests its own copy | Low | Opus-ready, later |
| D4 | `numpy`, `shapely` and `pyproj` are imported directly and arrive only through other packages. PLAN §4.4 approves the last two and does not list `numpy`. **Closed 2026-12-07:** Renzo approved `numpy`, and all three are declared in `scripts/pyproject.toml` | Low | Done |
| D5 | The 3.1d draft rules still run in every audit and print in `reports/distribution_report.md`, where they read like the live rules | Note | Opus-ready, later |

**Checked and sound:** 602 pipeline tests pass. A full offline rebuild gave all nine site files byte for byte (PLAN §13.1). No join drops or doubles a region; no missing value is written as zero apart from A2; every missing value carries its flag.

### E. The site's code

| # | Finding | Severity | Tier |
| --- | --- | --- | --- |
| E1 | `MetricRow` and `CompareView` decide a value is missing by matching its words ("no data"), which `panel.ts` writes elsewhere. **Closed 2026-12-27:** ticket L9 (its spec is outside the repo; pull request 104). `panel.ts` sets `missing` on every row, `compare.ts` carries it to each side, and both components read it. A test holds it to the words on every row of the 340 regions. No visible change | Low | Done |
| E2 | `tests/size.mjs` keeps its own copy of which files are the first stage. **Closed 2026-12-27:** ticket L9 (pull request 104). The two lists are in `tests/size-lib.mjs`, which `size.mjs` imports; plain Node cannot run `data.ts`, so they are still a copy, and a unit test fails if they differ from `FIRST_STAGE` and `SITE_FILES` in `src/lib/data.ts` | Low | Done |
| E3 | "The hexes of each region" is built in three modules, and the three filters already differ. **Closed 2026-12-10:** ticket L3 in `docs/PHASES.md` (pull request 88). `regionHexes` in `src/lib/topology.ts` is the one place a region's hexes are worked out, with one filter (the cell has a region); the outlines, the city labels and the legend's note call it. No visible change. Three gaps in its tests are listed at the end of the ticket | Low | Done |
| E4 | `controller.ts` is 1,361 lines and `HexMap.tsx` 866, with about twenty refs that mirror state; B4 came from one going out of step | Low | Section 8, proposals 1 and 2 |
| E5 | Five comments point at the wrong file or an old session (`camera.ts:3`, `TopBar.tsx:9`, `size-lib.mjs:2`, `urlstate.ts:20`, `draw.ts:223`) | Low | Opus-ready, later |

**Checked and sound:** no network call at build, no `next/font/google`, strict parsing of the address, the two-stage load cleans up after itself, and no test opened was hollow.

### F. The spec and the documents

| # | Finding | Severity | Tier |
| --- | --- | --- | --- |
| F1 | PLAN §10 asks for a one-line description of each wonder. None was written and no surface shows one. **Ruled and fixed here:** PLAN §10 is amended; the line is dropped | Low | Done |
| F2 | The carried question from 6.1c: what the tests that read `out/` should do under `OZCIV_E2E_URL`. **Ruled and fixed here:** they stay as they are and read the local build; 6.3 part c builds that commit with the host's address first, and compares the host's sitemap and `robots.txt` with it byte for byte | Low | Done |
| F3 | `DATA_AUDIT.md`'s Grid table is still empty (PLAN §12). Fable's view is unchanged: fill it before the first post that links there. **Closed 2026-12-07:** the row is filled by hand; ticket L1 in `docs/PHASES.md` teaches `ozciv audit` to write it (merged 2026-12-10, pull request 85) | Low | Done |
| F4 | The README says the map "is not live yet" and asks for Node 22; `npm run lighthouse` needs 22.19 | Low | Opus-ready: 6.3a-1 (Node), 6.3 part c (the status line, once live) |
| F5 | About names three of PLAN §2.3's four restored names; Purnululu is on the map and not in the sentence | Note | Opus-ready, 6.3a-1 |
| F6 | `task-progress.md` at the root is stale since 2026-11-29; `docs/fable-plan-prompt.md` and `docs/ship-loop-retrofit-prompt.md` are prompts, not documents of the project | Low | **Ruled 2026-12-09 (Renzo):** `task-progress.md` is deleted; the two prompts are moved to `docs/handoff-archive/` as the record of how the project started |
| F7 | `/regions` drops the "summed from smaller areas" chip. It is a sum of published figures, not an estimate, and the panel carries the chip | Note | Ruled: left |
| F8 | PLAN §11.1 wants every number without the map. The per-hex values of Population, Cyclones and Black Summer are colour only. **Ruled:** "every number" is every number the site prints; the region's figure for each is in the panel and `/regions` | Note | Ruled: left |
| F9 | Three stale lines in `HANDOFF.md` and the session table | Low | Done |

**The spec otherwise holds.** 26 departures from PLAN are each covered by a ruling or a decision record. The Indigenous population share drives no badge, yield, rank, compare row or table column. The Acknowledgement of Country opens About. `package.json` matches PLAN §4.4.

## 4. The stranger's walk

**On a phone (390 × 844).** The map is Australia at a glance. The search prompt and the pill say what to do; "Byron" finds Richmond Valley – Coastal. A tap opens the sheet at half with the region's own address. "Why this badge" shows the rule, the threshold and the region's number. A figure's note names its source and table, and "Open in Data & Sources" lands on that source. A missing value says why. The drawer's second tab lists the eleven enlarged cities, the 187 regions with a tile outside their boundary, the islands not drawn and the lockdown caveat.

**On a desktop (1,440 × 900).** The rail, the number keys, the arrows and `c` for compare all work. Each layer's legend names its quantity, period and source. `/regions` has 340 sortable rows. A region page is whole in its HTML, with its own title and share picture.

**What a stranger would trip on** is section 3's A1 to A7 and B3. Nothing else misled.

## 5. The ABS spot-check

Fifteen regions, ten cells each: 149 of 150 match exactly.

| Figure | Period | Regions that match | Checked against |
| --- | --- | --- | --- |
| Median weekly household income | August 2021 | 15 of 15 | Census API, table G02 |
| Median weekly rent | August 2021 | 15 of 15 | Census API, table G02 |
| Median age | August 2021 | 15 of 15 | Census API, table G02 |
| Employed residents | August 2021 | 15 of 15 | Census API, table G46 |
| Share with a degree | August 2021 | 14 of 15 (A11) | QuickStats |
| Estimated resident population | 30 June 2025 | 15 of 15 | Data by Region API |
| Population growth over five years | June 2020 to June 2025 | 15 of 15 | Data by Region API |
| Median price of established houses | Year to June 2025 | 15 of 15 | Data by Region API |
| Established houses sold | Year to June 2025 | 15 of 15 | Data by Region API |
| Median employee income | 2023–24 | 15 of 15 | Personal Income in Australia, Table 5.3 |

- **The regions:** Sydney Inner City, Parramatta, Melbourne City, Brisbane Inner, Perth City, Adelaide City, Hobart Inner, Darwin City, North Canberra, Alice Springs, Kimberley, East Pilbara, Richmond Valley – Coastal, Bourke – Cobar – Coonamble, Eyre Peninsula and South West.
- **National:** the ABS's median age for Australia is 38. Employed persons: 12,049,410 by the API and 12,049,411 by QuickStats; `data/curated/spot_values.csv` holds 12,049,411.

## 6. Firefox and WebKit

One run each, no retries. Neither is added to CI (the ticket's ruling).

| Engine | Project | Passed | Failed | Skipped |
| --- | --- | --- | --- | --- |
| Firefox 159 | desktop | 288 | 13 | 55 |
| WebKit 27.2 | desktop | 289 | 12 | 55 |
| WebKit 27.2 | phone | 49 | 46 | 261 |

- **The test cannot run there** (8 in Firefox, 47 in WebKit): touch is sent through a Chromium-only channel (40 tests), the clipboard permission has another name, a wheel is not offered on a phone, and one helper never settles in Firefox with script off. The suite gives WebKit no touch coverage at all.
- **Passed on a second run** (1 and 2): two 15-second waits and one sort.
- **The page differs** (4 in Firefox, 9 in WebKit): B1 (four tests), B6 (one), B7 (five). The other three are the tests' own: Firefox logs a failed load as "Error", and one focus ring is read after a scripted focus.
- **Firefox has no phone project** in Playwright; none was run.

## 7. The items the readiness pass left

| Item | What was done | Result |
| --- | --- | --- |
| The frame gap on a real phone | Needs Renzo's phone | **Not done** (section 9) |
| The lost tap after a fast drag, in WebKit | Playwright's WebKit offers a touch tap and no touch drag. A real touch tap selected the region under it. A fast drag (120 px in 30 ms) and a tap 10 ms later, sent as script-made pointer events, moved the map and then selected | The page's own handling does not lose the tap. WebKit's touch input after a real fling was not tested; Renzo's iPhone is the test, and the readiness pass records that it does not lose one |
| The canvases' memory at double density | Sizes read in Chromium at ten windows | B2 and B5. A phone: 45 MB, 65 MB during a layer change |
| The menu, the search list and the drawer in the wide run | Each opened at five windows in six fonts (this PC's, the wide run, DejaVu forced, the Android and Mac stand-ins, Verdana): 174 looks | No text past its box, none cut, no box scrolling sideways |

## 8. The architecture pass: proposals only

Nothing here is in 6.3a. Renzo approves each or none. Fable's advice: none before the launch, since each moves working code that tests hold today; after it, 3 then 2.

| # | Proposal | Why | Cost and risk |
| --- | --- | --- | --- |
| 1 | **Take the gestures out of `MapController`.** One pure module turns pointer events into intents (pan, pinch, tap, double tap); the controller acts on them | The controller is 1,361 lines with about forty private fields. A gesture bug today needs a browser to reproduce; a pure module takes a unit test, and the touch tests no longer need a Chromium-only channel | One session. The frame gate and 40 touch tests guard it |
| 2 | **One owner for the surfaces that open over the map** (legend, menu, search list, drawer, panel): which is open, what closes it, where focus returns | `HexMap.tsx` holds about twenty refs that mirror state for this, and B4 is one of them out of step. Each new surface so far has added a ref and an effect | One session. The focus and key tests guard it |
| 3 | **"The hexes of each region" from one function** in `topology.ts`, used by the outlines, the names and the legend | Three copies, and the filters already differ (E3) | An hour. No visible change today |
| 4 | **The site files' types from the zod schemas** (`z.infer`, a type-only import, so zod stays out of the bundle) | The shape is stated three times: JSON Schema, zod and hand-written types | Half a session. 4.2a's ruling 1 kept zod to the tests; a type-only import honours it |
| 5 | **Split `audit.py` by pipeline stage, and have the build read a pass mark** | 1,540 lines of per-ticket checks in one file; D1 | One session, before the next data refresh |

**Ruled by Renzo on 2026-12-09**, on Fable's advice of that day:

- **Proposal 3 is approved.** Its ticket was cut on 2026-12-09: "Later ticket L3" in `docs/PHASES.md`. It rules one filter for all three callers, a cell that has a region, because PLAN §7 gives a region to land hexes and inset hexes only; on the committed files the two filters of E3 give the same 340 lists. It was merged on 2026-12-10 (pull request 88).
- **Proposal 5 is approved in part:** the build reads a pass mark (finding D1). The split of `audit.py` by stage is not approved. Its ticket was cut on 2026-12-09: "Later ticket L4" in `docs/PHASES.md`. It and ticket L1 both edit `audit.py`, so they are built one after the other, L1 first, both before the next data refresh. Both were merged on 2026-12-10 (pull requests 85 and 86).
- **Proposals 1, 2 and 4 are held** until the playable game's planning session (PLAN §2.2), which decides how much of the map's code stays. Proposal 2's one named fault, B4, was fixed in 6.3a-2. Proposal 4 can ride with the next change to a schema.

## 9. Renzo's own checks

Asked on 2026-12-05; he answered "none now". Each is carried to 6.3 part d.

| Check | Status |
| --- | --- |
| His own minute as a stranger on his phone | **Not done** |
| A real trackpad on the desktop map | **Not done** |
| Five minutes with his phone's screen reader on a region page (his choice) | **Not done** |
| The frame gap on his phone (section 7) | **Not done** |

**Ruled by Renzo on 2026-12-09.** Part d of 6.3 has his answers of 2026-12-06 (`docs/PHASES.md`). Three checks need a device he does not have, and are accepted as known gaps: a real trackpad on the desktop map; the map on a large iPad (B2); Tab leaving the open Data & Sources drawer in Safari on a Mac (B7). Each stays written up here, the WebKit runs on Windows cover the same code, and the risk is a worse view for some Apple visitors, not a wrong figure. Five minutes on someone else's Mac or iPad would close B2 and B7. The screen reader check on his phone was offered as his choice and is not answered.

## 10. Opus-ready, later

Small, real, and not in 6.3a, so that 6.3a stays what a visitor is told and what Safari does. One ticket after the launch could take them all: C5, C6, D2, D3, D5, E5 (D1 had its own ticket, L4, and was closed on 2026-12-10; E1 and E2 had theirs, L9, and were closed on 2026-12-27), and from the build's own review of 6.1d: `loadRest` does not check the rest against the first file; the rest's timers are not cancelled on unmount; `npm run lighthouse` has no SIGTERM handler.

## 11. What was not verified

- Anything on the real host: 6.3 part c.
- B1 and B2 on a real iPhone, iPad or Mac. Both rest on Playwright's WebKit on Windows, WebKit's own bug reports and the canvas limit developers have measured in Safari.
- B4 in a browser.
- The share previews on X and LinkedIn: 6.3 part d, Renzo's.
