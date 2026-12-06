# OzCiv — Data Audit

The build-in-public log. Two parts: tables the pipeline rewrites on every run, and field notes written by hand that are never overwritten. Structure is defined in [PLAN.md §12](PLAN.md).

---

## Part 1 — Generated tables

Everything between the markers is rewritten by `ozciv audit`. Do not edit by hand.

<!-- AUTO:BEGIN -->

### Files

| Source | File | Fetched | Bytes | sha256 (first 12) | How fetched | Licence |
|---|---|---|---|---|---|---|
| a1-sa3-boundaries | SA3_2021_AUST_SHP_GDA2020.zip | 2026-11-28 | 35,980,764 | 05215ddc3a57 | script | CC BY 4.0 |
| a2-sa3-allocation | SA3_2021_AUST.xlsx | 2026-11-28 | 43,451 | 96da2bdb08be | script | CC BY 4.0 |
| a3-mesh-blocks | LGA_2021_AUST.xlsx | 2026-11-28 | 20,000,485 | a6da592da9ec | script | CC BY 4.0 |
| a3-mesh-blocks | LGA_2022_AUST.xlsx | 2026-11-28 | 16,372,141 | 72cb3b1ded9b | script | CC BY 4.0 |
| a3-mesh-blocks | LGA_2023_AUST.xlsx | 2026-11-28 | 15,739,412 | 6655ef185b74 | script | CC BY 4.0 |
| a3-mesh-blocks | LGA_2024_AUST.xlsx | 2026-11-28 | 18,448,018 | bff53667057e | script | CC BY 4.0 |
| a3-mesh-blocks | LGA_2025_AUST.xlsx | 2026-11-28 | 14,674,391 | e3510fb35179 | script | CC BY 4.0 |
| a3-mesh-blocks | MB_2021_AUST.xlsx | 2026-11-28 | 35,322,985 | cbfe8b98ed17 | script | CC BY 4.0 |
| a3-mesh-blocks | POA_2021_AUST.xlsx | 2026-11-28 | 18,584,662 | e1b82115e4cb | script | CC BY 4.0 |
| a3-mesh-blocks | mesh_block_counts_2021.xlsx | 2026-11-28 | 15,147,466 | 1ab520c2ff0e | script | CC BY 4.0 |
| a4-census-gcp | 2021_GCP_SA3_for_AUS_short-header.zip | 2026-11-28 | 12,139,728 | a359d871486f | script | CC BY 4.0 |
| a5-census-wpp | 2021_WPP_SA3_for_AUS_short-header.zip | 2026-11-28 | 9,475,451 | 57358ddb20ce | script | CC BY 4.0 |
| a6-data-by-region | data_by_region_sa3.csv | 2026-11-28 | 1,064,997 | de3f69c35261 | script | CC BY 4.0 |
| a7-regional-population | 32180DS0003_2001-25.xlsx | 2026-11-28 | 688,233 | f35d0ca0caaf | script | CC BY 4.0 |
| a7-regional-population | population_grid_geotiff.zip | 2026-11-28 | 1,155,923 | e1645cb662f0 | script | CC BY 4.0 |
| a8-personal-income | table1_total_income_by_geography.xlsx | 2026-11-28 | 1,024,118 | 75eee328062e | script | CC BY 4.0 |
| a8-personal-income | table5_employee_income_by_geography.xlsx | 2026-11-28 | 1,109,013 | f60092bd077e | script | CC BY 4.0 |
| b1-operating-mines | operating_mines.geojson | 2026-11-29 | 129,310 | 4026ac1a9c39 | script | CC BY 4.0 |
| b10-agricultural-value | VACPDCASGS202021.xlsx | 2026-11-29 | 1,389,961 | f737632f72d7 | script | CC BY 4.0 |
| b2-power-stations | power_stations.geojson | 2026-11-29 | 399,741 | 6dbb46c131fc | script | CC BY 4.0 |
| b6-cyclone-tracks | IBTrACS.SI.list.v04r01.lines.zip | 2026-11-29 | 11,042,343 | 617e8e0f8b48 | script | Citation requested (Knapp et al. 2010; Gahtan et al. 2024) |
| b6-cyclone-tracks | IBTrACS.SP.list.v04r01.lines.zip | 2026-11-29 | 5,252,663 | 5d68e19c5dee | script | Citation requested (Knapp et al. 2010; Gahtan et al. 2024) |
| b7-disaster-declarations | drfa_activation_history_by_lga.csv | 2026-11-29 | 367,919 | 6b2bebc520bb | script | CC BY 2.5 AU |
| b8-fire-extent-2019-20 | niafed_2019_20.geojson | 2026-11-29 | 13,816,425 | 64ef20c4b236 | script | CC BY 3.0 AU |
| b9-etopo-elevation | etopo_2022_60s_au.dods | 2026-11-30 | 22,348,378 | 36bf501826df | script | CC0 |
| b9-forests | aus_for23.tif | 2026-11-30 | 3,088,632,982 | b61a03a5b102 | manual | CC BY 4.0 |
| b9-forests | aus_for23_attributes.csv | 2026-11-30 | 45,329 | ff44e7b815ac | script | CC BY 4.0 |
| b9-koppen-climate | koppen_major_AGCDv2_1991-2020.nc | 2026-11-30 | 43,031 | 2c5d6904e2b4 | manual | CC BY 4.0 |
| b9-koppen-climate | koppen_minor_AGCDv2_1991-2020.nc | 2026-11-30 | 56,112 | caf01fa20b7a | manual | CC BY 4.0 |

### Sources

| Id | Key | Code format | Rows read | Rows kept | Regions matched / 340 | Missing values | Null rate | Codes outside the 340 |
|---|---|---|---|---|---|---|---|---|
| a1-sa3-boundaries | `sa3_code` | 5 digits; 1 other (ZZZZZ) | 359 | 340 | 340 | 0 | 0.000% | 19: 19797, 19999, 29797, 29999, 39797, 39999, … |
| a2-sa3-allocation | `sa3_code` | 5 digits; 1 other (ZZZZZ) | 359 | 340 | 340 | 0 | 0.000% | 19: 19797, 19999, 29797, 29999, 39797, 39999, … |
| a3-mesh-blocks | `mb_code` | 11 digits; 1 other (ZZZZZZZZZZZ) | 368,286 | 368,172 | 340 | 0 | 0.000% | 19: 19797, 19999, 29797, 29999, 39797, 39999, … |
| a4-census-gcp | `sa3_code` | 5 digits | 358 | 340 | 340 | 0 | 0.000% | 18: 19797, 19999, 29797, 29999, 39797, 39999, … |
| a5-census-wpp | `sa3_code` | 5 digits | 358 | 340 | 340 | 0 | 0.000% | 18: 19797, 19999, 29797, 29999, 39797, 39999, … |
| a6-data-by-region | `sa3_code` | 5 digits | 14,735 | 14,735 | 340 | 0 | 0.000% | none |
| a7-regional-population | `sa3_code` | 5 digits | 340 | 340 | 340 | 15 | 0.163% | none |
| a8-personal-income | `sa3_code` | 5 digits | 336 | 336 | 336 | 72 | 0.369% | none |
| b1-operating-mines | `objectid` | 3 digits; 4 digits | 347 | — | — | 0 | 0.000% | — |
| b10-agricultural-value | `region_code` | 1 digits; 3 digits; 9 digits | 25,053 | — | — | 466 | 0.372% | — |
| b2-power-stations | `objectid` | 1 digits; 2 digits; 3 digits | 430 | — | — | 237 | 6.124% | — |
| b6-cyclone-tracks | `SID` | 3974 other (1848011S09079, 1848011S09080, 1848011S15057) | 244,242 | — | — | 540,740 | 27.674% | — |
| b7-disaster-declarations | `agrn` | 3 digits; 4 digits | 2,475 | — | — | 0 | 0.000% | — |
| b8-fire-extent-2019-20 | `FID` | 1 digits | 1 | — | — | 0 | 0.000% | — |
| b9-etopo-elevation | `file` | 1 other (etopo_2022_60s_au.dods) | 1 | — | — | 0 | 0.000% | — |
| b9-forests | `VALUE` | 1 digits; 2 digits; 3 digits | 687 | — | — | 0 | 0.000% | — |
| b9-koppen-climate | `file` | 2 other (koppen_major_AGCDv2_1991-2020.nc, koppen_minor_AGCDv2_1991-2020.nc) | 2 | — | — | 0 | 0.000% | — |

Missing values and why: see the field notes for each source below.

### Reconciliation

- SA3s with geometry: **340** (PLAN §5.1 expects 340).
- Census 2021 persons (G01 `Tot_P_P`) summed over all 358 SA3 codes in the pack: **25,422,730**. Published national count: 25,422,788. Difference -58 (-0.0002%), within the 0.05% tolerance.
- People in the 18 non-spatial codes, on no tile: **52,920**.

### Data by Region coverage

| Measure | Years | Regions in the latest year / 340 |
|---|---|---|
| BUILDING_4 | 2020–2025 | 333 |
| CABEE_5 | 2021–2025 | 335 |
| ERP_P_20 | 2020–2025 | 340 |
| HOUSES_2 | 2020–2025 | 331 |
| HOUSES_3 | 2020–2025 | 331 |
| INCOME_2 | 2019–2023 | 336 |
| RENT_4 | 2011–2021 | 340 |
| SOLAR_7 | 2020–2025 | 336 |
| STRESS_17 | 2021–2021 | 337 |

### Joins

