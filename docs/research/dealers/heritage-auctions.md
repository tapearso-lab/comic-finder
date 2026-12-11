# Heritage Auctions

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.ha.com)
- Initial direct homepage response: HTTP 403.
- External fallback candidate: `site:www.ha.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [comics search interface](https://comics.ha.com/c/search/results.zx?auction_name=40385&dept=1938&mode=live) describes guided keywords and category filters. The [archive URL](https://comics.ha.com/c/search/results.zx?mode=archive) is an observed public navigation link, and the [fixed-price comics market](https://comics.ha.com/comic-book-online-market.s) describes Buy Now and Make Offer. Treat query keys in the observed links as examples only. [Auction terms](https://comics.ha.com/c/ref/terms-and-conditions.zx?view=terms) document bidder requirements. The [website use agreement](https://comics.ha.com/c/ref/website-use-agreement.zx) restricts downloading and reuse of site data outside stated allowances. Exact search controls, grading maps, pricing semantics, sessions, CSRF, JS and developer inventory API access remain unknown.

## Outstanding verification

Manually distinguish live auction, archive, fixed-price and offer flows before considering deep links. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## Public marketplace follow-up

The [canonical homepage](https://www.ha.com/) and [Comics, Comic Art & Animation Art department](https://comics.ha.com/) rendered publicly. Dated comic auctions with displayed current bids and a populated Buy Now marketplace establish viable discovery surfaces. The historical HTTP 403 remains part of the initial record. No verification or login prompt blocked the pages that rendered. One event-home lookup for sale 122649 was unavailable through the research tool while a linked lot rendered. That outcome does not establish site-wide failure or a dealer denial. No search form, login or transaction was submitted.

| Surface | Observed URL and use |
| --- | --- |
| Live search example | [Session results](https://comics.ha.com/c/search/results.zx?auction_name=40385&dept=1938&mode=live) rendered a dated snapshot with Current Bid and Bid Now. Sale 40385 is a captured example, with no claim it is still open. [Sale search navigation](https://comics.ha.com/c/search.zx?ic4=GalleryView-AuctionNo-051517&saleNo=40385) redirected to the same results path with `dept=1938`, `mode=live`, `auction_name=40385` and the observed `ic4` value. |
| Active and upcoming browse | [Comic auction calendar](https://comics.ha.com/heritage-auctions-schedule.s?category=comics) distinguishes auction dates and approximate internet bidding opens. [Sale 122649 lot example](https://comics.ha.com/itm/modern-age-1980-present-/science-fiction/star-wars-related-cgc-certified-group-of-4-dark-horse-1998-2007-total-4-comic-books-/a/122649-13964.s) displayed a current bid and a dated proxy deadline. Recheck the lot’s current state before using it. |
| Fixed-price and offers | [Comics market](https://comics.ha.com/comic-book-online-market.s) documents Private Offerings, Dealer Inventory, Buy Now, Make Offer and Post-Auction Buys. The Boutique is a separately linked browse surface. The mixed market shows old Sold For prices alongside separate active owner buy/offer amounts or Sale Pending. A historical amount or offer invitation alone does not establish immediate purchase. |
| Category and new inventory | [Modern Age New Arrivals](https://comics.ha.com/buy-sell-comics-inventory.s?comic_category=3018&new_inventory=2799) is a published category/example URL with those literal keys. The rendered example showed zero results. Scope it to navigation evidence. `dept=1938` is a department selector in a live example; neither value proves comics-only enforcement. Art and other collectibles were visible on the broad market. |
| Sold and archive | [Archive search](https://comics.ha.com/c/search/results.zx?mode=archive) renders Archive Status, Auction Year, Sold For and comic facets. The market’s Sold Items link opened a prices-realized page. Separate these views from Bid or Buy Available Items. Reliable exclusion of historical-only rows remains untested. |

The URLs above are observed GET **navigation** or rendered result examples. No separate advanced form action or browser-generated keyword/facet submission was captured. Required and default fields, blank versus omitted keys, repeated keys, encoding, sorting, pagination, query portability, cookies and JS requirements remain open. Do not generalize one auction ID or category parameter into a launch template. The [market guidance](https://comics.ha.com/buy-sell-comics-inventory.s?comic_category=3018&new_inventory=2799) describes guided keyword and category refinements, a breadcrumb trail, quoted phrases and facets that depend on results.

### Comic-specific capability scope

| Area | Observations and open tests |
| --- | --- |
| Title and issue | Dealer guidance documents keywords and quotes. No independent issue, list/range or exact series mapping was identified. Test title-free behavior with visible refinements and distinguish related series, variants and reprints. |
| Category and metadata | Comic Category, Comic Sub-Category, Comic Publisher and Comic Year labels are visible on inspected views. Their exact choice values and enforcement remain open except for the single published navigation example above. |
| Holder and grade | Comic Grade and Grading Service labels are visible. Capture real option labels and serialized values in the owner browser. No raw-only, any-certified, individual company, or multi-company OR behavior was established. Exact grades, bounds, numeric/letter semantics, nonnumeric descriptors and special certification categories remain unverified. Do not convert descriptors to numbers. |
| Editions | The dealer has a [Foreign Comics Showcase](https://comics.ha.com/c/auction-home.zx?saleNo=40367). This is event evidence, with no verified general country/language or foreign-edition filter. Exclusion and keyword coverage remain open. Keep the approved default checkbox policy. |
| Status | Live and market surfaces display text for current bidding, Buy Now, owner offers, available and sold views, and sometimes pending. Ways to Buy or Bid/Buy Formats facets are visible. Scope of those controls, active versus upcoming separation and Buy Now on an active auction remain open. No new availability default. |

### Price semantics and currency scope

Active listings display Current Bid, and live results expose Current Bid Amount, Price Range and Reserve Status labels. The labels alone leave the filtered amount, minimum next bid, starting bid, reserve and inclusivity unresolved. The market distinguishes fixed Buy Now, Buy Now from Owner, minimum owner offer and historical Sold For. [Make Offer to Owner help](https://comics.ha.com/c/moto/offers.zx?category=comics&num=0&offerType=0&rpp=200&sortCol=sa&sortDir=a&statusId=0) says eligible historical lots can accept an offer request without establishing the owner’s willingness to sell. Do not treat a historical price, bid, offer floor or estimate as a fixed purchase price. Hammer, realized-price premium inclusion and filter semantics need listing-specific confirmation.

[Heritage auction terms](https://comics.ha.com/c/ref/terms-and-conditions.zx?view=terms) specify USD for covered auction sales and a premium added to the successful bid, published per sale. They also describe a separate 5% hammer-price fee for successful bids placed through certain third-party platforms. [Comic sale 7471](https://comics.ha.com/c/auction-home.zx?saleNo=7471) and [Select sale 122643](https://comics.ha.com/c/auction-home.zx?saleNo=122643) each document 22% with a $29 per-lot minimum. [Heritage premium help](https://comics.ha.com/c/contact-us.zx?topicId=35) says minimums vary by category. Verify the actual lot’s terms instead of assuming those samples are universal. The [fixed-price market](https://comics.ha.com/comic-book-online-market.s) advertises no auction buyer’s premium for the featured fixed-price offerings. Tax, shipping and transaction conditions remain separate. Currency stays unknown in shared metadata because a consistent price-filter denomination across the candidate routes and possible currency settings has not been established.

### Phase 1 candidate approach

Investigate distinct purchase-oriented native launches for live auctions and fixed-price inventory only after capturing owner-generated, public, replayable results URLs. Keep owner offers and preview navigation labeled separately where relevant. Existing external site restriction and homepage navigation remain candidates. Index hits do not establish inventory. Archive stays out of purchase-oriented method selection. Do not infer a relationship between price controls across routes. If future route selection needs machine-readable distinctions among current bid, fixed price, offer floor and realized price, review a narrow method-level contract with the owner before any schema or policy change. See the [owner plan](../BEHAVIORAL_TEST_PLAN.md#heritage-auctions).

## December 5 priority validation closeout

The owner selected **Current Auctions** for Heritage’s Phase 1 native search. Fixed-price validation is deferred. The market displayed 107 results across categories and 51 comics via the Buy Now facet. Coming Soon, post-auction buys, private offerings and historical auctions remain outside the validated native scope. Preserve the earlier discovery for reconsideration. This is a Heritage-specific scope decision.

### Title, category and grading service

| Test | Owner observation |
| --- | --- |
| HA-01A | Fixed-price marketplace inspected; behavioral testing deferred. |
| HA-01B | Broad Bid or Buy 4,627. Current Auctions 1,488, Coming Soon 3,088, and Buy Now from Owner 51. Post-Auction Buys and Private Offerings also appeared. Visible page content included sold, upcoming and original art items. Promotional modules and filtered rows were not exhaustively separated. |
| HA-01C | Current Auctions selection returned 1,488. |
| HA-02A | Batman Titles & Descriptions returned 89 current, 254 coming soon and six Buy Now; the separate historical and other-category displays showed 56,442 and 69. Leading results included unrelated titles. Exact URL not supplied. |
| HA-02B | Batman Titles only returned 49 current results: Golden 14, Silver 14, Bronze 4 and Modern 17. Leading bids included #5 CGC 5.5 at $2,100, #25 CGC 6.5 at $1,850, #121 CGC 6.0 at $1,750 and #181 CGC 8.0 at $1,650. Relevance improved; exact series enforcement remains open. |
| HA-02C | Owner tested the reconstructed title-plus-issue URL and confirmed multiple Batman #181 listings. Count unreported. Issue remains keyword text. |
| HA-03A | The 49-result Batman baseline showed 31 CGC and 18 Uncertified. Other companies did not appear in this scope. |
| HA-03B | CGC returned 31 owner-confirmed CGC results. |
| HA-03C | Uncertified returned 18 and passed. Results can include groups. Other companies, any-certified and arbitrary company OR remain unverified. |

### Numeric grades and current bids

| Test | Owner observation and confidence |
| --- | --- |
| HA-04A | Equal CGC 5.5 returned four, all CGC 5.5. |
| HA-04B | CGC 5.5–6.5 returned eight within range. |
| HA-04C | Leaving grade maximum blank populated 100. URL syntax confirmed. Count and listing-level results not supplied. |
| HA-04D | Maximum CGC 5.5 returned grades at or below 5.5. Count not supplied. |
| HA-04E | Uncertified 4.0–6.0 returned three group lots. Owner confirmed lot-level average grade is the identifier. Individual comics may lie outside the range; individual raw numeric filtering remains unverified. |
| HA-05A | Title-free exact CGC 9.9 returned one CGC 9.9. |
| HA-05B | Title-free CGC 9.9–10.0 displayed the requested range and returned one result. Positive 10.0 matching remains open. |
| HA-05C | Exact CGC 10.0 returned zero and excluded the known 9.9. Negative-control evidence only. |
| HA-06A | Maximum current bid $1,000 returned 25 versus 31 unrestricted CGC. Highest returned bid not supplied. |
| HA-06B | Minimum current bid $1,000 returned six. Lowest returned bid not supplied. The two counts sum to 31 and do not independently prove endpoint behavior. |
| HA-06C | $1,650–$1,850 included #181 at $1,650, #121 at $1,750 and #25 at $1,850; excluded #5 at $2,100. Supports both inclusive endpoints on displayed bids. |
| HA-06D | Equal $1,850 bounds with CGC 6.5 returned the expected Batman #25 at that bid. |
| HA-07 | Fresh private direct replay of the exact HA-06D URL passed. Scope to that URL and query. |

### Exact URL evidence

The following URLs were supplied by the owner. HA-02C is explicitly a reconstructed URL tested by the owner, not an observed form-generated URL. HA-07 reused HA-06D exactly.

- [HA-01B](https://comics.ha.com/c/search/results.zx?si=2&live_state=5318%7E5319%7E5320%7E5321%7E5324&dept=1938&dept_child=4385&mode=live&page=48%7E1&ic4=Refine-DepartmentC-102615)
- [HA-01C](https://comics.ha.com/c/search/results.zx?si=2&live_state=5318&dept=1938&dept_child=4385&mode=live&page=48%7E1&ic4=Refine-WaystoBuy-102615)
- [HA-02B](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&mode=live&page=48%7E1&ic=KeywordSearch-A-Z-071316)
- [HA-02C](https://comics.ha.com/c/search/results.zx?term=batman+%23181&si=1&live_state=5318&dept=1938&dept_child=4385&mode=live&page=48%7E1&ic=KeywordSearch-A-Z-071316) · Reconstructed and owner-tested
- [HA-03B](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&service=1840&mode=live&page=48%7E1&ic4=Refine-GradingService-102615)
- [HA-03C](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&service=4156&mode=live&page=48%7E1&ic4=Refine-GradingService-102615)
- [HA-04A](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E55t55&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-04B](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E55t65&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-04C](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E55t100&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-04D](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7Et55&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-04E](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E40t60&service=4156&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-05A](https://comics.ha.com/c/search/results.zx?si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E99t99&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-05B](https://comics.ha.com/c/search/results.zx?si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E99t100&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-05C](https://comics.ha.com/c/search/results.zx?si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E100t100&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-06A](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&curr_bid=%7E%7Et1000&dept=1938&dept_child=4385&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-06B](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&curr_bid=%7E%7E1000t&dept=1938&dept_child=4385&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-06C](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&curr_bid=%7E%7E1650t1850&dept=1938&dept_child=4385&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)
- [HA-06D](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&curr_bid=%7E%7E1850t1850&dept=1938&dept_child=4385&comic_grade=%7E%7E65t65&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316)

### Candidate mapping, currency and remaining limits

Use the cross-auction GET at `https://comics.ha.com/c/search/results.zx`. Use `term` for title or title-and-issue words, `si=1` Titles only for targeted titles, and preserve `si=2` as broader historical evidence. Keep `live_state=5318` Current Auctions, `dept=1938` Comics & Comic Art, `dept_child=4385` Comics, `mode=live` and observed `page=48~1`. Keep context-specific `ic` and `ic4` navigation keys in exact fixtures. Their independent necessity and omission remain untested. The proposed adapter must preserve the tested URL conventions. `service=1840` selects CGC and `4156` selects Uncertified.

