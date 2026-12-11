# WTC Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://wtccomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:wtccomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The public header is a Shopify-style keyword form. The markup references predictive-search assets, and the plain GET provides a browser navigation candidate. No separate issue, grading, price, listing format, availability, publisher or pedigree controls appeared in the inspected form. Shop-specific accounts and search authentication were untested. [Store terms link](https://wtccomics.com/policies/terms-of-service) was observed but its automation provisions remain unreviewed. [Shopify API authentication](https://shopify.dev/docs/api/usage/authentication) documents tokenless basic data and token options in general. Dealer-authorized API scope is unknown.

## Basic form

[Source HTML page](https://wtccomics.com). Action `GET https://wtccomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | search | `""` | No |
| `options[prefix]` | hidden | `last` | No |

Hidden controls: `options[prefix]`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Outstanding verification

Check live keyword behavior and whether actual search results expose usable public facets. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## December 5 public discovery

The public homepage links [Catalog](https://wtccomics.com/collections/all) and [Search](https://wtccomics.com/search). The catalog rendered through the research tool. The bare search route and one Batman query were unavailable through that tool, and a local request for catalog markup failed DNS resolution. These are tool-level observations. They do not establish a dealer denial, a CAPTCHA or ordinary browser failure. No separate advanced page, title-prefix form or title-contains form was identified in the inspected public navigation.

| Surface | Evidence and open details |
| --- | --- |
| Header keyword search | Prior capture established GET `/search`, blank `q`, hidden `options[prefix]=last`, and no HTML-required controls or CSRF field. A meaningful `q` is needed for the test. Encode spaces as `+`, a literal issue hash as `%23`, and brackets as `%5B` and `%5D`. Direct URL construction is feasible as a candidate. Replay, cookies, JavaScript and required server-side defaults remain unverified. The predictive-search assets do not establish an independent search route. |
| Catalog navigation and refinements | The public catalog link uses ordinary GET navigation to `/collections/all`. The rendered page shows Availability (In stock and Out of stock), Price From and To, Grading Company (CGC, CBCS, PSA), discrete Grade options, Genre, Era and Sort. No active selection was shown in the inspected view. The price boxes displayed 0 and the catalog’s displayed upper value as hints. Capture actual submitted names, values, method, URL and omission effects via normal Apply actions. The rendered view did not expose the wire names, sort values or hidden inputs. Search-result availability and native enforcement remain unresolved. |
| External keyword fallback | Candidate Google GET using `q` with `site:wtccomics.com` in the query. This is a configured provider alternative. No dealer-hosted external form was identified. Index coverage, query behavior and current stock are unverified. |
| Country and currency | The homepage displayed United States USD, Canada CAD and United Kingdom GBP market choices. This establishes visible currency choices. The price-filter currency mechanism and defaults for a copied URL remain unknown. A market selector does not filter edition origin. |

Shopify’s [storefront search documentation](https://shopify.dev/docs/storefronts/themes/navigation-search/search#query-parameters) describes `last` and `none` as controlling partial matching of the last term for page and article results. It says product partial matching is automatic and unaffected by that option. Treat this as platform guidance, with WTC behavior open. In particular, `last` does not establish title-starts-with matching. [Platform search syntax](https://shopify.dev/docs/api/usage/search-syntax) provides hypotheses for quoted phrases and Boolean comparisons.

### Preliminary capability assessment

| Criterion | Assessment |
| --- | --- |
| Full and partial title, title prefix and substring | Keyword control native/observed. Each matching behavior remains unknown/unverified. |
| Single issue, issue lists and ranges, title-free terms, volume disambiguation | Structured support unknown/unverified. Test issue and title-free terms as keyword hypotheses. Lists and ranges have no captured control. |
| Unrestricted inventory | Catalog shows both stock states. Native search inventory defaults are unknown/unverified. |
| Raw-only, any-certified and multiple-company OR | Unknown/unverified. A visible grader checkbox list does not establish OR semantics or a raw-only or any-certified option. |
| Individual grading companies | Catalog facet observed. Mapping and enforcement on catalog and search remain unverified. |
| Numeric and traditional grades or exact grade | Discrete catalog labels observed. Numeric equivalence, label normalization and exact filter behavior remain unverified. |
| Grade minimum, maximum and inclusive range | Unknown/unverified. No continuous grade bounds were identified. |
| Ungraded, incomplete and coverless | Unknown/unverified. A general grade label does not establish these conditions. |
| Price minimum, maximum and bounded range | Catalog From/To controls observed. Mappings, inclusivity, displayed-price interpretation and applicability to keyword results remain unverified. |
| Currency and foreign-edition inclusion/exclusion | Currency mode remains unknown. Foreign-edition filtering remains unknown/unverified. |

Prioritize public structured refinements if normal browser submissions establish usable parameters and behavior. Retain keyword search as a separate candidate for titles and issue approximations. Record whether matched words appear in titles, issue text, descriptions, holder or grade details. A matching keyword result does not establish structured enforcement. Keep the external fallback separate from current inventory evidence. See the [owner browser plan](../BEHAVIORAL_TEST_PLAN.md#wtc-comics).

## December 5 owner browser outcomes

The following findings are owner-reported. The [test reconciliation](../BEHAVIORAL_TEST_PLAN.md#wtc-comics-december-5-test-reconciliation) distinguishes the original plan from executed probes.

### Keyword results

| Query | Results and observations |
| --- | --- |
| Absolute Batman | 52, including unrelated titles. |
| Partial word with prefix last versus none | 27 each. Exact partial query and per-listing comparison unavailable. Equal counts leave flag equivalence open. |
| Absolute Batman 2 | 18. |
| Absolute Batman #2 | 10. |
| `"Absolute Batman" "#2"` | Four, issues #2, #1, #21 and #16. |
| Captain America | 159, including unrelated titles. |
| `"Captain America"` | 19. The phrase appeared in titles or descriptions. |
| Raw | 144, including clearly certified comics. Reject as a raw-only workaround. |

Prefer quoted title and issue terms provisionally. Both remain approximations. Grader and grade keywords do not reliably enforce either constraint.

### Structured routes and discrete grade labels

Use GET `/search` for keyword searches with facets. Use GET `/collections/all` for title-free searches. A blank keyword search with grade 9.9 returned zero. The title-free catalog returned 21 owner-confirmed 9.9 listings.

| Facet | Tested parameter |
| --- | --- |
| Grade | `filter.p.m.dpl.grade`, repeated values for OR |
| Grading company | `filter.p.m.dpl.professional_grader`, repeated values for OR |
| Minimum and maximum price | `filter.v.price.gte` and `filter.v.price.lte` |
| In stock | `filter.v.availability=1` when requested |

The catalog displayed these inventory-dependent labels and counts. They do not define a permanent or complete grading scale.

| Observed label | Displayed facet count |
| --- | ---: |
| 4.0 Very Good | 1 |
| 5.5 Fine- | 1 |
| 6.0 Fine | 4 |
| 6.5 Fine+ | 2 |
| 7.0 Fine/Very Fine | 1 |
| 7.5 Very Fine- | 1 |
| 8.0 | 1 |
| 8.0 Very Fine | 4 |
| 8.5 Very Fine+ | 4 |
| 9.0 Very Fine/Near Mint | 18 |
| 9.2 Near Mint- | 17 |
| 9.4 Near Mint | 27 |
| 9.6 Near Mint+ | 47 |
| 9.8 Near Mint/Mint | 296 |
| 9.9 Mint | 21 |
| 10 Gem Mint | 7 |
| High Grade | 1 |

- Captain America with 9.8 returned six, reproduced in a fresh private session. The exact URL was not supplied. Combining 9.6 and 9.8 returned 12 with both grades represented.
- Selecting the label 8.0 alone returned one. Combining it with 8.0 Very Fine returned two, both 8.0. Displayed facet counts and query results are separate observations.
- Title-free 9.9 returned 21. Adding CGC returned 20. CGC with 9.9 and 10 returned 26 with both grades represented.
- Hypothesized `4.5 Very Good+` returned zero without an active chip. Paired with known `4.0 Very Good`, the expected 4.0 comic appeared with its filter active. Leave 4.5 unmapped.
- Use only observed grade labels. Translate inclusive bounds into repeated discrete values, including both 8.0 aliases where applicable. Disclose incomplete coverage. High Grade returned one raw sold-out comic. Keep that label nonnumeric and do not use it as a general raw-only filter.

### Company facets and catalog accuracy

The exact values are `Certified Guaranty Company (CGC)`, `Comic Book Certification Service (CBCS)` and `Professional Sports Authenticator (PSA)`, with displayed unrestricted counts 447, 2 and 1 respectively.

CBCS returned Clayton Crain: Revolver #1, CBCS 9.8 and sold out, and Johnny Desjardins Art Book #1, available and actually CGC 9.9. The second item is a confirmed catalog misclassification and a possible explanation for the 21 versus 20 grade-9.9 discrepancy. The discrepancy was not independently reconciled. PSA returned Mark Spears Monsters #2, visually verified PSA 10. CBCS OR PSA returned the expected three, including the misclassification. All three company values returned 450.

OR was observed within the company facet. Any-certified coverage remains partial because missing or unrecognized grader metadata may omit certified stock. Leave an entire multi-company request unenforced when the complete requested set cannot be mapped.

### Availability, USD price and market switching

CGC 9.9–10 returned 26 without availability selected. Adding `filter.v.availability=1` returned 20 with no sold-out listings. Scope this to the tested inventory. The app has no approved availability default.

| USD bounds on the 20 in-stock listings | Owner observation |
| --- | --- |
| Maximum 500 | 12, all below 500 |
| Minimum 500 | 8, lowest 698 |
| Minimum 698 | Same eight, including 698 |
| Maximum 698 | 13, including 698 |
| 500–698 | One at 698 |
| 698–698 | Same one at 698 |

The 698 copy had an original list price of 750. The observed boundary used its current discount. The owner also observed regular list-price filtering on nondiscounted copies.

- Switching USD to CAD during the equal-bound query returned 15, dropped one repeated grade parameter and displayed prices outside the requested bounds.
- Direct replay of the complete URL in CAD returned 20. Both grade chips, grader and availability were active. The Price dropdown was absent and the price bounds were unenforced.
- Returning to USD restored Price, but one grade chip was missing and no listings appeared despite both grade parameters in the supplied URL.
- Closing the private windows and replaying in a fresh private session restored the expected single listing.

Price observations apply to the USD storefront with active price controls. Currency initialization is unresolved. Keep dealer currency unknown and apply the approved currency gate before emitting any app USD price constraints. Warning: WTC Comics supports price filtering in its USD storefront. Verify that United States / USD is selected and that your price filters are active.

### WTC-09C exact combined replay

The [exact tested search URL](https://wtccomics.com/search?q=%22Absolute+Batman%22+%22%232%22&options%5Bprefix%5D=last&filter.v.availability=1&filter.v.price.gte=&filter.v.price.lte=200&filter.p.m.dpl.professional_grader=Certified+Guaranty+Company+%28CGC%29&filter.p.m.dpl.grade=9.8+Near+Mint%2FMint&sort_by=relevance) passed in a fresh private session. It retained quoted title and issue terms, prefix last, in-stock selection, blank minimum, maximum 200, CGC, grade 9.8 and relevance sort. The two expected results were Absolute Batman #2 and #1. The latter is a known issue-matching false positive. This establishes combined execution for the exact URL, with issue matching still approximate.

### Candidate adapter and deferred work

The schema has no declarative representation for expanding grade bounds into multiple labels targeting one parameter. Proposed adapter work must serialize grade labels, preserve observed aliases and warn about incomplete coverage. The machine-readable grade lookup uses literal selector labels, with canonical numeric association explained above. Any future adapter must also preserve tested blanks and sorting on applicable URLs, gate price by approved currency handling, and emit availability only when requested or approved. No implementation is included.

Priority research is complete. Defer comprehensive grade mapping, foreign editions, currency initialization, external fallback, broader omission checks and automated access.

## #050 USD operating assumption

The [owner-designated USD default](../../DECISIONS.md#approved-phase-1-foundational-contracts) supersedes a policy-level hold based solely on unknown default currency. The v1 mode and historical findings are unchanged. Native price support remains limited to the tested route and price basis. Withhold USD bounds in known incompatible markets and retain applicable session and market warnings.

## #076 Shopify candidate

WTC Comics, requested as We The Collectors, is the twelfth adapter. Title-bearing requests use `/search`, with quoted title and issue terms and the observed `options[prefix]=last`. The owner’s Absolute Batman example narrowed from ten hashtag results to four quoted results. Three of those four were other issues. Captain America also narrowed from 159 to 19, with phrase matches in titles or descriptions. This supports a scoped precision and recall tradeoff. The adapter labels title and issue as approximate. It keeps relevance sort on faceted keyword searches, following WTC-09C, and preserves the header profile for keyword-only searches. Title-free grade, company and price requests use `/collections/all`. An issue without a title supplies no verified keyword route. The app preserves independently supported facets in that case.

### Native grade and company audit

**Grade** is a discrete facet, submitted through repeated `filter.p.m.dpl.grade` keys. The same grade options define both sides of a range. No separately bound grade controls or disabled-choice capture is available. The captured catalog is inventory-dependent and the default omits the grade facet. The table above supplies **16 exact labels for 15 of the 25 shared grades**, including both 8.0 aliases. Role as a grade filter is separately observed on both routes, with the fullest vocabulary capture on the catalog. Exact positive observations are scoped to examples. The adapter tests every shared grade in exact, minimum and maximum modes on both routes.

Ten grades lack a captured native label: 0.5, 1.0, 1.5, 1.8, 2.0, 2.5, 3.0, 3.5, 4.5 and 5.0. The unchipped zero-result probe for hypothesized 4.5 is inconclusive. A range containing missing values sends the documented labels and explicitly names the missing grades. An undocumented exact grade is omitted. The standalone High Grade label remains nonnumeric and does not represent raw-only inventory.

CGC, CBCS and PSA use documented repeated professional-grader parameters. The catalog provides scoped OR evidence. Keyword combinations retain incomplete validation. The confirmed CGC item tagged CBCS shows why the card asks the user to inspect each holder. PGX and Other are omitted individually under the later IR-003 revision while supported selected companies are preserved. Any Certified remains unenforced because there is no independent certified-only filter. Raw-only remains unenforced because the raw keyword probe returned certified books. Discrete raw grades remain approximate.

### USD and availability scope

Both routes send native inclusive minimum, maximum and equal advertised-price bounds under the approved normal-US USD assumption. The v1 currency mode stays unknown. The keyword maximum-only route preserves the blank minimum in WTC-09C. The catalog omits an absent side. Price bounds are withheld when currency is known incompatible. Grade facets remain usable with a warning because direct CAD replay could retain them, while market switching dropped a grade chip and disabled or ignored price limits. No runtime market detection or conversion is added. Successful USD and CAD behavior remain scoped to the historical observations. Foreign-edition exclusion is unenforced.

The adapter omits availability on both routes. Historical WTC-09C is preserved as an exact fixture. The candidate URL differs only by the omitted `filter.v.availability=1`, so it does not inherit the historical replay's matching-listing attribution. Available policy choices are retaining the native default, explicitly approving an in-stock dealer default, or separately approving a shared availability control that can request stock states where mapped. The #076 recommendation is to keep the native default for acceptance. It preserves the existing shared search behavior and avoids silently excluding sold inventory. A future explicit availability control would need its own scope and evidence for each value. [#077 owner checks](../../TESTING.md#076-wtc-local-validation-and-077-owner-checks)

## #076A owner-approved in-stock default

The owner superseded the #076 omission decision for WTC only. The adapter now emits the previously observed `filter.v.availability=1` in both native routes. WTC-A02 exactly reproduces the historical WTC-09C keyword URL. WTC-A03 uses the scoped catalog grade, company and equal USD price combination with availability selected. The earlier in-stock inventory observations do not guarantee current availability. The app discloses the restriction and asks users to check the listing. The earlier grade, company, keyword, USD and market-warning policies remain applicable. No additional live verification was performed. [Owner decision](../../DECISIONS.md#076a-wtc-comics-in-stock-default) · [#077 checklist](../../TESTING.md#076-wtc-local-validation-and-077-owner-checks)

## #076B grade vocabulary exception and owner evidence

- **WTC-A01:** None of the ten previously undocumented grades was selectable in the current inventory. Inventory-dependent facet absence leaves permanent support unknown.
- **WTC-A02:** The quoted Absolute Batman #2 search retained CGC, 9.8 and a $200 maximum. Absolute Batman #2 at $181 and #1 at $116 were both sold out. This confirms a keyword issue false positive and explains the approved In stock default.
- **WTC-A03:** The title-free catalog retained CGC, 9.9, 10.0 and equal $698 bounds. A CGC 10.0 Invincible #1 listing was visible.

The A02 and A03 screenshots predate the restriction and do not establish its behavior. The owner explicitly approved inferred values for WTC only. The captured convention is a one-decimal numeric prefix for sub-10 grades, a space, and a full descriptor. The inferred labels use the shared grade descriptors and WTC’s captured capitalization, punctuation and slash style. For example, `5.5 Fine-` and `8.5 Very Fine+` establish suffix style, and `7.0 Fine/Very Fine` establishes slash style. The older hypothesized 4.5 result remains inconclusive because it showed neither a chip nor a match.

| Shared grade | Submitted WTC value or aliases | Source |
| --- | --- | --- |
| 0.5 | `0.5 Poor` | Inferred |
| 1.0 | `1.0 Fair` | Inferred |
| 1.5 | `1.5 Fair/Good` | Inferred |
| 1.8 | `1.8 Good-` | Inferred |
| 2.0 | `2.0 Good` | Inferred |
| 2.5 | `2.5 Good+` | Inferred |
| 3.0 | `3.0 Good/Very Good` | Inferred |
| 3.5 | `3.5 Very Good-` | Inferred |
| 4.0 | `4.0 Very Good` | Captured |
| 4.5 | `4.5 Very Good+` | Inferred |
| 5.0 | `5.0 Very Good/Fine` | Inferred |
| 5.5 | `5.5 Fine-` | Captured |
| 6.0 | `6.0 Fine` | Captured |
| 6.5 | `6.5 Fine+` | Captured |
| 7.0 | `7.0 Fine/Very Fine` | Captured |
| 7.5 | `7.5 Very Fine-` | Captured |
| 8.0 | `8.0`, `8.0 Very Fine` | Captured |
| 8.5 | `8.5 Very Fine+` | Captured |
| 9.0 | `9.0 Very Fine/Near Mint` | Captured |
| 9.2 | `9.2 Near Mint-` | Captured |
| 9.4 | `9.4 Near Mint` | Captured |
| 9.6 | `9.6 Near Mint+` | Captured |
| 9.8 | `9.8 Near Mint/Mint` | Captured |
| 9.9 | `9.9 Mint` | Captured |
| 10.0 | `10 Gem Mint` | Captured |

The adapter emits these values in the exact, minimum, maximum and inclusive bounded modes. If any requested grade is inferred, a reviewed note warns it may be ignored by the store. Captured labels take precedence. No inferred value receives matching-listing attribution. Later discrepancies are mapping defects under the owner decision. [Policy exception](../../DECISIONS.md#076b-wtc-grade-vocabulary-exception) · [Replay checks](../../TESTING.md#076-wtc-local-validation-and-077-owner-checks)

## #077 scoped owner acceptance

The owner confirmed all six observations for the two exact revised URLs in the [#077 replay checklist](../../TESTING.md#076-wtc-local-validation-and-077-owner-checks). No new screenshots or counts were supplied.

- **WTC-A02:** The keyword route retained In stock and the other submitted criteria. The two previously observed sold-out listings were excluded.
- **WTC-A03:** The title-free catalog retained In stock, CGC, both grades and equal $698 bounds. No visibly sold-out listings were returned.

These confirmations apply to the exact replay inputs. They do not guarantee live inventory or verify every independent filter combination. The pre-restriction screenshots remain separate. WTC-A01 is complete under the owner-approved inference exception. Fifteen grade values are captured, including both 8.0 aliases, and ten are inferred with unchanged disclosures. The owner accepted both routes in scope. No additional owner testing was required. [Acceptance and validation](../../TESTING.md#077-wtc-scoped-owner-acceptance)