| Join | Left rows | Matched | Unmatched | Unmatched keys |
|---|---|---|---|---|
| a2-sa3-allocation → regions | 340 | 340 | 0 | none |
| a4-census-gcp → regions | 340 | 340 | 0 | none |
| a5-census-wpp → regions | 340 | 340 | 0 | none |
| a6-data-by-region → regions | 340 | 340 | 0 | none |
| a7-regional-population → regions | 340 | 340 | 0 | none |
| a8-personal-income → regions | 340 | 336 | 4 | 90101 Christmas Island, 90102 Cocos (Keeling) Islands, 90103 Jervis Bay, 90104 Norfolk Island |
| lga 2021 → regions (mesh blocks) | 566 | 562 | 4 | 19799, 89799, 99799, ZZZZZ |
| lga 2022 → regions (mesh blocks) | 566 | 562 | 4 | 19799, 89799, 99799, ZZZZZ |
| lga 2023 → regions (mesh blocks) | 566 | 562 | 4 | 19799, 89799, 99799, ZZZZZ |
| lga 2024 → regions (mesh blocks) | 566 | 562 | 4 | 19799, 89799, 99799, ZZZZZ |
| lga 2025 → regions (mesh blocks) | 567 | 563 | 4 | 19799, 89799, 99799, ZZZZZ |
| postcode 2021 → regions (mesh blocks) | 2644 | 2641 | 3 | 3062, 6182, ZZZZ |
| b1-operating-mines → regions | 347 | 347 | 0 | none |
| b2-power-stations → regions | 430 | 412 | 18 | Macintyre Wind Farm (Under Construction), Golden Plains Wind Farm - East (Under Construction), East Rockingham Waste To Energy (Under Construction), Energy Brix (Decommissioned), Hazelwood (Decommissioned), Symex Port Melbourne (Non-Operational), Kwinana A (Non-Operational), Kwinana C (Non-Operational), Anglesea (Decommissioned), Swanbank B (Decommissioned), Muja B (Decommissioned), Muja A (Decommissioned), Playford B (Decommissioned), Northern (Decommissioned), Capral (Aluminium Smelter) (Decommissioned), Munmorah (Decommissioned), Redbank (Non-Operational), Hornsdale Wind Farm (Non-Operational) |
| b6-cyclone-tracks → segments at cyclone strength | 244,242 | 47,424 | 196,818 | repeated in both files 14,293; before 1980 131,920; a spur track 465; no wind value 10,064; under 34 knots 40,076 |
| b7-disaster-declarations → council editions | 2,475 | 2,305 | 170 | a suburb row 170 |
| b8-fire-extent-2019-20 → regions | 1 | 1 | 0 | none; area kept south of 20°S 128,873 km², area cut 280,664 km² |
| b10-agricultural-value SA2 totals → regions | 1,111 | 1,091 | 20 | 402011025 Gawler - North (withheld), 402011026 Gawler - South (withheld), 403041072 Aldinga (withheld), 403041078 Hackham - Onkaparinga Hills (withheld), 406011130 Eyre Peninsula (withheld), 406011133 Port Lincoln (withheld), 504021052 Malmalling - Reservoir (withheld), 504031061 Hazelmere - Guildford (withheld), 504031062 Lockridge - Kiara (withheld), 504031065 Middle Swan - Herne Hill (withheld), 505031100 Carramar (withheld), 505031107 Tapping - Ashby - Sinagra (withheld), 505031303 Hocking - Pearsall (withheld), 506011308 Piara Waters - Forrestdale (withheld), 506021309 Cloverdale (withheld), 506041132 Beckenham - Kenwick - Langford (withheld), 506061143 Mundijong (withheld), 507011152 Coogee (withheld), 507011259 Beeliar - Wattleup (withheld), 507031172 Hope Valley - Postans (withheld) |
| universities (curated) → regions | 44 | 41 | 3 | Australian University of Theology (no campus of its own), The University of Adelaide (replaced by Adelaide University), University of South Australia (replaced by Adelaide University) |
| research_facilities (curated) → regions | 23 | 23 | 0 | none |
| wonders (curated) → regions | 40 | 40 | 0 | none |

### Metrics

| Metric | Regions with a value | Min | P10 | Median | P90 | Max | Flags raised |
|---|---|---|---|---|---|---|---|
| population | 340 | 5 | 23,191 | 66,168 | 163,836 | 352,795 | none |
| population_growth_5y | 340 | -0.0896 | 0.00916 | 0.0574 | 0.151 | 0.911 | none |
| density | 340 | 0.00285 | 1.32 | 281 | 2,997 | 9,917 | none |
| median_age | 340 | 29 | 34 | 39 | 48 | 70 | none |
| indigenous_share | 338 | 0 | 0.00599 | 0.0243 | 0.0939 | 0.688 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| employed_residents | 340 | 0 | 9,516 | 29,824 | 70,984 | 138,048 | none |
| local_jobs | 340 | 16 | 7,510 | 24,252 | 61,560 | 537,341 | none |
| jobs_per_employed_resident | 337 | 0.162 | 0.493 | 0.888 | 1.32 | 36 | low_count 3: Illawarra Catchment Reserve, Blue Mountains - South, Jervis Bay |
| industry_share_a | 338 | 0 | 0.00149 | 0.0101 | 0.159 | 0.339 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_b | 338 | 0 | 0.000632 | 0.00348 | 0.0573 | 0.553 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_c | 338 | 0 | 0.0158 | 0.0532 | 0.117 | 0.236 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_d | 338 | 0 | 0.00261 | 0.00849 | 0.0209 | 0.0699 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_e | 338 | 0.0101 | 0.0537 | 0.0787 | 0.12 | 0.271 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_f | 338 | 0 | 0.00926 | 0.019 | 0.0432 | 0.121 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_g | 338 | 0.0063 | 0.0588 | 0.0999 | 0.139 | 0.226 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_h | 338 | 0.0203 | 0.0469 | 0.0701 | 0.103 | 0.409 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_i | 338 | 0.00391 | 0.0172 | 0.034 | 0.0688 | 0.357 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_j | 338 | 0 | 0.00302 | 0.00647 | 0.0148 | 0.0986 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_k | 338 | 0 | 0.00602 | 0.0133 | 0.035 | 0.213 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_l | 338 | 0 | 0.007 | 0.0133 | 0.0233 | 0.0457 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_m | 338 | 0 | 0.0221 | 0.0423 | 0.0983 | 0.261 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_n | 338 | 0.011 | 0.0203 | 0.0268 | 0.0365 | 0.0653 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_o | 338 | 0.00888 | 0.0248 | 0.0491 | 0.114 | 0.689 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_p | 338 | 0.00823 | 0.0599 | 0.0945 | 0.143 | 0.412 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_q | 338 | 0.0162 | 0.0762 | 0.143 | 0.221 | 0.384 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_r | 338 | 0.00275 | 0.00701 | 0.0132 | 0.0255 | 0.221 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_share_s | 338 | 0 | 0.0266 | 0.0387 | 0.0498 | 0.0653 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_a | 338 | 0 | 0.0635 | 0.43 | 6.8 | 14.5 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_b | 338 | 0 | 0.0355 | 0.195 | 3.22 | 31 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_c | 338 | 0 | 0.267 | 0.897 | 1.97 | 3.98 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_d | 338 | 0 | 0.234 | 0.762 | 1.88 | 6.27 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_e | 338 | 0.114 | 0.606 | 0.888 | 1.36 | 3.06 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_f | 338 | 0 | 0.358 | 0.733 | 1.67 | 4.66 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_g | 338 | 0.0691 | 0.644 | 1.09 | 1.52 | 2.47 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_h | 338 | 0.313 | 0.721 | 1.08 | 1.59 | 6.28 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_i | 338 | 0.0861 | 0.379 | 0.75 | 1.52 | 7.88 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_j | 338 | 0 | 0.218 | 0.467 | 1.07 | 7.12 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_k | 338 | 0 | 0.163 | 0.359 | 0.948 | 5.76 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_l | 338 | 0 | 0.449 | 0.855 | 1.49 | 2.94 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_m | 338 | 0 | 0.282 | 0.54 | 1.25 | 3.33 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_n | 338 | 0.342 | 0.628 | 0.832 | 1.13 | 2.03 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_o | 338 | 0.134 | 0.375 | 0.743 | 1.72 | 10.4 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_p | 338 | 0.0934 | 0.68 | 1.07 | 1.62 | 4.68 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_q | 338 | 0.111 | 0.524 | 0.987 | 1.52 | 2.64 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_r | 338 | 0.176 | 0.448 | 0.844 | 1.63 | 14.1 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| industry_lq_s | 338 | 0 | 0.735 | 1.07 | 1.38 | 1.81 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| visitor_share | 338 | 0.0101 | 0.0161 | 0.03 | 0.101 | 0.507 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| median_household_income_weekly | 340 | 900 | 1,211 | 1,682 | 2,374 | 3,272 | none |
| median_employee_income | 335 | 20,000 | 53,281 | 64,177 | 77,396 | 100,009 | not_published 5: Illawarra Catchment Reserve, Christmas Island, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| businesses_per_1000 | 335 | 14.4 | 59.8 | 93 | 134 | 431 | not_published 5: Illawarra Catchment Reserve, Blue Mountains - South, Christmas Island, Jervis Bay, Norfolk Island |
| median_house_price | 331 | 176,500 | 450,000 | 850,000 | 1,800,000 | 4,400,000 | not_published 9: Illawarra Catchment Reserve, Lord Howe Island, Blue Mountains - South, East Arnhem, Canberra East, Uriarra - Namadgi, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| house_sales | 331 | 5 | 314 | 865 | 1,993 | 6,289 | not_published 9: Illawarra Catchment Reserve, Lord Howe Island, Blue Mountains - South, East Arnhem, Canberra East, Uriarra - Namadgi, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| price_to_income | 330 | 2.89 | 6.99 | 12.2 | 25.7 | 52.9 | not_published 10: Illawarra Catchment Reserve, Lord Howe Island, Blue Mountains - South, East Arnhem, Canberra East, Uriarra - Namadgi, Christmas Island, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| median_rent_weekly | 340 | 80 | 230 | 353 | 465 | 720 | none |
| rent_stress_share | 337 | 0.037 | 0.221 | 0.313 | 0.411 | 0.489 | not_published 3: Illawarra Catchment Reserve, Blue Mountains - South, Jervis Bay |
| unoccupied_dwelling_share | 337 | 0.0298 | 0.0495 | 0.09 | 0.203 | 0.533 | low_count 3: Illawarra Catchment Reserve, Blue Mountains - South, Jervis Bay |
| degree_share | 338 | 0.0684 | 0.111 | 0.198 | 0.454 | 0.578 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| stem_share | 338 | 0.0407 | 0.0923 | 0.122 | 0.155 | 0.224 | low_count 2: Illawarra Catchment Reserve, Blue Mountains - South |
| university_students | 340 | 0 | 348 | 2,499 | 8,270 | 27,328 | none |
| solar_installations_per_1000_dwellings | 335 | 1.43 | 12.7 | 26.6 | 44.3 | 74.4 | low_count 1: Jervis Bay; not_published 4: Illawarra Catchment Reserve, Lord Howe Island, Blue Mountains - South, Cocos (Keeling) Islands |
| mines | 340 | 0 | 0 | 0 | 2 | 63 | none |
| mines_coal | 340 | 0 | 0 | 0 | 0 | 33 | none |
| mines_gold | 340 | 0 | 0 | 0 | 0 | 58 | none |
| mines_iron_ore | 340 | 0 | 0 | 0 | 0 | 20 | none |
| mines_base_metals | 340 | 0 | 0 | 0 | 0 | 9 | none |
| mines_mineral_sands | 340 | 0 | 0 | 0 | 0 | 3 | none |
| mines_bauxite | 340 | 0 | 0 | 0 | 0 | 4 | none |
| mines_battery_minerals | 340 | 0 | 0 | 0 | 0 | 4 | none |
| mines_other | 340 | 0 | 0 | 0 | 0 | 5 | none |
| power_stations | 340 | 0 | 0 | 0 | 4 | 12 | none |
| generation_mw | 340 | 0 | 0 | 0 | 501 | 5,456 | none |
| generation_mw_coal | 340 | 0 | 0 | 0 | 0 | 4,840 | none |
| generation_mw_gas | 340 | 0 | 0 | 0 | 89.9 | 2,316 | none |
| generation_mw_other_fossil | 340 | 0 | 0 | 0 | 0 | 423 | none |
| generation_mw_hydro | 340 | 0 | 0 | 0 | 0 | 4,038 | none |
| generation_mw_wind | 340 | 0 | 0 | 0 | 0 | 826 | none |
| generation_mw_solar | 340 | 0 | 0 | 0 | 0 | 1,034 | none |
| generation_mw_biomass | 340 | 0 | 0 | 0 | 0 | 269 | none |
| generation_mw_other | 340 | 0 | 0 | 0 | 0 | 0 | none |
| renewable_share | 121 | 0 | 0 | 0.347 | 1 | 1 | not_applicable 219: South Coast, Gosford, Bathurst, Coffs Harbour, Maitland, Illawarra Catchment Reserve, Kiama - Shellharbour, Wollongong, Great Lakes, Kempsey - Nambucca, … |
| cyclones_100km | 340 | 0 | 0 | 0 | 4 | 88 | none |
| declared_disasters | 336 | 0 | 0 | 6 | 12 | 21 | not_published 4: Christmas Island, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| declared_flood | 336 | 0 | 0 | 3 | 6 | 10 | not_published 4: Christmas Island, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| declared_storm | 336 | 0 | 0 | 1 | 5 | 17 | not_published 4: Christmas Island, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| declared_bushfire | 336 | 0 | 0 | 0 | 2 | 11 | not_published 4: Christmas Island, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| declared_cyclone | 336 | 0 | 0 | 0 | 2 | 4 | not_published 4: Christmas Island, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| declared_other | 336 | 0 | 0 | 0 | 0 | 1 | not_published 4: Christmas Island, Cocos (Keeling) Islands, Jervis Bay, Norfolk Island |
| black_summer_share | 340 | 0 | 0 | 8.9e-05 | 0.0802 | 0.856 | none |
| coastal | 340 | 0 | 0 | 1 | 1 | 1 | none |
| agricultural_value_2020_21 | 264 | 85.2 | 333,266 | 60,268,123 | 900,427,857 | 2,796,106,307 | aggregated_from_sa2 264: Queanbeyan, Snowy Mountains, South Coast, Goulburn - Mulwaree, Young - Yass, Gosford, Wyong, Bathurst, Lachlan Valley, Lithgow - Mudgee, …; not_published 76: Illawarra Catchment Reserve, Lord Howe Island, Baulkham Hills, Botany, Marrickville - Sydenham - Petersham, Bankstown, Hurstville, Canada Bay, Leichhardt, Strathfield - Burwood - Ashfield, … |
| campuses | 340 | 0 | 0 | 0 | 1 | 3 | none |
| research_facilities | 340 | 0 | 0 | 0 | 0 | 2 | none |
| wonders | 340 | 0 | 0 | 0 | 0 | 3 | none |