The proposed adapter must serialize grade and current-bid bounds into separate compound `comic_grade` and `curr_bid` parameters. The schema has no declarative binding for joining two criteria into one key. Multiply standard numeric grades by ten, and leave nonnumeric descriptors unmapped. Grade exact 5.5 is `~~55t55`, bounded 5.5–6.5 `~~55t65`, minimum-only `~~55t100`, maximum-only `~~t55`. Bid maximum is `~~t1000`, minimum `~~1000t`, range `~~1650t1850` and equal `~~1850t1850`. Omit the respective parameter for unrestricted requests, following the tested baselines. Do not substitute 0–100 for unrestricted grades. These mappings do not authorize other omission behavior.

The published USD auction payment terms and owner-observed matching current-bid boundaries together support fixed USD for the scoped native current-auction method. This is evidence for displayed current bids, with no claim about currency or price behavior in deferred channels. The schema cannot express a bid ceiling as a purchase-cost ceiling. Current bids can change and buyer premiums, taxes, shipping and subsequent bidding can increase acquisition cost. Keep earlier sale-specific premium examples qualified.

Disclose keyword title/issue approximations, current-auction scope, potential promotional or featured results outside selections, lot-average grading, and unresolved other grader and OR support. Foreign-edition inclusion or exclusion is unverified. Defer fixed-price behavior, additional graders, any-certified, arbitrary OR, foreign editions, independent minimum-grade result validation, individual raw numeric grade validation, positive exact 10.0, broader nonnumeric handling, omissions, broader title/issue and status/category leakage checks, and automated behavioral verification.

