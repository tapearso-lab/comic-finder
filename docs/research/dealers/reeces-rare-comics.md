# Reece's Rare Comics

**Initial discovery 2026-11-29. Latest browser validation 2026-11-30 (US Central).** Priority behavioral validation complete. Adapter implementation and acceptance testing remain pending.

- [Directory homepage](https://reececomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:reececomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

Advanced search is embedded on the public homepage. It has separate title and issue, grade and price bounds, publisher, signature series, page quality, a date field and pedigree. Checkbox submitted values are captured with the fields. No independent format, pending or preorder control was observed. The grade bounds both offer No Grade → `NG`. Signature series is narrower than a general company-specific certification label mapping. The advanced form is declared as GET. Search-specific JS and backend requirements remain untested. The [terms](https://www.reececomics.com/terms-conditions) describe optional accounts with some limitations and API access to user data, with no documented public inventory API access identified. The stated acceptable-use and limited content rights do not establish automation permission.

## Basic form

[Source HTML page](https://reececomics.com). Action `GET https://reececomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `title` | text | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://reececomics.com). Action `GET https://reececomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `title` | text | `""` | No |
| `issue_number` | text | `""` | No |
| `publisher` | select | `""` | No |
| `signature_series` | select | `0` | No |
| `page_quality` | text | `""` | No |
| `condition_min` | select | `""` | No |
| `condition_max` | select | `""` | No |
| `price_min` | text | `""` | No |
| `price_max` | text | `""` | No |
| `since` | date | `""` | No |
| `comic_age[]` | checkbox | `platinum` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `golden` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `silver` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `bronze` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `copper` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `modern` (unchecked; omitted) | No |
| `grading_company[]` | checkbox | `CGC` (unchecked; omitted) | No |
| `grading_company[]` | checkbox | `CBCS` (unchecked; omitted) | No |
| `grading_company[]` | checkbox | `PSA` (unchecked; omitted) | No |
| `grading_company[]` | checkbox | `Other` (unchecked; omitted) | No |
| `pedigree` | select | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](reeces-rare-comics-options.tsv) contains 99 option rows in markup order.

## Manual browser findings

The project owner supplied these manual browser observations from November 29, 2026 (US Central). The [test record](../BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes) connects these findings to the existing test cases.

### Direct URL replay and exact issue

- The native GET endpoint `/search` loaded the Incredible Hulk #340, CGC 9.8 search and returned zero results. The reopened advanced form reflected the title, issue number, and both grade bounds. The CGC checkbox appeared unchecked even though the grading-company parameter was present in the URL. The empty search leaves inventory matching inconclusive. The positive inventory comparisons below support functional company filtering despite the checkbox display.
- Action Comics #520 returned exactly two listings with grading company, grade, and price unrestricted. The product owner visually verified both, confirming title and exact issue matching for this case.

| Listing | Company | Grade | Price |
| --- | --- | ---: | ---: |
| Action Comics #520 | CBCS | 9.8 | $150 |
| Action Comics #520 | CGC | 9.8 | $150 |

On November 30, 2026, the project owner confirmed direct replay of the [Action Comics #520 URL](https://reececomics.com/search?title=Action+Comics&issue_number=520&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=) in a fresh private browser session. Both expected listings above returned, confirming replay and positive inventory matching for this exact unrestricted-grader search. The earlier CGC checkbox discrepancy and the inconclusive Hulk inventory result still apply to T02.

### Title-free grading searches

| Search | Results |
| --- | ---: |
| CGC exact 9.8 | 1,739 |
| Grading company unrestricted, exact 9.8 | 2,108 |
| CGC and CBCS combined, exact 9.8 | 2,102 |
| CBCS exact 9.8 | 363 |
| CGC 9.6–9.8 | 2,515 |
| CGC minimum 9.8 | 1,741 |
| CGC 9.9–10.0 | 2 |
| CGC maximum 9.8 | 4,136 |
| CGC unrestricted grade | 4,138 |

- **1,739 + 363 = 2,102.** The combined result count supports OR semantics for CGC and CBCS at exact 9.8.
- **1,739 + 2 = 1,741.** The exact 9.8 count plus the 9.9–10.0 count equals the minimum-only 9.8 count, supporting inclusion of the lower bound.
- **4,136 + 2 = 4,138.** The maximum-only 9.8 count plus the 9.9–10.0 count equals the unrestricted CGC count, supporting inclusion of the upper bound.

The observations support title-free search, individual CGC and CBCS filters, repeated company parameters for the tested combination, exact grades with equal bounds, inclusive ranges, and one-sided bounds. The count reconciliations are strong behavioral evidence. Verification of individual listings and other boundaries remains limited.

The two observed CGC 9.9 listings were both CGC Signature Series.

| Listing | Price |
| --- | ---: |
| C. Vess Artbook Studio Commissions #NN | $750 |
| X-Men #19 | $500 |

### Action Comics price filters

The title was Action Comics, issue unrestricted, company CGC, and both grade bounds 9.8. With minimum price unrestricted and maximum price $100, exactly ten listings were returned and visually verified.

| Issue | Grade | Price |
| --- | --- | ---: |
| 504 | CGC 9.8 | $75 |
| 696 | CGC 9.8 | $90 |
| 697 | CGC 9.8 | $90 |
| 706 | CGC 9.8 | $90 |
| 711 | CGC 9.8 | $90 |
| 718 | CGC 9.8 | $90 |
| 732 | CGC 9.8 | $100 |
| 835 | CGC 9.8 | $90 |
| 894 | CGC 9.8 | $100 |
| 1053 | CGC 9.8 | $90 |

Previously observed higher-priced issues #520, #396, and #456 were excluded. The two $100 listings establish an inclusive maximum for this test.

With the minimum raised to $90 and all other criteria retained, the product owner reported nine results. That count matches the expected removal of the single $75 listing and supports inclusive range filtering. Individual inspection of all nine was unreported. Minimum-only price behavior remains independently unverified.

### Batman raw and mixed inventory

Batman, issue and company unrestricted, grades 4.0–5.0, and maximum price $100 returned 84 listings. The product owner reported that all 84 were raw. Six visible listings were inspected and met the grade and price criteria, with both grade boundaries represented. This supports raw inventory discovery and numeric grade and price filtering for the tested query.

Removing the maximum price yielded 89 listings with both raw and certified comics. The five above $100 were:

| Issue | Grading | Grade | Price |
| --- | --- | ---: | ---: |
| Batman #155 | Raw | 4.0 | $475 |
| Batman #112 | CGC | 4.5 | $225 |
| Batman #112 | CGC | 4.0 | $200 |
| Batman #124 | Raw | 5.0 | $135 |
| Batman #125 | Raw | 5.0 | $125 |

The five additional listings reconcile the counts (84 + 5 = 89). The mixed inventory shows that unrestricted company selection enforces neither raw-only nor any-certified-only.

### Adapter implementation guidance

- Send native numeric `condition_min` and `condition_max` values. Use equal bounds for exact grades, inclusive bounds for ranges, and the tested blank bound for one-sided searches.
- Repeat `grading_company[]` for multiple selected companies. CGC and CBCS have OR evidence. Preserve the tested blank-field conventions unless independent validation supports omission. The reopened form may show the grader checkbox unchecked even when its parameter is present.
- Use native `price_max` for a maximum price, and `price_min` with `price_max` for a range. Minimum-only was unverified at this stage. The December 6 owner case below supplies scoped independent evidence.
- Leave unrestricted company selection unclassified as a certification filter. For raw-only intent, native grade and price filters can still apply, with the raw-only constraint identified as unenforced.

> Reece's does not have a verified raw-only filter. Results may include professionally graded comics.

## Outstanding verification

Priority behavioral validation is complete. Fresh private-session replay is confirmed for the unrestricted-grader Action Comics #520 query. Fresh private-session replay with a selected grader remains unconfirmed, and T02 inventory matching remains inconclusive. Broader minimum-only price combinations, PSA, Other, all-certified, foreign-edition and Signature Series filtering, special grades, date semantics and remaining form criteria are unverified. The reported Signature Series listing labels leave filter behavior open. Check the exact title-free 9.9 probe separately if needed for T05. Adapter implementation and testing remain pending.

## #051 local adapter

The advanced GET implementation uses the reviewed configuration and preserves the exact Action Comics #520 fixture. Numeric bounds and compatible USD asking-price filters are sent with scope-aware disclosures. The documented minimum-only field is scope-labeled. After #052, partial company searches retain supported companies and explicitly list omitted ones. Raw-only, raw interval overlap and foreign-edition exclusion remain unenforced. Independent selected-grader private replay and owner application acceptance are pending. [Owner checklist](../../TESTING.md#reece-owner-acceptance-for-the-local-slice)


## December 6 owner acceptance

The exact owner cases below are recorded without fresh private-replay claims. [Acceptance and retest record](../../TESTING.md#december-6-owner-evidence-and-targeted-retest)

| Case | Owner URL | Observed or supplied evidence |
| --- | --- | --- |
| CF052-A | [Exact URL](https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=) | Six listings. CGC 9.4 $450, CGC 9.2 $350, raw 6.5 $75, raw 6.5 $85, raw 5.0 $50 and raw 4.0 $40. Unrestricted company selection returned raw and certified. The app’s strict raw-only disclosure was correct. |
| CF052-B | [Exact URL](https://reececomics.com/search?title=&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=9.9&condition_max=9.9&price_min=&price_max=&since=&pedigree=) | Two listings, C. Vess Artbook Studio Commissions #NN (CGC 9.9, $750) and X-Men #19 (CGC 9.9, $500). No company key was sent and company enforcement cannot be inferred. |
| CF052-C | [Exact URL](https://reececomics.com/search?title=&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=9.9&condition_max=9.9&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC) | Generated CGC URL supplied by owner. Live result and private replay unconfirmed. |
| CF052-D | [Exact URL](https://reececomics.com/search?title=&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=9.8&condition_max=9.8&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC&grading_company%5B%5D=CBCS) | Owner reported expected results. Screenshot showed CGC and CBCS 9.8 copies. This supports scoped repeated-key OR. No full count or exhaustive result inspection reported. |
| CF052-E | [Exact URL](https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.5&price_min=&price_max=&since=&pedigree=) | Four observed grades and asks, 6.5 $75, 6.5 $85, 5.0 $50, 4.0 $40. Both grade endpoints included. All four being raw does not establish a raw-only filter. |
| CF052-F | [Exact URL](https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.5&price_min=&price_max=75&since=&pedigree=) | Three listings, 6.5 $75, 5.0 $50, 4.0 $40. $75 included and $85 excluded. |
| CF052-G | [Exact URL](https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.5&price_min=50&price_max=75&since=&pedigree=) | Two listings, 6.5 $75 and 5.0 $50. Both endpoints included and $40 and $85 excluded. |
| CF052-H | [Exact URL](https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.5&price_min=75&price_max=&since=&pedigree=) | Two listings, both 6.5, $75 and $85. $75 included and $40/$50 excluded. Independent minimum-only evidence is scoped to this exact title, issue, grade range and price minimum. |

Test 09 passed. Raw-only intent, numeric bounds, $50–$75 and exclusion of foreign editions produced the same URL as CF052-G. The screenshot showed applied grade and prices, the overlap, strict raw-only and foreign-exclusion limitations, USD asking-price and additional-cost warnings, and successful clipboard feedback.

Test 10 exposed CF-001. The former policy dropped CGC when PSA was unavailable, producing CF052-A and its six mixed listings. The [corrected deterministic URL](https://reececomics.com/search?title=thor&issue_number=148&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC) retains CGC and discloses PSA. The two previously observed CGC listings are an owner retest expectation subject to inventory changes. No new live result or fresh replay is claimed.

## December 6 acceptance closeout

The owner passed all 12 retests and approved the advanced method in scope. The [acceptance record](../../TESTING.md#reece-scoped-owner-acceptance-closeout) preserves the four exact owner URLs, individual outcomes and tested revisions.

- R1 produced the CGC-only Thor #148 URL from CGC or PSA, with PSA disclosed. The owner observed CGC 9.4 at $450 and CGC 9.2 at $350. R2 confirmed the repeated CGC/CBCS URL and omitted PSA. R2 adds no independent inventory outcome.
- R11 replayed title-free CGC exact 9.9 in a fresh Firefox private session. C. Vess Artbook Studio Commissions #NN ($750) and X-Men #19 ($500) matched. The reopened CGC checkbox remained unchecked. Grade field reflection and exclusion of other companies remain unconfirmed. No other selected-grader replay follows from this case.
- R12 confirmed Open Search and Copy URL equality and the raw-only, raw interval and foreign-exclusion warnings. R10 confirmed scoped $75 and incompletely validated $74 disclosures, with no new live $74 inventory evidence.

The advanced method is available with passing acceptance. Discovery and priority research remain complete and production remains notReady. Strict raw-only, raw overlap, foreign exclusion, unsupported grader selections and price generalization remain limited. Dynamic inventory can change.

### #055 disclosure regression

The exact CGC 9.9 replay remains scoped evidence. The application carries its reference internally and displays the practical CGC checkbox caveat through the shared disclosure catalog. Reece’s generated URLs, partial grader policy and accepted metadata are unchanged. The revised presentation path awaits targeted owner regression. [Focused retests](../../TESTING.md#dale-roberts-focused-owner-retest)

### PSA discovery and December 7 implementation reconciliation

The captured advanced form lists a visible PSA checkbox with value `PSA`. The approved live directory mapping and accepted adapter cover CGC and CBCS. The available evidence does not establish positive PSA filtering, private replay or reliable mixed PSA OR behavior. Retaining CGC and explicitly reporting omitted PSA in Test 7 follows the approved #052 subset policy. This is an intentional evidence limit and does not change existing Reece’s acceptance. If the owner prioritizes PSA, capture a known PSA listing and a non-PSA comparison, verify a PSA-only query, then test a representative mixed selection and fresh replay before considering a mapping change. [Policy](../../DECISIONS.md#052-ir-003-revision-after-owner-acceptance) · [Acceptance](../../TESTING.md#dale-roberts-december-7-owner-acceptance)

## Local HTTP qualification

December 21, 2026. [#087C-HTTP-1A ledger](../../TESTING.md#reeces-functional-qualification). Identity-encoded GET on the advanced route preserved blank defaults. Action Comics #520 returned two product articles, CGC and CBCS 9.8. Exact 9.8 CGC and CBCS separately returned one corresponding listing each. Repeating both grader fields returned both. Both grade selectors reflected 9.8. The CGC checkbox stayed unchecked despite exclusion of the CBCS listing. Use listing evidence for this scoped comparison. Registration scripts elsewhere on the page did not interrupt search. No challenge interaction.

Action Comics #999999 reflected the submitted issue, showed zero in products-sort-results and explicitly stated that the criteria yielded no results. No product listing was present. Final gateway outcomes in case order were exact positive (2), confirmed zero, exact positive (1), exact positive (1), exact positive (2). These are observations only. No inference about future stock, empty grader fidelity, price enforcement, raw intervals, other companies, foreign exclusion, pagination or remote access.

### Raw intent follow-up

December 21, 2026, #087C-HTTP-1B. Before this round the classifier already treated raw certification as omitted but the restricted case list excluded it. Reuse CF052-A/E and Test 09. Four serial HTTP 200 responses through the local SQLite gateway added the following scoped evidence. All native URLs omitted the grader field. Grade selectors reflected the requested bounds when set.

| Raw intent | Product articles | Verification |
| --- | ---: | --- |
| thor #148 | 6 | Potential positive |
| thor #148 exact 6.5 | 2 | Potential positive |
| thor #148 range 4.0–6.5 | 4 | Potential positive |
| thor #999999 range 4.0–6.5 | 0 with explicit empty sentence | Partial |

These are native article totals. The responses do not establish a raw-only filter, certification of individual listings, inclusive overlap of raw intervals or exhaustive negative coverage. [Operational ledger](../../TESTING.md#functional-test-recovery).

### Restricted TEST remote evidence

December 22, 2026, [OP20](../../TESTING.md#op20-functional-qualification). Nine advanced GETs through the private Worker and SQLite writer, one outbound 200 per search. Action Comics #520 unrestricted returned two exact listings. #999999 unrestricted yielded an explicit confirmed zero. #520 exact 9.8 CGC, CBCS and both returned one, one and two exact matches respectively. These scope checks use listing labels and grade reflection. Counts alone cannot prove identity or completeness across changing inventories.

Raw intent repeated the four [local cases](#raw-intent-follow-up) in order. Thor #148 unrestricted, exact 6.5 and range 4.0–6.5 yielded potential positives (6, 2, 4). #999999 range 4.0–6.5 yielded partial empty (0). All four reported incomplete coverage. No strict raw-only, interval overlap or broader filter qualification follows.

## 094-B2 direct asking prices

December 31, 2026 Central. Two owner-authorized direct HTTPS GETs used the accepted advanced adapter, blank grade and price bounds, no grading company, foreign included. Bounded identity transport, no credentials, redirects, retries, linked requests or gateway invocation. Both HTTP 200 with complete totals, reflected inputs and no restriction encountered. No native decimal submission.

| Search | Decoded bytes | Observed labels and displayed USD asking prices |
| --- | ---: | --- |
| [thor #148](../../../tests/reeces-148.txt) | 78,262 | CGC 9.4 $450.00, CGC 9.2 $350.00, separate 6.5 copies $75.00 and $85.00, 5.0 $50.00, 4.0 $40.00 |
| [Action Comics #520](../../../tests/reeces-520.txt) | 74,160 | CBCS 9.8 and CGC 9.8, $150.00 each |

The second request checked CBCS and cross-title consistency. Each article had a distinct SKU matching its cart product ID. Outer link, thumbnail and heading link agreed. The heading repeated the accessible label. The heading link contained one empty description and one `p.entry-price` with a single strong dollar amount and two fractional digits. Product paths distinguished copies even at identical grades. Grade-only labels agree with [earlier owner observations](#december-6-owner-acceptance) but cannot authenticate raw status generally. No alternative sale, discount or thousands-separator structure was qualified.

Fixtures preserve only product article text and structure after image and script removal and whitespace normalization. All eight saved articles matched the corresponding normalized capture strings. The full pages were not retained. [Qualification scope](../../HTTP_BETA_READINESS.md#094-b2-reeces-price-evidence).