Flags: `not_published` means ABS publishes no value for the region; `low_count` means the count in the denominator is below 100, so the ratio is withheld (PHASES 3.1a, ruling 4). `not_applicable` means the metric has no meaning there: `renewable_share` where no station has capacity. `aggregated_from_sa2` means the value is a sum over the region's SA2s (PHASES 3.1c, rulings 12 and 13).

Cyclones (`cyclones_100km`) cover January 1980 to November 2026. Declarations (`declared_*`) cover disasters starting 2017-09-08 to 2026-06-29. `black_summer_share` is the share of land burnt, July 2019 to June 2020, south of 20°S.

### Grid
| Hex width | Land hexes | Land overlap | Regions seated | Districts | Displaced hexes | Repair-pass changes | Enlargement by capital |
|---|---|---|---|---|---|---|---|
| 28 km | 11,329 | 0.982 | 336 of 340; the other 4 are inset regions | 230 | 187 | 2 | Australian Capital Territory 2.9×, Greater Adelaide 4.0×, Greater Brisbane 1.7×, Greater Darwin 0.9×, Greater Hobart 2.4×, Greater Melbourne 2.7×, Greater Perth 2.2×, Greater Sydney 2.6× |

The frozen grid, `data/frozen/grid.v1.json`, as measured in `reports/grid/28/metrics.json`. The settings and the definitions are in the field note of 2026-12-07.

### Hexes

| Measure | Value |
|---|---|
| Land hexes with `cyclones` above 0 | 5,504 of 11,329 |
| Land hexes with `black_summer` above 0 | 1,494 of 11,329 |
| Largest `cyclones` | 31 |
| Largest `black_summer` | 1.000 |
| Points on a land hex | 860 |
| Points on an inset hex | 1 |
| Points at sea | 2 |
| sha256 of `hex_hazards` (CSV sorted by `hex`) | `5cb3abbb7c8ebfec2287596f0bae0ce5278b517ccd00454bba9574d31609e5f2` |
| sha256 of `point_hexes` (CSV sorted by `id`) | `50e3aab066d8cf0f4fa198a11a22a2481c8ca22c60bf51bfb208bd70e69fb3f4` |

Per land hex of `grid.v1` (PHASES 3.1e): `cyclones` counts storms within 100 km of the hex's centre and `black_summer` is the burnt share of its true land; a displaced hex takes its region's values. A point is drawn on its own region's nearest hex, on an inset hex, or at sea.

### Terrain

| Measure | Value |
|---|---|
| Desert | 4,391 |
| Grassland | 4,200 |
| Tropical | 1,169 |
| Subtropical | 618 |
| Temperate | 933 |
| Alpine | 18 |
| Forest | 581 |
| Hills | 863 |
| Mountains | 198 |
| Salt lake | 15 |
| Check 1, elevation | alpine 18, salt lake 15, mountains 198, hills 863; among 187 displaced hexes, mountains 8 and hills 54: pass |
| Check 2, climate | Desert 38.8%, Grassland 37.1%, Tropical 10.3%, Subtropical 5.5%, Temperate 8.4%; 10 of 10 places: pass |
| Check 3, the Köppen file | major codes 0 to 5 only, in 277,751 cells; the minor grid has a value in the same cells; minor codes by major code: 0: 22; 1: 23, 24, 25; 2: 26, 27, 28, 29; 3: 0, 1, 2, 3; 4: 10, 11, 12, 13, 14; 5: 30, 31, 33, 34, 35, 37, 38, 41, 42: pass |
| Check 4, the forest table | dense forest 38,589,255 of 768,914,778 cells (5.02%): pass |
| Check 5, the forest map | forest on 581 of 11,329 land hexes (5.1%); 7 of 7 places: pass |
| sha256 of `terrain` (CSV of `hex`, `terrain`, `feature`, sorted by `hex`) | `3f35a647bf8f2721459fad8cac9cebc494c3d2e3239da3460e6af1901b416745` |

Per land hex of `grid.v1` (PHASES 3.1f; DESIGN.md §4): hexes per terrain class and per feature, and the five checks of DESIGN.md §4.4. A displaced hex is measured at its region's true place.

### Scoring

| Metric | Op | Frozen unit | Recomputed |
|---|---|---|---|
| `industry_share_b` | >= | 0.05383 | 0.05383 |
| `industry_share_a` | >= | 0.1491 | 0.1491 |
| `industry_lq_k` | >= | 0.5883 | 0.5883 |
| `industry_share_o` | >= | 0.0645 | 0.0645 |
| `science` | >= | 33.92 | 33.92 |
| `industry_share_c` | >= | 0.06334 | 0.06334 |
| `generation_mw` | >= | 501.3 | 501.3 |
| `industry_lq_h` | >= | 0.5118 | 0.5118 |
| `median_age` | >= | 9 | 9 |
| `population_growth_5y` | >= | 0.0935 | 0.0935 |
| `industry_lq_i` | >= | 0.7675 | 0.7675 |
| `jobs_per_employed_resident` | <= | 0.3948 | 0.3948 |

209 regions hold a badge and 131 a fallback badge.

