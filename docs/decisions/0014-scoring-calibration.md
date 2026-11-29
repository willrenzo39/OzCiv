---
status: accepted
date: 2026-11-29
decided-in: session 3.2 (Fable gate). Renzo merged it as PR #17 on 2026-11-29, which froze the two config files
---

# Scoring calibration: thresholds, margins, fallbacks and yields, frozen

The badge rules and the yields are frozen as `data/frozen/badges.config.json` and `data/frozen/yields.config.json`. They were set against the real distributions in `reports/region_metrics.csv` and `reports/distribution_report.md`, with no raw data opened.

Ten of the fourteen badge thresholds in PLAN §9.2 stand as drafted. This record lists everything that changed and why. The result for every region is in `reports/scoring_calibration.csv`. It was worked out by `reports/scoring_calibration.py`, a one-off script that is not part of the pipeline and that also wrote the two configs. Session 3.3's evaluator must reproduce the file.

## What the draft rules did on the real data

| Problem | What happened |
|---|---|
| The margin divided by zero | A spread unit was one median absolute deviation. More than half the regions have no power station, so that deviation is 0 for installed generation, and every Powerhouse had an infinite margin. West Pilbara, a litmus FIFO Outpost, came out as a Powerhouse |
| Finance District landed on two regions | Four regions pass it. North Sydney – Mosman and Brisbane Inner lost to Knowledge Suburb and Science Campus on margin. PLAN §9.3 asks for at least three |
| Science was mostly office jobs | The standardised share of professional jobs runs to 16.2; degrees stop at 4.8 and science qualifications at 6.0. North Sydney – Mosman was first in the country with an average share of science qualifications |
| Very small regions took badges | Blue Mountains – South has 7 people and was a Boomtown. The Cocos (Keeling) Islands have 230 jobs, 24 of them in transport, and were a Freight Hub |
| The fallback badges misnamed places | Wagga Wagga, Dubbo, Tamworth, Albury and Mackay were Country Shire, because their regions take in the country around them. Blacktown was Inner City. The Adelaide Hills and the Macedon Ranges were Suburbia |
| Two traits caught far more than a tenth | Ties: 63 regions have exactly 3 cyclones and 20 have exactly 12 declarations, so "top tenth" caught 40 and 45 regions |

## What changed

### How a badge is decided (PLAN §9.1)

1. **A spread unit** is now the distance from a metric's median to its 90th percentile, or to its 10th percentile for a "≤" condition. It was one median absolute deviation. The new unit is never 0 for a metric a rule uses, and it measures the side of the distribution the rule is about. The twelve units are in the config as numbers.
2. **The margin is taken on a named condition** (`margin_on`), the first one with a number. Four rules start with a yes-or-no condition ("touches the sea", "in a capital city"), which has no margin.
3. **Finance District replaces Science Campus and Knowledge Suburb** when it passes, as FIFO Outpost replaces Mining Hub. A finance district is a job centre with a graduate workforce by definition, so the two knowledge badges nearly always pass beside it, and the rarer badge names the place better. Finance District now lands on three regions: Sydney Inner City, Melbourne City and North Sydney – Mosman. Brisbane Inner passes it too, and is a Boomtown by margin.

### The badge rules (PLAN §9.2)

| Badge | Draft | Frozen | Why |
|---|---|---|---|
| Science Campus, Knowledge Suburb | Science in the top 15% | Science of 80 or more, out of 100 | The quantity changed (below). 80 is a round number near the 85th percentile, 79.5. It catches 49 regions, where the top 15% is 51 |
| Boomtown | Growth ≥ 15% | And at least 10,000 people | A boomtown is a town. Only Blue Mountains – South is affected |
| Freight Hub | Transport LQ ≥ 2.0 | And at least 1,000 local jobs | A hub has freight at scale. Only the Cocos (Keeling) Islands are affected; the next smallest hub, Brighton in Tasmania, has 3,718 jobs |
| Renewable Powerhouse | Wind, solar and hydro ≥ 60% | ≥ 50% | "At least half" is the plainer statement. It is shown for three regions, where 60% gave one |

The other ten thresholds are unchanged: FIFO Outpost, Mining Hub, Ag Heartland, Finance District, Government Town, Factory Belt, Powerhouse, Tourism Coast, Retirement Coast and Commuter Belt.

### The fallback badges

