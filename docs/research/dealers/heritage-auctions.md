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