### Go / fallback / cut
| Source | Ruling | Reason | Source link | Date |
|---|---|---|---|---|
| A1 SA3 boundaries | go | Shapefile zip fetched with the honest client name, opened and checksummed; 340 SA3s with geometry; CC BY 4.0 | https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files | 2026-11-28 |
| A2 SA3 allocation | go | 359 codes (340 spatial, 19 non-spatial); CC BY 4.0 | https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/allocation-files | 2026-11-28 |
| A3 Mesh blocks | go | MB, LGA 2021–2025 and POA allocation files, plus the 2021 Census mesh-block counts as the bridge's population weights (PLAN §6.4 left their location to confirm); CC BY 4.0 | https://www.abs.gov.au/census/guide-census-data/mesh-block-counts/latest-release | 2026-11-28 |
| A4 Census GCP | go | 358 rows per table (340 spatial + 18 non-spatial); population reconciles to -58 people; CC BY 4.0 | https://www.abs.gov.au/census/find-census-data/datapacks | 2026-11-28 |
| A5 Census WPP | go | W09A and W09B by place of work, 358 rows; CC BY 4.0 | https://www.abs.gov.au/census/find-census-data/datapacks | 2026-11-28 |
| A6 Data by Region | go | One API call returns all nine measures (1.06 MB CSV). No API-specific licence; the ABS copyright page puts all ABS material under CC BY 4.0 | https://www.abs.gov.au/website-privacy-copyright-and-disclaimer | 2026-11-28 |
| A7 Regional population | go | SA3 table for 2001–2025 and the 1 km grid (apgr25_1_0_0.tif in GEOTIFF.zip); CC BY 4.0 | https://www.abs.gov.au/statistics/people/population/regional-population/2024-25 | 2026-11-28 |
| A8 Personal income | go | Tables 1 and 5, SA3 tabs: 336 regions (no external territories); CC BY 4.0 | https://www.abs.gov.au/statistics/labour/earnings-and-working-conditions/personal-income-australia/latest-release | 2026-11-28 |
| B1 Operating Mines | go | services.ga.gov.au accepts the honest client: 347 features in one GeoJSON call, commodity_group present; CC BY 4.0 in the layer copyright text | https://services.ga.gov.au/gis/rest/services/AustralianOperatingMines/MapServer/0 | 2026-11-28 |
| B2 Major Power Stations | go | Planned MapServer layer 1 returns 430 features as GeoJSON; 21 lack capacity, 10 decommissioned; CC BY 4.0 on eCat record 151179. Published zip not needed | https://ecat.ga.gov.au/geonetwork/srv/eng/catalog.search#/metadata/151179 | 2026-11-28 |
| B3 Universities | go | Wikidata accepts the honest client (entity JSON and SPARQL); a broad query returns 87 rows to curate down to about 43; CC0. Pin ids by hand, never by label | https://www.wikidata.org/wiki/Wikidata:Licensing | 2026-11-28 |
| B4 Research sites | go | Parkes, Synchrotron, Pawsey and AIMS have Wikidata coordinates; ANSTO Lucas Heights has no site item, so that row takes hand-entered coordinates with a source link | https://www.wikidata.org/wiki/Q148044 | 2026-11-28 |
| B5 Wonders | go | Wikidata coordinates confirmed for Uluru (Q33910) and the Great Barrier Reef (Q7343); CC0 | https://www.wikidata.org/wiki/Q33910 | 2026-11-28 |
| B6 IBTrACS | go | SP lines zip 5.25 MB and SI lines zip IBTrACS.SI.list.v04r01.lines.zip 11.0 MB both 200; no licence, NCEI asks for citation of Knapp et al. 2010 and Gahtan et al. 2024 | https://www.ncei.noaa.gov/data/international-best-track-archive-for-climate-stewardship-ibtracs/v04r01/access/shapefile/ | 2026-11-28 |
| B7 Disaster activations | go | CSV found through package_show (file name dated 2026_august_11): 2,475 rows, 2,305 council rows and 170 suburb rows, Sep 2017 to Jun 2026; CC BY 2.5 AU | https://data.gov.au/data/dataset/drfa-activation-history-by-lga | 2026-11-28 |
| B8 Black Summer extent | go | FeatureServer layer is one multipolygon; scriptable as GeoJSON with maxAllowableOffset (0.05 gives 522 KB); CC BY 3.0 AU on the ArcGIS item | https://www.arcgis.com/home/item.html?id=dc651afe7ec944d0a22e6c1f120f3a15 | 2026-11-28 |
| B9 ETOPO 2022 | go | Subset by NCEI OPeNDAP (about 20.6 MB at 60 arc-seconds for Australia; stride for less); CC0 in the NCEI metadata | https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ngdc.mgg.dem:etopo_2022/xml | 2026-11-28 |
| B9 Köppen climate classes | fallback | BOM returns 403 to the honest client and forbids automated extraction, so the two grids are downloaded by hand. The page licenses its maps under CC BY 4.0; Renzo's reading of 2026-11-30 is that this covers the grids | https://www.bom.gov.au/climate/maps/averages/climate-classification/ | 2026-11-30 |
| B9 Forests of Australia 2023 | go | data.gov.au zip 71.4 MB, 200; CC BY 4.0 in the catalogue | https://data.gov.au/data/dataset/c426860e-9b55-404e-9892-e975794018d5 | 2026-11-28 |
| B10 Agricultural commodities 2020–21 | go | VACPDCASGS202021.xlsx 1.39 MB, 200 with the honest client; ABS CC BY 4.0 | https://www.abs.gov.au/statistics/industry/agriculture/value-agricultural-commodities-produced-australia/2020-21 | 2026-11-28 |
| C1 AGCD rainfall | cut | Licence is CC BY-NC 4.0, which conflicts with an openly licensed map, and the monthly files stop at 2020 (121 files, 1900–2020). PLAN names no fallback | https://thredds.nci.org.au/thredds/fileServer/zv2/agcd/license.txt | 2026-11-28 |
| C2 FIRMS hotspots | cut | Cut by Renzo on 2026-11-28: no layer, badge or panel line uses fire activity, and Black Summer (B8) and disaster declarations (B7) carry the bushfire story. The yearly MODIS files download with no key (2001 to 2025, 10–32 MB each), so it can return in a later version; NASA's terms were never read | https://firms.modaps.eosdis.nasa.gov/country/ | 2026-11-28 |
<!-- AUTO:END -->

---

## Part 2 — Field notes

One entry per surprise: what we expected, what we found, what we did. Newest first.

### 2026-12-07 — The cyclone tracks' terms, checked against NOAA's pages

**IBTrACS has terms of use, and they send commercial use to a WMO resolution.**
Expected, from the ruling of session 1.2, that IBTrACS states no licence and asks only for a citation, and that a check of NOAA's own terms would confirm it is public (`docs/decisions/0011-data-licence-rule.md`; AUDIT C4). Found, on five pages read on 2026-12-07, that the first half holds and the second does not quite:

- **The product page** (`https://www.ncei.noaa.gov/products/international-best-track-archive`) has a "Terms of Use" paragraph. It says the data usage policy "follows the World Data Center for Meteorology (WDC), which provides full and open access to the data"; that NOAA has agreements from the Regional Specialized Meteorological Centers "to make IBTrACS data open for distribution to contribute to global tropical cyclone research"; and that "We also use the World Meteorological Organization's Resolution 40 policy as the guide for commercial use of IBTrACS data." It names no licence.
- **The dataset's metadata record** (`https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ncdc:C01552`, DOI `10.25921/82ty-9e16`) lists as its use constraints the two citations (Gahtan et al. 2024; Knapp et al. 2010) and a liability notice, and as its access constraints a second liability notice. It names no licence and no limit on use or on passing the data on. Downloads are free.
- **NCEI's Open Data Policy** (NCEI PD-10-2-02, `https://www.ncei.noaa.gov/sites/default/files/2023-12/NCEI%20PD-10-2-02%20-%20Open%20Data%20Policy%20Signed.pdf`), section 4. Data produced by NOAA or any Federal agency "are in the public domain in the United States", and NCEI "will work to ensure a Creative Commons CC0 license is applied". Data from non-Federal entities may come with rights the creator keeps; NCEI encourages CC0 or CC BY 4.0 for them. IBTrACS is a merge of United States agencies' tracks with those of other countries' centres, the Bureau of Meteorology among them, so both paragraphs bear on it. Neither CC0 nor CC BY has been applied to it.
- **WMO Resolution 40 (Cg-XII)** (`https://community.wmo.int/resolution-40`; Annex 1 at `https://community.wmo.int/res-40-annex-i`). Members exchange "essential" data with no conditions on use; Annex 1 lists severe weather warnings and advisories among them and does not name best-track archives. On "additional" data, Members "may be justified in placing conditions on their re-export for commercial purposes", and must make such conditions known. Research and education get free and unrestricted access for non-commercial work.
- **WMO's page on additional data** (`https://community.wmo.int/en/activity-areas/operational-information-service/additional-data-and-products`) says the conditions Members have notified are published in the World Weather Watch's newsletter. That list was not read.

What the pages allow: anyone may download the data, use it and pass it on, with the two citations, and a free site such as this one is inside the terms on any reading. What they do not say: that anyone may reuse it for a commercial purpose. No page forbids it and NOAA states no condition on the dataset, but the grant is "open for distribution to contribute to global tropical cyclone research", and commercial use is left to a resolution that lets a contributing Member set conditions. The wind fields from United States agencies (`USA_WIND`) are United States public domain. The Bureau's fields (`BOM_WIND`) are the Bureau's; its own terms for its cyclone database were not read, because its site refuses automated requests (see the note on the Bureau's terms below).

Against the rule ADR 0011 proposes (a licence that lets anyone redistribute the derived data for any purpose, commercial included): IBTrACS does not pass on its words alone, and nothing found shows it fails. OzCiv ships no track: it ships counts made from them, per region and per hex, of storms at cyclone strength within 100 km since 1980. *Action:* Renzo accepted ADR 0011 the same day with IBTrACS as its one named exception. The cyclone layer stays, the ruling for B6 stays "go", and he gets NCEI's answer on commercial use in writing before any paid version.

### 2026-12-07 — The Grid table, filled by hand

**The Grid table in Part 1 was a header with no row.**
Expected `ozciv audit` to fill it (PLAN §12). Found that the command writes the header only (`scripts/ozciv/audit.py`), and the table had been empty since the grid was frozen (AUDIT F3). *Action:* the row was written by hand from two committed files, `data/frozen/grid.v1.json` and `reports/grid/28/metrics.json`, and each value was checked against them by script before it was written. Nothing was run and no file of the pipeline changed. The next run of `ozciv audit` rebuilds Part 1 and will write the empty header again, until the command is taught to write the row: that is ticket L1 in `docs/PHASES.md`. This note keeps the values.

| Setting or measure | Value | Where it is |
|---|---|---|
| Regions | 340 SA3 regions on the 2021 boundaries: 336 seated on the grid and 4 inset regions | `grid.v1.json`: `regions`, `inset_regions` |
| Hex width | 28,000 m | `grid.v1.json`: `hex_width_m` |
| Projection | EPSG:9473 | `grid.v1.json`: `crs` |
| Cells | 12,059: 11,329 land hexes and 730 coast-ring cells | `grid.v1.json`: `hexes` |
| Land rule | a cell is land at 49% land or more, with 8 overrides | `grid.v1.json`: `land_threshold_pct`; `scripts/ozciv/grid/overrides.json` |
| Grid origin | i 0, j 2 | `grid.v1.json`: `origin` |
| Seating cost weights | distance 1, overlap 1, centre 0.0005 | `grid.v1.json`: `cost_weights` |
| Landmasses | 15 | `grid.v1.json`: `landmasses` |
| Land overlap | 0.982: the area that is both hex land and true land, over the area that is either | `metrics.json`: `land_iou` |
| Hex land over true land | 1.0005 | `metrics.json`: `land_area_ratio` |
| Districts | 230 regions whose territory is one hex | `metrics.json`: `districts` |
| Displaced hexes | 187 | `grid.v1.json`: `hexes.displaced`; `metrics.json`: `displaced_hexes` |
| Repair-pass changes | 2 hexes | `metrics.json`: `repair_changes` |
| Enlargement by capital | Australian Capital Territory 2.9×, Greater Adelaide 4.0×, Greater Brisbane 1.7×, Greater Darwin 0.9×, Greater Hobart 2.4×, Greater Melbourne 2.7×, Greater Perth 2.2×, Greater Sydney 2.6× | `metrics.json`: `enlargement.capital_city` |

The decision behind the width, the centre weight and the overrides is `docs/decisions/0012-hex-width-and-grid-freeze.md`.

### 2026-12-06 — Session 6.3a-3, the Other Territories' disasters

**The disaster file does not reach the Other Territories.** Expected a zero to mean no declaration. Found, in session 6.2's review, that the file's `STATE` column holds the six states, the ACT and the NT only, so Christmas Island, the Cocos (Keeling) Islands, Jervis Bay and Norfolk Island had been given 0 and a Hazard yield of 1 for having no rows. *Action:* for a region of the Other Territories the count and its parts are not published and there is no Hazard yield (PHASES 6.3a-3). No other region's yield moved.

### 2026-11-30 — Session 3.1f, terrain

**The forest attribute table names its key column `VALUE *`.**
Expected the columns `VALUE`, `COUNT`, `FOR_TYPE` and `COVER_CODE` (DESIGN.md §4.4 check 4). Found that the published `aus_for23_attributes.csv` starts with a byte-order mark and heads its key column `VALUE *`, the mark ArcGIS puts on a key field. Its other ten columns are `Rowid`, `COUNT`, `FOR_CATEGORY`, `FOR_TYPE`, `FOR_CODE`, `COVER_CODE`, `HT_CODE`, `FOREST`, `STATE` and `FOR_SOURCE`, over 687 rows. *Action:* the source's `parse` reads the file with the mark stripped and renames that one header to `VALUE`. With it, the table gives exactly the figure check 4 was written from: 38,589,255 dense-forest cells of 768,914,778 (5.02%).

**The Köppen grids' headers state no terms.**
Expected, from the field note on the Bureau's terms, to read each grid's header for a licence line. Found none in either: their global attributes are the climatology period, the data source, the notebook, the input file paths, the `projection` line and a reference to Stern, De Hoedt and Ernst (2000). Neither states a CRS. *Action:* nothing contradicts Renzo's reading, so session 3.3e is not held back.

**Every elevation number of session 4.1 came out exactly.**
Expected, from the readiness pass, results within one hex or 2% of session 4.1's, because its handling of cell centres was not recorded. Found the same numbers: 18 alpine, 15 salt lake, 198 mountains, 863 hills, and 8 mountains and 54 hills among the displaced hexes. Every land hex has at least 34 elevation cells and the median is 219, as DESIGN.md §4.4 says. *Action:* none; the allowances stay as written.

**One finish-line fetch timed out.**
Expected `ozciv fetch` to repeat the morning's two clean runs. Found that one download (the first in the list is NOAA's) ended with `httpx.ReadTimeout`. A second run straight after exited 0, and the manifest was unchanged. Ruling 3's retry covers an HTTP answer of 500 or above, not a timeout. *Action:* none in this session; noted as an open item.

