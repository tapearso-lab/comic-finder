# Worldwide Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://www.worldwidecomics.com)
- Initial direct homepage response: HTTP 200.
- Candidate homepage HTTP 200. The advanced page also returned HTTP 200.
- External fallback candidate: `site:www.wwcomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [directory domain](https://www.worldwidecomics.com) returned a minimal HTML script pointing to /lander, with no comic branding or search. The [candidate domain](https://www.wwcomics.com) returned a branded Worldwide Comics homepage with a comic catalog and an [advanced search page](https://www.wwcomics.com/advancedSearch.asp). This is strong evidence for the candidate as the dealer website. No redirect or canonical relationship between these domains was observed. The master directory remains intact. The candidate homepage publishes CGC and NOT_CGC variants of era and publisher links, for example [CGC](https://www.wwcomics.com/comic_search_results.asp?era=Golden+Age&cgc=CGC) and [NOT_CGC](https://www.wwcomics.com/comic_search_results.asp?era=Golden+Age&cgc=NOT_CGC). These links establish literal values. Whether NOT_CGC means raw only remains unknown. The advanced form has a single grade selector, publisher, pedigree, price bounds, a CGC checkbox and a status checkbox. The grade dropdown labels threshold choices with a plus sign and submits explicit comma-delimited grade sets, such as 9.8+ → `9.8,9.9`. No single exact-grade control or second bound was observed. The For Sale checkbox submits `For Sale` when selected. Backend semantics await testing. Inline quick-search JavaScript validates a title and then submits. No developer API or automation permission was established.

## Basic form

[Source HTML page](https://www.wwcomics.com). Action `GET https://www.wwcomics.com/comic_search_results.asp`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `txtsearchParamType` | hidden | `ANY` | No |
| `prodnameplural` | text | `Search by Title` | No |
| `issue` | text | `Issue #` | No |

Hidden controls: `txtsearchParamType`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://www.wwcomics.com/advancedSearch.asp). Action `GET https://www.wwcomics.com/comic_search_results.asp`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `era` | select | `""` | No |
| `txtsearchParamMan` | select | `""` | No |
| `genre` | select | `""` | No |
| `prodnameplural` | text | `""` | No |
| `issue` | text | `""` | No |
| `pedigree` | select | `""` | No |
| `grade` | select | `""` | No |
| `cgc` | checkbox | `CGC` (unchecked; omitted) | No |
| `prodStatus` | checkbox | `For Sale` (unchecked; omitted) | No |
| `txtPriceStart` | text | `""` | No |
| `txtPriceEnd` | text | `""` | No |
| `txtsearchParamTxt` | text | `""` | No |
| `txtsearchParamType` | select | `ALL` | No |
| `btnReset` | reset | No submission | No |
| `btnSearch` | submit | `""` (only if used to submit) | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](worldwide-comics-options.tsv) contains 515 option rows in markup order.

## Outstanding verification

At initial discovery, domain approval and ordinary browser checks of the grader, grade, price and status controls were outstanding. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## Preliminary viability and domain review

