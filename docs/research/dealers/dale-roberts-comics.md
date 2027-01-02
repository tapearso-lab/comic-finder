# Dale Roberts Comics

**Discovery November 29, 2026 (US Central).** HTML confirmed. **Priority browser validation December 1, 2026 (US Central).** Owner-reported checks are recorded below.

- [Directory homepage](https://www.dalerobertscomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.dalerobertscomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Primary search evidence

[B6k](../../HTTP_BETA_READINESS.md#094-b6k-evidence-scope) treats the separate shelf in Thor A and Batman capture 12 as merchandising. Batman’s matching issue on that shelf no longer implies potential inventory. No new dealer observation.

## Filtered inventory follow-up

[January 1 Thor captures](../../HTTP_BETA_READINESS.md#094-b6a-dale-filtered-inventory) distinguish an explicitly empty keyword search, a filtered issue stock notice with unfiltered recommendations and an ordinary three-copy listing grid. No change to native search mappings or foreign-edition coverage.

## Capabilities and limitations

The [advanced search](https://www.dalerobertscomics.com/advanced-search) exposes keyword and title, publisher, age, label, grade and price bounds, pedigree and genre. Label here groups holders: Unslabbed Only → `raw`, CGC Only → `cgc`, CBCS Only → `cbcs`, and CGC & CBCS Only → `cgc_cbcs`. It exposes no separate certification label category. Both grade lists contain No Grade with submitted value `0.1`. Preserve that value as a dealer sentinel. No standalone grading-company, issue, listing-type, availability, preorder or pending control appeared. GET is declared. Search scripts, authenticated features, public inventory API and automation permissions remain unestablished.

## Basic form

[Source HTML page](https://www.dalerobertscomics.com). Action `GET https://www.dalerobertscomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | text | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://www.dalerobertscomics.com/advanced-search). Action `GET https://www.dalerobertscomics.com/advanced-search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | search | `""` | No |
| `title` | text | `""` | No |
| `publisher` | select | `""` | No |
| `age` | select | `""` | No |
| `label` | select | `""` | No |
| `condition` | select | `""` | No |
| `condition_max` | select | `""` | No |
| `pedigree` | select | `""` | No |
| `price` | text | `""` | No |
| `price_max` | text | `""` | No |
| `genre` | select | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](dale-roberts-comics-options.tsv) contains 149 option rows in markup order.

## December 1 browser outcomes

The product owner reported the outcomes from the Prompt #021 run (DRC-01–DRC-16) for the #022 closeout. The record preserves the observed criteria below. The #021 URLs were preparation candidates. The final run used DRC-14 for the maximum-price revisit, DRC-15 for minimum price and DRC-16 for the price range. The available closeout does not assign individual outcomes to DRC-01–DRC-13 or preserve final URLs for those earlier cases.

- Native basic and advanced searches returned matching inventory. Batman #130 keyword searches returned two raw 4.5 copies at $99.99 each. No dedicated issue-number control was captured. Evidence for the Batman keyword query does not establish general exact issue parsing.
- Title-free searches worked. Any Label, Unslabbed Only, CGC Only, CBCS Only and CGC & CBCS Only were tested. The combined option expresses the CGC/CBCS pair. Results for arbitrary company sets or every certified company remain unverified.
- Certified searches demonstrated inclusive exact, minimum-only, maximum-only and bounded grade behavior in the observed inventory. The closeout does not supply the individual certified grades, listings or exact URLs. Raw Batman 4.0–5.0 included both grade endpoints.
- Advanced results were grouped by series, with expandable listings. The owner observed series ordered by descending match count. The initially displayed listings and counts do not establish exhaustive inventory or a guaranteed sort order.

The observed parameter examples were `title=batman`, `label=raw`, `label=cgc_cbcs`, `condition=4.0`, `condition_max=5.0`, `price=129.99` and `price_max=149.99`. The other literals and field names remain traceable to the captured forms and option extract.

### Final price tests

Each case used Batman, Unslabbed Only and grades 4.0–5.0. The table lists the displayed results inspected by the product owner. The original price report did not include full URLs. Prompt #022B supplied the exact DRC-16 replay URL below.

| Test | Price input | Displayed matches | Outcome |
| --- | --- | --- | --- |
| DRC-14 | Maximum $99.99 | Batman #130, 4.5, $99.99 (two copies); #183, 4.5, $79.99 | All three qualified, including two at the cap. The final revisit supersedes the provisional result and confirms the inclusive maximum for this query. |
| DRC-15 | Minimum $129.99 | Batman #114, 4.0, $129.99; #119, 5.0, $159.99; #124, 5.0, $139.99; #148, 4.0, $149.99; #163, 4.0, $149.99; #251, 4.5, $374.99 | All six qualified, including one at the floor. Inclusive minimum confirmed for this query. |
| DRC-16 | $129.99–$149.99 | Batman #114, 4.0, $129.99; #124, 5.0, $139.99; #148, 4.0, $149.99; #163, 4.0, $149.99 | All four qualified, including both price boundaries. Inclusive range confirmed for this query. |

### Fresh private-session DRC-16 replay

On December 1, 2026, the product owner pasted the [exact advanced GET URL](https://www.dalerobertscomics.com/advanced-search?label=raw&title=batman&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99) into a fresh private session. It retained Batman, Unslabbed Only, grades 4.0–5.0 and prices $129.99–$149.99. The four displayed results exactly matched DRC-16 in the table above, including both price boundaries.

The URL omits the blank `q`, `publisher`, `age`, `pedigree` and `genre` keys. Direct GET replay and omission worked for this specific query. The captured form-default bindings remain in the directory, and omission in other combinations is unverified.

### Outstanding verification

Priority behavioral research is complete. Replay and omission for other parameter combinations, foreign-edition coverage and filtering, broader certification coverage, and other untested controls remain open. The DRC-01–13 summaries retain their original scope. No further testing is required for this milestone. UI grouping leaves coverage beyond the inspected results unknown. Adapter implementation and method acceptance are pending.

Prompt #022B designates fixed USD by product owner approval under the [currency policy](../DEALER_METADATA_SCHEMA.md#currency). The browser evidence records the displayed dollar prices. The currency code comes from the owner designation.

## #054 local adapter

The advanced GET adapter uses the captured v1 mappings and shared grader planner. Title-only uses title. Issue intent is combined with the title in q and annotated as approximate. Raw uses raw, singles use cgc or cbcs, and the exact pair uses cgc_cbcs. Any-certified without a supported selection is unenforced. Grade bounds use the reviewed numeric values; raw interval overlap remains unenforced. Preserve blank form parameters except for the exact semantic DRC-16 fixture with the recorded lowercase title and bound spellings. Other requests retain the documented blank parameters. Portal implementation is complete and owner acceptance remains pending. [Owner checklist](../../TESTING.md#dale-roberts-owner-acceptance)

## December 6 local implementation acceptance evidence

Observed inventory and counts describe the owner’s run. Samples do not establish comprehensive enforcement. DRC-16 is the only private replay expressly confirmed in this run. [Nine-case reconciliation](../../TESTING.md#dale-roberts-december-6-reconciliation)

| Case | Exact supplied URL | Observation |
| --- | --- | --- |
| partial-96 | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cgc&condition=9.6&condition_max=9.6&pedigree=&price=&price_max=&genre=) | Partial CGC or PSA kept CGC, exact 9.6, displayed 485 books. No complete inventory inspection. |
| partial-batman | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=cgc&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | Partial CGC or PSA kept CGC, Batman, displayed 80 books. |
| issue-130 | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=batman+%23130&title=&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | Two raw Batman #130 VG+ 4.5 copies at $99.99. Issue matching was labeled approximate. This adds the exact lowercase URL to the previously reported case. |
| title-batman | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | 565 displayed. The first six visible matched Batman. Later raw Batman searches included Detective Comics and World’s Finest. Both app cards appeared in approved order. |
| cgc-98 | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cgc&condition=9.8&condition_max=9.8&pedigree=&price=&price_max=&genre=) | 411 displayed. Six fully visible listings matched CGC 9.8. Reece’s internal replay note appeared in the app. |
| pair-batman | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=cgc_cbcs&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | 80 displayed. Visible listings were CGC and owner confirmed no CBCS Batman inventory. App sent CGC/CBCS and disclosed omitted PSA. No positive CBCS match in this query. |
| replay | [Exact URL](https://www.dalerobertscomics.com/advanced-search?label=raw&title=batman&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99) | Fresh private window worked. Four matches: Batman #114 raw 4.0 $129.99, #124 raw 5.0 $139.99, #148 raw 4.0 $149.99 and #163 raw 4.0 $149.99. Existing DRC-16 evidence retained. The result card showed its internal test note. |
| raw-cap | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=raw&condition=4.0&condition_max=5.0&pedigree=&price=&price_max=149.99&genre=) | 16 displayed; six visible met maximum $149.99 in Batman raw 4.0–5.0. |
| raw-floor | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=raw&condition=4.0&condition_max=5.0&pedigree=&price=129.99&price_max=&genre=) | Eight displayed; six fully visible met grade and price, including Batman #114 at $129.99. This is a new exact full-default URL and sample for the previously studied floor. |
| raw-equal | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=raw&condition=4.0&condition_max=5.0&pedigree=&price=149.99&price_max=149.99&genre=) | Two observed copies, Batman #148 and #163, raw 4.0 at exactly $149.99. |
| raw-exact | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=raw&condition=4.5&condition_max=4.5&pedigree=&price=&price_max=&genre=) | Eight displayed; six fully visible matched raw 4.5. |
| raw-minimum | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=raw&condition=8.0&condition_max=&pedigree=&price=&price_max=&genre=) | 318 displayed; six visible were raw 8.0. Higher grades not independently confirmed in the sample. |
| raw-maximum | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=raw&condition=&condition_max=4.0&pedigree=&price=&price_max=&genre=) | Eight displayed; six visible listings were raw 3.0, 3.5 or 4.0. |
| any-99 | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=&condition=9.9&condition_max=9.9&pedigree=&price=&price_max=&genre=) | Zero results with no holder key restriction. Unrestricted certified-only limitation displayed. |
| cgc-99 | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cgc&condition=9.9&condition_max=9.9&pedigree=&price=&price_max=&genre=) | Zero results; CGC and both grade settings reflected. Execution and reflection only. |
| raw-only | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=raw&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | 7,182 displayed; visible sample was raw. |
| cgc-only | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cgc&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | 1,681 displayed; visible sample was CGC. |
| cbcs-only | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cbcs&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | Ten displayed; visible descriptions and holders consistent with CBCS, lower row partly cropped. |
| pair-only | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cgc_cbcs&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | 1,691 displayed, exactly 1,681 CGC plus 10 CBCS. No exhaustive inspection. |
| pair-98 | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cgc_cbcs&condition=9.8&condition_max=9.8&pedigree=&price=&price_max=&genre=) | 411 displayed; owner confirmed no CBCS 9.8 inventory. No positive CBCS 9.8 match. |
| cbcs-96 | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cbcs&condition=9.6&condition_max=9.6&pedigree=&price=&price_max=&genre=) | Three matching CBCS 9.6 copies: Incredible Hulk #129 $224.99, #155 $249.99, and Superman’s Pal Jimmy Olsen #135 $249.99. |
| pair-96 | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cgc_cbcs&condition=9.6&condition_max=9.6&pedigree=&price=&price_max=&genre=) | Owner confirmed positive combined behavior. Screenshot showed 488 displayed, reconciled as 485 CGC plus three CBCS. No exhaustive inspection. |
| price-min | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=100&price_max=&genre=) | 173 displayed with $100 floor. Visible sample satisfied restrictions. |
| price-max | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=&price_max=100&genre=) | 392 displayed with $100 cap. Visible sample satisfied restrictions. |
| price-range | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=75&price_max=150&genre=) | 163 displayed with $75–$150. Visible sample satisfied restrictions. |
| raw-bounded | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=raw&condition=4.0&condition_max=6.0&pedigree=&price=75&price_max=150&genre=) | 19 displayed. Visible raw listings: Batman #114 4.0 $129.99, #124 5.0 $139.99, two #130 4.5 $99.99, #135 6.0 $139.99 and #135 5.0 $119.99. Both grade endpoints observed. Raw overlap limitation displayed. |
| price-equal | [Exact URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=99.99&price_max=99.99&genre=) | 28 displayed with equal $99.99 bounds. All six fully visible listings were $99.99. |