### 2026-11-30 — Publishers' terms, read from pages Renzo saved

Renzo saved three pages from his browser on 2026-11-30 and Claude read them as text. They are kept outside the repo's tracked files, under `data/interim/curated/`. No script requested either site. The same day Renzo downloaded the two Köppen grids by hand, and the forest raster was unpacked; the notes on the Köppen grids' codes and on the forest raster's size are what those files showed. The note on the other two terrain publishers was read from the forest dataset's own metadata file and from two NOAA pages.

**The other two terrain publishers ask for a citation, not their name.**
Expected the publisher's name to be credit enough for the elevation and forest rows of Receipts, as ticket 3.3e was first written. Found two different things.

- **Forests of Australia (2023).** The metadata file that comes in the zip (`Forests_of_Australia_2023_Metadata.docx`) licenses the dataset under CC BY 4.0 and says "users must give appropriate credit using the citation listed". The citation it lists: "Australian Bureau of Agricultural and Resource Economics and Sciences, Forests of Australia (2023), Australian Bureau of Agricultural and Resource Economics and Sciences, Canberra, December. CC BY 4.0", with the DOI `10.25814/6cay-a361`. It also asks for a link to the licence and a statement of any changes, and carries a disclaimer of liability. The custodian is the Australian Government Department of Agriculture, Fisheries and Forestry, through the bureau (ABARES).
- **ETOPO 2022.** NOAA's metadata record (`https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ngdc.mgg.dem:etopo_2022/xml`) dedicates the data to the public domain under CC0 1.0, so no credit is a condition of use. The record and the product page both give a "Cite as" line: "NOAA National Centers for Environmental Information. 2022: ETOPO 2022 15 Arc-Second Global Relief Model. NOAA National Centers for Environmental Information", then the DOI `10.25921/fd45-gt74` and an access date. The citation names the 15 arc-second model for the whole release; OzCiv uses the 60 arc-second grid of that release. The record also says the data is not to be used for navigation and comes with no warranty.

The publisher names in 3.1f's ruling 1 are the names the publishers use for themselves, and the licences and periods there match. *Action:* on Renzo's yes (2026-11-30), ruling 3 of ticket 3.3e gives both citations as the rows' credits. The licence link and the statement of changes that the forest terms ask for are the README's notice and 5.2's open item. How it was read: the forest file directly, as text; the two NOAA pages by a fetch subagent, which read the citation, licence and disclaimer parts word for word and the middle of the metadata record only as a summary.

**The Bureau's terms for the Köppen grid.**
Expected the Bureau's copyright page to license its whole site one way. Found that it does not: each page states its own terms, and content with no stated terms may be used personally or inside an organisation and must not be supplied to anyone else. The page the grids are downloaded from does state terms. The three things session 3.3e needs:

- **Licence wording**, from the Köppen page: "Unless otherwise noted, all maps, graphs and diagrams in this page are licensed under the Creative Commons Attribution 4.0 International Licence". For the manifest's `licence`: `CC BY 4.0`.
- **The credit the Bureau asks for**, from its copyright page (`https://www.bom.gov.au/copyright`), for content under that licence: "Bureau of Meteorology, © Commonwealth of Australia. Licensed from the Commonwealth of Australia under a Creative Commons Attribution 4.0 International licence."
- **The address a visitor can open:** `https://www.bom.gov.au/climate/maps/averages/climate-classification/`

The licence line names maps, graphs and diagrams, not grids. The grid is offered on the same page as "Download: Grid", under the map and its product code IDCJCM0006, with no other terms beside it. **Renzo's reading, 2026-11-30: the statement covers the downloadable grids.** The copyright page also forbids automated extraction from the site, so the grids stay a download by hand. *Action:* 3.3e's blocker on the Bureau's terms is cleared. Session 3.1f reads the two grids' own headers when they are on disk; if a header states different terms, stop and hand back to Renzo before 3.3e exports terrain. The grid for minor zones is `koppen_minor_AGCDv2_1991-2020.nc`; the page also links `legend-mapping.csv`, the grid's codes and labels.

**The Köppen grids do not use the codes the design expected.**
Expected the Bureau's older index groups, 1–9 Temperate to 41–42 Equatorial, or a legend in the file. Found neither. The major-zones grid holds 0 to 5, the files carry no legend and no licence line, and their header names a map projection that is not the grid's: the grid is plain latitude and longitude at 0.05°, 886 by 691 cells, with not-a-number where there is no value. Read at fourteen known places, the codes are 0 Equatorial (Darwin, Bamaga), 1 Tropical (Cairns), 2 Subtropical (Brisbane, Perth), 3 Desert (Alice Springs, Kati Thanda), 4 Grassland (Longreach) and 5 Temperate (Melbourne, Sydney, Adelaide, Launceston). The minor-zones grid agrees: its codes fall in six blocks whose cell counts add up exactly to the six major codes (856, 25,647, 14,779, 107,422, 102,939 and 26,108 cells). A rough run of DESIGN.md §4.4 check 2 with these meanings, which skipped the true-land test and the displaced-hex rule, gave Desert 38.8%, Grassland 37.1%, Tropical 10.3%, Subtropical 5.3% and Temperate 8.5% of land hexes, all inside their ranges, and the right class at all ten places. *Action:* DESIGN.md §4.4 check 3 and the 3.1f ticket are re-ruled with the real codes; as first written, 3.1f would have stopped at check 3. The Bureau's own legend file, `legend-mapping.csv`, was not read.

**The forest raster is twice the size the ticket implied.**
Expected "about 769 million cells". Found a grid of 40,100 by 38,370 cells, 1.54 billion; 769 million is the number that have a value, which is Australia's land in hectares. *Action:* the 3.1f ticket now gives both numbers. The zip was fetched from data.gov.au by Claude at Renzo's request (71,388,248 bytes, sha256 `9226f7fb6936d578a6bb321653908a9eaa6b2e1483e48d3bf0aa8cb302834702`) and unpacked with Info-ZIP's `unzip`, which reads Deflate64.

**TEQSA's site is CC BY 3.0 Australia.**
Expected the list of universities, as names read from a public register, to need no credit. Found that TEQSA's copyright page (`https://www.teqsa.gov.au/copyright`, last updated 13 October 2022) puts all material on its site under Creative Commons Attribution 3.0 Australia, bar the Coat of Arms and anything otherwise noted, and says TEQSA "must be acknowledged as the author of copyright material". It makes no exception for the National Register. *Action:* the `b3-universities` row of Receipts should name TEQSA in its credit and licence. That is a change to 3.3d's ruling 3 and waits for Renzo's yes on the wording.

### 2026-11-29 — The 3.3 readiness pass

Measured by scratch scripts outside the repo, from the committed files and from the pipeline's merged functions run once on the raw files. The tickets are sessions 3.3a to 3.3e in [PHASES.md](PHASES.md).

**The configs alone reproduce the golden file.**
Expected a second evaluator, written from the two frozen configs and their `procedure` text only, to find something the calibration script had left unsaid. Found none: all 5,100 cells of `reports/scoring_calibration.csv` match, from the table as written and from full-precision values alike. Two things the data does show: 13 regions tie exactly between Science Campus and Knowledge Suburb, which share a condition and a unit, so "ties go to the badge listed first" decides them; and seven regions win Retirement Coast on a margin of exactly 0, with a median age of 48. *Action:* the 3.3a ticket names both as the cases its golden test catches.

**A frozen sentence that reads wrongly.**
Expected every badge's sentence to read sensibly once filled. Found, by filling all 340: Remote Country prints "0.00 people live on each square kilometre here" for Blue Mountains – South, whose density is 0.0028, and "0.01" for the Illawarra Catchment Reserve. Every other sentence reads as meant, and no region's sentence names a missing value. *Action:* none in the pass: the sentence is in a frozen config, so the fix was Renzo's. He said yes on 2026-11-29, and the sentence now reads "{population|int} people live here: fewer than one for every two square kilometres." (ADR-0014).