## #072 Current Auctions candidate

The adapter uses the Titles only Current Auctions Comics GET profile. It preserves the exact HA-07 key order and navigation value, and uses that combined profile for other searches. Historical keyword and facet navigation variants remain in the captures. Title plus issue uses one keyword string with a single issue marker. Title-free criteria are eligible when a supported holder, grade or bid can be transferred. Issue-only matching has no verified native profile and is omitted.

### Grade and service capture audit

The observed route is the Current Auctions results refinement form. The grade UI is labeled **Comic Grade** and has separate minimum and maximum inputs serialized as the left and right sides of `comic_grade`. A blank minimum is sent as an empty left side when a maximum is selected. Leaving the maximum blank with a selected minimum populated `100`. Unrestricted baselines omit the parameter. The captures are partial. They do not inventory disabled choices, all visible option labels, or nonnumeric options. No nonnumeric native value is established.

| Shared grade | Minimum appearance | Maximum appearance | Observed scope |
| --- | --- | --- | --- |
| 4.0 · `40` | HA-04E | Uncaptured | Uncertified group-lot range |
| 5.5 · `55` | HA-04A–C | HA-04A, HA-04D | Positive CGC exact, bounded and upper-only samples, minimum-only syntax |
| 6.0 · `60` | Uncaptured | HA-04E | Uncertified group-lot range |
| 6.5 · `65` | HA-06D | HA-04B, HA-06D | Positive scoped CGC exact and bounded samples |
| 9.9 · `99` | HA-05A–B | HA-05A | Positive title-free CGC exact and bounded samples |
| 10.0 · `100` | HA-05C | HA-04C, HA-05B–C | Observed upper default and range, exact negative control |