- The original [seed domain](https://www.worldwidecomics.com/) was unavailable through the research tool. The earlier discovery observed a lander. A redirect or canonical relationship to the branded site remains unestablished.
- Recommend [www.wwcomics.com](https://www.wwcomics.com/) for owner approval. The branded homepage, catalog, and [Contact page](https://www.wwcomics.com/contact.asp) agree on dealer identity. Contact email addresses use the wwcomics.com domain and the contact and [Ordering pages](https://www.wwcomics.com/ordering.asp) list the same Texas address. At this stage the directory homepage remained unchanged.
- The [public catalog](https://www.wwcomics.com/Products_Catalog.asp) and [New Arrivals](https://www.wwcomics.com/newproduct.asp) are accessible. The observed arrivals snapshot lists vintage and collectible material, including Mad #19 and Avengers #16, with displayed prices and November 14, 2026 addition dates. The dealer documents checkout, payment and shipping. This supports recent storefront activity and a purchase path. Individual availability and checkout were not confirmed.
- The [advanced form](https://www.wwcomics.com/advancedSearch.asp) rendered. A Batman GET was unavailable through the research tool, and the dealer’s linked Golden Age CGC results showed Visitor Verification. The homepage posts a June 29, 2026 notice about performance issues and bots. Verification was not attempted. Successful ordinary search execution remains unconfirmed and inventory coverage from search is unknown.

Preliminary storefront and identity evidence support the branded domain recommendation. Detailed filter research and a numbered owner plan are deferred at the search viability gate. If proceeding after review, use ordinary human browsing to select a positive listing from New Arrivals and submit its title and issue via the public form. Capture the result only if ordinary access permits it. Keep currency, filter behavior and the application-wide availability default open.

## December 5 owner viability closeout

| Test | Owner observation |
| --- | --- |
| WWC-V01 | Dealer is relevant to the owner’s collecting interests and the owner has purchased from it before. Batman search submitted and required Visitor Verification. |
| WWC-V02 | The owner completed verification manually. The original search URL and criteria survived, and the results showed 55 pages at 25 items per page. The owner saw raw Batman #0, VF/NM, $8, and Batman #1, CGC 4.0, $175,000, explicitly Sold. Pagination size was configurable. Publisher, era and CGC/Not CGC navigation links were visible. These are displayed results, with stock confirmed only where the listing states it. |
| WWC-V03 | Reopening the same URL in the same browser session again required verification. Persistence is unverified for other searches. |

[Exact tested Batman GET](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23) retains the submitted `issue=Issue+%23` placeholder. Omission or substitution with an empty string was not tested. Sold inventory was present with these settings. The preliminary viability gate is satisfied and Worldwide stays active. Recommend [www.wwcomics.com](https://www.wwcomics.com/) for explicit owner approval. At this stage, the existing directory homepage was preserved pending that decision.

The dealer’s [homepage notice](https://www.wwcomics.com/) and Visitor Verification page attribute performance problems and verification to automated scraping. Phase 1 is limited to user-initiated browser navigation. Leave verification to the human visitor. Future automated retrieval requires a separately authorized access mechanism.

> Worldwide Comics may require manual visitor verification, including on repeated searches.

### Captured form details and limits

Both forms use GET `/comic_search_results.asp` on the candidate domain. The saved tables above preserve the names and initial values. Use normal form encoding, including `+` for spaces, `%23` for a literal hash and `%2C` for commas. Basic search sends `txtsearchParamType=ANY`; the captured advanced default is `ALL`. The advanced Match options are `ALL` (All words), `ANY` (Any words) and `Exact` (Exact phrase). These accompany Item Description, `txtsearchParamTxt`. The capture does not establish how they affect title matching. The quick form’s inline validation expects a title. Advanced title-free behavior is open.

The [saved options](worldwide-comics-options.tsv) preserve the full publisher, era, genre and pedigree selectors. Publisher examples are DC `34` and Marvel `32`, with blank All Publishers. The combined era values include `Golden Age,Atomic Age` and `Silver Age,Bronze Age`. The captured advanced `cgc=CGC` checkbox is currently presented as Third Party (CGC/CBCS) Graded Only. Test the returned holders before treating it as CGC-only or any-certified. `cgc=NOT_CGC` is documented in published era/publisher navigation. It is not a dedicated raw selector in the advanced form. No separate company multiselect or arbitrary OR is captured.

`txtPriceStart` and `txtPriceEnd` are blank-by-default price inputs. Boundary behavior, currency and market initialization remain open. `prodStatus=For Sale` is optional and omitted in the unchecked form. The owner’s basic result contains sold stock. The advanced checkbox needs a paired test before claiming availability enforcement. No application-wide stock default is approved. No dedicated issue-list/range, foreign-edition or independent maximum-grade control was captured. External site-restricted search remains a keyword candidate with unverified coverage.

### Published grading scale and selector relationship

The [dealer’s published table](https://www.wwcomics.com/advancedSearch.asp) gives display-grade correspondences. Retain the paired values as dealer-specific ambiguity.

| Labels | Published numeric values, in order |
| --- | --- |
| MT; NM/M; NM++; NM+; NM/NM+; NM; NM/NM-; NM- | 9.9 or 10.0; 9.8; 9.6/9.8; 9.6; 9.4/9.6; 9.4; 9.2/9.4; 9.2 |
| VF/NM to NM-; VF/NM; VF++; VF+; VF/VF+; VF; VF/VF-; VF- | 9.0/9.2; 9.0; 8.5/9.0; 8.5; 8.0/8.5; 8.0; 7.5/8.0; 7.5 |
| F/VF to VF-; F/VF; FN++; FN+; FN/FN+; FN; FN/FN-; FN- | 7.0/7.5; 7.0; 6.5/7.0; 6.5; 6.0/6.5; 6.0; 5.5/6.0; 5.5 |
| VG/F to FN-; VG/F; VG++; VG+; VG/VG+; VG; VG/VG-; VG- | 5.0/5.5; 5.0; 4.5/5.0; 4.5; 4.0/5 as published; 4.0; 3.5/4.0; 3.5 |
| G/VG to VG-; G/VG; GD++; GD+; GD/GD+; GD; GD-; FA/G; FA+; FA; PR | 3.0/3.5; 3.0; 2.5/3.0; 2.5; 2.0/2.5; 2.0; 1.8; 1.5; 1.0/1.5; 1.0; 0.5 |

The actual Condition selector defaults blank and offers `_ALL_` for Any Grades. All other captured choices are threshold labels that submit explicit comma-delimited lists. The highest captured literals are 9.9+ → `9.9` and 9.8+ → `9.8,9.9`. The table mentions 10.0 but the captured lists stop at 9.9. Do not infer how a raw slash grade, exact grade, 10.0 or custom range is evaluated by the backend. Preserve observed literals and disclose unestablished bounds. See the [owner test plan](../BEHAVIORAL_TEST_PLAN.md#worldwide-comics).

## December 5 priority validation closeout

The owner approved [www.wwcomics.com](https://www.wwcomics.com/) as the canonical homepage and fixed USD for advertised search prices based on purchase experience. Currency is owner-confirmed. The [original seed domain](https://www.worldwidecomics.com/) remains historical discovery evidence. No redirect relationship was established.

These are owner-performed tests. The [reconciliation](../BEHAVIORAL_TEST_PLAN.md#worldwide-comics-december-5-test-reconciliation) retains the proposed plan separately.

| Test | Owner result and scope |
| --- | --- |
| WWC-01 | Reuses WWC-V01–03. Batman returned 55 pages at 25 per page, with raw and certified, Available, Sold and Hold listings. Manual verification preserved the query. It recurred on a same-session repeat, and subsequent searches did not always require it. |
| WWC-02 | Exact Batman #0 query returned one expected listing. No verification during this test. |
| WWC-03A | Third-party query returned seven pages with CGC positively observed. Controls included #1 CGC 4.0 at $175,000 and #38 CGC 9.0 at $6,500 (Sold), #16 CGC 3.0 at $3,150 (Hold), and #38 CGC 4.5 at $900, #53 CGC 7.5 at $1,550, and #66 CGC 2.0 at $450 (Add to Cart). The form labels the mode CGC/CBCS; CBCS positive matching is unverified. |
| WWC-03B | NOT_CGC returned 48 pages with raw inventory confirmed by the owner. The 55/7/48 page counts are consistent and do not establish exact listing counts. |
| WWC-04A | Certified exact 6.0 returned the expected inventory. |
| WWC-04B | Certified 6.0, 6.5 and 7.0 were all observed on one page, including both range boundaries. No exhaustive audit or exact listing count supplied. |
| WWC-04C | Raw numeric 9.0 returned zero despite known traditionally graded VF/NM Batman #0. |
| WWC-04D | Raw VF/NM returned 48 pages with multiple raw grades. The constraint was unenforced. |
| WWC-04E | Expanded native dropdown exposed numeric thresholds. The published 4.0/5 for VG/VG+ remains an apparent source inconsistency. Preserve split grades as written. |
| WWC-04F | Traditional raw enumeration returned 48 pages without reliable enforcement. |
| WWC-04G | Raw numeric enumeration returned two: #170 at 8.0 ($230) and #196 at 8.0, Winnipeg pedigree ($120). Both were cracked out of CGC holders. Traditional raw copies were omitted; former certification does not make these currently certified. |
| WWC-04H | Native advanced 8.0+ submit returned five pages of slabbed or cracked-out numerically graded copies. Traditional raw inventory was absent from the observed results. |
| WWC-05A | Title-free exact 9.9 returned two purchasable CGC 9.9 listings at $225 each: Excalibur #55 (1992), Golden State pedigree, and Gargoyle #4 (1985). |
| WWC-05B | Title-free 9.9–10.0 returned the same two 9.9 listings. The heading retained both grades. Positive 10.0 matching remains unverified. |
| WWC-06A | Maximum $900 retained only Batman #38 CGC 4.5 at $900 and excluded the $6,500 copy. |
| WWC-06B | Minimum $900 retained both copies. The boundary is inclusive; this case did not demonstrate exclusion below $900. |
| WWC-06C | Equal $900 bounds returned only the expected $900 copy. Unequal ranges remain untested. |
| WWC-07A | For Sale reduced seven pages to five; the owner confirmed all returned listings had Add to Cart. Sold and Hold exclusion is scoped to this case. |
| WWC-08 | Fresh private replay of title, issue, third-party selection, grade 4.5, equal $900 bounds and For Sale returned the expected available $900 Batman #38 CGC 4.5. Verification during this replay was not reported. |

### Exact owner-tested URLs

- [WWC-01](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23)
- [WWC-02](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=0)
- [WWC-03A](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=CGC)
- [WWC-03B](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=NOT_CGC)
- [WWC-04A](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=CGC&grade=6.0)
- [WWC-04B](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=CGC&grade=6.0%2C6.5%2C7.0)
- [WWC-04C](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=NOT_CGC&grade=9.0)
- [WWC-04D](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=NOT_CGC&grade=VF%2FNM)
- [WWC-04F](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=NOT_CGC&grade=VF%2B%2B%2CVF%2FNM%2CVF%2FNM+to+NM-)
- [WWC-04G](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=NOT_CGC&grade=8.0%2C8.5%2C9.0%2C9.2)
- [WWC-04H](https://www.wwcomics.com/comic_search_results.asp?customSearch=1&sortOrder=Asc&era=&txtsearchParamMan=&pedigree=&txtsearchParamTxt=&txtsearchParamType=ALL&genre=&issue=&btnSearch=Submit+Query&prodnameplural=batman&grade=8.0%2C8.5%2C9.0%2C9.2%2C9.4%2C9.6%2C9.8%2C9.9&txtPriceStart=&txtPriceEnd=&PAGE=1&PageSize=25&sortBy=0)
- [WWC-05A](https://www.wwcomics.com/comic_search_results.asp?cgc=CGC&grade=9.9)
- [WWC-05B](https://www.wwcomics.com/comic_search_results.asp?cgc=CGC&grade=9.9%2C10.0)
- [WWC-06A](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=38&cgc=CGC&txtPriceEnd=900)
- [WWC-06B](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=38&cgc=CGC&txtPriceStart=900)
- [WWC-06C](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=38&cgc=CGC&txtPriceStart=900&txtPriceEnd=900)
- [WWC-07A](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23&cgc=CGC&prodStatus=For+Sale)
- [WWC-08](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=38&cgc=CGC&grade=4.5&txtPriceStart=900&txtPriceEnd=900&prodStatus=For+Sale)

### Candidate behavior and deferred checks

Prefer user-initiated native GET on the approved origin. Preserve the verified blank, literal placeholder and sort/paging conventions per URL. The successful sparse title-free queries and the full advanced form submit establish separate cases. They leave general alternate default and omission behavior open.

Reserve numeric `grade` serialization for a proposed adapter. Use observed exact and comma-delimited range values and captured threshold lists, subject to scope. Maximum-only enumeration remains a candidate strategy. The captured form’s thresholds stop at 9.9. Do not silently drop requested 10.0 or imply support from a heading. For raw-only with grade requested, use the observed raw selector within scope and leave the grade constraint unenforced. For unrestricted holder types with numeric grades, disclose that traditionally graded raw inventory may be omitted.

`cgc=CGC` is a broad third-party selector. Warn when requested companies cannot be enforced. `cgc=NOT_CGC` is a raw candidate for the tested scope. Do not infer individual company filters, positive CBCS coverage, arbitrary OR or foreign-edition controls. Price mappings use owner-designated USD and tested boundary semantics. Availability is optional and requires a requested and authorized criterion.

Defer positive 10.0, maximum-only grade, broader raw grade, individual company and CBCS coverage, arbitrary OR, minimum-price exclusion, unequal price ranges, broader title/issue combinations, foreign editions, omitted parameters and remaining optional WWC tests. No automation, background inventory retrieval or verification interference is approved. Future automated retrieval requires separate access authorization.

## #070 Advanced adapter

The candidate uses the owner-approved HTTPS origin and the captured advanced GET profile on `/comic_search_results.asp`. Preserve the WWC-04H advanced defaults and use blank title and issue values where unset. The sparse WWC-01–08 URLs remain historical fixtures and evidence on their original method. WWC-08's exact URL is preserved separately from the application-generated advanced analogue. The captured profile and historical parameter observations inform serialization. Verification of the combined advanced profile remains pending #071.

| Field | App serialization |
| --- | --- |
| Advanced profile | `customSearch=1`, `sortOrder=Asc`, `txtsearchParamType=ALL`, `btnSearch=Submit Query`, `PAGE=1`, `PageSize=25`, `sortBy=0` |
| Neutral selectors | Blank `era`, `txtsearchParamMan`, `pedigree`, `txtsearchParamTxt`, and `genre` |
| Title and issue | `prodnameplural` receives the title. `issue` receives a single numeric issue, including zero. A leading number sign is stripped. Other issue formats are disclosed as unenforced. The advanced profile has blank unset fields. The basic profile's literal issue placeholder remains historical. |
| Condition and grader | Omit unchecked `cgc` for unrestricted condition. Use `NOT_CGC` from dealer navigation for raw. Use `CGC` for the grouped filter labeled Third Party (CGC/CBCS) Graded Only. Each individual company request is approximate. A pair uses the same filter with incomplete verification. Any-certified searches use the same limited group. |
| Condition selector | Single advanced `grade` control. The complete captured selector has 26 enabled options, including the default blank and separate `_ALL_` (Any Grades), and 24 ascending threshold lists whose highest token is `9.9`. There is no independent upper selector. WWC-05B documents `10.0` in the accepted query syntax and displayed filter heading. Positive matching at that grade remains unverified. |
| Certified grade | Send one exact token or enumerate inclusive bounds in increasing order, with comma separation. The mapping covers all 25 shared numeric tokens, with 24 from the captured selector and `10.0` from the historical range. Maximum-only enumeration and exact/minimum 10.0 remain locally verified serialization with incomplete dealer verification. |
| Raw or unrestricted condition with grade | Send blank `grade` and disclose that the requested grade is unenforced. This preserves traditionally graded raw inventory. Keep `NOT_CGC` for raw-only requests and warn that comics removed from graded holders may appear. Shared numeric grade validation excludes nonnumeric descriptors as grade values. |
| USD asking price | `txtPriceStart` and `txtPriceEnd` receive unrounded validated decimal strings or blanks. Fixed USD is an owner designation. Historical maximum and equal bounds have scoped positive and negative controls. Minimum-only showed inclusion at the boundary, and exclusion below it remains open. Unequal bounds are unverified. The combined advanced profile classifies all sent price bounds as incompletely verified. |
| Availability | Send `prodStatus=For Sale` as the method policy approved in #070 and disclose it on every generated link. The historical stock comparison is scoped. Check listings for current purchase options. |
| Foreign editions | Send no edition control. Checked coverage is unverified and unchecked exclusion is unenforced. |

Unsupported company selections are identified explicitly. Supported members of mixed selections still use the grouped filter. Unrelated company-only requests keep usable title, numeric issue, or price criteria when present. The adapter returns unavailable if it cannot send a meaningful requested criterion. Verification remains manual. Related titles, variants, and reprints may appear. No live requests were run in #070. [Captured controls](worldwide-comics-options.tsv) · [Owner acceptance checklist](../../TESTING.md#071-worldwide-comics-owner-acceptance)

Local traceability records WWC-070-combined for the historical and advanced URL distinction, WWC-070-grade for grade coverage and omissions, and WWC-070-isolation for URL safety, criterion scope and dealer failure isolation.

## #071 Owner replays

On December 9, 2026, the owner reported three Firefox private-browsing passes with matching results. The [exact application-generated advanced URLs](../../TESTING.md#071-locally-captured-replay-urls) and [individual results](../../TESTING.md#071-worldwide-comics-scoped-owner-acceptance) are recorded separately from local browser checks and the historical WWC-08 ANY replay. Result counts, listing details, and screenshots were not supplied. The observations are scoped to their respective requests. Grouped certification, positive CBCS and 10.0 coverage, price verification, and current availability retain their documented limits.

For WWC-A02, the owner questioned the missing raw-grade filter, manually rechecked the behavior, and accepted leaving the native grade filter blank to preserve traditionally graded raw inventory. The app retains and discloses the requested grade range as unenforced. The caveat about books removed from graded holders still applies. No #071A investigation is required. Phase 2 may revisit local grade filtering if authorized inventory retrieval becomes available. The advanced method is available with scoped acceptance and production remains `notReady`.