**Three universities stop counting, and two cells move.**
Expected the `campuses` change of ADR-0014 to be small. Found: the sum goes from 44 to 41, Sydney Inner City from 4 to 3 and Adelaide City from 3 to 1; 37 regions keep a campus; two cells of `reports/region_metrics.csv` change and no cell of the golden file. *Action:* the three rows are marked in a new `counted` column (3.3a).

**The map's projection is the wrong ruler for a long distance.**
Expected to measure "nearest wonders" in EPSG:9473 like every other distance. Found it up to 3.3% out against the ellipsoid over these distances, enough to change the nearest three, or their order, for two regions. *Action:* nearest wonders are measured along the ellipsoid (3.3c). The longest "nearest" is 2,128 km, from the Cocos (Keeling) Islands to Ningaloo Reef.

**The power stations' record dates are a count of milliseconds.**
`attribute_source_date` reads as 1970 if taken for seconds or nanoseconds. Read as milliseconds, the 412 operational stations' records run from 1 June 2004 to 27 March 2026, and 154 of them are dated 2012. *Action:* Receipts says "Station records are dated from June 2004 to March 2026" (3.3d).

**Slivers of fire.**
1,494 land hexes have a burnt share above 0, and 178 of those are under 0.05%. *Action:* the site file holds the share in thousandths, so those 178 are written 0 and 1,316 hexes show fire (3.3b).

**People in the grid but in no region.**
Found while working out population-weighted centres: 2,258 cells of the one-kilometre population grid, holding 437,659 people, have their centre outside every region's polygon. They are shoreline cells. Every region still has people in the grid, the four inset regions included, and hex populations sum to each region's own figure by construction, so nothing on the map is short. *Action:* none; recorded.

**Places inside a region, from the population workbook.**
Expected to need a new source for `aka`. Found that Table 1 of the A7 workbook, already in the manifest, names all 2,454 SA2s with their 2025 population. A mechanical rule gives three names to 289 regions and none to 17, whose SA2s only repeat the region's own name. Richmond Valley – Coastal gets Ballina, Byron Bay and Lennox Head. *Action:* the rule is 3.3c's ruling 3.

**Every page Receipts will link to opens for the honest client.**
25 pages were opened once each on 2026-11-29 and all answered 200: the ABS release pages and its copyright page, Geoscience Australia's two layers, NOAA's IBTrACS page, the data.gov.au package, the ArcGIS record of the fire extent, Wikidata's licensing page, the Group of Eight and four Creative Commons deeds. TEQSA's register was not requested; it refuses the client and was read from the saved copy. The fire extent's record names ten state data providers to acknowledge, and IBTrACS gives the two citations it asks for. *Action:* both are written out in 3.3d's ruling 3.

**The site files are small.**
Mocked from the real data and compressed with gzip at level 9, every site file together comes to about 245 KB against a budget of 500 KB. The regions are 178 KB of it, and would be 278 KB with numbers at full precision; the hexes are 21 KB, and would be 58 KB as an array of objects.

### 2026-11-29 — Session 3.2, scoring calibration

Read from `reports/region_metrics.csv` and `reports/distribution_report.md` only. The decisions are in [ADR-0014](decisions/0014-scoring-calibration.md).

**A median absolute deviation of zero.**
Expected to measure a badge's margin in median absolute deviations. Found that the deviation is 0 for installed generation, because 219 of the 340 regions have no power station, so every Powerhouse had an infinite margin. *Action:* a spread unit is now the distance from the median to the 90th percentile.

**"Science" was mostly office jobs.**
Expected three standardised shares to weigh about the same. Found that the professional-jobs share, standardised, runs to 16.2, while degrees stop at 4.8 and science qualifications at 6.0. North Sydney – Mosman came first in the country with an average share of science qualifications. *Action:* the Science quantity is the mean of three percentile ranks.

**Ties in the counts.**
Expected "top tenth" to catch about 34 regions. Found 40 for cyclones (63 regions have exactly three) and 45 for declared disasters (20 have exactly twelve). *Action:* both traits now use a number: 7 cyclones, 13 declarations.

**Regions too small for a rate.**
Blue Mountains – South has 7 people and grew by one, which is 17%. The Cocos (Keeling) Islands have 230 jobs, 24 of them in transport, which is 2.3 times the national share. *Action:* Boomtown needs 10,000 people and Freight Hub 1,000 local jobs.

**A regional city's density is low.**
Expected a density of 20 per km² to pick out regional cities. Found Wagga Wagga at 5, Dubbo at 3 and Mackay at 17, because each region takes in the country around its city. *Action:* Regional City is "at least 50,000 people".

### 2026-11-29 — Session 3.1c, hazards and facilities

All six Tier B sources were fetched with the honest client on 2026-11-29 and matched the readiness pass: 347 mines, 430 power stations (412 operational, 21 of them with no capacity), 2,475 declaration rows (378 events), one fire polygon, and 1,111 SA2 totals of agricultural value (20 withheld).

**The fire polygon is not valid as served.**
Expected to union the extent and cut it at 20°S. Found that GEOS refuses to union it ("unable to assign free hole to a shell" near 119.52°E, 32.37°S). *Action:* the cut uses `clip_by_rect`, which accepts an invalid polygon, and the result is repaired with `buffer(0)`, as ruling 10 orders. The cut extent covers 128,873 km², the readiness pass's figure to the km².

**A cyclone's wind comes from three agencies.**
The Bureau's ten-minute mean wind (`BOM_WIND`) is used where there is one, then `WMO_WIND`, then `USA_WIND`. `USA_WIND` is a one-minute mean and reads a little higher than the Bureau's, so a few segments far from Australia may count as cyclone strength a little early. Ruling 8 accepts that. After the repeats, the pre-1980 fixes, the spurs and the 10,064 segments with no wind are dropped, 47,424 segments are at cyclone strength. None crosses 180°; the code leaves out any that would, because projected it would cross the whole map.

**Every council code in the declarations file is in a council edition.**
442 codes are in the 2025 edition and one only in 2024; none is left over. The 170 suburb rows are dropped.

**The agricultural Joins row counts SA2 totals, not every row read.**
The workbook's Table 1 has 25,053 rows: every commodity at every level of region. The Joins row's "Left rows" is the 1,111 SA2 "Total agriculture" rows, so that its matched (1,091 with a number) and unmatched (20 withheld) add up.

### 2026-11-29 — Rulings after session 3.1b

- **A site can refuse by never answering.** `www.teqsa.gov.au` and `www.aims.gov.au` hold the connection open and send nothing to the honest client, even for `robots.txt`; a read times out after 25 seconds. `pawsey.org.au` answers at once with 403. The Group of Eight and Wikidata accept the client. Each page is read once in Renzo's browser and cited by the curated lists.
- **Read in a browser on 2026-11-29, by Claude at Renzo's request:** `https://pawsey.org.au/about-us/the-pawsey-centre/`, `https://pawsey.org.au/contact/` and `https://www.aims.gov.au/about/contact-us`. Neither site's `robots.txt` disallows them. TEQSA's `robots.txt` disallows `/national-register` for every client, so Claude did not open it.
- **Saved from a browser on 2026-11-29, by Renzo:** TEQSA's National Register, its front page and the five results pages for the category "Australian University", from `https://www.teqsa.gov.au/national-register/search`. The summary table and the results agree: 44 providers.
- **Three gaps in Wikidata for the curated lists (2026-11-29, session 3.1b second part).** The Australian University of Theology (Q4824013) has no coordinate (P625) and no headquarters location (P159), only a location (P276, Sydney). "West Lindfield" (Q7985755) is a disambiguation page, and no suburb item for West Lindfield NSW turned up. CSIRO lists two Werribee sites, Sneydes Road (Food Innovation Centre) and South Road, both in Werribee 3030.
- **A Wikidata point can be out at sea.** The item for the Bunda Cliffs puts the escarpment at (130.23333, −31.95), 41.4 km south of the coast. The wonder is pinned at the Head of the Bight, where the cliffs begin.
- **Eight wonders sit on water.** Stacks, bays, a bridge and two reefs fall just outside every region. Each is attached to its nearest region, which is in its own state for all 40.

### 2026-11-28 — The 3.1b readiness pass

These come from reading each Tier B source before writing its rule. The files were read in memory with the honest client and not saved; session 3.1c fetches them properly. That pass also split the old session 3.1b into five, 3.1b to 3.1f, so older notes that say "3.1b" for terrain mean 3.1f.

**The 2019–20 fire map is mostly the north's yearly burning.**
Expected the national fire extent for July 2019 to June 2020 to be Black Summer. Found 409,537 km² of burnt land, of which 280,664 km² is north of 20°S: the dry-season burning of the tropical savanna, which happens every year. Left as it was, the map would have given the Black Summer trait to Arnhem Land (Daly – Tiwi – West Arnhem at 48% burnt) and Cape York. *Action:* count only fire south of 20°S, where the burnt area drops to a few thousand km² per two degrees of latitude. That leaves 128,873 km² and 24 regions at 20% or more, the northernmost near Brisbane. The label says "south of 20°S".

**Most of a cyclone's track is not a cyclone.**
Expected "storms whose track passes within 100 km" to count cyclones. Found that the best-track files follow each storm as a tropical low before and after it is a cyclone, often far inland. Counting every segment gives Alice Springs 28 storms since 1980 and Darwin City 28. Counting only segments with a wind of 34 knots or more gives 3 and 7. *Action:* a storm counts for a place only where it was at cyclone strength. Only 0.7% of the segments near Australia have no wind value, and those do not count.

**Sydney's rivers are coast and Melbourne's are not.**
Expected "touches the sea" to be clear from the boundary file. Found that the boundaries leave tidal rivers and harbours outside the regions in Sydney, Brisbane and Perth, so Parramatta and Brisbane Inner touch the outer edge, while Melbourne City does not. By the 1 km rule, 186 of the 340 regions are coastal, 94 of them in capital cities. *Action:* the rule stands for session 3.1c, the distribution report lists the coastal regions in capital cities, and session 3.2 decides whether the coast badges need a stricter test.

**The farm-output table uses the 2021 areas.**
Expected to need a conversion, because the 2020–21 release predates most 2021-edition data. Found all 1,111 SA2 codes in the 2021 list, in 265 of the 340 regions. The SA2 totals add to 0.74% under the national row, because 20 of them are withheld; one region, Belmont – Victoria Park, has every SA2 withheld. *Action:* sum the "Total agriculture" rows by the first five digits of the code, and leave a region with no number missing.

