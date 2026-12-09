# ComicLink

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.comiclink.com)
- Initial direct homepage response: HTTP 403.
- External fallback candidate: `site:www.comiclink.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

[Auction Search](https://www.comiclink.com/auctions/) identifies an auction browse interface. [Official services](https://www.comiclink.com/services.asp) describe auctions, fixed-price exchange listings and offers, including uncertified books. The [auction schedule](https://www.comiclink.com/auctions/auctionschedule.asp) identifies CGC and CBCS inventory. These descriptions do not establish search parameters. The [buying terms](https://www.comiclink.com/termsconditionsbuying.asp) restrict automated collection. A sign-in flow exists for transactions. Search account and session requirements, form action, fields, CSRF, JavaScript and public inventory API access remain unknown.

## Outstanding verification

Use ordinary manual browsing where permitted to distinguish exchange and auction searches. Seek permission before any automated collection. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## Public channel and form follow-up

December 5, 2026 (US Central).

The [ComicLink homepage](https://www.comiclink.com/) and public forms rendered without signing in through the research tool. The earlier HTTP 403 remains historical evidence. No visitor verification appeared on the rendered pages. Some linked auction lots and an exchange detail URL were unavailable through the tool. This leaves ordinary access to those URLs, search execution and replay unresolved. No transaction or authentication was attempted.

Keep the existing ComicLink homepage. The branded Comic Book Exchange link [on ComicLink](https://www.comiclink.com/forsale.asp) redirected to the [exchange host](https://clinkexchange.com/forsale.asp). The branded exchange listing view displayed dated, priced comic entries and offer inputs, including vintage material and CGC examples. Active, upcoming and historical auction navigation is on the ComicLink host. The separate CertifiedLink links concern other collectible categories and are outside this dealer’s comic search scope.

| Channel | Observed surface | Phase 1 investigation |
| --- | --- | --- |
| Exchange | Search Exchange with Comic Books, Comic Art, Comic Book Lots and Other Collectibles. Published browse links for combined CGC/CBCS, CGC only, CBCS only, and vintage and modern comics. Newest and other sorting/browse links are visible. Listings can show an asking price and an offer input. Exchange marketing also displays historical sale examples. | Prioritize fixed-price exchange search. Treat offers as a listing-level choice inside the exchange. Inspect actual sale and pending states before calling stock current or immediately purchasable. |
| Active auction | [Auction Search](https://www.comiclink.com/auctions/) has its own search surface and comic book, art and lot choices. Its browse links include the same three CGC/CBCS groupings. The [schedule](https://www.comiclink.com/auctions/auctionschedule.asp) identifies separate session closing dates. Some session/results links could not be inspected. | Investigate a distinct active-auction search method if ordinary browser results distinguish biddable lots and reproduce a public query. Do not treat a current bid as an asking price or acquisition cap. |
| Upcoming and completed auctions | The same schedule links previews and presents Prior Auction Results by year. Some sessions of a multi-session event can already be closed while others remain scheduled. | Keep previews as separately labeled navigation. Defer completed results to historical research and check lot status before interpreting any auction hit. Cross-channel duplicates, relisting and sold inventory inclusion remain unverified. |

### Search forms and URL capture

- The common header exposes keyword input, a selector and visible CGC/CBCS, CGC and CBCS choices. The home page also renders distinct Auction Search and Exchange Search boxes. The visible labels do not establish submitted values or company OR semantics.
- [Advanced Search: Comic Books](https://www.comiclink.com/adv_search.asp) renders Search Title with a mode selector, Issue Number, two Condition selectors, a combined CBCS or CGC checkbox, Census Rank, Page Quality, Pedigree or Highlight, Publisher, Price Range, Item Description with mode, Item Grading Comment, CGC Comment, Words to Exclude, For Sale-only sort, For Sale and Auctions scope choices, and Exclude Sale Pending. Blank price fields are documented there as unbounded. The definition of the filtered price on either channel is open.
- The observed routes above are public GET **entry pages**. Form submission endpoint, method, control names, hidden values, encoding, sorting and pagination serialization, repeated versus single keys, blank versus omitted fields and session dependencies were not available from the rendered forms. A published exchange item return target references `/search.asp` with `where=sell`, `title` and `ItemType=CB`. This is a return-link observation only. It does not establish the actual advanced form action or a replayable result URL. No reconstructed native search URL is recommended.
- A published [auction browse link](https://www.comiclink.com/Auctions/CGC.asp?Focused=&Graded=) carries blank `Focused` and `Graded` values. The result was unavailable through the research tool. Preserve observed query strings as evidence without inferring field meaning or omission equivalence. Capture an ordinary result URL per channel before declaring a static launch path. POST-only or session-bound searches need separate navigation treatment.

### Capability and price boundaries

| Criterion | Observed control or documentation | Unverified behavior |
| --- | --- | --- |
| Title and issue | Advanced title and issue fields and a title mode selector. Header keyword fields. | Full/partial/quoted matching, issue lists or ranges, title-free searches, series/volume/year specificity, variants and reprints. No dedicated year or volume control identified. |
| Holder and companies | Advanced combined checkbox and both channels’ individual CGC/CBCS browse choices. Dealer documents uncertified exchange inventory. | Raw-only, broader any-certified coverage, individual selection within advanced results, PSA/PGX or other native selectors, arbitrary grader OR and grade independence. PGX in grading-comment help is text, with no verified holder filter. |
| Grades and labels | Two visible Condition selectors plus grading-comment fields. | Exact or ranged grades, equal and inclusive bounds, numeric IDs versus labels, raw and nonnumeric conditions, restored/qualified labels, 9.9 and 10.0. The rendered page did not expose dropdown literals. |
| Price | Two Advanced Search dollar fields. Exchange rows have an asking-price label and offer inputs. | Whether each channel filters ask, current/starting bid, reserve, buy-now or another amount. Inclusivity and equal bounds untested. A maximum current bid leaves acquisition cost open. |
| Availability | Advanced Exclude Sale Pending and distinct auction and exchange scopes. | Default state and enforcement, sold/reserved inclusion, offer eligibility, upcoming/active separation and overlaps. No availability default approved. |
| Editions | No dedicated language, country or edition control identified. | Inclusion, exclusion and coverage for translated titles. The approved default foreign-edition policy remains in effect. |

The dealer’s [buying terms](https://www.comiclink.com/termsconditionsbuying.asp), items 8 and 15, document a 3% buyer’s premium with possible payment-based rebate and USD sales. The directory records fixed USD using the dealer terms as evidence. Search-filter price semantics, taxes, shipping, and final cost remain separate. Login and checkout routes are visible, and the buying terms describe transaction obligations. Public GET replay and transaction authentication boundaries still need owner observation. The dealer restricts automated collection. Phase 1 remains user-initiated navigation. No listings were collected into a dataset and no bids, purchases or offers were submitted.

### Provisional launch approach

Evaluate exchange and active auction as separate method candidates after capturing ordinary public result URLs. Prefer the eligible route with the best enforceable criteria under approved selection. Keep auction bid-based discovery distinct from fixed asking price and disclose unenforced criteria. A future cross-channel option may need explicitly labeled routes, with historical results deferred. Record any duplicate appearance as evidence if observed. No schema change or new auction policy is proposed. The current metadata retains external site-restricted keyword as an approximate candidate and homepage navigation as a last resort. A navigation destination does not establish search matching or inventory. See the [owner plan](../BEHAVIORAL_TEST_PLAN.md#comiclink).

## December 5 owner browser outcomes

These are owner-conducted browser tests. The original #037 discovery and proposed plan remain historical records. See the [actual test reconciliation](../BEHAVIORAL_TEST_PLAN.md#comiclink-december-5-test-reconciliation).

### Exchange results and inventory controls

| Test | Owner observation |
| --- | --- |
| CL-01 | Basic exchange Batman redirected to the captured GET. 510 For Sale and 249 Auction, 11 exchange pages. Related titles included 3-D Batman. Buy It, bid inputs and pending Waitlist appeared. |
| CL-02A | Advanced form confirmed title and match mode, issue, two condition bounds, CBCS or CGC, census, page quality, pedigree/highlight, publisher, price, description and match mode, remarks, CGC comment, excluded words, sorting, both channels and Exclude Sale Pending. Blank price fields permit unrestricted bounds. No strict raw-only control was identified. |
| CL-02B | Advanced Batman #6, combined certification and equal 5.0 returned the expected CGC 5.0 copy. Both price fields in the actual URL were blank. |
| CL-02C | Advanced unrestricted Batman returned 526 For Sale and 240 Auction, 11 exchange pages. Raw, certified and pending inventory appeared. Counts differ from CL-01 for unknown reasons. |
| CL-03A | Combined CGC/CBCS returned 521 For Sale and 239 Auction. CGC and CBCS were observed. This does not establish individual company controls, arbitrary OR or complete any-certified coverage. |
| CL-03B | Batman #77 with grading comment ComicLink Graded returned zero despite the known raw control. Reject comment matching as a strict raw-only substitute. |
| CL-04A | Equal 7.5 returned expected raw and certified 7.5 listings, including raw Batman #77. Count unreported. |
| CL-04B | Combined certification, 3.0–5.0, returned 30 For Sale and 12 Auction. Included #3, #6, #7 and #80 and excluded NG #1, 2.0 #2 and 7.0 #9. Both bounds included known boundary grades. |
| CL-04C | Minimum-only 3.0 returned 505 For Sale and 235 Auction. Known NG and 2.0 excluded; 3.0 and above included. |
| CL-04D | Maximum-only 3.0 returned multiple NG listings. Other behavior was as expected. Count unreported. |
| CL-05A | Title-free equal 9.9 returned 226 For Sale and 21 Auction across titles. Exact-grade accuracy was not audited exhaustively. |
| CL-05B | Title-free 9.9–10.0 returned 247 For Sale, 29 Auction and five exchange pages. Both grades appeared. Two displayed CGC PG Amazing Fantasy #15 centerfold-only rows at $1,995 also appeared. Certification-number uniqueness was not established. |
| CL-05C | Title-free equal 10.0 returned 19 For Sale and eight Auction. Expected behavior reported without exhaustive inspection or separate confirmation that PG was absent. |
| CL-07A | Exclude Sale Pending reduced For Sale from 521 to 454, excluding 67. Auction count stayed 239. Available and pending listing controls behaved as expected in the exchange; pending-auction exclusion remains unverified. |

The exchange exact-grade counts sum to 245 versus 247 for the combined range. This is consistent with the two observed PG rows, with no independent reconciliation. Auction counts sum to 29, matching the combined count. Leave NG and PG nonnumeric.

| Batman control | Owner-observed holder, price and state |
| --- | --- |
| #1 | CGC NG, 13th page only, $1,095, available |
| #2 | CGC 2.0, $4,260, pending |
| #3 | CGC 3.0, $5,200, available |
| #6 | CGC 5.0, $3,800 ask and $2,800 existing bid, available |
| #7 | CGC 3.5, $2,900, pending |
| #9 | CGC 7.0, $32,000 ask and $13,000 existing bid, available |
| #77 | Raw 7.5, $660 |
| #80 | CGC 5.0, $400 |

### Price semantics and private replay

Exchange CL-06A–E retain CL-02B’s settings and change only PRICEF and PRICET. The #6 control’s $3,800 ask exceeded its $2,800 existing bid. Auction CL-08A followed the results link from CL-07A and exposed active and pending auctions. Its active controls included Batman #324 CGC 9.8 at a $93 current bid (10 bids), Batman #423 Signature Series 9.6 at $850 (24 bids), and later Batman #423 Universal 9.6 at $662 (24 bids). Each had a $1 starting bid and no reserve. CL-08B–F retained the other observed parameters and used Batman #423, equal 9.6, and combined certification.

| Test | PRICEF | PRICET | Outcome |
| --- | --- | --- | --- |
| CL-06A | blank | 3000 | Zero |
| CL-06B | blank | 3800 | Expected #6 |
| CL-06C | 3800 | blank | Expected #6 |
| CL-06D | 3801 | blank | Zero |
| CL-06E | 3800 | 3800 | Expected #6 |
| CL-08B | blank | 500 | Zero |
| CL-08C | blank | 1000 | Both #423 copies |
| CL-08D | blank | 662 | Universal only |
| CL-08E | 850 | blank | Signature Series only |
| CL-08F | 662 | 800 | Universal only |

Exchange filtered the **asking price** with inclusive one-sided and equal bounds. Auction filtered the **current bid** for the tested active lots, including both one-sided boundaries and a combined unequal range. Equal auction bounds, unequal exchange bounds, pending and closed auction price semantics, reserve and next bid remain open. Current bids change. The buying terms document USD sales and a 3% buyer’s premium with possible payment-based rebate. Neither channel’s displayed amount establishes final cost.

CL-09A and CL-09B each passed in a separate fresh private session without prior navigation or login. Exchange returned Batman #6 CGC 5.0 at the $3,800 ask; auction returned Batman #423 CGC Universal 9.6 with current bid $662. Replay is scoped to these exact URLs. The auction selector uses `where_auctions=y` and retains `_where_forsale=y` and `ExcludeSP=y` from the observed link. Independent necessity and auction-specific effect remain unverified.

### Executed query URLs

The labeled observed URLs were supplied verbatim. Derived links reproduce the executed criteria by changing only the reported fields in the observed channel base. They are reconstructions rather than asserted browser captures. For cases without full URLs, unreported settings use the indicated channel baseline and were not independently confirmed.

- [CL-01](https://clinkexchange.com/search.asp?where=sell&title=batman&GO=GO&ItemType=CB) · Observed URL
- [CL-02B](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=6&Condition=05.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_forsale=y) · Observed URL
- [CL-02C](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=&ConditionTo=&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-03A](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=&ConditionTo=&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-03B](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=77&Condition=&ConditionTo=&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=ComicLink+Graded&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-04A](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=07.5&ConditionTo=07.5&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-04B](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-04C](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-04D](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=&ConditionTo=03.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-05A](https://clinkexchange.com/search_adv.asp?all=y&TITLE=&TITLEOPT=ALL&ISSUE=&Condition=09.9&ConditionTo=09.9&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-05B](https://clinkexchange.com/search_adv.asp?all=y&TITLE=&TITLEOPT=ALL&ISSUE=&Condition=09.9&ConditionTo=10.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-05C](https://clinkexchange.com/search_adv.asp?all=y&TITLE=&TITLEOPT=ALL&ISSUE=&Condition=10.0&ConditionTo=10.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-06A](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=6&Condition=05.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=3000&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-06B](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=6&Condition=05.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=3800&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-06C](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=6&Condition=05.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=3800&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-06D](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=6&Condition=05.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=3801&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-06E](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=6&Condition=05.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=3800&PRICET=3800&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-07A](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=&ConditionTo=&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_forsale=y) · Reconstructed from observed base and reported settings
- [CL-08A](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=&ConditionTo=&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_auctions=y) · Observed URL
- [CL-08B](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=423&Condition=09.6&ConditionTo=09.6&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=500&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_auctions=y) · Reconstructed from observed base and reported settings
- [CL-08C](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=423&Condition=09.6&ConditionTo=09.6&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=1000&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_auctions=y) · Reconstructed from observed base and reported settings
- [CL-08D](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=423&Condition=09.6&ConditionTo=09.6&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=662&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_auctions=y) · Reconstructed from observed base and reported settings
- [CL-08E](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=423&Condition=09.6&ConditionTo=09.6&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=850&PRICET=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_auctions=y) · Reconstructed from observed base and reported settings
- [CL-08F](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=423&Condition=09.6&ConditionTo=09.6&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=662&PRICET=800&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_auctions=y) · Reconstructed from observed base and reported settings
- [CL-09A](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=6&Condition=05.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=3800&PRICET=3800&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_forsale=y) · Observed URL
- [CL-09B](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=423&Condition=09.6&ConditionTo=09.6&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=662&PRICET=800&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&ExcludeSP=y&x=43&y=14&where_auctions=y) · Observed URL

### Candidate mapping and deferred validation

Use separate native GET candidates for exchange and auction. Direct mappings preserve TITLE, ISSUE, Condition, ConditionTo, PRICEF and PRICET; equal condition boundaries represent exact grade. Preserve tested blanks, TITLEOPT and DESCRIPTIONOPT, channel flags, categories, sort and submit coordinates. Record only observed zero-padded grade strings. Leave blank defaults and omitted checkboxes distinct. Exchange ExcludeSP is optional and can be emitted only when requested or approved. Auction preserves the exact replay flag with unknown effect. No application-wide availability or auction default is approved.

The combined CGC/CBCS mode has a proposed scalar lookup token for that exact pair. Existing schema cannot safely express arbitrary grading-company OR or express an active-bid price ceiling as a purchase-price promise. A future adapter must emit the combined flag only for a reviewed compatible request. The metadata separately records advertised price semantics and warnings by method. If future method selection needs structured comparison of price meanings or channel status, propose a narrow contract extension for owner review before implementing. Exchange grade and pending-filter evidence does not transfer to the auction route.

Defer exact-series and volume matching, individual and broader grader coverage, strict raw-only, broader grade mappings and nonnumeric exclusions, untested price combinations and status effects, foreign editions, parameter omission and optional CL-10. No production integration or automated access is approved.

## #068 local Exchange and Auctions implementation

The December 5 counts, price observations, submitted URLs and separate private replays above were reconciled against the behavioral test record. CL-04 and CL-05 report both tab counts from the Exchange workflow. They do not supply the full native auction grade vocabulary or independently confirm those filters on the Auctions GET. No new dealer requests were made.

CL-local-integration returns the complementary inventory channels in Exchange, Auctions order under one dealer. Exchange uses the historical bare hostname `clinkexchange.com`; Auctions uses `www.comiclink.com`. Both use `/search_adv.asp` and retain the documented order, blanks, sort, submit coordinates, `_where_forsale=y` and channel flags. Exchange omits the historical optional `ExcludeSP=y` for broad discovery. Auctions retains that flag from the observed GET, with unknown effect. Exchange pending listings may appear, and auction results can include pending lots. Upcoming, closed, duplicate and otherwise unavailable inventory remain outside confirmed coverage.

| Channel | Native grade coverage on each bound | Documented values | Unrestricted |
| --- | --- | --- | --- |
| Exchange | 5 of 25 | `03.0`, `05.0`, `07.5`, `09.9`, `10.0` | Blank |
| Auctions | 1 of 25 | `09.6` | Blank |

The captured result URLs establish both bounds for those values. Both advanced forms still need full independent option captures, including defaults, disabled states, descriptive and nonstandard grades and any NG, PG or other nonnumeric entries. Direct inclusive numeric translation retains identical equal bounds. An unknown bound stays blank and receives an explicit disclosure. NG leakage is disclosed for the historical Exchange Batman maximum 3.0 request and PG leakage for the title-free 9.9–10.0 request with the CGC/CBCS pair. Known nonnumeric records retain their labels. Native numeric filters cannot guarantee the shared raw overlap rule.

Exchange price bounds represent asking price and Auctions bounds represent current bids for active lots. Normalized decimals are sent unchanged, with incomplete verification. Exact CL-09B bounds get matching-listing status only in the documented request. The generated Exchange equivalent differs from CL-09A by the omitted optional pending flag and retains incomplete verification. The documented premium and possible rebate remain historical terms evidence above. The app gives a general total-cost caveat for price searches.

Both methods use the exact combined CGC/CBCS pair, including when additional requested companies must be disclosed as omitted. Single-company requests, partial requests containing only one company of the pair, and Any company leave the combined filter off under the existing exact-group and independent any-certified policy. Meaningful remaining criteria still generate links. Raw-only and foreign-edition exclusion are unenforced. A single numeric issue is sent separately, with a title and issue caveat. Implementation remains in progress pending the capture and the owner decision on broader grouped matching.

### Read-only Firefox selector capture

On the Exchange and Auctions sites, open the ordinary **Advanced Search: Comic Books** form from each channel as available. In Firefox on macOS, open the Web Console with **Option–Command–K**. Run the same snippet once per channel and provide both outputs labeled Exchange and Auctions. It reads the page only and does not submit a search. If both channels lead to the same form URL, report that and include the output from both entry paths if practical. If a form is unavailable in ordinary browsing, report that instead.

```js
(() => {
  const selectors = [...document.querySelectorAll('select')].filter(
    select => ['Condition', 'ConditionTo'].includes(select.name)
  );
  return JSON.stringify({
    page: location.origin + location.pathname,
    selectors: selectors.map(select => ({
      name: select.name,
      action: select.form?.action,
      method: select.form?.method,
      disabled: select.matches(':disabled'),
      options: [...select.options].map(option => ({
        label: option.label,
        value: option.value,
        defaultSelected: option.defaultSelected,
        selected: option.selected,
        disabled: option.disabled || Boolean(option.closest('optgroup[disabled]'))
      }))
    }))
  }, null, 2);
})()
```

## #068A owner captures and observations

The owner research was recorded on December 8, 2026. The owner independently captured both advanced selectors on both channels in Firefox. The [four-selector artifact](comiclink-options.json) preserves the supplied option order, labels, submitted values, default flags, disabled flags and option groups. All four contain 26 enabled options. The blank Any Condition value is preserved. All HTML default flags are false, and runtime selection was not recorded. NG and PG have no captured numeric values.

### Additional public search surfaces

- Browse Exchange By offered [CGC and CBCS](https://clinkexchange.com/CGC.asp?Graded=), [CGC only](https://clinkexchange.com/CGC.asp?Graded=CGC) and [CBCS only](https://clinkexchange.com/CGC.asp?Graded=CBCS). The CGC page displayed 16,767 listings on 336 pages and exposed price and date controls. Compatibility with grade ranges and titles remains unverified.
- The [basic GET form](https://clinkexchange.com/search_new.asp) uses `top_search_text`, `top_search_where` and `top_search_cgc`. The location options are `0_A` Single Comics (Auction), `0_E` Single Comics (Exchange), `1_A` Original Art (Auction), `1_E` Original Art (Exchange), `3_A` Comic Book Lots (Auction), `3_E` Comic Book Lots (Exchange), `2_A` Other Items (Auction) and `2_E` Other Items (Exchange). The captured selection was `0_A`. The certification choices were `CGC, CBCS`, `CGC` and `CBCS`, all initially unchecked. These surfaces remain research only.

### Owner test log

CL-N01–03 show the supplied input and redirect URLs. CL-N08 and CL-N13 are verbatim form submissions. Other advanced links are deterministic reconstructions from the corresponding complete form submission and the reported substitutions. CL-N04–07 were incomplete experimental URLs, including a grouped control. Their exact settings and failure causes were not supplied. No fresh application replay was reported.

- **CL-N01** · Basic CGC search. Counts 463 Exchange / 242 Auctions; visible sample matched CGC. [Input](https://clinkexchange.com/search_new.asp?top_search_text=Batman&top_search_where=0_E&top_search_cgc=CGC) · [Final URL](https://clinkexchange.com/search.asp?where=sell&title=Batman&ItemType=CB&CGC=YES)
- **CL-N02** · Basic CBCS search. Counts 47 Exchange / 8 Auctions; visible sample matched CBCS. [Input](https://clinkexchange.com/search_new.asp?top_search_text=Batman&top_search_where=0_E&top_search_cgc=CBCS) · [Final URL](https://clinkexchange.com/search.asp?where=sell&title=Batman&ItemType=CB&CBCS=YES)
- **CL-N03** · Basic combined search returned 510 Exchange / 250 Auctions, the sum of the individual counts. [Input](https://clinkexchange.com/search_new.asp?top_search_text=Batman&top_search_where=0_E&top_search_cgc=CGC%2C+CBCS) · [Final URL](https://clinkexchange.com/search.asp?where=sell&title=Batman&ItemType=CB&CGC=YES&CBCS=YES)
- **CL-N04** · Simplified advanced experiment failed. Exact URL and individual configuration were not supplied.
- **CL-N05** · Simplified advanced experiment failed. Exact URL and individual configuration were not supplied.
- **CL-N06** · Simplified advanced experiment failed. Exact URL and individual configuration were not supplied.
- **CL-N07** · Simplified advanced experiment failed. Exact URL and individual configuration were not supplied.
- **CL-N08** · Native combined control. 29 Exchange / 11 Auctions; owner reported results matched native search. [Captured URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- **CL-N09** · Independent CGC. 33 Exchange / 11 Auctions; owner reported only CGC. [Reconstructed URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CGC=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- **CL-N10** · Independent CBCS. One Exchange result, Batman #17 CBCS 4.0 at a $2,400 ask; auction count unreported. [Reconstructed URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- **CL-N11** · Both independent flags together failed. Cause unknown. [Reconstructed URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CGC=YES&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- **CL-N12** · Omitted certification returned both raw and certified books. [Reconstructed URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- **CL-N13** · Combined control returned 11 Auction results including Batman #67 CGC 3.0. A lot in an upcoming auction beginning January 8, 2027 had no current bid. [Captured URL](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_auctions=y&x=30&y=10&where_auctions=y)
- **CL-N14** · Independent CGC returned only CGC according to owner. No count supplied. [Reconstructed URL](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CGC=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_auctions=y&x=30&y=10&where_auctions=y)
- **CL-N15** · Independent CBCS executed with zero matching items. [Reconstructed URL](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_auctions=y&x=30&y=10&where_auctions=y)
- **CL-N16** · Unrestricted result appeared the same as CL-N14 in this comparison. [Reconstructed URL](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_auctions=y&x=30&y=10&where_auctions=y)
- **CL-N17** · Title retained, both grade and price bounds blank. Eight results, all CBCS. [Reconstructed URL](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=&ConditionTo=&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_auctions=y&x=30&y=10&where_auctions=y)
- **CL-N18** · With a $500 maximum, six results, all CBCS. Bid amounts were not inspected. [Reconstructed URL](https://www.comiclink.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=&ConditionTo=&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=500&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_auctions=y&x=30&y=10&where_auctions=y)
- **CL-N19** · Owner reported failure for bounded grades with independent CBCS and prices. Failure mechanism and whether this was a zero-result response are unknown. [Reconstructed URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=2000&PRICET=2500&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- **CL-N20** · Owner reported failure for bounded grades with independent CBCS and prices. Failure mechanism and whether this was a zero-result response are unknown. [Reconstructed URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=2500&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- **CL-N21** · Owner reported failure for bounded grades with independent CBCS and prices. Failure mechanism and whether this was a zero-result response are unknown. [Reconstructed URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=2000&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- **CL-N22** · Owner reported failure for bounded grades with independent CBCS and prices. Failure mechanism and whether this was a zero-result response are unknown. [Reconstructed URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=2000&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)

CL-N09 and CL-N10 total 34 Exchange matches versus 29 grouped in CL-N08. The reason is unknown and the group is not established as an exhaustive union. The CL-N18 count change supports a price effect with no inspected bid compliance. CL-N19–22 leave the failure mechanism, unbounded CBCS price compatibility and CGC-only Exchange price compatibility unresolved.

### Application route and compatibility reconciliation

Both current profiles preserve the recorded hosts, paths, `all=y`, original field capitalization, blank controls, sort and final channel flags. Compared with #068, both add blank `issue_year_from` and `issue_year_to`, add `_where_auctions=y`, and use submit coordinates `x=30&y=10`. Exchange retains `_where_forsale=y`; Auctions omits it and omits the historical `ExcludeSP=y`. Exchange continues to omit pending exclusion. Historical CL-09A and CL-09B remain exact historical fixtures. Changed application URLs do not inherit those replay dispositions.

Both methods send one certified parameter: independent CGC, independent CBCS or the native pair. The owner approved the pair for explicit any-certified with a coverage limitation. For Exchange independent CBCS and both numeric grade bounds, requested prices are left blank with separate unenforced dispositions. This includes exact grade as a policy precaution. The observed failures used unequal 3.0–5.0 bounds. This policy does not affect the Auctions profile or Exchange CGC, grouped, unrestricted, or one-sided grade queries.

Only the exact scoped advanced certification samples support matching-listing status. Numeric vocabulary and direct inclusive URL encoding are complete. Broader grade and price filtering, upcoming auction price semantics, foreign-edition coverage, and strict raw-only filtering remain unverified. The existing scoped Exchange NG and PG cautions remain in force.

## #069 owner acceptance replays

On December 9, 2026, the owner reported that all six designated application-generated links passed the Firefox private-browsing replay with matching results. No unexpected results, zero-result responses or website errors were reported. The owner supplied no counts, individual listing details or screenshots. The links below were regenerated locally from the verified #069 application inputs. They document the accepted URL contract; the owner reported outcomes by case and method. [Replay checklist](../../TESTING.md#069-comiclink-owner-replay-checklist)

### #069 Exchange owner replays

- CL-A01 Exchange · Pass, matching results. [Application-generated URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=Batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CGC=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- CL-A02 Exchange · Pass, matching results. Exchange sent CBCS and both grades and omitted both requested prices. The replay does not establish price filtering. [Application-generated URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=Batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- CL-A03 Exchange · Pass, matching results. Grouped certification, issue 6, exact 5.0 and a maximum asking price of $3,800 were sent. [Application-generated URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=Batman&TITLEOPT=ALL&ISSUE=6&Condition=05.0&ConditionTo=05.0&CGC_CBCS=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=3800&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)
- CL-A04 Exchange · Pass, matching results. [Application-generated URL](https://clinkexchange.com/search_adv.asp?all=y&TITLE=Batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_forsale=y&_where_auctions=y&x=30&y=10&where_forsale=y)

### #069 Auction owner replays

- CL-A01 Auctions · Pass, matching results. [Application-generated URL](https://www.comiclink.com/search_adv.asp?all=y&TITLE=Batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CGC=YES&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_auctions=y&x=30&y=10&where_auctions=y)
- CL-A04 Auctions · Pass, matching results. [Application-generated URL](https://www.comiclink.com/search_adv.asp?all=y&TITLE=Batman&TITLEOPT=ALL&ISSUE=&Condition=03.0&ConditionTo=05.0&CensusRank=&SearchPageQuality=&Pedigree=&publisher=&PRICEF=&PRICET=&issue_year_from=&issue_year_to=&DESCRIPTION=&DESCRIPTIONOPT=ALL&SearchRemarks=&SearchCGC=&EXCLUDE=&CATEGORIES=-1&WCATEGORIES=-1&SORT=CATEG&_where_auctions=y&x=30&y=10&where_auctions=y)

The six reports apply to the tested configurations. The #069 local checks covered all eight generated links and Copy URL equality, including the two Auctions cases outside the owner replay sample. Historic CL-09A and CL-09B retain their original profiles and scopes. The current owner reports do not expand runtime criterion dispositions or resolve the documented inventory, price, certification, grade or edition limitations.