For unrestricted Batman price modes, 173 minimum + 392 maximum equals 565 unrestricted. This does not establish exact-$100 behavior. Equal decimal searches have distinct positive evidence.

With Batman and foreign editions excluded, the app generated the native title query, disclosed unsupported exclusion and sent no invented parameter. Exclusion alone generated no link. PSA only without other criteria generated no link. With Batman, PSA only and Certified Only / Any Company each produced a blank holder and broader search with disclosures, displaying 565 mixed books. Certified Only / Any Company alone generated no link. The native sampler does not prove universal holder filtering.

No owner result was supplied for the exact DRC-A06 cap of $99.99 with the full defaults, the exact DRC-A07 combined keyword/raw/grade/equal-price/foreign case, or DRC-A09 multi-card mobile, validation, reset and exact-copy flow. See the case reconciliation for retest scope. The test-history and contextual warning corrections leave the approved #052 company policy intact.

## December 7 closeout evidence

**T5.** The [exact standalone maximum URL](https://www.dalerobertscomics.com/advanced-search?q=&title=batman&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=&price_max=99.99&genre=) displayed 392 books. The six fully visible screenshot rows were Batman #130 4.5 $99.99 (two copies), #157 7.0 $89.99, #164 6.0 $74.99, #165 6.0 $59.99 and #167 7.0 $74.99. All six qualified; the two $99.99 copies establish the observed cap boundary. The remaining inventory was not inspected.

**T6.** The [exact keyword plus equal-price URL](https://www.dalerobertscomics.com/advanced-search?q=batman+%23130&title=&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=99.99&price_max=99.99&genre=) returned two Batman #130 VG+ (4.5) copies at $99.99. This establishes positive matching for the tested keyword and price combination. Issue remains approximate. Foreign-edition exclusion was disclosed as unenforced. The requested summary contains Batman and issue 130, and the card explains that both are sent as keywords. Separately repeating the title in the issue disclosure is a presentation observation; no redesign is required.

The adapter shows the T5 cap under matching listings observed and the two T6 price bounds under applied in supported scope. Other queries retain existing classifications unless their own evidence applies. The record does not infer fresh replay, universal price behavior, exact issue enforcement or foreign exclusion. The remaining owner checks were local application acceptance. [All outcomes and exact URLs](../../TESTING.md#dale-roberts-december-7-owner-acceptance)