**Fire hotspots are cut.**
Expected to decide on FIRMS (C2) once its terms had been read in a browser. Found that nothing needs it: the Hazards layer has three choices (cyclones, Black Summer, declared disasters), no badge, trait or panel line reads fire activity, and session 4.1 designed no ramp or legend for it. The hotspots also mostly show routine burning across the north, not the fires a visitor expects. *Action:* Renzo cut C2 from version 1 on 2026-11-28. Its terms page no longer needs reading. It stays a candidate for a later version as a "fire activity" choice under Hazards.

### 2026-11-28 — Session 4.1, visual direction

These come from calibrating the terrain rules. Nothing was added to `data/raw/` or the manifest: the files were read in a scratch folder and thrown away. Session 3.1b fetches them properly.

**Australia is too flat for "mountains" to mean height.**
Expected to mark mountains by elevation. Found that only 42 of 11,329 land hexes average above 1,000 m, and that 18 of those are tableland in northern NSW that nobody would call mountains. *Action:* hills and mountains are judged by relief inside the hex, the 95th percentile of elevation minus the 5th: 200 m for hills (863 hexes), 500 m for mountains (198 hexes). The mountains fall where a reader expects: the south-east highlands, the northern NSW ranges, Tasmania, Queensland's ranges and four hexes of the Flinders Ranges. The MacDonnell, Hamersley and Kimberley ranges come out as hills. Alpine is 18 hexes.

**Where a city hex is measured changes its terrain.**
Expected the 187 displaced hexes to matter little. Found that measured where they are drawn, 22 are mountains and 103 are hills: Sydney's districts spill onto the Blue Mountains and the Hornsby plateau. Measured where their regions truly are, 8 are mountains and 54 are hills. *Action:* a displaced hex is measured over one hex's worth of ground at its region's true place (PLAN §6.4), and `DESIGN.md` §4.4 checks those two counts, so skipping the rule is caught.

**Only one salt lake is below sea level, so only one is drawn.**
Expected elevation to pick out the salt lakes north of Adelaide. Found 15 hexes averaging 5 m or more below sea level, and all 15 are Kati Thanda–Lake Eyre: about 10,200 km² against the lake's 9,700 km². Lake Torrens and Lake Gairdner sit above sea level. *Action:* the salt-lake rule is elevation alone, and the map draws Kati Thanda–Lake Eyre only. Drawing the others needs a lake-outline source, which is a new source and Renzo's call.

**The forest map's zip cannot be opened by Python.**
Expected to unpack `geo_tiff.zip` (source B9, 71 MB) with the standard library. Found that it is compressed with Deflate64: Python's `zipfile` refuses it, and so does the `tar` that ships with Windows. The raster inside is 3.1 GB. *Action:* its attribute table is a separate 45 KB CSV on the same record, and that was enough to write the forest rule: `COVER_CODE` 1 is woodland (93.0 million hectares), 2 open forest (33.9), 3 closed forest (2.6), 4 plantation (1.8), 5 cover not known (2.3) and 6 not forest. Dense forest, as `DESIGN.md` §4 defines it, is 5.0% of the country. The threshold per hex was not tested against the raster; `DESIGN.md` §4.4 gives session 3.1b a check for it. How the raster gets unpacked is in the 3.1b ticket.

**"Forest" in the national forest map is mostly woodland.**
Expected the 17% of Australia that the dataset calls forest to be what a reader pictures. Found that 70% of it is woodland, with crowns covering 20% to 50% of the ground: most of the Top End and Cape York counts. *Action:* the forest feature counts open forest, closed forest, plantations and rainforest only. Woodland is what the tropical and grassland colours already show.

**The Bureau's climate page states a licence.**
The climate classification page (product IDCJCM0006) opens in a browser and says: "Unless otherwise noted, all maps, graphs and diagrams in this page are licensed under the Creative Commons Attribution 4.0 International Licence". It offers the grid as a download for five periods, 1991–2020 among them. The sentence names maps, graphs and diagrams, not data. *Action:* none here. Whether it covers the grid is still Renzo's check, open since session 1.2. The page that should list the grid's class codes returned "not found", so the codes are still unseen.

**NOAA's elevation server said 503, then worked.**
The first request to the ETOPO 2022 OPeNDAP service returned 503 "Service Unavailable"; the same request two minutes later succeeded, and a 22 MB subset then came down in one call. *Action:* 3.1b retries before ruling the source down.

### 2026-11-28 — Session 3.1a, ABS core

**No ABS page states the national count of employed people as one number.**
Expected a published national total to check the G46 sum against (PLAN §13.1). The 2021 QuickStats page for Australia shows the labour force by status and gives no employed total. *Action:* `spot_values.csv` records 12,049,411: "In the labour force" (12,695,853) minus "Unemployed" (646,442). That equals the sum of the three employed rows on the same page. Employed persons in G46, summed over all 358 codes, come to 12,049,397, a difference of −14 (−0.0001%).

**The Data by Region web page shows the same series the pipeline downloads.**
The population, house price and rent spot values are read from `dbr.abs.gov.au`. That page draws from the same ABS release as A6 and A7, so a match there proves that parsing and joining kept the right number, not that two publications agree. For rent the two do agree: QuickStats shows the same $420 for Parramatta and $180 for East Pilbara. Household income comes from QuickStats. *Action:* each row of `spot_values.csv` names the page and the series it was read from.

**Two near-empty regions carry published medians.**
Illawarra Catchment Reserve (5 people in June 2025) and Blue Mountains – South have fewer than 100 persons, workers or people aged 15 and over, so every share and quotient is withheld as `low_count`. Their Census medians and published figures (median age, household income, rent) still appear, because ruling 4 applies `low_count` only to ratios this pipeline works out. *Action:* none in 3.1a. Session 3.2 decides whether those medians are shown.

**Mesh-block counts and the Census pack differ by a few thousand people.**
The mesh-block workbook holds 25,418,422 persons. G01 summed over all 358 SA3 codes holds 25,422,730. ABS adjusts small cells at random, and the two products are adjusted separately. The difference is −4,308 (−0.017%), and it differs in most regions by up to a few hundred people. *Action:* `ozciv audit` fails if the mesh-block total moves more than 0.05% from the Census total, which would catch a truncated or mis-joined mesh-block file. Every edition's weights hold all 25,418,422 people.

### 2026-11-28 — Session 2.2, grid sign-off

Measured on the session 2.1 sweep and on the frozen 28 km grid. The decision record is `docs/decisions/0012-hex-width-and-grid-freeze.md`.

**The first grids bent the state borders.**
Expected what PLAN §5.4 says: away from the cities nothing moves. Found that at 28 km, 1,109 of the 1,298 displaced hexes belonged to large outback regions, not to city districts. Alice Springs held 222 hexes outside its own boundary, the deepest lay 152 km inside a neighbour, and 361 sat in another state, so the Northern Territory's straight borders were drawn as curves. It happened at every width (427 hexes at 40 km). The cause was one term of the seating cost, the pull towards a region's population-weighted centre. In a region 1,000 km across it outweighed everything else, and a neighbour with a nearer centre took the hex. No metric in the sweep counted displaced hexes by size of region, so nothing flagged it. *Action:* the weight on that term went from 0.05 to 0.0005. The frozen grid has 187 displaced hexes, and every one is a city district.

**Adelaide stays on its own side of the gulf only at 28 km.**
PHASES warned that Adelaide's districts might be seated across Gulf St Vincent, because the cost uses straight-line distance. Found two districts on Yorke Peninsula at 32 km and three at 40 and 48 km. At 28 km there are none. *Action:* one of the reasons the width is 28 km.

**The Mornington Peninsula was seated near Torquay.**
Expected each district to land near its true place. Found that the one hex holding half of the peninsula's land went to Bayside, and the Mornington Peninsula region went across the mouth of Port Phillip, 36 km from its own boundary. The peninsula's toe is 14% of a lattice cell, so the land rule had dropped it. *Action:* an override makes the toe a land hex, and another makes Western Port water. The region now sits on its toe, and the east shore of the bay reads in its true order: Glen Eira, Bayside, Kingston, Mornington Peninsula.

**The tip of Cape York missed the land rule by three points.**
The northernmost cell of the cape is 46% land, and the rule on this grid is 49%. No Torres Strait island came close: the best cell, with Moa and Badu, is 40% land. *Action:* one override each.

**Large regions in and around an enlarged city are drawn smaller than life.**
Expected city districts to push their neighbours outward. Found that the neighbours mostly stay put and shrink. Inside an enlarged city every region gets exactly one hex, however large it is, and the regions just outside give up ground to the city's districts. Thirty regions with at least 1.5 hexes of true area are drawn at under 0.6 times that area. Ipswich Hinterland, on the edge of Greater Brisbane, has nine hexes of true area and one hex on the map. *Action:* accepted; it goes in the "Where the map bends the truth" tab.

### 2026-11-28 — Session 2.1, grid generator

Measured by the first grid sweep (`ozciv grid --sweep`). The numbers are in `reports/grid/summary.md` and each width's `metrics.json`.

**Shark Bay and the Cobourg Peninsula stop the 28 and 32 km grids.**
Expected the repair pass to leave every territory in one piece on each landmass. Found that at 28 km, three Gascoyne hexes (SA3 51102) on the Peron Peninsula and Edel Land in Shark Bay pass the land rule but are cut off from the rest of the territory by sea cells. At 32 km, Shark Bay does it again, and so do two hexes of Daly – Tiwi – West Arnhem (70203) on the Cobourg Peninsula. No other region touches those pieces, so the repair pass cannot hand them on. Other regions share their landmass (the mainland), so ruling 13 counts them as failures, not as split by water. *Action:* Fable amended ruling 13 the same day. A leftover stray piece that touches no other region is now kept, and its region is listed as split by water. After the re-run, 28 km lists 51102 and 32 km lists 51102 and 70203, and all four widths build.

**Large regions next to enlarged cities can lose all their true ground.**
Expected displaced seats outside the capital cities to be mostly the Gold Coast and Sunshine Coast. Found 41 at 40 km and 60 at 48 km. They include large regions beside an enlarged cluster. Shoalhaven (4,375 km², about three hexes of true area) and Baw Baw (3,934 km²) each get one hex, and that hex lies wholly outside the region. The same is true of Toowoomba and Geelong. A direct overlay of their hexes on their polygons confirmed it. Seats that are not displaced outside the capital cities: 0.727 at 40 km and 0.600 at 48 km, against a 0.97 target. *Action:* reported for the 2.2 gate. Weights were not tuned.