The adapter uses those six documented tokens in all three numeric modes using the observed shared range grammar. A token demonstrated on only one side or with a different grading service has incomplete validation in the synthesized configuration. No shared grade is confirmed unsupported. The remaining 19 are undocumented in the captured controls or URLs (0.5, 1.0, 1.5, 1.8, 2.0, 2.5, 3.0, 3.5, 4.5, 5.0, 7.0, 7.5, 8.0, 8.5, 9.0, 9.2, 9.4, 9.6 and 9.8). If either requested bound is undocumented, omit the grade filter and disclose the gap. A capture of both inputs and their accepted values would close the vocabulary gap. Positive inventory for each grade is unnecessary.

The **Grading Service** facet shows CGC (`1840`) and Uncertified (`4156`) in the scoped capture. The baseline omits `service`. No complete set of choices, default states beyond omission, or disabled choices was captured. Any Certified and other companies have no documented native value. Mixed selections preserve CGC and disclose omitted companies. Uncertified group-lot grades are approximate because the facet can use a lot average. It cannot establish inclusive interval overlap for each comic.

Current-bid bounds use integer USD syntax. Both bounds are withheld if either contains a decimal because native decimal filtering is unverified. No requested amount is rounded. The combined fixture alone receives exact matching-listing attribution. Other compound searches disclose incomplete validation. The owner review uses the exact combined fixture and a title-free raw case that differs materially from the historical Batman raw sample. [Owner cases](../../TESTING.md#073-heritage-auctions-owner-cases)

## #072A targeted native capability capture

The local research contains rendered observations and exact URL captures. No saved Heritage HTML, complete control or option extract, range configuration, or public JavaScript was found in the sanitized repository or its reachable history. The left and right sides of `comic_grade` establish a numeric range in the request. The underlying control could be numeric inputs, discrete selectors, or widgets populated by script. Six literals agree with grade multiplied by ten. No saved control or serializer establishes that rule for the other 19 grades.

### One Firefox capture for grade and service

In a signed-out or private Firefox window, open the [Batman Titles only Current Auctions baseline](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&mode=live&page=48%7E1&ic=KeywordSearch-A-Z-071316). Expand **Comic Grade**, **Grading Service**, and **Current Bid Amount** on the results page. Capture the lower and upper grade controls separately, the whole service facet, and the bid control attributes if visible. Include labels, enabled and disabled choices with submitted values, defaults, and explicit range or step constraints. For custom widgets, open each menu and inspect its rendered options. Report whether the menu is complete for the page or may depend on the result set.

Use right-click **Inspect** on each relevant control, or on the smallest container holding that facet, then **Copy → Outer HTML** in the Inspector. Share only the pertinent control markup. Trim unrelated links and omit session identifiers, account details, and hidden fields unrelated to the facet. For a numeric or custom control without an explicit grade mapping, include the smallest visible range configuration or serializer excerpt if it establishes the conversion. A complete option table for both bounds, or a complete native numeric domain and explicit conversion rule, can establish vocabulary without 25 live searches. Form reflection or a representative listing sample establishes a different level of evidence. Zero listings leave positive inventory unverified.

The Batman capture only establishes CGC (`1840`) and Uncertified (`4156`). CBCS, PSA, PGX, other services, Any Certified, and multiple selections remain unknown. If the Batman service facet appears inventory-dependent, use the [unrestricted title-free Current Auctions capture route](https://comics.ha.com/c/search/results.zx?si=2&live_state=5318&dept=1938&dept_child=4385&mode=live&page=48%7E1&ic4=Refine-WaystoBuy-102615) for that facet only. Record whether selecting multiple services is offered. If there are two supported choices and individual positive lots, one UI-generated combination with results from both choices and an excluded unrelated service can establish scoped OR. Multiple visible checkboxes alone do not establish OR.

### One decimal bid probe

On the [Batman CGC baseline without bid bounds](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&service=1840&mode=live&page=48%7E1&ic4=Refine-GradingService-102615), enter **1850.50** into the minimum **Current Bid Amount** control, leave the maximum blank and apply the search refinement. If the earlier $1,850 bid is no longer present, choose a currently displayed whole-dollar bid and place the minimum $0.50 above it. Capture the entered value, any validation, the resulting public URL, the reflected bound, and whether the boundary lot with the unchanged displayed bid remains. An above-bound result is a useful positive control. Capture explicit type, step or increment constraints if visible. Do not submit a bid.

If the UI refuses or normalizes the original amount, the [manual decimal URL probe](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&curr_bid=%7E%7E1850.50t&dept=1938&dept_child=4385&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316) isolates direct URL handling. It is a proposed probe using the observed minimum syntax. If a decimal remains in the URL without a reflected filter or a stable boundary comparison, enforcement stays unknown. A single minimum probe does not establish maximum-bound precision or exact bid increments.

Existing HA-05A–C already cover representative high-grade behavior. Repeat only if the newly captured control or mapping differs materially, using one UI-generated high-grade query with both bounds and recording the displayed controls and any matching grades. The [historical title-free 9.9–10.0 CGC URL](https://comics.ha.com/c/search/results.zx?si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E99t100&service=1840&mode=live&page=48%7E1&ic=KeywordSearch-A-071316) is a reference for the existing scope.

After capture, extend only documented side-specific grade or service mappings. Add exact, minimum, maximum and representative combined assertions for supported values. Require a verified OR contract before combining services. Preserve decimal strings only where the control and scoped behavior establish support, and retain the existing omission otherwise.

## #072B owner Firefox evidence

December 10, 2026. These observations extend the historical #072 and #072A findings above.

| Observation | Scope and outcome |
| --- | --- |
| HA-08 | Batman Titles only/current comic auctions showed free-entry **From** and **To** fields labeled **Comic Grade Range (0 - 100)**, free-entry **Bid Range** fields, and **Grading Service** checkboxes. The facet showed CGC 19 and Uncertified 27. |
| [HA-09](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&dept=1938&dept_child=4385&comic_grade=%7E%7E96t98&mode=live&page=48%7E1&ic=KeywordSearch-A-071316) | Entering 96–98 retained Current Auctions, Comics and Titles. One available item, Absolute Batman #15 Kirkham Variant Cover A, was CGC 9.8. The sample supports an inclusive upper boundary. Positive 9.6 matching is open. |
| HA-10 | Title-free current comic auctions showed PSA 1, CGC 946, CBCS 7 and Uncertified 622, totaling 1,576. PGX and other services were absent from the visible inventory facet. Future native support remains unknown. |
| [HA-11](https://comics.ha.com/c/search/results.zx?si=2&live_state=5318&dept=1938&dept_child=4385&service=1819%7E3556&mode=live&page=48%7E1&ic4=Refine-GradingService-102615) | PSA and CBCS returned eight, the sum of their preceding counts. Four visible results were PSA Wizard Magazine #1 (9.8), CBCS Adventures Into the Unknown #14 (6.5), CBCS Beware! Terror Tales #7 (3.0), and CBCS The Black Terror #23 (3.0). Only those four listings were individually visible. |
| [HA-11A](https://comics.ha.com/c/search/results.zx?si=2&live_state=5318&dept=1938&dept_child=4385&service=3556&mode=live&page=48%7E1&ic4=RemoveFilter-071515) | Removing CBCS left only Wizard Magazine #1. The isolated value identifies PSA as 3556 and the remaining HA-11 value identifies CBCS as 1819. |
| HA-12 | The Bid Range UI rejected a fractional minimum and required positive whole numbers. The exact attempted value was unrecorded. Decimal endpoint behavior, auction bid increments and fractional auction bids remain unverified. |

### Updated candidate mappings

The documented 0–100 numeric domain and representative submitted bounds support the full shared grade × 10 mapping. Exact uses both equal tokens, bounded uses both ends, minimum supplies upper 100, maximum omits the lower token, and unrestricted omits the compound key. The domain documents all 25 inputs. Positive matching remains sample-specific, including unresolved positive 10.0. An unqualified or Uncertified grade can still describe a lot average.

The reviewed company values are CBCS 1819, CGC 1840, PSA 3556 and Uncertified 4156. Selected certified companies serialize in ascending native ID order joined with tildes. Title-free certified service-only searches use the captured HA-11 profile. Combined criteria retain the Titles only keyword profile. HA-11A is historical removal navigation and independently establishes the PSA mapping. Other company combinations apply the observed serialization without independent listings evidence. Any Certified sends the three documented certified choices, with limited coverage disclosed. Other selections follow IR-003.

Positive whole USD bounds pass directly. Zero minimum is omitted, preserving an applicable positive maximum. Zero maximum and decimal entries are withheld and disclosed. A withheld bid bound leaves inventory coverage unknown. Directional conversion of a fractional minimum to its ceiling and maximum to its floor would require separate approval as an approximate transfer because the approved requirements pass compatible amounts directly and fractional auction bids remain unknown. No decimal endpoint probes were performed. [Price requirements](../../REQUIREMENTS.md#price-criteria)

## #073 scoped owner acceptance

The owner authorized Current Auctions acceptance on December 10, 2026, after manual Firefox review.

- [HA-A01](https://comics.ha.com/c/search/results.zx?term=batman&si=1&live_state=5318&curr_bid=%7E%7Et1850&dept=1938&dept_child=4385&comic_grade=%7E%7E92t98&service=1819%7E3556&mode=live&page=48%7E1&ic=KeywordSearch-A-071316) returned no matching listings. Filter retention was not separately confirmed. This is a negative-result observation with no positive behavioral attribution or inventory inference.
- [HA-A02](https://comics.ha.com/c/search/results.zx?si=2&live_state=5318&curr_bid=%7E%7Et1850&dept=1938&dept_child=4385&comic_grade=%7E%7E30t98&service=1819%7E3556&mode=live&page=48%7E1&ic=KeywordSearch-A-071316) showed eight available items, All Comics, All Current Auctions, the selected Current Auctions filter and a retained maximum bid of 1850. The bid facet showed eight in the $100-or-less band. Four visible listings were PSA Wizard Magazine #1 (9.8), CBCS Adventures Into the Unknown #14 (6.5), CBCS Beware! Terror Tales #7 (3.0), and CBCS The Black Terror #23 (3.0). Both grade boundaries were represented. The grade and grading-service controls were not expanded. The sample supports the transmitted company and grade criteria in this scope. It does not independently verify all eight listings or exclusion behavior. The retained price filter and facet band provide limited price evidence.

The adapter uses `si=2` for title-free multi-company combinations. Service-only links preserve the HA-11 refinement navigation. Combined grade or bid requests retain the HA-A02 keyword navigation key. Title searches retain `si=1`. Exact-case evidence is attached only to matching outgoing criteria. The owner also approved keeping positive whole-dollar bid bounds and the explicit omission of decimal amounts. Directional conversion remains deferred to a separate policy decision. HA-07, HA-09, HA-11 and HA-11A provide complementary evidence. [Acceptance and validation](../../TESTING.md#073-heritage-scoped-owner-acceptance)
