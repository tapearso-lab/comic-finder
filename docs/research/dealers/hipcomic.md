# HipComic

## HipCommerce access

**Provider-confirmed via owner-reported email, December 18, 2026.** HipCommerce offers free read-only server-side API access with 10,000 calls per day and no access fees or licensing requirements. An account-linked key is pending. The provider confirmed structured certification, exact-grade and listing-type filters, a total matching count through ordinary pagination and no native numeric grade-range filter. Browser destinations require `utm_source=comicfinder`. Current links remain unchanged pending the separate attribution task.

**Qualification still required.** Public documentation is research evidence only. Independently verify request syntax, filter and pagination behavior, minimum page size, multi-value semantics, every applicable grade mapping, quota headers, burst limits and equivalence to native searches. No such live verification was performed here. Clarify commercial use before integration. Model the possible extra calls for mixed raw and certified searches against the [owner policy](../../DECISIONS.md#087b-2-verification-policy) before choosing coverage or batching. Existing browser acceptance and scraping restrictions remain in force.

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.hipcomic.com)
- Initial direct homepage response: HTTP 403.
- External fallback candidate: `site:www.hipcomic.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [public search page](https://www.hipcomic.com/search) exposes All, Auction and Buy It Now in its indexed presentation. Raw/certified, grade, company, label, price and other facet mappings remain unknown. Exact form fields, sessions, CSRF and JavaScript were inaccessible. The [terms](https://www.hipcomic.com/terms) prohibit crawling/scraping, address account use and refer to API documentation and API terms. [Seller documentation](https://app.hipcomic.com/fees) advertises a Sell API. Buyer inventory-search scope and access requirements were not established.

## Outstanding verification

Confirm authorized API scope with the vendor if needed and inspect browser filters manually where allowed. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## December 5 public discovery

Public page extracts were available for the [homepage](https://www.hipcomic.com/), [marketplace search](https://www.hipcomic.com/search), [browse](https://www.hipcomic.com/browse) and [auction events](https://www.hipcomic.com/events). These extracts may be cached. Some facet destinations and the sampled listing destination were unavailable to the research tool. The November 29 direct 403 remains historical evidence. Normal guest interaction and private replay remain owner checks.

### Routes and observed query values

| Surface | Exact public evidence | Interpretation |
| --- | --- | --- |
| Keyword | [Superman](https://www.hipcomic.com/search?keywords=Superman), [Spider-Man](https://www.hipcomic.com/search?keywords=Spider-Man), [Black Widow](https://www.hipcomic.com/search?keywords=Black+Widow) | Homepage links establish GET navigation to `/search` with `keywords` and a plus-encoded space. Superman and Spider-Man result extracts were available. Superman included other series featuring the character. Form submission mechanics, issue token encoding, phrase operators and exact series/issue matching remain open. |
| Title-free | [Marketplace search](https://www.hipcomic.com/search), [browse](https://www.hipcomic.com/browse) | Both render listings and controls without a title. Browse URL serialization remains uncaptured. Native candidate uses only the evidenced search route. |
| Category | [Comic Books](https://www.hipcomic.com/category/comic-books/100?category_id=100), [International](https://www.hipcomic.com/category/international/104?category_id=104) | Observed category navigation links. Other search categories include Comic Collectibles, Graphic Novels & TPBs, Full Runs & Sets, Collections and Supplies. Avoid hardcoding Comic Books, whose separation from International could narrow approved coverage. |
| Publisher and character | [DC Comics](https://www.hipcomic.com/search?details_publisher=dc-comics) | Publisher, Main Character and Genre facets appear. Character is a separate classification. Dedicated series, issue, issue-list, issue-range, year/era and advanced form controls were not discovered. |
| Grader | [CGC](https://www.hipcomic.com/search?details_certification=cgc), [CBCS](https://www.hipcomic.com/search?details_certification=cbcs), [Uncertified](https://www.hipcomic.com/search?details_certification=uncertified) | Other exact values under `details_certification` are `pgx`, `psa`, and `not-specified` (Not Specified). Any-certified, multi-company OR and strict raw equivalence remain open. Inspect listing details and slab photos for seller classification errors. |
| Grade | [9.9 MT](https://www.hipcomic.com/search?details_grade=9-9-mt), [9.8 NM/MT](https://www.hipcomic.com/search?details_grade=9-8-nm-mt) | Discrete `details_grade` facets. See captured vocabulary below. No numeric minimum/maximum fields discovered. Discrete OR, inclusive bound translation and completeness are unverified. |
| Price | [0–10 bucket](https://www.hipcomic.com/search?price_max=10&price_min=0) | Exact link establishes `price_min` and `price_max`. Min and Max text inputs are visible. Custom field serialization, one-sided/equal bounds and inclusion need owner tests. |
| Format | [Buy It Now](https://www.hipcomic.com/search?listing_type=product), [Auction](https://www.hipcomic.com/search?listing_type=auction) | Same search path exposes All, Auction and Buy It Now. Format grouping, overlap for auctions with a Buy It Now option, and combination behavior are open. |
| Show Only | [Offers Accepted](https://www.hipcomic.com/search?show_only=make_offer), [Has Bids](https://www.hipcomic.com/search?show_only=with_bids) | Other observed values are `free_shipping`, `listed_today`, `listed_this_week`, `listed_this_month`, `on_sale`, `on_sale_25` and `on_sale_50`. These are optional restrictions. |
| Publication country | [United States](https://www.hipcomic.com/search?details_publisher_country=united-states), [Belgium](https://www.hipcomic.com/search?details_publisher_country=belgium) | Publisher Country includes Not Specified and numerous countries. Seller/Item Location is separate. Broad foreign inclusion/exclusion and language coverage remain unverified. |
| Listing detail | [Batman #237 listing link](https://www.hipcomic.com/listing/batman-237-1971-batman-key-issue/22509441) | Public result links target `/listing/<slug>/<id>`. Guest detail access and live status need inspection. |

No required fixed parameters were established. Bare and single-filter links were captured. That provides no equivalence evidence for omitted versus blank values after form submission. Sort choices include Best Match, Price Low to High, Price High to Low, Recently Listed, Ending Soon and Most Popular. [Store sort example](https://www.hipcomic.com/store/fulfilled-by-hipcomic/?show_only=on_sale&sort=price_asc) establishes `sort=price_asc` on a store surface only. Marketplace pagination parameters, repeated parameters, client routing, cookies and POST behavior remain unconfirmed. Preserve the complete owner-captured URLs.

### Captured marketplace grade facets

| Source label | Exact `details_grade` value | Source label | Exact `details_grade` value |
| --- | --- | --- | --- |
| 9.9 MT | `9-9-mt` | 6.0 FN | `6-0-fn` |
| 9.8 NM/MT | `9-8-nm-mt` | 5.5 FN- | `5-5-fn` |
| 9.6 NM+ | `9-6-nm` | 5.0 VG/FN | `5-0-vg-fn` |
| 9.4 NM | `9-4-nm` | 4.5 VG+ | `4-5-vg` |
| 9.2 NM- | `9-2-nm` | 4.0 VG | `4-0-vg` |
| 9.0 VF/NM | `9-0-vf-nm` | 3.5 VG- | `3-5-vg` |
| 8.5 VF+ | `8-5-vf` | 3.0 GD/VG | `3-0-gd-vg` |
| 8.0 VF | `8-0-vf` | 2.5 GD+ | `2-5-gd` |
| 7.5 VF- | `7-5-vf` | 2.0 GD | `2-0-gd` |
| 7.0 FN/VF | `7-0-fn-vf` | 1.8 GD- | `1-8-gd` |
| 6.5 FN+ | `6-5-fn` | 1.0 FR | `1-0-fr` |
| 0.5 PR | `0-5-pr` | Ungraded | `ungraded` |
| Not Specified | `not-specified` | | |

This is the visible search snapshot, not a complete platform vocabulary. Browse extracts expose different subsets. Search 10.0, intermediate missing grades, incomplete/coverless classifications and arbitrary aliases are unresolved. Keep Ungraded and Not Specified nonnumeric. The [seller field reference](https://www.hipcomic.com/api-field-values) documents listing metadata including Series Name and Issue Number and category applicability. Seller field names and values do not establish buyer search parameters or trustworthy grading.

### Marketplace price, state and policy

- Search extracts show active-looking bid timers, prices, cart and offer affordances, sponsored rows and lots. Confirm underlying listing status and whether sponsored results honor filters. The events page is separate navigation. Sold, completed and upcoming inventory search routes and an independent availability switch were not established.
- Compare fixed asking price to the displayed auction amount, starting bid, current bid and next bid separately. Search cards show shipping separately. The [terms](https://www.hipcomic.com/terms) address purchases, binding bids and offers, taxes and estimated currency conversion. The [seller fees page](https://app.hipcomic.com/fees) describes seller charges in USD and optional Buy It Now on auctions. The seller field reference permits multiple item currencies. Guest search currency, price filter basis, buyer fees and final charge composition remain unverified. Keep currency unknown and withhold app USD bounds.
- Historical terms review recorded restrictions on crawling and scraping. Use ordinary user-initiated public navigation. The Sell API is separate from buyer search. Deliver filters through verified search URLs only after the applicable acceptance review.
- Recommend testing both formats through one native candidate and keeping an explicit format choice for owner review if the evidence supports it. Any split into separate methods or inclusion policy can be decided after price and replay tests. Preserve the approved foreign-edition default and disclose limits. No new availability or listing-format default is proposed.

[Owner behavioral test plan](../BEHAVIORAL_TEST_PLAN.md#hipcomic)

## December 5 owner behavioral outcomes

All cases below are owner-performed. See the [plan reconciliation](../BEHAVIORAL_TEST_PLAN.md#hipcomic-december-5-test-reconciliation) for the original and executed IDs.

### HC-01 — Baseline discovery

Signed-out marketplace search:

<https://www.hipcomic.com/search>

Observed:

- Total results: 1,323,955.
- Comic Books: 1,240,159.
- International: 21,881.
- Buy It Now: 1,308,678.
- Auction: 15,318.
- Listing-format counts exceed the displayed overall total by 41. Cause unknown.
- Certification and grade facets are available.
- Certification facet counts cover only a small proportion of overall displayed inventory. Metadata completeness is not established.
- Publisher Country and seller/item location are separate controls.
- Sponsored listings appear alongside ordinary listings.
- Listing-detail inspection was deferred.

Batman baseline:

<https://www.hipcomic.com/search?keywords=Batman>

53,952 results. Owner confirmed relevant results.

### HC-02 — Title and issue matching

Unquoted:

<https://www.hipcomic.com/search?keywords=Batman+%23181>

52 results, including multiple Batman-related series.

Quoted:

<https://www.hipcomic.com/search?keywords=%22Batman+%23181%22>

15 results, all Batman #181 or reprints according to owner inspection.

Quoted phrases improved precision in this example but may reduce recall. Neither approach establishes structured exact-title or exact-issue matching.

An application-wide quoted-search policy remains unapproved.

### HC-03 — Certification

CGC:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc>

854 results. Inspected sponsored and ordinary listings matched CGC.

Uncertified:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=uncertified>

3,371 results. Owner confirmed expected behavior.

CBCS:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cbcs>

26 results. Owner confirmed expected behavior.

Multiple grading companies:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_certification=cbcs>

880 results, exactly matching 854 + 26.

Repeated certification parameters demonstrate strong count-based evidence of OR semantics for CGC and CBCS.

Both filter chips and individual combined-search listings were not separately confirmed. Other company combinations remain unverified.

Uncertified filtering is supported within the tested scope, but completeness of raw inventory coverage remains unknown.

### HC-04 — Numeric grades

Exact CGC 9.8:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_grade=9-8-nm-mt>

386 results. Owner confirmed expected behavior.

Initial experimental repeated-parameter test:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_grade=9-6-nm-plus&details_grade=9-8-nm-mt>

386 results, apparently no 9.6 listings.

The provisional 9.6 identifier was incorrect. This test is inconclusive regarding repeated grade parameters.

Native interface-generated multiple-grade URL:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_grade=9-8-nm-mt,9-6-nm>

549 results, including both grades.

Confirmed:

- 9.8 identifier: 9-8-nm-mt
- 9.6 identifier: 9-6-nm
- Native interface uses comma-separated grade identifiers.
- OR behavior confirmed for the tested grade selection.
- Implied 9.6 count: 163, derived from the observed counts.

Extended grade selection:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_grade=9-8-nm-mt,9-6-nm,9-9-mt>

555 results, including six 9.9 listings.

Count reconciliation: 386 + 163 + 6 = 555.

This validates the three selected grades. The selection omitted 10.0, leaving comprehensive minimum-grade coverage open.

Maximum-grade selection generated through the native interface:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_grade=4-0-vg,3-5-vg,3-0-gd-vg,2-5-gd,0-5-pr>

Owner confirmed expected behavior. Result count not supplied.

Confirmed identifiers:

- 4.0: 4-0-vg
- 3.5: 3-5-vg
- 3.0: 3-0-gd-vg
- 2.5: 2-5-gd
- 0.5: 0-5-pr

Support for grades absent from this selection remains unknown.

Discrete grade enumeration is the proposed adapter strategy. Complete vocabulary and comprehensive inclusive minimum/maximum coverage remain unverified.

### HC-05 — Title-free search

<https://www.hipcomic.com/search?details_certification=cgc&details_grade=9-9-mt>

64 results. Owner confirmed expected behavior.

Title-free exact CGC 9.9 search is behaviorally validated.

Exact 10.0 and comprehensive 9.9–10.0 coverage remain unverified.

### HC-06 — Listing formats

Buy It Now:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&listing_type=product>

853 results. Owner confirmed expected behavior.

Auction:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&listing_type=auction>

One result. Owner confirmed expected behavior.

Counts reconcile with the unrestricted CGC Batman baseline of 854.

Both listing-format filters are validated within the tested scope.

The application-wide listing-format default and auction policy remain open.

### HC-07 — Fixed-price boundaries

Maximum price:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&listing_type=product&price_min=0&price_max=100>

219 results. Owner confirmed expected behavior.

Minimum price:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&listing_type=product&price_min=100>

653 results. Owner confirmed expected behavior.

Equal boundaries:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&listing_type=product&price_min=100&price_max=100>

19 results, all exactly $100.

Count reconciliation:

219 + 653 - 19 = 853.

This establishes inclusive price boundaries within the tested fixed-price scope.

Combined unequal boundaries:

<https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_grade=9-8-nm-mt,9-6-nm&listing_type=product&price_min=75&price_max=100>

98 results. Owner confirmed all prices were between $75 and $100 inclusive.

Full combined criteria were subsequently confirmed during HC-08.

### HC-08 — Fresh private-session replay

The owner replayed the exact HC-07 combined unequal-boundaries URL.

Owner performed the replay in a fresh private browser session and confirmed expected behavior across all five criteria:

- Batman-related titles.
- CGC certification.
- Grade 9.6 or 9.8.
- Price $75–$100 inclusive.
- Buy It Now listings.

The owner did not supply a separate replay count.

The tested combined URL works independently of prior browser session state.

### Currency and candidate adapter scope

The owner said, “i haven't bought from them before but so far all searches have been USD only”. This is session-level observation. The seller field reference documents multiple possible item currencies and universal search currency remains unverified. Currency stays unknown under the approved policy. Withhold app USD bounds until compatibility is established. The fixed-price evidence covers tested listing prices. Auction price-filter semantics, shipping, taxes and final transaction costs remain open.

The candidate retains one marketplace route. A future adapter can use keyword entry for title and issue, with quoting as an optional precision technique. The observed CGC/CBCS query repeats the certification key. The native grade UI emits one comma-delimited value containing discrete identifiers. Enumerate only reviewed, applicable values and disclose any missing coverage. A single company or set of explicit grades with evidence does not establish any-certified coverage or comprehensive continuous bounds. Keep Buy It Now and Auction independently selectable when applicable. Omit automatic category or inventory restrictions.

### Deferred checks

- Complete grade vocabulary, including exact 10.0 and 1.5 identifiers and positive behavior, comprehensive one-sided grade coverage, and the original raw grade comparison.
- Certification metadata completeness, strict raw coverage, any-certified semantics, PGX, PSA, Not Specified, other company combinations, and combined certification chip and listing-level checks.
- Structured exact title or issue, foreign-edition enforcement and Publisher Country behavior.
- Currency compatibility across sessions and markets, auction price basis, listing details and availability, shipping, taxes, final costs and broader sponsored-row compliance.
- Omission and defaults beyond the exact tested URLs, and automated verification. The owner run closes priority research while method acceptance remains pending.

## #050 USD operating assumption

The [owner-designated USD default](../../DECISIONS.md#approved-phase-1-foundational-contracts) supersedes a policy-level hold based solely on unknown default currency. The v1 mode and historical findings are unchanged. Native price support remains limited to the tested route and price basis. Withhold USD bounds in known incompatible markets and retain applicable session and market warnings.

## #074 marketplace candidate

The candidate uses the documented marketplace GET at `/search`. It sends unquoted title and title-plus-issue keywords by default and preserves explicit quotes supplied as part of the title text. HC-02 supports a precision and recall tradeoff in one query. Neither variant establishes a structured title or issue. Issue-only behavior remains unverified. A supported grade, holder or price can produce a title-free link.

### Grade and certification audit

The native interface is a discrete **Grade** facet with one comma-delimited `details_grade` selection. The same options are used to construct the lower and upper sides of app ranges. No independent native minimum and maximum controls were captured. The table above documents 23 of the 25 shared values in the search route. Defaults omit the grade facet. The capture is inventory-dependent and does not establish a complete vocabulary or disabled choices. **10.0 and 1.5 are unknown**, with no confirmed unsupported shared grade. Ungraded and Not Specified remain nonnumeric and are not used in numeric ranges.

The adapter enumerates documented grades in descending order. HC-04 supports scoped result-level behavior for the working grade list examples. HC-05 supports a title-free exact 9.9 example. Other documented slugs can be sent with incomplete validation. A range that includes an unknown token sends available values as an approximation and names the missing grades. An exact undocumented grade is withheld. Native raw grade labels cannot establish interval overlap or coverage of unlabeled inventory.

CGC and CBCS use the repeated-key expression captured in HC-03 when selected together. The evidence is count-based. PSA and PGX have documented single-facet values, so the adapter sends them on separate links with the rest of the search criteria intact. It does not generalize OR to those services. Uncertified uses the documented facet with incomplete strict raw and metadata coverage. Any Certified has no independent native value. Unsupported selections retain supported criteria under IR-003 and disclose each omission.

### Format, prices and currency

Unpriced searches omit `listing_type` and preserve the marketplace’s default format scope. A search with usable USD bounds gets a **Buy It Now** link, because HC-07 and HC-08 establish asking-price filtering only for `listing_type=product`. Maximum-only sends the observed zero lower endpoint. Amounts are preserved exactly, with broader settings such as decimal behavior classified as incompletely validated. Metadata currency stays unknown. The approved normal-US operating assumption allows these scoped USD price searches with a market warning. Known incompatible currency prevents the bounds and the format restriction from being sent. Auction pricing, a standalone format selector, active-only filtering, market conversion and broader availability guarantees remain outside this implementation. No category, publisher-country or seller-location restriction is added.

The exact HC-08 and HC-05 results are linked only to matching requests. Sponsorship, uncertain listing status and incomplete foreign-edition exclusion remain operational caveats. [Validation and #075 owner checks](../../TESTING.md#074-hipcomic-local-validation-and-075-owner-checks)

## #075 scoped owner acceptance

### HC-A01 grade vocabulary

The owner captured the search URLs for [10.0 Gem Mint](https://www.hipcomic.com/search?details_certification=cgc&details_grade=10-gem-mt) and [1.5 Fair/Good](https://www.hipcomic.com/search?details_certification=cgc&details_grade=1-5-fr-gd). The exact native slugs are `10-gem-mt` and `1-5-fr-gd`. The owner also identified the same values in the [published API field reference](https://www.hipcomic.com/api-field-values) as supplemental corroboration. This completes the native mapping for the 25 shared grades. The captures document vocabulary and URL syntax. No independent positive result observation was supplied for these two values.

### HC-A02 combined certification

The [Batman CGC and CBCS replay](https://www.hipcomic.com/search?keywords=Batman&details_certification=cgc&details_certification=cbcs) showed 876 results, retained Batman, CGC and CBCS chips, All listing format, and both auction and fixed-price listings. The owner checklist confirmed examples from both companies. The screenshot itself visibly establishes CGC examples. CBCS examples are supported by the checklist, without independent screenshot confirmation. This is scoped representative evidence, with the earlier HC-03 count reconciliation preserved. No inference is made about other company combinations, exhaustive result enforcement or availability.

The owner accepted the marketplace method in scope, reusing HC-08 for the combined Buy It Now search. Existing uncertainty remains for strict raw, Any Certified, foreign-edition exclusion, auction pricing, broader availability and currency compatibility. No further manual checks were required. [Acceptance and local validation](../../TESTING.md#075-hipcomic-scoped-owner-acceptance)