**The land rule sits at the top of its range at 32 and 40 km.**
The threshold search picked 50%, the highest allowed, at both widths. Even so, hex land is 1.0010 of true land at 40 km, inside the 1% invariant. 48 km picked 47%, and 28 km picked 49%. *Action:* none; recorded because a lower range cap would push 40 km over 1%.

**The readiness figures reproduce.**
Regions smaller than one hex come to 177 in capital cities and 35 elsewhere at 40 km, and 221 in all at 48 km. That is the readiness note's 216 and 225, less the four inset regions. Drawn enlargement at 40 km matches or beats each city's floor: Sydney 5.3×, Adelaide 8.5×.

### 2026-11-28 — Readiness check before session 2.1

Measured by Fable on the SA3 boundary file (A1) and the allocation file (A2), in the Albers projection the grid will use. Session 2.1 will reproduce these figures in its `metrics.json`.

**Two-thirds of the regions are smaller than one hex, not half.**
The plan expected roughly half. At a 40 km hex width (1,386 km² per hex), 216 of the 340 regions are smaller than one hex: 64%. At 32 km it is 204 (60%), and at 48 km it is 225 (66%). *Action:* session 2.1 also runs a 28 km candidate, and the 2.2 gate has the figures in front of it.

**Thirty-five of the small regions are not in a capital city.**
The plan expected nearly all of them to be inside the eight capital cities. Of the 216, 177 are in capital cities, 4 are the Other Territories, and 35 are elsewhere. Most of the 35 are in four city groups: Gold Coast (10 regions in 1.3 hexes of true area), Sunshine Coast (6 of its 7), Illawarra (4) and Newcastle and Lake Macquarie (3). *Action:* the map's "cities enlarged" note was planned for capital cities only; session 2.2 decides how it covers these four.

**Every capital city has a floor on how far it must be enlarged.**
A city needs at least one hex per region. At 40 km that makes Adelaide at least 8.1 times its true area (19 regions in 2.4 hexes), Canberra 5.9, Melbourne 5.5, Sydney 5.3 (47 regions in 8.9 hexes), Hobart 4.9, Perth 4.5, Brisbane 3.4 and Darwin 1.7. At 32 km Adelaide's floor is 5.2 and Sydney's is 3.4. At 48 km they are 11.6 and 7.6. *Action:* recorded for the 2.2 gate. The plan's "Sydney about 5×" is the floor, not the likely result.

**Lord Howe Island is a region, and the grid cannot seat it.**
Expected the only far-offshore regions to be the three external territories. Found a fourth: Lord Howe Island (SA3 10803, in NSW, 16 km²), 564 km from the mainland. Seating only offers a hex to regions within 8 hex widths, and 564 km is 14 widths at 40 km. The other three are 1,376 km (Norfolk Island), 1,531 km (Christmas Island) and 2,108 km (Cocos (Keeling) Islands) away. No other region is more than 5 km from the mainland or Tasmania. *Action:* Renzo ruled on 2026-11-28 that Lord Howe Island becomes a fourth inset hex (ADR-0006). The map now has 336 seated regions and 4 inset ones.

**"The four external territories" are three, plus Jervis Bay.**
The session 1.2 notes below use that phrase for the ABS "Other Territories" group. Jervis Bay is one of the four, and it is on the NSW coast. *Action:* glossary entry added; the notes below are left as written.

### 2026-11-28 — Session 1.2, source recon

Every Tier A file was fetched by the pipeline under its own name, opened and checksummed. Tier B and C were probed the same way. The generated tables above hold the numbers; these notes are what surprised us.

**The population reconciles to 58 people.**
Expected a small gap from ABS's random cell adjustment. Found 25,422,730 persons summed over all 358 SA3 codes in the Census pack, against the published 25,422,788: 58 short, 0.0002%. *Action:* none; well inside the 0.05% tolerance.

**52,920 people live on no tile.**
They sit in the non-spatial codes: 52,055 with no usual address (from 11 in the Other Territories to 14,670 in Queensland) and 865 migratory, offshore or shipping. *Action:* logged; they count towards national totals only.

**The allocation file has 359 codes, the Census pack 358.**
The missing one is `ZZZZZ`, "Outside Australia". The other 18 non-spatial codes are in the pack, so 340 + 18 = 358. *Action:* none; it has no people and no geometry.

**The mesh-block population weights are in one workbook.**
PLAN §6.4 left this to confirm. They are in *Census of Population and Housing: Mesh Block Counts, 2021* (15 MB): persons and dwellings for all 368,286 mesh blocks, split over 13 state sheets. Each state also has one "no usual address" mesh block (…09499), which has people but no dwelling count. *Action:* added to source A3 as the bridge's weights, with dwellings allowed to be blank.

**Each Data by Region measure misses different regions.**
Expected "331 of 340" for house prices (PLAN §6.6), and that is what we found. Across the nine measures, the same few regions keep dropping out: the four external territories, Lord Howe Island, and two almost empty NSW regions (Illawarra Catchment Reserve, Blue Mountains – South). House sales also miss East Arnhem, Canberra East and Uriarra – Namadgi. The API omits them; it does not flag them. Rent stress and median house price carry fractional values. *Action:* coverage per measure is in the generated table; gaps become "no data", never zero.

**Personal Income covers 336 regions, not 340.**
The four external territories are not in the SA3 tab. Three more regions (Illawarra Catchment Reserve, Lord Howe Island, Blue Mountains – South) have suppressed cells. PLAN names Table 1 (total income), but its "median and total employee income" is Table 5. *Action:* both tables are fetched and parsed; session 3.1a picks the column.

**Norfolk Island has no population estimate before 2016.**
Regional Population marks 2001–2015 as `..` for Norfolk Island. *Action:* read `..` as missing. The 1 km grid file is `apgr25_1_0_0.tif` inside `GEOTIFF.zip` (PLAN left the name to confirm).

**Geoscience Australia now accepts honest clients.**
The planning note said its service host refused command-line clients. Today it served both the mines layer (347 features) and power stations (430) to our named client, and also to the default curl name. *Action:* B1 and B2 come from the planned MapServer queries; the zip and data.gov.au fallbacks are not needed. Power stations are CC BY 4.0 on GA's catalogue record, not in the service itself.

**The drought layer is cut.**
The national rainfall grids on the NCI server are CC BY-NC 4.0 (non-commercial), and the monthly files stop at 2020. *Action:* C1 cut; PLAN names no fallback, and every drought item in PLAN is marked "if kept". `xarray` and `netCDF4` are not needed.

**The Bureau of Meteorology blocks even its copyright page.**
Both the climate-classification page and `copyright.shtml` return 403 to a named script client, with a note pointing to its FTP service. *Action:* the Köppen file stays a one-off manual download (PLAN §6.6), and Renzo reads the licence in a browser before any derived data ships.

**A test was downloading 200 MB.**
Once the source registry was filled, an old CLI test that runs `fetch` with no source ids started fetching every real source into a temporary folder. The suite took 9.7 s instead of 1.9 s. *Action:* that test now empties the registry first. Tests make no network calls.

### 2026-11-28 — Planning reconnaissance

These come from research agents testing live URLs during planning, before any pipeline existed. Each is re-checked by the pipeline in session 1.2.

**There are 340 real SA3 regions, and three different counts in circulation.**
Expected "about 358". Found 359 codes in the ABS allocation file, of which 340 have geometry; the other 19 are non-spatial buckets (people with no usual address, people at sea, and "outside Australia"). The Census CSVs carry 358 rows per table. *Action:* 340 is the number; the pipeline drops non-spatial codes explicitly and logs how many.

**A newer edition of the boundaries already exists and nothing uses it yet.**
ASGS Edition 4 was released 22 July 2026 with 348 SA3s. Every dataset we need, including releases from this month, is still on the 2021 boundaries. *Action:* build on 2021 throughout; treat the June 2027 Census release as the refresh.

**The 2026 Census will not come as DataPacks.**
ABS says a new download tool will replace them. *Action:* each source sits behind one interface so the Census fetchers can be swapped.

**The tax office publishes no SA3 income table.**
Expected to join ATO postcode data. Found postcode and SA4 only, and no official postcode-to-SA3 table. *Action:* use ABS Personal Income in Australia, which is the same tax data already at SA3. Its 2023–24 edition was released the day before this was written.

**Free national house prices exist, at SA3, from ABS.**
Expected to stitch together six state Valuer-General sources. Found that ABS Data by Region carries the median price of established house sales for 331 of 340 SA3s, to the year ended June 2025, through an API that needs no key. *Action:* use it. The nine missing regions are simply absent from the response, with no flag.

**"Rent stress" is not in the Census packs.**
The share of renting households paying over 30% of income is published only through Data by Region, for 2021. *Action:* take it from there.

**Australia has no national flood-history dataset.**
Looked for one across Geoscience Australia, the flood-risk portal and satellite water products. Found local flood studies and raw imagery, nothing harmonised by region. *Action:* show declared flood disasters and label them as declarations.

**The disaster-declaration file starts in 2017, not 2006.**
The dataset title says 2006 onward. The current file runs September 2017 to June 2026, mixes suburb rows in with council rows, and has a date in its file name that changes with each update. *Action:* label the layer 2017–2026; look the file up through the catalogue API each run; keep council rows only.

**The national fire-history dataset mostly measures record-keeping.**
311,984 polygons. Half are prescribed burns. Western Australia has 167,062 records and South Australia 6,490. *Action:* do not use it for a national comparison. Use the 2019–20 Black Summer extent and declared bushfire disasters.

**Small-area farm output ended in 2020–21.**
ABS ceased its agricultural census. The 2020–21 file is the last at SA2, and there is nothing at SA3. *Action:* lead with agriculture's share of jobs; show 2020–21 gross value as a dated figure summed from SA2.

**Some government hosts refuse script clients.**
The Bureau of Meteorology and Geoscience Australia's service host reject the default client name used by command-line tools. The research agents confirmed the files exist by retrying with a browser-style client name. *Action:* the pipeline will not do that. It names itself honestly; where that is refused it uses another publisher of the same data, a published zip, or a recorded one-off download by hand (PLAN §6.7).

**ABS file servers misreport.**
Some downloads arrive truncated with a success code; some report no size in advance; one host answers a size check with a web page but serves the file to a normal request. *Action:* every download is opened and checksummed before it counts, with one retry.

**Karpathy's map uses the same grid idea.**
His US map, posted 26 November 2026, is a real-geography hex grid of about 1,600 km² per hex on an equal-area projection, drawn on plain Canvas. That is within a few kilometres of the hex size chosen here independently, and it settled the renderer choice.