| Order | Fallback | Draft | Frozen | Why |
|---|---|---|---|---|
| 1 | Remote Country | Third; density under 0.1 per km² | First; under 0.5 | It goes first so that an empty region inside a capital city's statistical area is not Suburbia: Blue Mountains – South, and Uriarra – Namadgi. At 0.5 it also takes Daly – Tiwi – West Arnhem and the Eyre Peninsula and South West |
| 2 | Inner City | Capital city, density ≥ 2,500 | Density ≥ 4,000 | At 2,500 Blacktown and Auburn were Inner City |
| 3 | Suburbia | Capital city | Capital city, density ≥ 100 | The hills and farmland on a city's edge are not suburbs |
| 4 | Regional City | Density ≥ 20 | At least 50,000 people | A regional city's region takes in the country around it, so its density is low: Wagga Wagga has 101,000 people at 5 per km² |
| 5 | Country Shire | Everything else | Everything else | |

### The traits

| Trait | Draft | Frozen | Regions |
|---|---|---|---|
| Wonder Host | At least one wonder | The same | 29 |
| Housing Squeeze | Price-to-income or rent stress in the top tenth | Price-to-income ≥ 26, or rent stress ≥ 41% | 64 |
| Cyclone Alley | Cyclones in the top tenth | 7 or more since 1980 | 31 |
| Black Summer | ≥ 20% burnt | The same | 24 |
| Disaster-Prone | Declarations in the top tenth | 13 or more | 25 |
| Solar Rooftops | Installations in the top tenth | 44 or more per 1,000 dwellings, in the latest year | 35 |
| High Income | Gold 10 | The same | 34 |
| Young | Median age ≤ 32 | The same | 15 |

Each "top tenth" is now a number, so the panel can print it, and so that a tie cannot move the line. Seven cyclones is the first gap after the 63 regions of south-east Queensland that have exactly three; it keeps Darwin. Housing Squeeze is two signals joined by "or", so it reaches 19% of regions. PLAN §9.3's limit of 60 is for badges, and I left it. No region has more than three traits today.

### The yields (PLAN §8.1)

1. **Science** is the mean of three percentile ranks, each out of 100: adults with a bachelor degree or higher, qualifications in science, IT or engineering, and professional, scientific and technical jobs. It was the mean of the same three shares, each standardised by its median absolute deviation. Ranks give the three parts an equal say, and "an average rank of 86 out of 100" can be read; "2.31" cannot. The three weights are equal.
2. **Production** is the sum of the mining, manufacturing and utilities shares of local jobs, as drafted. It is one plain share, so the weights are equal.
3. **The scale.** A yield is 1 plus the number of decile breaks the quantity is above. The nine breaks are the 10th to 90th percentiles over the regions with a value. Equal values get equal yields. A region with no declared disasters has Hazard 1; the 25 regions above 12 declarations have Hazard 10.
4. Gold, Food, Housing pressure and Hazard keep their draft quantities.

### The litmus regions (PLAN §9.4)

All 23 land on an expected badge. Two expectations were too narrow, and I widened them:

| Region | Draft expectation | Result | Why the expectation was wrong |
|---|---|---|---|
| Great Lakes | Retirement Coast | Tourism Coast, runner-up Retirement Coast | It passes both. The margins are 0.91 and 0.89: its median age is 56 and its accommodation and food jobs are 2.1 times the national share |
| Wyndham | Boomtown | Freight Hub, runner-up Boomtown | It passes both. Transport is 2.9 times the national share of jobs there; growth is 21% |

## What did not change

- **"Touches the sea."** Four capital-city regions hold a coast badge: Mornington Peninsula, Bribie – Beachmere, Redcliffe and Holdfast Bay. All four are on the sea. The regions the boundary wrongly calls coastal, such as Parramatta, pass neither coast rule, so no stricter test is needed.
- **The research facilities.** The 23 stand. The thirteen Science Campus regions each hold a university or a facility that a visitor would name.
- **The readiness-pass rulings:** the fire limit at 20°S, the 34-knot rule, the hazard grouping of declarations, the groups of mines and fuels, and the low-count limit of 100.
- **The cyclone layer's breaks** (DESIGN.md §2.2).

## One change to a metric, for session 3.3

`campuses` counts a university only where it has a main campus of its own and has not been replaced. That leaves out three of the 44 rows:

- The University of Adelaide and the University of South Australia, which Adelaide University replaced. The register still lists both.
- The Australian University of Theology, which teaches through affiliated colleges and is pinned at Sydney's own point.

Adelaide City goes from 3 campuses to 1 and Sydney Inner City from 4 to 3; the national total goes from 44 to 41. No badge changes, because both regions still have a campus. The three rows stay in `data/curated/universities.csv`, since the list follows the register. Session 3.3's readiness pass says how the rows are marked.

## The result

| Badge | Regions | Pass the rule | | Fallback badge | Regions |
|---|---|---|---|---|---|
| FIFO Outpost | 8 | 8 | | Remote Country | 8 |
| Mining Hub | 9 | 22 | | Inner City | 12 |
| Ag Heartland | 29 | 40 | | Suburbia | 51 |
| Finance District | 3 | 4 | | Regional City | 43 |
| Government Town | 11 | 12 | | Country Shire | 17 |
| Science Campus | 13 | 17 | | | |
| Factory Belt | 14 | 25 | | | |
| Powerhouse | 14 | 18 | | | |
| Tourism Coast | 12 | 14 | | | |
| Retirement Coast | 20 | 29 | | | |
| Boomtown | 24 | 34 | | | |
| Freight Hub | 18 | 20 | | | |
| Knowledge Suburb | 23 | 49 | | | |
| Commuter Belt | 11 | 22 | | | |

Three of the 14 Powerhouses are shown as Renewable Powerhouse: Tumut – Tumbarumba, Warrnambool and Darling Downs (West) – Maranoa.

The coverage limits of PLAN §9.3 hold:

- Every badge lands on between 3 and 29 regions.
- Suburbia covers 51 regions, 15%.
- The most a rule's metric is missing is 10 regions, 2.9% (price-to-income). `renewable_share` has no value for the 219 regions without a power station, but it is only read for a Powerhouse.

209 regions have a badge and 131 a fallback badge.

## Consequences

- Session 3.3 builds `score.py` from the two configs alone. Its golden test is `reports/scoring_calibration.csv`: every badge, runner-up, trait and yield, for all 340 regions. The `campuses` change above does not alter any of them.
- The spread units, the science threshold and the trait thresholds are numbers taken from this data. A data refresh re-runs this calibration; the configs do not recompute themselves.
- `reports/distribution_report.md` still shows the draft rules and the draft science quantity. It is the record of what this gate read.
- The frozen files are a one-way door: a change after merge waits for Renzo.
- **Changed after the freeze, 2026-11-29, on Renzo's yes: the Remote Country sentence.** It was "{density|dp2} people live on each square kilometre here.", which printed "0.00 people live on each square kilometre here" for Blue Mountains – South, whose density is 0.0028. It is now "{population|int} people live here: fewer than one for every two square kilometres." That is true of every region the rule can catch, because the rule is a density under 0.5, and it needs no small decimal. No rule, threshold, spread unit or yield changed: `reports/scoring_calibration.py --write` gave the same `yields.config.json` and the same `reports/scoring_calibration.csv`, byte for byte. `badges.config.json` is now sha256 `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d`; it was `0038e2e995391b6eabe60b22454ae1e6d5623961f18cf24991901c96e2035bc3`. The `dp2` format stays declared and no sentence uses it.

## Considered options

- **Keep the median absolute deviation and special-case generation.** Rejected: any metric where most regions are zero has the same fault, and one rule for every metric is easier to explain.
- **Margin as a ratio to the threshold.** Rejected: a median age can never be far past 48 as a ratio, so Retirement Coast would lose every contest.
- **Lower the Finance District threshold to an LQ of 2.0.** It would add Adelaide City and Perth City, but both still lose on margin, so the replace rule is needed either way. The draft threshold stays.
- **Keep standardised shares for Science and re-weight them.** Weights of 1, 1 and 0.5 move only two regions across the top-15% line; the scale mismatch stays, and so does a figure nobody can read.
- **A floor of 1,000 residents for every badge.** Rejected: it takes true badges from Jervis Bay (a navy base, Government Town) and Lord Howe Island (Tourism Coast). Two conditions on the two rules that misfired do less damage.
- **Suburbia at 50 or 75 people per km², and Regional City limited to regions outside a capital city.** Every line has a region beside it. At 100, with Regional City open to any region, the Blue Mountains, the Yarra Ranges and the Adelaide Hills are Regional City, which is the least wrong of the names on offer.
