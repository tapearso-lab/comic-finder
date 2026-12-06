# Dealer behavioral validation plan

**Status.** The standard URLs are offline test candidates based on saved dealer reports and exact TSV mappings. Recorded QualityComix, ComicConnect, Reece’s Rare Comics, Dale Roberts Comics and Superworld Comics browser outcomes appear in their dealer sections.

## Standard tests and coverage

| Case | Requested search |
| --- | --- |
| T01 | Amazing Heroes #192, any grade |
| T02 | Incredible Hulk #340, CGC 9.8 exactly |
| T03 | Fantastic Four #48, any certified company, 4.0–6.0 inclusive |
| T04 | Amazing Spider-Man #129, raw, 6.0–8.0 inclusive |
| T05 | CGC 9.9 exactly, with no title |
| T06 | Batman, raw, minimum 4.0, maximum price $100 |

**E** means all requested inputs have a matching control. **A** means keyword approximation. **P** means the link can express only a subset of the requested criteria or range of companies. E describes the form representation only. See the dealer records for observed behavior and remaining verification. No wholly equivalent URL exists where a row is marked P or A.

| Dealer | T01 | T02 | T03 | T04 | T05 | T06 |
| --- | --- | --- | --- | --- | --- | --- |
| QualityComix | E | E | E | E | E | E |
| ComicConnect | E | E | P (certified) | E | E | P (price) |
| Reece’s Rare Comics | E | E | P (company subset) | P (raw) | E | P (raw) |
| Superworld Comics | E | E | P (certified) | E | E | P (price) |
| Dale Roberts Comics | A (issue) | A (issue) | P (company subset) + A (issue) | A (issue) | E | E |

## How to run the tests

1. Use a fresh private session or isolated browser profile for the first prioritized URL for each dealer. Paste the URL directly before visiting any dealer page. Record the final URL, redirect or errors, visible filter labels, and a small sample of result titles, issues, grades, grading companies and prices. Stop on access restrictions and leave inventory status unknown.
2. If the first link fails or loses filters, submit the same criteria from the public form in that session and compare the resulting URL and filters. If normal submission works, replay its URL in another fresh session. Record whether a prior visit, JS, omitted fields, submit button or cookie appears relevant. Cookie presence alone does not show dependence. Do not record cookie values.
3. Check grade and price boundary behavior with actual visible examples. The presence of a boundary example is useful evidence, while its absence is inconclusive. Check equal bounds against adjacent grades, and a minimum-only result against grades above and below the threshold. Check issue match against nearby issues and raw/certified provenance against listing labels.
4. If a result is empty, use the same dealer’s Batman title-only control below. If that works, broaden the empty search one filter at a time. For title cases try title without issue or grade. For T05 widen the CGC grade range while keeping title blank, or add a title that the control showed to have a matching certified listing. A working control shows the route works for that input and leaves the original case inconclusive until filter application is visible.
5. Remaining cases can share the initial session. Repeat a specific URL fresh only if its behavior differs, or if independently replaying it matters. Record date, observed criteria, and pass/fail/inconclusive per criterion. Do not classify an ignored or empty criterion as verified.

The links model successful GET form controls using recorded defaults, including blank and sentinel values. Unchecked boxes are omitted. ComicConnect deliberately selects the evidenced Comics category and retains its hidden advanced flag. Named submit buttons are included where recorded. Spaces use form encoding, and literal hash signs and square brackets are percent encoded.

## Dealer test URLs

### Heritage Auctions

**Start with HA-01 signed out.** Use ordinary public navigation. For each test capture the exact current public URL, effective chips, relevant route and date, known comic and a contrasting result. Record final host, redirect and visible access barrier, if any. Stop at restricted access. No bidding, buying or offer submission is required. Below are observed entries. Other URLs must come from owner browser submissions.

| ID and route | Procedure and preconditions | Evidence and interpretation |
| --- | --- | --- |
| HA-01 · [Fixed-price market](https://comics.ha.com/comic-book-online-market.s) · [Comics calendar](https://comics.ha.com/heritage-auctions-schedule.s?category=comics) | Find one currently available comic with a Buy Now amount and one active comic lot with a displayed current bid. Note a preview or historical-only comparison, and distinguish any owner offer. | Record each listing’s comic identity, status and price label. A snapshot, historical amount or offer alone cannot confirm immediate availability. Save the controls for later probes. |
| HA-02 · Marketplace keyword and category | Start from HA-01 channel. Search Batman, then the exact issue of a known positive comic. If Batman lacks a positive listing, use the confirmed title. Apply only the comic-book category and compare a known comic with an identically named issue from another volume, art or memorabilia if present. | Capture the actual keyword/category URL and chips. Known inclusion and contrasting exclusion support only that setup. Record variant, reprint and unrelated hits. Use the same channel for comparisons. |
| HA-03 · Holder facets | On positive HA-02 stock, compare unrestricted results to visible raw, certified or company options one at a time. Run a two-company comparison only if the UI exposes it and both individual selections have known stock. | Inspect actual holder labels. A known result from each individual group can support OR in the combined case if an unrelated holder drops out. Missing choices and sparse inventory leave broader claims open. |
| HA-04 · Numeric grades | Use a known slabbed boundary copy and adjacent grades. If offered, test exact, one-sided min/max and one unequal range through the visible Comic Grade controls, changing one setting at a time. | Record labels, serialized values and whether each endpoint remains and outside controls disappear. Record any nonnumeric, restored or qualified examples separately. If only discrete grades appear, leave general range support unknown. |
| HA-05 · Title-free high grade (conditional) | After HA-04, clear keyword and use exposed CGC and 9.9 options, then 9.9–10.0 and exact 10.0 if meaningful controls and positive listings exist. Keep the comic category and channel. | Record actual labels, stock, URL and any other grades. A 9.9 match alone leaves 10.0 open. Empty inventory is inconclusive. |
| HA-06 · Fixed-price boundaries | Compare an HA-01 Buy Now copy with a known differently priced copy. If price controls are available, test min and max on the observed boundary and a contrasting copy on either side. Try a combined equal or unequal case only if it adds evidence. | Record whether the field tracks the Buy Now amount, owner offer floor or a displayed historical price. A boundary pass requires a retained known copy and suitable excluded contrast. Record displayed currency and lot terms. |
| HA-07 · Active-auction price | Use open lots from HA-01, preferably with distinct current, starting and next bids. Compare each exposed price facet against known values with timestamps. Use one-sided and meaningful combined bounds only when stock and bids remain comparable. | Identify the field each facet follows, record whether displayed prices or thresholds include premiums, and compare current lot terms. Changed bids, session closures or absent contrasting controls leave the case inconclusive. |
| HA-08 · Inventory status | Compare Bid or Buy Available Items, an exposed Ways to Buy choice and the [archive](https://comics.ha.com/c/search/results.zx?mode=archive) against known active, preview, fixed-price or historical controls. | Capture effective states and exact URLs. A historical Sold For amount on a currently offer-enabled item does not itself establish either present availability or historical-only leakage. |
| HA-09 · Private replay | For each successful distinct native route, copy the actual combined URL from HA-02–08 and paste it into a fresh private session before visiting the dealer. Keep observed defaults intact. | Same route, effective filters and known matches support that URL. Record login, challenge, omitted criteria or session dependence if observed. Do not infer automatic replay. |
| HA-10 · Optional | Explore a known foreign edition, literal phrase or one omitted default only when a controlled comparison is useful. [External site-restricted candidate](https://www.google.com/search?q=site%3Acomics.ha.com+Batman) is an optional discovery comparison. | Record actual inclusion or exclusion, or domain-scoped index results. Search indexing is not current stock and missing examples leave coverage unknown. |

#### Heritage Auctions December 5 test reconciliation

The #039 plan above preserves proposed intent. The owner made the inventory scope decision before validation. The [actual results](dealers/heritage-auctions.md#december-5-priority-validation-closeout) distinguish captured URLs from the reconstructed HA-02C URL tested by the owner.

| Executed ID | Reconciled outcome |
| --- | --- |
| HA-01A | Fixed-price inspected and deferred by owner. |
| HA-01B | Broad Bid or Buy baseline included multiple Ways to Buy and mixed visible content. |
| HA-01C | Current Auctions selected, 1,488. |
| HA-02A | Titles & Descriptions was broader, with 89 current. Exact URL unavailable. |
| HA-02B | Titles only yielded 49 current and improved relevance. |
| HA-02C | Owner-tested reconstructed title and issue URL matched Batman #181. Count unreported. |
| HA-03A | Batman baseline showed 31 CGC and 18 Uncertified. |
| HA-03B | All 31 returned results confirmed CGC. |
| HA-03C | 18 Uncertified results. Group lots can appear. |
| HA-04A | Four exact CGC 5.5. |
| HA-04B | Eight CGC 5.5–6.5. |
| HA-04C | Minimum 5.5 used automatic upper 100. Result-level validation open. |
| HA-04D | Maximum 5.5 results were at or below the bound. Count unreported. |
| HA-04E | Uncertified 4.0–6.0 returned three group lots graded by average. |
| HA-05A | Title-free CGC 9.9 returned one positive match. |
| HA-05B | Requested 9.9–10.0 displayed and one result returned. Positive 10.0 remains open. |
| HA-05C | Exact 10.0 returned zero, excluding the known 9.9. |
| HA-06A | Maximum bid 1000 returned 25. Highest bid unreported. |
| HA-06B | Minimum bid 1000 returned six. Lowest bid unreported. |
| HA-06C | Displayed bid endpoints 1650 and 1850 included, 2100 excluded. |
| HA-06D | Equal 1850 and CGC 6.5 returned Batman #25. |
| HA-07 | Exact HA-06D fresh private replay passed. This is the actual replay ID. |
| Planned HA-08–10 | No separately labeled outcomes. Scope observations are in HA-01B/C, replay in HA-07, and remaining optional tests are deferred. |

### ComicLink

**Prompt #037 preparation.** Begin signed out with ordinary public navigation. Record date, initial and final URL, visible control state, route/channel, and brief observations about known positive and contrasting examples. Record whether a sign-in or visitor challenge interrupts the route, then stop the affected test. Keep screenshots optional unless noted, and avoid account or sensitive data. No bid, purchase, cart modification or offer is required. Entry links below are observed public URLs. Construct further search URLs only from actual normal browser submissions.

| ID and channel | Procedure and expected behavior | Evidence needed and scope |
| --- | --- | --- |
| CL-01 · Exchange viability | Open [Comic Book Exchange](https://www.comiclink.com/forsale.asp), note any host redirect, and inspect a current comic with an ask and usable purchase or offer action. Also note an adjacent issue or pending listing where available. Open [Advanced Search](https://www.comiclink.com/adv_search.asp) in the same signed-out session. | Confirm ordinary view access and save the route and known control state for later probes. State whether a listing is available, pending, sold, or only a historical example. Screenshot only if access or status is ambiguous. |
| CL-02 · Exchange title and issue | In Advanced Search choose For Sale only. Submit a known CL-01 title with other filters at captured defaults. Add the known issue in a second run. | Capture the actual method or result URL where visible, criteria and redirects. A known issue retained and a known neighboring issue dropped supports narrowing. Note volume and variants. If no URL exposes the query, record the limitation. |
| CL-03 · Exchange holder controls | Hold CL-02 title and issue settings fixed. Compare the grouped checkbox with unrestricted results where there are known raw and slabbed copies. Use reachable CGC-only and CBCS-only browse links as separate comparisons. | Inspect actual holders. Record exact selected values and capture dropdown/checkbox screenshot if literals are unclear. A pass applies to that holder and route. Missing raw or additional companies leave full certification and OR coverage open. |
| CL-04 · Exchange numeric boundaries | Use known positive and contrasting grades. Submit equal Condition bounds, then one-sided minimum and maximum, and a bounded run only when boundary stock makes it useful. | Record actual bounds and grade options. A retained endpoint and excluded contrasting listing support scoped enforcement. Screenshot the dropdown if numeric versus internal codes cannot be captured. |
| CL-06 · Exchange advertised price | Hold known title, status and holder fixed. Compare a known asking price at the minimum or maximum with a contrasting copy on the excluded side. Add equal or bounded comparisons only if they answer a remaining question. | Record which price label the boundary follows, the exact inputs and URL, and qualifying and contrasting observations. No final-cost claim follows from filtering an ask. |
| CL-07 · Exchange status and offers | Change only Exclude Sale Pending on a known available/pending control if present. Inspect visible purchase and offer options without clicking them. | Known available stock remains and known pending disappears to support the toggle. Record if offer and fixed-price options coexist. This does not establish sold exclusion or an app default. |
| CL-08 · Active auction | Open [Auction Search](https://www.comiclink.com/auctions/) and cross-check an active lot in the [schedule](https://www.comiclink.com/auctions/auctionschedule.asp). Submit a known title via the normal auction search, then an issue or grade only if controls and positive examples exist. Compare price separately only where a known bid or price field can distinguish it. | Record actual lot status, route and date, and price label if applicable. Confirm biddable status without bidding. A freshly searchable active lot supports this channel only. Upcoming and completed results remain separate. |
| CL-09 · Fresh private replay | For each useful result route from CL-02 or CL-08, use the exact successful public URL in a fresh private session. Preserve observed defaults. | Same effective criteria and known positive results establish replay for that URL. A URL that loads a form or requires previous state leaves static launch unverified. Screenshot only if the behavior needs clarification. |

**Conditional or optional.** **CL-05** compares title-free exact 9.9 and, if observed controls allow, 9.9–10.0 on one identified channel. Use a known high-grade listing and inspect its actual slab grade. Empty stock is inconclusive. **CL-10** explores foreign editions, restored/qualified labels, or one omitted default only where ordinary controls and positive stock make useful comparisons possible. Save the exact control and compare a known qualifying and contrasting example; no pass is inferred from the form alone.

#### ComicLink December 5 test reconciliation

The #037 preparation plan above is historical. The [dealer report](dealers/comiclink.md#december-5-owner-browser-outcomes) distinguishes observed URLs from reconstructions of reported settings. The owner executed these tests.

| Actual test | Reconciled result |
| --- | --- |
| CL-01 | Basic exchange redirect. 510 For Sale, 249 Auction and related titles. |
| CL-02A | Advanced form inspected. No strict raw-only control. |
| CL-02B | Advanced combined Batman #6 matched. Actual price fields were blank. |
| CL-02C | Mixed holder advanced baseline. 526 For Sale and 240 Auction. Difference from basic baseline unexplained. |
| CL-03A | Combined CGC/CBCS returned both companies. 521 For Sale and 239 Auction. |
| CL-03B | Grading-comment raw workaround returned zero with a known raw control. |
| CL-04A | Equal 7.5 returned known raw and certified matches. |
| CL-04B | 3.0–5.0 included both boundaries and excluded known outside controls. |
| CL-04C | Minimum-only 3.0 behaved as expected including the boundary. |
| CL-04D | Maximum-only 3.0 admitted NG. |
| CL-05A | Title-free 9.9 returned across titles. Exact accuracy was not exhaustively checked. |
| CL-05B | Both 9.9 and 10.0 appeared. Two displayed PG rows leaked into the range. |
| CL-05C | Equal 10.0 reported as expected. PG exclusion unconfirmed. |
| CL-06A / CL-06B | Exchange maximum 3000 excluded and 3800 included Batman #6. |
| CL-06C / CL-06D | Exchange minimum 3800 included and 3801 excluded Batman #6. |
| CL-06E | Equal 3800 included the asking-price control. |
| CL-07A | Exclude Sale Pending reduced For Sale by 67 with auction count unchanged. |
| CL-08A | Auction results link showed active and pending lots. Preserved the exact channel and fixed parameters. |
| CL-08B / CL-08C | Maximum 500 returned zero and 1000 returned both active controls, despite each $1 starting bid. |
| CL-08D / CL-08E | Maximum 662 and minimum 850 retained their current-bid boundary controls and excluded the comparison copy. |
| CL-08F | 662–800 returned Universal only. |
| CL-09A / CL-09B | Separate fresh private replay passed, with exchange asking price and auction current bid confirmed for the respective controls. |
| CL-10 | No supplied results for optional probes. |

### Worldwide Comics

The [owner viability findings](dealers/worldwide-comics.md#december-5-owner-viability-closeout) cover WWC-V01–03. Continue only via ordinary user-initiated browser navigation. Record exact public URLs, whether verification interrupted the search, active criteria, actual series/issue, holder and grade, displayed prices and Sold status. Each link below is a captured-form candidate unless identified as the exact viability URL. Use known positive inventory and comparable controls. Empty results without known stock are inconclusive.

| ID and candidate URL | Procedure and expected behavior | Evidence required |
| --- | --- | --- |
| WWC-01 · [Exact Batman viability URL](https://www.wwcomics.com/comic_search_results.asp?txtsearchParamType=ANY&prodnameplural=batman&issue=Issue+%23) · [New Arrivals](https://www.wwcomics.com/newproduct.asp) | Reconfirm a known title and a current For Sale listing to use as controls. Compare with the historical Batman baseline, which included sold stock. | Record a known series and issue with holder, grade, price and sale state. Treat the historical 55 pages at 25 per page as a display observation rather than a current inventory total. |
| WWC-02 · [Advanced Batman #0 candidate](https://www.wwcomics.com/comic_search_results.asp?era=&txtsearchParamMan=&genre=&prodnameplural=Batman&issue=0&pedigree=&grade=&txtPriceStart=&txtPriceEnd=&txtsearchParamTxt=&txtsearchParamType=ALL&btnSearch=) | Submit a confirmed WWC-01 title with one issue using Advanced Search. Compare against the same advanced title without the issue and inspect neighboring issues and volumes. Use #0 only if it remains a useful control. | Known issue stays and known adjacent issues drop out. Capture actual parameters, blank fields and form-generated URL. A retained related series can reveal approximation. |
| WWC-03 · [Golden Age CGC](https://www.wwcomics.com/comic_search_results.asp?era=Golden+Age&cgc=CGC) · [Not CGC](https://www.wwcomics.com/comic_search_results.asp?era=Golden+Age&cgc=NOT_CGC) | Compare matching era navigation and the advanced checkbox on known raw and certified stock. Look specifically for CBCS before interpreting CGC or Not CGC literally. | Inspect actual holders. CGC and Not CGC counts alone do not establish raw-only, CGC-only or any-certified behavior. Use contrasting records when available. |
| WWC-04 · [Advanced 8.0+ candidate](https://www.wwcomics.com/comic_search_results.asp?era=&txtsearchParamMan=&genre=&prodnameplural=Batman&issue=&pedigree=&grade=8.0%2C8.5%2C9.0%2C9.2%2C9.4%2C9.6%2C9.8%2C9.9&txtPriceStart=&txtPriceEnd=&txtsearchParamTxt=&txtsearchParamType=ALL&btnSearch=) | On the same positive title control, change only the Condition selection. Use an observed threshold with boundary and below-bound stock. If possible compare a certified numeric copy and a dealer raw slash grade near the boundary. | Record serializations, actual grades and inclusion at the boundary. A raw slash grade must retain its printed ambiguity. A threshold pass leaves exact/maximum/custom range behavior open. |
| WWC-05 · [Title-free third-party 9.8+ candidate](https://www.wwcomics.com/comic_search_results.asp?era=&txtsearchParamMan=&genre=&prodnameplural=&issue=&pedigree=&grade=9.8%2C9.9&txtPriceStart=&txtPriceEnd=&txtsearchParamTxt=&txtsearchParamType=ALL&btnSearch=&cgc=CGC) | Leave title and issue blank. Apply the captured grade threshold and third-party checkbox. Tighten to captured 9.9+ only with a useful positive control. | Inspect relevant high-grade copies across titles and actual graders. Counts support comparison only with stable stock and contrasting listings. 10.0 and exact grades are unresolved. |
| WWC-06 · [Advanced form](https://www.wwcomics.com/advancedSearch.asp) | Select an advertised price from positive stock. On a controlled title or issue search, apply the minimum alone, then maximum alone, then a bounded comparison if positive examples exist. Preserve other fields and record currency context and final URLs. | A known boundary copy remains and known copies outside the bound drop out. Inspect actual displayed prices and sale state. No denomination or checkout-cost inference from a dollar symbol. |
| WWC-07 · [Advanced form](https://www.wwcomics.com/advancedSearch.asp) | Use a positive query with both sold and for-sale copies. Change only For Sale Only. Compare against the unchecked case and record `prodStatus=For Sale` if submitted. | Known sellable copy remains and known Sold copy drops out. Record any remaining purchase limitations. No availability default follows from a pass. |
| WWC-08 · Replay the exact positive combined GET | Use the actual successful URL from WWC-02–07 with title/issue and available grade, company or price criteria. In a fresh private session, open the URL and let the owner handle any normal visitor verification. | Record whether the original URL, settings and positive results survive. Scope the result to that URL and session. Do not infer persistence or omission equivalence. |

**Optional.** **WWC-09** compares shortened title or Item Description Match modes using a known positive and contrasting listing, or explores issue lists/ranges only if the site documents syntax. **WWC-10** checks the [site-restricted keyword fallback](https://www.google.com/search?q=site%3Awww.wwcomics.com+Batman) or explicitly identified foreign editions where a known example exists. Index hits do not establish stock.

#### Worldwide Comics December 5 test reconciliation

The prepared #035B probes above remain historical. The executed owner tests use the actual criteria and [exact URLs in the dealer report](dealers/worldwide-comics.md#exact-owner-tested-urls).

| Executed ID | Actual observation |
| --- | --- |
| WWC-01 | Reused WWC-V01–03. Basic Batman showed 55 pages of 25 and mixed Available, Sold and Hold. Manual verification retained the query and could recur. |
| WWC-02 | Basic exact Batman #0 URL returned one expected listing. This differs from the prepared advanced probe. |
| WWC-03A | Third-party mode yielded seven pages. CGC observed; CBCS matching unverified. |
| WWC-03B | Not CGC yielded 48 pages of owner-confirmed raw inventory. Page counts are not listing totals. |
| WWC-04A | Certified exact 6.0 matched expected stock. |
| WWC-04B | Certified 6.0–7.0 enumeration returned one page, with 6.0, 6.5 and 7.0 observed. |
| WWC-04C | Raw numeric 9.0 returned zero despite known VF/NM inventory. |
| WWC-04D | Raw traditional VF/NM returned 48 pages containing mixed grades. |
| WWC-04E | Native Condition dropdown uses numeric thresholds. Retain published split grades and the apparent VG/VG+ inconsistency. |
| WWC-04F | Traditional raw enumeration returned 48 pages without reliable enforcement. |
| WWC-04G | Raw numeric enumeration returned two cracked-out 8.0 copies and omitted traditional raw stock. |
| WWC-04H | Native advanced 8.0+ form returned five pages of slabbed or cracked-out numerically graded copies. |
| WWC-05A | Title-free exact CGC 9.9 returned two purchasable listings. |
| WWC-05B | Title-free 9.9–10.0 retained both 9.9 copies. Positive 10.0 matching remains open. The prepared 9.8+ probe has no supplied outcome. |
| WWC-06A | Inclusive maximum 900 retained the boundary copy and excluded 6500. |
| WWC-06B | Minimum 900 retained both copies. Below-bound exclusion remains open. |
| WWC-06C | Equal 900 bounds returned the expected boundary copy. Unequal ranges remain open. |
| WWC-07A | For Sale reduced seven pages to five and showed Add to Cart on every returned result. |
| WWC-08 | Fresh private combined replay returned the expected available Batman #38, CGC 4.5, $900. Verification on this particular replay was not reported. |
| WWC-09–10 | Optional preparation only. No supplied results. |

### WTC Comics

**Prompt #029 preparation, December 5, 2026.** Use the [public catalog](https://wtccomics.com/collections/all) to find an in-stock positive control or confirm the example below. Record the product URL, title, series/volume, issue, holder, grade, displayed price and purchase state. Keep comparisons in the same market. For each probe record the submitted and final URL, reflected settings, result types and a few positive and contrasting results. Stop at an access challenge.

In the table, **pass** requires the indicated positive comparison. **Partial** means the route or control responds but only some intended behavior is established. **Fail** means a known comparison under equivalent conditions contradicts the hypothesis. **Inconclusive** includes absent control stock, blocked pages, unclear listings or no suitable comparison. Native results URLs below are candidates from captured fields.

#### Priority owner tests

| ID and URL | Procedure and criteria | Expected observation and decision evidence |
| --- | --- | --- |
| WTC-01 · [Catalog](https://wtccomics.com/collections/all) · [Absolute Batman GET](https://wtccomics.com/search?q=Absolute+Batman&options%5Bprefix%5D=last) | Check Catalog for a current buyable Absolute Batman listing. If absent, choose a known in-stock title and submit it through the header. Inspect product versus page/article hits. | Pass if the known product appears; partial if only the route or a nonproduct match works; fail if stable positive inventory is repeatedly absent; inconclusive if stock or access is unclear. Save adjacent issues and similarly named series if present. |
| WTC-02 · [Last-term partial candidate](https://wtccomics.com/search?q=Absolute+Batm&options%5Bprefix%5D=last) · [Explicit none](https://wtccomics.com/search?q=Absolute+Batm&options%5Bprefix%5D=none) | Use a shortened final word from WTC-01. Compare the full title, truncated title and the same truncated query with only the prefix option changed. | Pass if differences are attributable to the changed input, or product results stay alike while an observed page/article difference fits the platform guidance. Partial if partial-word matching works but the flag has no demonstrated effect. Fail a title-prefix claim if a match is elsewhere in the record. Inconclusive without positive and contrasting results. |
| WTC-03 · [Issue with hash](https://wtccomics.com/search?q=Absolute+Batman+%231&options%5Bprefix%5D=last) · [Issue without hash](https://wtccomics.com/search?q=Absolute+Batman+1&options%5Bprefix%5D=last) | Substitute a known issue if needed. Compare each with WTC-01, checking series, volume, issue and variants. | Pass for narrowing if a known issue remains and neighboring issues drop out. Partial if it finds the issue among others. Fail exact issue enforcement if other issues persist. Inconclusive without matching and contrasting stock. |
| WTC-04 · [Certified keyword candidate](https://wtccomics.com/search?q=Absolute+Batman+CGC+9.8&options%5Bprefix%5D=last) | Use a known certified listing. Compare with WTC-01, then substitute a contradictory grade or company for one term. Inspect holder and grade on listings and where tokens appear. | Pass for useful keyword narrowing if the known match survives and contrasting stock changes. Partial if mixed holders or grades remain. Fail enforcement if known contradictory listings pass. Inconclusive without known comparable stock. |
| WTC-05 · [Title-free CGC 9.8](https://wtccomics.com/search?q=CGC+9.8&options%5Bprefix%5D=last) | Remove the title from WTC-04. Compare actual holder and numeric grade across series. | Pass for title-free keyword discovery if relevant products appear across titles. Partial for mixed matches. Fail title-free execution if an explicit title requirement blocks an otherwise accessible route. Inconclusive for empty inventory. |
| WTC-06 · [Catalog](https://wtccomics.com/collections/all) | Apply one visible Availability, Grading Company or discrete Grade option at a time against a positive control. Compare one price boundary with a known displayed price if practical. Check the keyword results page for the same refinements. Capture actual form-generated URLs, field values and market. | Pass per facet if positive and contrasting products behave as expected; partial if only a single facet or catalog context works; fail if known incompatible listings persist; inconclusive without boundary stock or reproducible controls. Preserve the distinction between catalog and search routes. |
| WTC-07 · [Native replay candidate](https://wtccomics.com/search?q=Absolute+Batman&options%5Bprefix%5D=last) | Paste the actual positive WTC-01 or WTC-03 URL into a fresh private session before visiting the dealer. If a facet URL worked in WTC-06, capture it as a separate future replay candidate. | Pass if the same query and known results appear. Partial if the route loads but query or matches cannot be confirmed. Fail direct replay if the same form submission works while fresh replay consistently drops the query. Inconclusive if access or stock changed. |

#### Optional follow-up

| ID and URL | Procedure and evidence |
| --- | --- |
| WTC-08 · Raw letter-grade keywords | After observing a raw product, submit its title and actual letter-grade term through the header. Keep the generated URL. Pass for keyword discovery if known raw stock becomes easier to find; partial for a mixed set; fail a raw-only claim if slabbed stock remains; inconclusive without a raw control. No fixed URL is supplied without known raw stock. |
| WTC-09 · [Quoted phrase](https://wtccomics.com/search?q=%22Absolute+Batman%22&options%5Bprefix%5D=last) | Compare against WTC-01, then test a hyphenated title and literal punctuation from observed inventory. Compare a two-term query with its individual terms and, if useful, an explicit OR query before drawing Boolean conclusions. Pass for a specific syntax only when controlled differences support it; partial for reflection alone; fail a semantic claim on contradictory matches; inconclusive without contrasting stock. |
| WTC-10 · [Google fallback candidate](https://www.google.com/search?q=site%3Awtccomics.com+Absolute+Batman) | Compare domain restriction and relevance with native results. Pass for a relevant on-domain result, partial for a recognized query without useful results, fail scoped restriction if off-domain organic matches persist, or inconclusive if unavailable. Do not infer stock from indexing. |

#### WTC Comics December 5 test reconciliation

The #029 plan above retains its proposed definitions. The owner supplied criteria-based outcomes and explicitly identified WTC-09C. Use the [dealer report](dealers/wtc-comics.md#december-5-owner-browser-outcomes) for listing observations and the exact replay URL.

| Proposed case | Reconciled evidence |
| --- | --- |
| WTC-01 keyword baseline | Absolute Batman returned 52 and Captain America 159, each including unrelated titles. |
| WTC-02 prefix | The partial-word `last` and `none` runs each returned 27. Exact partial input and listing equivalence remain unknown. |
| WTC-03 issue punctuation | Absolute Batman 2 returned 18, #2 returned 10, and quoted title plus quoted #2 returned four with three different issue numbers besides #2. |
| WTC-04 grading keywords | Owner evidence showed grade and grader words did not reliably enforce either criterion. No full per-query fixture was supplied. |
| WTC-05 title-free | Blank keyword search with the 9.9 facet returned zero. The catalog provided the positive title-free 9.9 route. This is distinct from the proposed title-free keyword-only probe. |
| WTC-06 structured facets | Catalog discrete grades, grader OR, tested in-stock filtering and USD price boundaries are recorded. CAD switching and replay showed price and chip limitations. |
| WTC-07 replay | Captain America with 9.8 was reproduced privately, without a supplied URL. The exact combined WTC-09C replay is separately documented. |
| WTC-08 raw keyword | Raw returned 144 including certified comics. This refutes its use as a raw-only workaround. A raw letter-grade keyword fixture was not supplied. |
| WTC-09 quoted terms | Quoted Captain America returned 19 with phrase matches in titles or descriptions. Quoted Absolute Batman #2 narrowed results and retained false positives. General Boolean behavior remains open. |
| WTC-09C actual combined test | Fresh private keyword GET with availability, CGC, grade 9.8 and maximum 200 returned #2 and #1. Execution passed, with issue #1 retained as a known false positive. |
| WTC-10 fallback | No execution evidence supplied. |

### High Grade Comics

**Prompt #027 preparation, December 3, 2026 (US Central).** The [dealer report](dealers/high-grade-comics.md) documents two forms captured in HTML. The links below are candidate GETs derived from their fields. They omit click coordinates. The owner should capture the actual result URLs from ordinary form submissions before drawing conclusions about replay or omitted keys.

For every probe, record the date, input, final public URL, redirects, visible query or rewrites, and representative matches and mismatches. Distinguish an exact series and issue from title substrings, variants, and reprints. Record actual holder and grade, advertised price and active purchase option when visible. An indexed page or catalog entry leaves current availability unknown until the dealer page supplies evidence. Empty results without known matching stock are inconclusive. Stop at any access restriction.

#### Priority milestone tests

| ID and candidate URL | Objective and owner procedure | Pass criteria and limits |
| --- | --- | --- |
| HGC-01 · [Homepage](https://www.highgradecomics.com) · [Batman GET](https://www.highgradecomics.com/search-results/?dynamic=search_results&quick_search=Batman) | Open the homepage normally and submit Batman through the native quick-search image button. Record the resulting URL and any generated `submit_search.x` and `submit_search.y` values. Inspect actual series, issues and purchase options. Save a known issue and a contrasting issue for HGC-02. | Form submission loads matching inventory or catalog entries. Inspect a listing with an active purchase option before recording it as purchasable. A title-only pass establishes keyword behavior for the observed results. |
| HGC-02 · [Batman 130 GET](https://www.highgradecomics.com/search-results/?dynamic=search_results&quick_search=Batman+130) | Add one issue number to the same native query. Try 130 only if useful as a probe, or substitute an issue seen in HGC-01. Inspect actual series and issue, and compare the neighboring issues and visible query text. | A known target survives and known neighbors drop out. Mark retained neighbors, query changes or unrelated matches as observed. One pass supports keyword narrowing for that query and leaves exact issue semantics unverified. |
| HGC-03 · [Partial-title GET](https://www.highgradecomics.com/search-results/?dynamic=search_results&quick_search=Batm) | Shorten the HGC-01 term to `Batm`, with other settings held fixed. Compare the known Batman result and any new titles. | A known series remaining establishes partial-title matching for this input. Additional results characterize breadth. An empty result with a stable positive baseline supplies evidence for this specific shortened term. |
| HGC-04 · [Title-control GET](https://www.highgradecomics.com/search-results/?dynamic=search_results&quick_search=Batman) | Paste the exact positive form-generated URL from HGC-01 or HGC-02 into a fresh private session before visiting the dealer. If it included image coordinates, compare with the same successful URL minus only those coordinates, preferably in another fresh session. The linked candidate is the coordinate-free Batman control. | A direct replay that retains the query and known matches establishes replay for that URL. A separate positive coordinate-free result supports omission only for that case. On failure, record redirects, differences and access barriers. |
| HGC-05 · [Google site-restricted candidate](https://www.google.com/search?q=Batman&sitesearch=highgradecomics.com) | Submit the same title via the homepage’s Google form. Compare the actual outgoing URL with the captured `q` and `sitesearch` values. Inspect whether organic results stay on the dealer domain. Open one relevant entry normally, if available, and compare it with native results. | Visible site restriction and relevant on-domain results support the tested fallback. Log off-domain organic results or discarded restrictions. The Google index can be stale or incomplete, and this test establishes no inventory coverage. |
| HGC-06 · [Native title-free CGC 9.9 GET](https://www.highgradecomics.com/search-results/?dynamic=search_results&quick_search=CGC+9.9) | Use the native quick search with only CGC 9.9. Check actual listing holders and grades, and record any mismatches or broadened search. Use a known CGC listing from HGC-01 as an alternate positive keyword control if no 9.9 is known. | Showing relevant inspected listings establishes title-free keyword discovery for that input. It does not prove enforcement of company or grade. Empty results without known matching stock leave effectiveness open. |

#### Optional follow-up tests

| ID and candidate URL | Objective and owner procedure | Pass criteria and limits |
| --- | --- | --- |
| HGC-07 · [Quoted-phrase probe](https://www.highgradecomics.com/search-results/?dynamic=search_results&quick_search=%22Amazing+Spider-Man%22) · [Unquoted comparison](https://www.highgradecomics.com/search-results/?dynamic=search_results&quick_search=Amazing+Spider-Man) | Use a positive multiword title from the catalog and compare the same query with and without quotes. The linked title is a candidate, not known stock. | A known target remains and known nonphrase matches change. Capture any literal quote treatment or query rewrite. This is exploratory keyword syntax, with no dedicated exact-match control. |
| HGC-08 · [Batman CGC keyword probe](https://www.highgradecomics.com/search-results/?dynamic=search_results&quick_search=Batman+CGC) | Reuse HGC-01 stock. Inspect known raw and slabbed copies, then append a grading-company term. If the control has a known slabbed copy with an advertised grade, append that grade in a separate comparison. | Known target copies remain or become easier to find. Record raw and other-grade results that still appear. Holder and numeric terms remain approximations, with no raw-only, certified-only, grade or company OR filter established. |
| HGC-09 · [Catalog](https://www.highgradecomics.com/online-catalog/) | Inspect visible controls for price or edition filters. If a relevant control exists, compare a positive baseline with a single changed control and record the actual form-generated URL. Otherwise reuse HGC-01 and record any explicitly identified foreign edition and its availability. | A controlled difference can support the newly observed control. An identifiable edition supports discovery for that listing only. Price and edition enforcement remain open without a dedicated control and a positive comparison. |
| HGC-10 · [Candidate with hidden field omitted](https://www.highgradecomics.com/search-results/?quick_search=Batman) | Run only after HGC-04 establishes a working coordinate-free URL. Compare the same query with and without `dynamic=search_results`. | Equivalent route, query and known results support omission for that query. Preserve the hidden field in candidate configuration until its broader role is established. |

#### High Grade Comics December 4 test reconciliation

The #027 quick-search plan above is historical. Bob’s Book Finder changed the priority run. The owner supplied explicit identifiers from HGC-09 onward. HGC-01–08 attribution remains open. See the [dealer evidence](dealers/high-grade-comics.md#december-4-owner-browser-results) for early observations and exact URLs.

| Actual test ID | Reconciled outcome |
| --- | --- |
| HGC-01–08 | Individual definitions and attribution were not supplied. Preserve the quick and advanced Batman baselines, issue probes, and Batman #73 holder comparisons by criteria. The run does not close the proposed quick-search replay, partial title, quoted phrase or Google tests. |
| HGC-09 | Advanced Batman #73 CGC exact 4.5 returned the $1,350 listing. |
| HGC-09A | Exact private replay returned the same listing. |
| HGC-10 | Advanced CGC minimum 4.5 retained both CGC copies. This supersedes the draft ID for hidden-field omission. |
| HGC-11 | Advanced CGC maximum 4.5 retained the boundary copy. |
| HGC-12 | CGC 4.5–5.5 retained both endpoints. |
| HGC-13 | Title-free CGC exact 9.9 executed with zero matches. |
| HGC-14 | Title-free CGC exact 9.8 returned 447 owner-confirmed matches. |
| HGC-15 | Minimum $1,350 retained both CGC copies. |
| HGC-16 | Maximum $1,350 retained CGC 4.5 and raw Pr. |
| HGC-17 | $1,350–$1,750 retained both CGC price boundaries. |
| HGC-18 | Equal $1,350 bounds returned just CGC 4.5. |
| HGC-19 | CGC 4.5–5.5 and $250–$1,350 returned just CGC 4.5. |
| HGC-20 | CBCS returned 48, with two positive CBCS examples. |
| HGC-21 | PGX returned 25, with two positive PGX examples. |
| HGC-22 | PSA ID 5 executed with zero matches. |
| HGC-23 | Title-free any-certified included multiple companies. Count and exhaustive coverage unrecorded. |
| HGC-24 | All 32 raw Batman results qualified within 4.0–5.0. |
| HGC-25 | Title Contains Spider-Man with issue 129 passed. Count unrecorded. |

The draft HGC-09 catalog probe and HGC-10 omission probe have no reported completion. The actual grade and price probes above do not establish immediate purchase availability.

### MyComicShop

**Prompt #025 preparation, December 2, 2026 (US Central).** MyComicShop is the next priority. Earlier direct requests encountered an Incapsula challenge. The archived official guidance describes issue syntax embedded in title text, grade bounds, grading company, minimum price and stock effects. The [dealer report](dealers/mycomicshop.md) owns the discovery evidence. No native results URL or wire mapping has been captured. The [documented Advanced Search form](https://www.mycomicshop.com/advancedsearch) is the only candidate URL in this plan and opens the form. Use normal browser controls to obtain any result URLs.

**Access and evidence.** Stop the affected test if the ordinary public path presents a CAPTCHA, protection challenge, login requirement, rate limit or other access restriction. Record the route and barrier and leave coverage unknown. Leave issue-notes search out of this public run. For each completed submission, record the date, exact visible input and defaults, final public URL if present, reflected criteria, and representative listings. Redact session data and private information. Record a catalog issue row separately from a copy with an active purchase option. Capture issue and series, holder or raw status, individual-copy grade, stock/purchase status, displayed price and sale type where visible. A catalog entry, waitlist action, or auction listing by itself does not establish fixed-price stock. Empty results without known matching inventory are inconclusive.

#### Essential milestone tests

| ID | Criteria and browser procedure | Expected result and evidence of success | Depends on |
| --- | --- | --- | --- |
| MCS-01 | Open the [Advanced Search form](https://www.mycomicshop.com/advancedsearch) in a normal public browser session. Read visible syntax help and option labels. Note defaults for grader, grade, publisher, date/new-release, stock, signature, pedigree, price and other visible controls. Capture the public form action and method if normally visible, or after a normal submission record the resulting route and whether the browser exposes a reproducible query. | If accessible, establishes which public controls and issue syntax can actually be examined. Record presence or absence of raw, any-certified, multi-company, maximum price and foreign-edition controls. Record the syntax literally. Leave mappings unknown where they are not visible. A barrier establishes an access-limited outcome only. | None |
| MCS-02 | Enter a series title with all other visible filters at defaults. Use a series with purchasable copies and catalog-only issues if available. Then replace only the title with a distinctive substring and resubmit. | The baseline identifies the intended series and provides known copies and stock states. The shortened title either retains the series, broadens results, or fails to find it. Capture exact inputs, actual series and editions, known adjacent issues, and at least one catalog-only and one purchasable issue where available. | MCS-01 |
| MCS-03 | Keep the baseline settings and add one issue number observed in MCS-02 using the exact syntax from the form’s help. Submit and open the issue details. | A known requested issue remains and known neighboring issues drop out. Record the actual field text, series and issue, and whether the result offers any purchasable copies. This establishes single-issue narrowing for that syntax and query. | MCS-01, MCS-02 |
| MCS-04 | With the MCS-02 title and defaults, apply only a minimum grade chosen from an observed purchasable copy. Leave maximum unset. Compare with the unrestricted baseline. | Test the dealer’s documented stock effect together with the minimum. Confirm a known at-boundary purchasable copy remains and a known below-bound copy is excluded from qualifying purchase results. Check what happens to the previously visible catalog-only issue and whether qualifying issue rows still contain mixed copies. Record both grades and stock states. | MCS-01, MCS-02 |
| MCS-05 | Reset grade fields to the MCS-02 baseline. Apply only a maximum grade chosen from an observed purchasable copy. Leave minimum unset. | Separately test the documented stock effect when only maximum is set. A known boundary copy remaining and a known above-bound copy dropping out support inclusivity and enforcement. Record the fate of the same catalog-only control where available. | MCS-02, MCS-04 |
| MCS-06 | Choose one successful, filter-rich public submission from MCS-03–05. If ordinary submission produces a safe, complete public results URL, copy it and paste it in a fresh private session before visiting the dealer. | The destination loads, retains the same effective criteria and shows known qualifying copies, subject to stock changes. Record the exact public URL, any redirects or barriers, reflected controls and representative copies. If the submission exposes no reproducible URL, leave direct replay unresolved. | Positive MCS-03, MCS-04 or MCS-05 |

#### Conditional grading and price tests

| ID | Criteria and browser procedure | Expected result and evidence of success | Depends on |
| --- | --- | --- | --- |
| MCS-07 | Hold the MCS-02 title fixed. From the unrestricted baseline, select Raw only, then Any certified if each is explicitly available. Reset between submits. | Compare purchasable raw and certified copies with known examples in the control. A holder change must be visible on the copy. If either option is absent, record the gap. A named company is evidence for that company only. | MCS-01, MCS-02 |
| MCS-08 | With other controls fixed, select CGC, then a second exposed company with known stock. If the form supports selecting both simultaneously, repeat using exactly the visible selection control. | Individual runs distinguish holder labels. A combined run supports OR only if known copies from both individual runs can appear and a known unrelated holder is excluded. Record the controls and copy labels. Skip the combined run if the control is absent. | MCS-01 plus suitable stock from MCS-02 or MCS-07 |
| MCS-09 | With CGC selected and no title or issue, submit first with grade unset. If the form permits it, repeat with equal 9.8 bounds, then equal 9.9 bounds, and finally with 9.9 minimum and 10.0 maximum. Keep other controls fixed. | The first search checks whether company-only navigation and matching are possible. At each equal bound, inspect actual slab labels and qualifying purchasable copies. Compare equal 9.9 with 9.9–10.0. A 9.9 match demonstrates the lower endpoint in that range; a known matching 10.0 is needed to demonstrate the upper endpoint. If title-free submission is rejected, record that behavior and use a known CGC title for the grade comparisons. If rare grades lack stock, keep their outcomes open. | MCS-01, MCS-08 |
| MCS-10 | Clear the company and title, leave the maximum unset, and apply a known positive minimum grade from MCS-04. Submit only if the public form accepts the combination. | Meaningful results across titles with qualifying purchasable copies support grade-only search separately from company-only search. Record any required criteria, stock effects and raw/holder mix. | MCS-01, MCS-04 |
| MCS-11 | If MCS-09 lacks a discriminating bounded range, use a title with known stock at two grades from MCS-04–05. Set the two bounds to those grades with all other settings held fixed. | Known copies at both endpoints remain and known out-of-range copies are excluded from qualifying purchase results. A retained issue row by itself does not establish that all its copies satisfy the range. | MCS-04, MCS-05 and boundary stock |
| MCS-12 | Return to the positive title baseline. Use the documented minimum price field only if visible, setting a floor at a known purchasable copy’s price. Test a maximum separately only if the form exposes one. Keep grade and stock settings fixed. | Compare actual prices of purchasable copies. A boundary copy retained and an out-of-bound copy excluded support the tested price constraint. Record the price field and sale type. A dollar symbol alone does not establish currency designation. | MCS-01, MCS-02 and suitable in-stock prices |

#### Optional coverage tests

| ID | Criteria and browser procedure | Expected result and evidence of success | Depends on |
| --- | --- | --- | --- |
| MCS-13 | Use the dealer’s documented comma-separated issue syntax with two known nonadjacent issues. Then use its visible range syntax with known endpoints and an interior issue. Keep title and other controls fixed. | For the list, both requested issues appear and a known intervening unrequested issue drops out. For the range, known interior and endpoint issues remain and a known outside issue drops out. Record the literal input and listing/stock state independently. Treat list and range as exploratory. | MCS-01–03 and contrasting issues |
| MCS-14 | Inspect the unrestricted results or a known matching title for a clearly identified foreign edition. If the public form exposes a specific edition control, change only that control and compare against the same query. | Record the edition identification and whether it is catalog-only or purchasable. Presence supports only that observed edition. A paired change with a known matching control can support the specific filter. If the form has no applicable control, leave exclusion unverified. | MCS-01–02 and an identifiable edition |

#### MyComicShop December 2 test reconciliation

The tables above preserve the proposed #025 plan. The actual owner run used different definitions for several IDs. Use the outcomes below and the [dealer report](dealers/mycomicshop.md#december-2-owner-browser-results) as the behavioral record.

| ID | Actual closeout and evidence gaps |
| --- | --- |
| MCS-01 | Earlier discovery was challenged and the later manual form was accessible. No individually labeled outcome supplied. Form screenshot review is MCS-15. |
| MCS-02 | Title and issue outcomes were supplied without IDs. No isolated full-title versus partial-title control was supplied. |
| MCS-03 | The CBCS #129 relaxation and #800 matching variants are retained by criteria. No exact attribution to this proposed single-issue test was supplied. |
| MCS-04 | The [exact minimum 8.0 query](dealers/mycomicshop.md#one-sided-80-and-minimum-price-evidence) included the boundary. The original test ID and catalog-only comparison remain unconfirmed. |
| MCS-05 | The [exact maximum 8.0 query](dealers/mycomicshop.md#one-sided-80-and-minimum-price-evidence) included the boundary and was replayed in MCS-06. The original submission’s attribution to MCS-05 and catalog-only comparison remain unconfirmed. |
| MCS-06 | Fresh private [replay of the exact maximum-grade URL](dealers/mycomicshop.md#one-sided-80-and-minimum-price-evidence) loaded immediately without CAPTCHA. |
| MCS-07 | 10 items. Criteria and inspection details unavailable. Keep this count with MCS-07. |
| MCS-08 | Exact 8.5 passed. Full settings and URL unavailable. |
| MCS-09 | Grade range passed. Bounds and URL unavailable. |
| MCS-10 | Title-free exact CGC 9.9, four pages and four genuine screenshot examples. |
| MCS-11 | Title-free CGC 9.9–10.0, five pages with both endpoint grades observed. Exhaustive exclusion unverified. |
| MCS-12 | Title-free exact CGC 10.0, all 25 items confirmed by the owner. |
| MCS-13 | The [exact $2,250 floor query](dealers/mycomicshop.md#one-sided-80-and-minimum-price-evidence) used Amazing Spider-Man #129, unrestricted grader and grade, and tested defaults. The boundary appeared and lower prices were excluded. |
| MCS-14 | CGC Amazing Spider-Man #129, 8.0–9.6, minimum $2,725 returned the four expected originals. Separate final URL unavailable. |
| MCS-15 | Previously supplied screenshots established exposed controls and documented syntax. Lists, ranges and quoted phrases were not behaviorally tested. |
| MCS-16 | Equal 1974 publication-year bounds excluded reprints. Separate final URL unavailable. |
| MCS-17 | Exact combined GET replay in a fresh private session returned all four expected listings without CAPTCHA. [Exact URL and match details](dealers/mycomicshop.md#original-issue-price-and-replay) |

The supplied holder evidence supports individual CGC and CBCS and the observed coverage of `tpg=all`. Its individual run IDs were not supplied. Raw-only, maximum price, foreign-edition filtering and arbitrary grader OR remain unverified.

### QualityComix

[Research report](dealers/qualitycomix.md) · [Extracted options](dealers/qualitycomix-options.tsv)

T02 completed the fresh-session replay check. The links below preserve the planned criteria. The outcome log records the settings known from the browser tests.

| Search | Expected visible criteria, result checks and representation | Empty-result control |
| --- | --- | --- |
| [T01](https://www.qualitycomix.com/comics/search?title=Amazing+Heroes&min_issue=192&max_issue=192&grading_company=&min_comic_grade_id=0&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0) | Exact inputs. Title and issue bounds 192–192, Grading All, no grade bounds. Expect matching title and issue across grades. | Batman, then same title with fewer criteria |
| [T02](https://www.qualitycomix.com/comics/search?title=Incredible+Hulk&min_issue=340&max_issue=340&grading_company=CGC&min_comic_grade_id=4&max_comic_grade_id=4&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0) | Exact inputs. Title and issue bounds 340–340, CGC, both grade selectors at 9.8 (ID 4). Expect CGC 9.8 only. | Batman, then same title with fewer criteria |
| [T03](https://www.qualitycomix.com/comics/search?title=Fantastic+Four&min_issue=48&max_issue=48&grading_company=Certified&min_comic_grade_id=18&max_comic_grade_id=14&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0) | Exact inputs. Title and issue bounds 48–48, Certified, 4.0–6.0 (IDs 18 and 14). Expect certified issues at and between the endpoints. | Batman, then same title with fewer criteria |
| [T04](https://www.qualitycomix.com/comics/search?title=Amazing+Spider-Man&min_issue=129&max_issue=129&grading_company=Raw+Books&min_comic_grade_id=14&max_comic_grade_id=10&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0) | Exact inputs. Title and issue bounds 129–129, Raw Books, 6.0–8.0 (IDs 14 and 10). Expect raw issues within the range. | Batman, then same title with fewer criteria |
| [T05](https://www.qualitycomix.com/comics/search?title=&min_issue=&max_issue=&grading_company=CGC&min_comic_grade_id=3&max_comic_grade_id=3&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0) | Exact inputs. CGC and both bounds 9.9 (ID 3), blank title and issue. Expect CGC 9.9 across titles if blank titles are accepted. | Batman, then relax the title-free grade bounds |
| [T06](https://www.qualitycomix.com/comics/search?title=Batman&min_issue=&max_issue=&grading_company=Raw+Books&min_comic_grade_id=18&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=100&restored=1&pending=0) | Exact inputs. Batman, Raw Books, minimum 4.0 (ID 18), maximum grade unset (0), maximum price $100. Check price and grade independently. | Batman, then same title with fewer criteria |

Expect Include Restored Yes and Include Pending No by form default. Check whether results and filter displays honor both. Grade IDs run in the opposite direction from the numeric grades in these cases. Compare displayed grades, including 4.0 and 6.0, independently of ID ordering.

#### QualityComix browser outcomes

The tests ran on November 29, 2026 (US Central). T02, T05, T06 and T07 are user-reported browser evidence supplied in the reconciliation request. T09 carries forward the browser observation reported in the prior status reconciliation. The table records the reported observations and leaves unspecified settings and final URLs open.

| Test | Observed criteria and evidence | Result |
| --- | --- | --- |
| T02 | Incredible Hulk #340, CGC, grade IDs 4–4. The native GET URL replayed in a completely new private session. All parameters were preserved. The results page reflected title, issue bounds, company and grade bounds. Zero matching books returned. | Fresh-session replay and filter recognition passed. Inventory matching inconclusive. |
| T05 | Title-free CGC 9.9, grade IDs 3–3. Four matching listings observed: Batman and Robin: Futures End #1 ($207), Invincible #60 ($7,641), Ratchet & Clank #2 ($216), and Transformers: Generation One #1 ($225). | Title-free search and exact CGC 9.9 matching verified for the observed results. |
| T06 | Batman, Raw Books, grade IDs 18–0, maximum price $100. Sixteen sampled listings met the criteria out of 44 results. | Sample-validated for raw status, minimum grade and maximum price in this query. |
| T07 | Batman, raw, 4.0–5.0. All eight returned listings were within the requested inclusive range. | Supports inclusive raw bounds for this search. General boundary behavior remains open. |
| T09 | Title and issue blank, CGC, grade IDs 4–4, restored and pending toggles reported set to exclude. The first four of 207 results were CGC 9.8. | Sample-validated for title-free equal bounds. The exclusion settings alone leave exclusion behavior unverified. |

T02 confirmed historical replay and recognition. T05 confirmed the four observed matches. The planned URLs for both use `restored=1&pending=0`. The final URLs and actual toggle values were not independently recorded. T09 reports both toggles set to exclude, with the final URL unrecorded and exclusion behavior unverified. None of these outcomes establishes behavior when `pending` is omitted.

T01, T03 and T04 remain open. The [QualityComix report](dealers/qualitycomix.md#outstanding-verification) lists the deferred capability checks.

### ComicConnect

[Research report](dealers/comicconnect.md) · [Extracted options](dealers/comicconnect-options.tsv)

Fresh session for T02 direct replay. Use a warmed session for later rows unless the general replay procedure calls for a fresh comparison.

| Search | Expected visible criteria, result checks and representation | Empty-result control |
| --- | --- | --- |
| [T01](https://www.comicconnect.com/browse/?filtertype=Comics&title=Amazing+Heroes&issue=192&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=&max_grade=&listing_type=&grader=999&button=&advanced_search_on=1) | Exact inputs. Comics category, title, issue 192, All Graders and blank grade bounds. Expect matching comics across grades. | Batman, then same title with fewer criteria |
| [T02](https://www.comicconnect.com/browse/?filtertype=Comics&title=Incredible+Hulk&issue=340&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=9.80&max_grade=9.80&listing_type=&grader=2&button=&advanced_search_on=1) | Exact inputs. Comics, title, issue 340, CGC (2), both bounds 9.80. Equal grade bounds are a diagnostic because T08 returned no results for equal bounds. | Batman, then same title with fewer criteria |
| [T03](https://www.comicconnect.com/browse/?filtertype=Comics&title=Fantastic+Four&issue=48&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=4.00&max_grade=6.00&listing_type=&grader=999&button=&advanced_search_on=1) | Partial. Comics, title, issue 48 and 4.00–6.00. All Graders (999) may include raw, so certification is unrepresented. Check whether raw appears or whether the site silently narrows the category. | Batman, then same title with fewer criteria |
| [T04](https://www.comicconnect.com/browse/?filtertype=Comics&title=Amazing+Spider-Man&issue=129&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=6.00&max_grade=8.00&listing_type=&grader=1&button=&advanced_search_on=1) | Exact inputs. Comics, title, issue 129, Raw (1), 6.00–8.00. Expect raw copies within the range. | Batman, then same title with fewer criteria |
| [T05](https://www.comicconnect.com/browse/?filtertype=Comics&title=&issue=&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=9.90&max_grade=9.90&listing_type=&grader=2&button=&advanced_search_on=1) | Exact inputs. Comics, CGC (2), both bounds 9.90, blank title and issue. Equal grade bounds are a diagnostic. T08 confirmed title-free search with other grade inputs. | Batman, then relax the title-free grade bounds |
| [T06](https://www.comicconnect.com/browse/?filtertype=Comics&title=Batman&issue=&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=4.00&max_grade=&listing_type=&grader=1&button=&advanced_search_on=1) | Partial. Comics, Batman, Raw (1), minimum 4.00, blank maximum. No price field was found. Expect raw copies at or above 4.0, possibly above $100. | Batman, then same title with fewer criteria |

Show sold is unchecked, and listing type is blank. Check applied filters and search handling for current inventory independently of the default. Ignore card-scale grade options for these comic searches.

#### ComicConnect grading investigation T08A–T08H

**Complete as of November 29, 2026 (US Central).** The manual browser findings below are recorded for the investigation as a whole.

| Check | Observed outcome |
| --- | --- |
| Title-free grade search and CGC filtering | Advanced search accepted blank title and issue. CGC filtering worked in tested searches. |
| Equal bounds | Returned no results. |
| Lower and upper boundaries | Lower appears inclusive. Upper appears exclusive for tested grades below 10.0. |
| 9.9–10.0 | Returned four genuine CGC 10.0 comics. Inclusion of genuine CGC 9.9 remains unverified. |
| Minimum-only 9.9 and 10.0 | Both returned the same 12 listings, comprising four genuine CGC 10.0 comics and eight incorrectly cataloged above 10.0. |
| Maximum-only 9.8, highest grade first | 9.6 comics appeared first, supporting an exclusive upper boundary below 10.0. |

The positive-result probes used blank title and issue and CGC (`grader=2`). Their recorded bounds were 9.9–10.0, minimum-only 9.9, and minimum-only 10.0. Final URLs and ancillary settings for individual T08 runs, including category and sold toggle, are unrecorded. The separate planned T01–T06 URLs use `filtertype=Comics`. The captured form offers All (blank), Comics, and Foreign Books.

Before accepting the advanced route, compare explicit All, Comics, and Foreign Books and omission of `filtertype` with otherwise identical inputs. Check route loading, reflected selection, and known matching inventory where available. Verify compatibility with Include foreign editions selected by default and disclose inclusion or exclusion limits. Keep the launch category undecided pending evidence.

Reliable exact-grade and inclusive-range support remains unverified. See the [proposed translation and warning](dealers/comicconnect.md#proposed-grade-translation).

### Reece’s Rare Comics

[Research report](dealers/reeces-rare-comics.md) · [Extracted options](dealers/reeces-rare-comics-options.tsv)

Fresh session for T02 direct replay. Use a warmed session for later rows unless the general replay procedure calls for a fresh comparison.

| Search | Expected visible criteria, result checks and representation | Empty-result control |
| --- | --- | --- |
| [T01](https://reececomics.com/search?title=Amazing+Heroes&issue_number=192&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=) | Exact inputs. Title, issue 192, grade bounds blank and no grading-company checkboxes. Expect matching title and issue across grades. | Batman, then same title with fewer criteria |
| [T02](https://reececomics.com/search?title=Incredible+Hulk&issue_number=340&publisher=&signature_series=0&page_quality=&condition_min=9.8&condition_max=9.8&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC) | Exact inputs. Title, issue 340, CGC checked and both bounds 9.8. Expect CGC 9.8 only. | Batman, then same title with fewer criteria |
| [T03](https://reececomics.com/search?title=Fantastic+Four&issue_number=48&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=6.0&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC&grading_company%5B%5D=CBCS&grading_company%5B%5D=PSA) | Partial. Title, issue 48, 4.0–6.0 and CGC, CBCS and PSA checked. Expect a subset of certified companies if the checkboxes combine with OR semantics. Other is excluded because its scope is unknown. | Batman, then same title with fewer criteria |
| [T04](https://reececomics.com/search?title=Amazing+Spider-Man&issue_number=129&publisher=&signature_series=0&page_quality=&condition_min=6.0&condition_max=8.0&price_min=&price_max=&since=&pedigree=) | Partial. Title, issue 129 and 6.0–8.0. Raw is unrepresented because there is no evidenced raw value. Expect a range potentially including graded copies. | Batman, then same title with fewer criteria |
| [T05](https://reececomics.com/search?title=&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=9.9&condition_max=9.9&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC) | Exact inputs. CGC checked, both bounds 9.9 and blank title and issue. Expect CGC 9.9 across titles if blank titles are accepted. | Batman, then relax the title-free grade bounds |
| [T06](https://reececomics.com/search?title=Batman&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=&price_min=&price_max=100&since=&pedigree=) | Partial. Batman, minimum 4.0 and maximum price $100. Raw is unrepresented. Expect copies meeting the grade and price limits, potentially including certified copies. | Batman, then same title with fewer criteria |

Signature Series defaults to regular and Signature Series together. The repeated array keys in T03 represent three observed checkbox values. Verify how multiple selections combine before treating that link as a company subset.

#### Reece’s Rare Comics browser outcomes

Observations reported November 29–30, 2026 (US Central). See the [dealer report](dealers/reeces-rare-comics.md#manual-browser-findings) for the counts, reconciliations and inspected listings. Priority behavioral validation is complete.

| Case | Outcome |
| --- | --- |
| T02 | Direct GET replay loaded. The reopened form reflected title, issue and both grade bounds. The CGC checkbox appeared unchecked despite the URL parameter. Zero results leave inventory matching inconclusive. Fresh private-session conditions were unspecified. |
| T01 title/issue control | Action Comics #520 returned two visually verified 9.8 listings (CBCS and CGC, $150 each) with company, grade and price unrestricted. The [same query replayed successfully in a fresh private session](https://reececomics.com/search?title=Action+Comics&issue_number=520&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=) on November 30 and returned both expected listings. The planned Amazing Heroes #192 query remains open. |
| T03 company combination control | Title-free exact 9.8 counts support OR semantics for CGC and CBCS. The planned three-company issue/range query and any-certified support remain open. |
| T05 title-free grade controls | Equal 9.8 bounds and the 9.9–10.0 range have positive evidence. Both high-grade listings were CGC 9.9 Signature Series. The exact 9.9 query remains open. |
| One-sided grade controls | Title-free CGC minimum-only and maximum-only 9.8 counts support inclusive bounds. The planned one-sided Batman T06 query remains open. |
| Maximum-price control | Action Comics, CGC 9.8, maximum $100. All ten inspected listings met the cap, including two at $100. Three previously observed higher-priced issues were excluded. |
| Price-range control | Same search at $90–$100 returned nine results, consistent with excluding the $75 listing. Count evidence only. |
| T06 Batman range controls | Batman 4.0–5.0, unrestricted grading company, returned 84 with a $100 cap. Six inspected listings met the bounds and cap. Removing the cap returned 89 and exposed five higher-priced listings, including raw and CGC. |

T04 remains open. The Batman controls used both grade bounds and leave the planned T06 query distinct. The [adapter guidance](dealers/reeces-rare-comics.md#adapter-implementation-guidance) records the raw-only limitation and warning.

### Superworld Comics

[Research report](dealers/superworld-comics.md) · [Extracted options](dealers/superworld-comics-options.tsv)

Fresh session for T04 direct replay. Use a warmed session for later rows unless the general replay procedure calls for a fresh comparison.

| Search | Expected visible criteria, result checks and representation | Empty-result control |
| --- | --- | --- |
| [T01](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=Amazing+Heroes&issue_numbers=192&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=0&min_grade_index=0&max_grade_index=0&submit=Search) | Exact inputs. Title contains Amazing Heroes and issue list contains 192, no grade or grader preference. Expect matching title and issue across grades. | Batman, then same title with fewer criteria |
| [T02](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=Incredible+Hulk&issue_numbers=340&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=2&min_grade_index=9.8&max_grade_index=9.8&submit=Search) | Exact inputs. Title contains Incredible Hulk, issue 340, CGC (2) and both grade bounds 9.8. Expect CGC 9.8 only. | Batman, then same title with fewer criteria |
| [T03](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=Fantastic+Four&issue_numbers=48&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=0&min_grade_index=4&max_grade_index=6&submit=Search) | Partial. Title contains Fantastic Four, issue 48, grades 4–6 and grader No Preference (0). A single grader field has no any-certified option. Raw results may appear. | Batman, then same title with fewer criteria |
| [T04](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=Amazing+Spider-Man&issue_numbers=129&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=1&min_grade_index=6&max_grade_index=8&submit=Search) | Exact inputs. Title contains Amazing Spider-Man, issue 129, No Third-Party Grading (1), grades 6–8. Expect raw copies in range if that option means raw only. | Batman, then same title with fewer criteria |
| [T05](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=2&min_grade_index=9.9&max_grade_index=9.9&submit=Search) | Exact inputs. CGC (2) and both bounds 9.9. Title and issue blank. The captured client validation permits a non-title criterion. Expect CGC 9.9 across titles if the server accepts it. | Batman, then relax the title-free grade bounds |
| [T06](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=Batman&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=1&min_grade_index=4&max_grade_index=0&submit=Search) | Partial. Title contains Batman, No Third-Party Grading (1), minimum 4 and maximum unset (0). No price control. Expect raw copies at or above 4.0, possibly above $100. | Batman, then same title with fewer criteria |

Title Contains is a substring criterion. Verify actual series in the results. Compare the form submit with direct replay if client validation affects behavior. A directly pasted GET does not exercise the form’s inline validator.

#### Superworld December 1 test reconciliation

The #023 proposal defined SWC-01–14. The #024 closeout supplied criteria and outcomes, plus explicit IDs for SWC-23 and SWC-24. The repository has no intervening run sheet for SWC-15–22. The table matches proposed probes by criteria and flags changes. Full observed results are in the [dealer report](dealers/superworld-comics.md#december-1-browser-outcomes).

| Proposed or confirmed ID | Definition and reconciliation |
| --- | --- |
| SWC-01 | Unrestricted Batman baseline returned 152. Fresh replay and title mode were not independently specified for this baseline. |
| SWC-02 | Batman single issue. The actual probe used #67 rather than proposed #130 and returned one matching listing. |
| SWC-03 | Batman issue list. Three matches were #67, #72 and #78. The submitted literal was not supplied. |
| SWC-04 | Batman issue range. Six matches were reported. Bounds and URL were not supplied. This is distinct from the nine-result SWC-24 replay. |
| SWC-05 | Blank text-key omission. No outcome supplied. |
| SWC-06 | Submit-key omission. No outcome supplied. |
| SWC-07 | Raw Batman. All 150 results were confirmed raw. |
| SWC-08 | Title-free CGC without grade bounds. 124 results. |
| SWC-09 | CBCS. Six listings, all CBCS. The actual title setting and URL were not supplied. |
| SWC-10 | Proposed CGC maximum 9.8. The supplied maximum-only evidence uses 4.0: all 28 qualified, including all seven exact 4.0 matches. |
| SWC-11 | Proposed CGC 9.6–9.8 range. The 29-result range lacks its actual bounds and ID, so it cannot be attributed to this definition. The separately identified CGC 9.9–10.0 test returned one 9.9 listing. |
| SWC-12 | Proposed CGC exact 9.8 matches the reported four listings by criteria. The closeout also reports seven exact 4.0 matches and one exact 9.9 match without explicit IDs. |
| SWC-13 | Proposed CGC minimum 9.8. The supplied minimum-only evidence uses 4.0 and records 99 results. |
| SWC-14 | Omit unset maximum. No outcome supplied. |
| SWC-15–22 | Definitions and individual attribution were not supplied. Preserve the extra reported grade, raw and grader probes by criteria in the dealer report. |
| SWC-23 | Confirmed PSA exact 9.6. Returned the same expected Spawn #1 observed in the PSA selector probe. |
| SWC-24 | Confirmed [fresh private GET replay](dealers/superworld-comics.md#swc-24-fresh-private-session-replay). All nine listings matched the Batman prefix, issue range 66–120, raw holder and grades 4.0–5.0. The exact URL retained default and blank keys. |

### Dale Roberts Comics

[Research report](dealers/dale-roberts-comics.md) · [Extracted options](dealers/dale-roberts-comics-options.tsv)

Historical T01–T06 candidates are retained below. Prompt #021 started with an advanced title-only fresh-session probe. See the separate outcomes for the completed DRC run.

| Search | Expected visible criteria, result checks and representation | Empty-result control |
| --- | --- | --- |
| [T01](https://www.dalerobertscomics.com/advanced-search?q=Amazing+Heroes+%23192&title=&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | Approximate. Simple Search receives Amazing Heroes #192, with title and grade controls blank. Check whether it resolves the issue or merely matches the text. | Batman, then same title with fewer criteria |
| [T02](https://www.dalerobertscomics.com/advanced-search?q=Incredible+Hulk+%23340&title=&publisher=&age=&label=cgc&condition=9.8&condition_max=9.8&pedigree=&price=&price_max=&genre=) | Approximate issue. Simple Search receives Incredible Hulk #340, Label CGC Only and both grade bounds 9.8. Verify that the issue text and advanced controls apply together. | Batman, then same title with fewer criteria |
| [T03](https://www.dalerobertscomics.com/advanced-search?q=Fantastic+Four+%2348&title=&publisher=&age=&label=cgc_cbcs&condition=4.0&condition_max=6.0&pedigree=&price=&price_max=&genre=) | Partial. Simple Search receives Fantastic Four #48, Label CGC & CBCS Only and both bounds 4.0–6.0. Issue is approximate and certified companies are limited to CGC and CBCS. | Batman, then same title with fewer criteria |
| [T04](https://www.dalerobertscomics.com/advanced-search?q=Amazing+Spider-Man+%23129&title=&publisher=&age=&label=raw&condition=6.0&condition_max=8.0&pedigree=&price=&price_max=&genre=) | Approximate issue. Simple Search receives Amazing Spider-Man #129, Label Unslabbed Only and 6.0–8.0. Expect raw copies in range if the combined keyword and filter path works. | Batman, then same title with fewer criteria |
| [T05](https://www.dalerobertscomics.com/advanced-search?q=&title=&publisher=&age=&label=cgc&condition=9.9&condition_max=9.9&pedigree=&price=&price_max=&genre=) | Exact inputs. Label CGC Only and both bounds 9.9, with keyword and title blank. Expect CGC 9.9 across titles if the server honours filter-only requests. | Batman, then relax the title-free grade bounds |
| [T06](https://www.dalerobertscomics.com/advanced-search?q=&title=Batman&publisher=&age=&label=raw&condition=4.0&condition_max=&pedigree=&price=&price_max=100&genre=) | Exact inputs. Title Batman, Label Unslabbed Only, minimum 4.0 and maximum price $100. Grade maximum blank. Expect raw books at grade 4.0 or better and $100 or less. | Batman, then same title with fewer criteria |

For issue cases use the evidenced Simple Search field with a literal # before the issue as a candidate keyword query. The syntax and interaction with advanced fields are unverified. If this branch returns unexpected results, submit the same filters manually and compare with title-only input.

#### Dale Roberts December 1 outcomes

Priority behavioral validation is complete for the owner-reported DRC-01–DRC-16 run. Native searches returned matching inventory, including Batman #130 via keywords. Title-free, holder and inclusive grade behavior were observed. Expand series rows when inspecting advanced results. The [dealer report](dealers/dale-roberts-comics.md#december-1-browser-outcomes) owns the detailed findings and remaining checks.

| Final run ID | Outcome |
| --- | --- |
| DRC-14 | Maximum $99.99 revisit confirmed inclusivity for the three displayed raw Batman 4.0–5.0 matches. Supersedes the provisional result. |
| DRC-15 | Minimum $129.99 included the floor among six displayed matches. |
| DRC-16 | $129.99–$149.99 included both boundaries among four displayed matches. The [fresh private-session replay](dealers/dale-roberts-comics.md#fresh-private-session-drc-16-replay) retained all filters and reproduced all four matches with unused blank keys omitted for this URL. |

The final IDs above take precedence over the draft #021 URL labels. The closeout supplies summarized findings for the earlier cases without a per-ID attribution or final URLs. See the [final price evidence](dealers/dale-roberts-comics.md#final-price-tests).

### HipComic

December 5 preparation only. **Start with HC-01.** Open links in an ordinary signed-out browser, inspect only, and stop if public access is restricted. For each comparison capture the full URL, selected controls, time, result count or visible pagination, and representative listing links with actual series/issue, grade/holder, format, availability and displayed amount as relevant. Record promoted cards separately and report leaks, unclear labels, redirects and access challenges. Inventory and bids can change. An empty or blocked result leaves positive behavior inconclusive.

| ID and priority | Owner action and exact starting link | Expected observation and evidence for a scoped pass |
| --- | --- | --- |
| HC-01 · essential · baseline | Open observed [marketplace search](https://www.hipcomic.com/search) signed out, with no keyword or optional facets. Open one promising fixed-price listing and one live auction in new tabs without clicking purchasing controls. Record Comic Books and International in the category list. | Public results and readable detail pages with listing IDs and visible status establish positive inventory controls. Save one mixed-inventory title, an exact issue, holder and grade examples, and a stable fixed asking price. Sponsored results and access failures should be reported separately. |
| HC-02 · essential · title and issue | Open observed [Superman keyword search](https://www.hipcomic.com/search?keywords=Superman), or submit the HC-01 positive title through the search box. Append a known issue to the same keyword in the UI. Copy both resulting URLs. | The known issue remains and the comparison shows whether other issues disappear or leak. Check series/volume, variants, lots and reprints. Record whether the UI exposes an independent issue field. Scope any narrowing to keyword behavior. |
| HC-03 · essential · holder and companies | Use the same HC-02 title with mixed positive controls. Apply CGC and CBCS separately, then attempt both together via the UI. Compare with Uncertified. Observed title-free references are [CGC](https://www.hipcomic.com/search?details_certification=cgc), [CBCS](https://www.hipcomic.com/search?details_certification=cbcs) and [Uncertified](https://www.hipcomic.com/search?details_certification=uncertified). | Save each URL and retained selections. Matching slabs from both companies with out-of-set holders excluded support OR, while a replaced facet means no OR evidence. Compare Uncertified against physical holder and any Not Specified rows. Record any any-certified control if present. |
| HC-04 · essential · grade facets | In the same positive title or grader baseline pick two neighboring visible numeric grades with known listings at both ends. Apply one, then attempt both. Use a raw numeric/traditional label if a positive raw control is available. Observed single-facet example is [9.8 NM/MT](https://www.hipcomic.com/search?details_grade=9-8-nm-mt). | A single facet retains matching grades and excludes the other. A two-grade selection retains both boundary controls and excludes an outside grade. Capture values and whether the UI adds or replaces. Min-only and max-only are conditional on actual controls or a verified complete OR mapping. |
| HC-05 · essential · title-free high grades | Open observed [9.9 MT](https://www.hipcomic.com/search?details_grade=9-9-mt) and add CGC through the UI with keyword empty. If 10.0 is exposed, compare 9.9 + 10.0, with exact 10.0 only if it adds positive evidence. | Both filters remain and detail pages confirm CGC and numeric grade. Record any missing 10.0 facet, mislabeled listings or outside grades. Zero 10.0 results cannot establish positive 10.0 behavior. |
| HC-06 · essential for price · price boundaries | Open observed [Buy It Now](https://www.hipcomic.com/search?listing_type=product). Narrow to a stable positive listing using prior controls. Submit Max at its shown asking price, Min at the same price, then both fields using known distinct boundaries if available. Equal bounds are conditional on retaining a stable exact-price control. The observed [price bucket](https://www.hipcomic.com/search?price_max=10&price_min=0) is a route reference. | Capture separate URLs, listing currency evidence, amount at and just outside each tested boundary, and shipping separately. Test auctions only if in scope and a stable, clearly labeled amount can distinguish current, starting or next bid. An ambiguous auction basis remains open. |
| HC-07 · essential · format and availability | Compare observed [Buy It Now](https://www.hipcomic.com/search?listing_type=product), [Auction](https://www.hipcomic.com/search?listing_type=auction) and the HC-01 baseline. If useful, check observed [Offers Accepted](https://www.hipcomic.com/search?show_only=make_offer). Open representative detail links and look for any explicit sold/ended/active controls. | Record actual actions and states plus any auction-with-Buy-It-Now overlap. A known mismatched listing is a negative control. Report separate availability controls only if visible, with the exact URL and a positive comparison. |
| HC-08 · essential · combined | From the best HC-02 positive query, add grader, grade, format and price through the UI where earlier tests support them. Inspect the URL and chips after each change. Add an availability criterion only if discovered. | One known listing satisfies all chosen criteria and known mismatches drop out. Report cleared/replaced controls and sponsored exceptions. Save the strongest complete positive URL for replay. |
| HC-09 · essential · fresh replay | Paste the exact HC-08 URL into a new private session without first opening HipComic or signing in. If HC-08 cannot produce a positive combination, replay the strongest earlier positive URL and report the reduced scope. | Result criteria and controls survive navigation. Confirm a positive listing when still active, and record redirects, lost filters or challenges. This establishes only the exact replayed URL. |
| HC-10 · conditional / deferred | If useful, compare the default baseline with observed [International](https://www.hipcomic.com/category/international/104?category_id=104) and a known foreign-edition listing. Also consider quoted or broader issue syntax, PGX/PSA, nonnumeric grades, lots, currency switching, parameter omission and seller tags only when needed for a concrete candidate. | Capture an actual edition indicator and whether the same item survives unrestricted search. Seller country and shipping do not establish publication origin. Treat each additional comparison as scoped to its observed controls and positive inventory. |

### HipComic December 5 test reconciliation

The #041 plan above retains its original IDs. The #042 owner run below uses the IDs as reported. See the [exact URLs and observations](dealers/hipcomic.md#december-5-owner-behavioral-outcomes).

| Executed ID | Original plan coverage | Outcome |
| --- | --- | --- |
| HC-01 | HC-01 baseline | Signed-out marketplace and Batman baseline observed. Detail inspection deferred. Format counts exceed the overall displayed count by 41. |
| HC-02 | HC-02 title and issue | Unquoted 52, quoted 15. Quotes improved precision for Batman #181 and retained reprints. |
| HC-03 | HC-03 holder and graders | CGC, CBCS and Uncertified scoped samples. Repeated CGC/CBCS produced the sum of the two individual counts. Combined chips and item checks deferred. |
| HC-04 | HC-04 grade facets | Exact 9.8 and selected grade OR confirmed. Wrong 9.6 slug invalidated the repeated-key experiment. Native comma lists confirmed. One-sided vocabulary and raw comparison remain open. |
| HC-05 | HC-05 title-free | Exact CGC 9.9 returned 64. Positive 10.0 and the full high-grade interval remain open. |
| HC-06 | Planned HC-07 format subset | Buy It Now and Auction counts reconcile with the CGC Batman baseline. Independent availability remains open. |
| HC-07 | Planned HC-06 price and HC-08 combined request | Inclusive fixed-price tests included equal and unequal bounds. HC-08 confirmed all criteria on the combined URL. Auction price behavior remains open. |
| HC-08 | Planned HC-09 private replay and HC-08 combined criteria | Exact HC-07 combined GET passed in a fresh private session. No separate replay count supplied. |

The owner run supplied no separate executed HC-09 or HC-10. Original HC-09's objective was met by executed HC-08. Original HC-10 remains deferred.

### Shortboxed

December 5 preparation. Native browser search viability remains open. Run SB-01 first and stop the native sequence if ordinary guest access is blocked, app-only, or limited to historical results. Report browser/device, destination URL, visible controls and the specific blocker. Treat failed access or a stale listing as unknown inventory coverage.

| ID | Objective and starting URL | Manual steps and evidence |
| --- | --- | --- |
| SB-01 · viability | Check signed-out desktop and mobile browser access from the [directory homepage](https://www.shortboxed.com/). The [bare-domain entry](https://shortboxed.com/) was separately observed in public extracts. | Open the homepage in a clean private desktop browser and on iPhone Safari. Follow any visible Buy, Marketplace, Browse or Search navigation. If there is a public search, choose a title with visible active inventory and submit only the title. Open one freshly found result. Record the final homepage, marketplace, title-query and detail URLs, listing title/issue, price, live status, and any app, login or challenge boundary. A public search returning a live, readable listing establishes a positive baseline. A marketing page, history, or an app handoff leaves native viability unconfirmed. |
| SB-02 · contingent | Replay the exact title-query URL captured in SB-01. No search URL was established during discovery. | Paste the captured URL in a separate private session with no prior dealer visit. Record final URL, retained title and controls, and an active match. If the URL lacks the search or needs prior session state, stop extensive filter testing and report the limitation. A different available listing can still support replay if the criteria are retained. |
| SB-03 · optional fallback | Check an indexed detail route and external keyword usefulness. Observed examples are a [raw product reference](https://shortboxed.com/product/UHJvZHVjdDo4ZTdhZTMwYi1mM2VmLTQ1YmItODI2MC1mYTdmODI1MGM0MzU%3D) and an [auction lot reference](https://shortboxed.com/auction-lot/QXVjdGlvbkxvdDo4NjlmOGJhOS0zNWNjLTQwNzYtYjEzZC1iZDg0OTNjYTdmMjY%3D). | If native search is unavailable, try an ordinary provider query using `site:shortboxed.com` plus a comic title and issue. Compare against the configured `site:www.shortboxed.com` scope if useful. Open a relevant result. Save the query, destination and whether the browser showed a usable listing, ended lot, app handoff, sign-in or error. Indexed examples may be stale. |

If SB-01 and SB-02 pass, use the captured title and issue as a positive control and inventory outside each chosen filter as a negative control. Capture actual control labels and complete UI-generated URLs before designing further tests. The follow-up order is title/issue, certification, exact and complementary grade bounds, title-free high grades, price boundaries with explicit currency and format, then one combined private replay. Defer multi-company OR, foreign editions, auction price basis and omission comparisons until the matching controls are established.

### Shortboxed December 5 reconciliation

SB-01A established manual browser access and positive Batman inventory. SB-01B captured filter labels. SB-01C observed scoped combined manual filtering. Both search operations retained the base [marketplace URL](https://www.shortboxed.com/shop). See the [owner outcomes](dealers/shortboxed.md#december-5-owner-browser-outcomes). The original #043 plan remains above for provenance.

| Executed ID | Closeout outcome |
| --- | --- |
| SB-01 | Groups SB-01A–C. Manual marketplace keyword and combined filtering worked in the owner session. Individual bounds remain open. |
| SB-02 | Exact base `/shop` opened in a clean private session and showed the full marketplace. Batman criteria did not carry over. |
| SB-03 | The owner opened the exact Ms. Marvel #18 listing URL. Listing-specific guest visibility and commercial details remain unconfirmed. |
| SB-04 | Owner found the tested Google product-path keyword query of limited practical use. Other queries remain untested. |

[Exact closeout URLs and evidence limits](dealers/shortboxed.md#december-5-priority-research-closeout). iPhone behavior and criteria-preserving replay remain deferred. The earlier planned SB-03 combined fallback check is split across executed SB-03 and SB-04.

## Targeted controls and follow-ups

### Route and one-sided grade controls

The Batman title-only probes retain dealer form defaults. Run one only when the prioritized link is empty, loses filters, or needs a baseline.

| Dealer | Positive-control candidate | One-sided grade check |
| --- | --- | --- |
| QualityComix | [Batman, all grades](https://www.qualitycomix.com/comics/search?title=Batman&min_issue=&max_issue=&grading_company=&min_comic_grade_id=0&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0) | [Batman, maximum 6.0 only](https://www.qualitycomix.com/comics/search?title=Batman&min_issue=&max_issue=&grading_company=&min_comic_grade_id=0&max_comic_grade_id=14&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0). Compare with T06 for the minimum-only path. |
| ComicConnect | [Batman, all grades](https://www.comicconnect.com/browse/?filtertype=Comics&title=Batman&issue=&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=&max_grade=&listing_type=&grader=999&button=&advanced_search_on=1) | [Batman, maximum 6.0 only](https://www.comicconnect.com/browse/?filtertype=Comics&title=Batman&issue=&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=&max_grade=6.00&listing_type=&grader=999&button=&advanced_search_on=1). Compare with T06 for the minimum-only path. |
| Reece’s Rare Comics | [Batman, all grades](https://reececomics.com/search?title=Batman&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=&price_min=&price_max=&since=&pedigree=) | [Batman, maximum 6.0 only](https://reececomics.com/search?title=Batman&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=&condition_max=6.0&price_min=&price_max=&since=&pedigree=). Compare with T06 for the minimum-only path. |
| Superworld Comics | [Batman, all grades](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=Batman&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=0&min_grade_index=0&max_grade_index=0&submit=Search) | [Batman, maximum 6.0 only](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=Batman&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=0&min_grade_index=0&max_grade_index=6&submit=Search). Compare with T06 for the minimum-only path. |
| Dale Roberts Comics | [Batman, all grades](https://www.dalerobertscomics.com/advanced-search?q=&title=Batman&publisher=&age=&label=&condition=&condition_max=&pedigree=&price=&price_max=&genre=) | [Batman, maximum 6.0 only](https://www.dalerobertscomics.com/advanced-search?q=&title=Batman&publisher=&age=&label=&condition=&condition_max=6.0&pedigree=&price=&price_max=&genre=). Compare with T06 for the minimum-only path. |

### QualityComix restoration, pending and replay

- Compare the recorded pending settings with `pending` omitted in a fresh session while holding the other parameters fixed. Record the exact tested URLs, reflected toggles and matching inventory where available. Confirm and disclose behavior on omission before accepting the method. Keep the optional `pending=0` restriction out of the default launch. Historical T02, T05 and T09 evidence does not validate a new omission query.

- Compare [T06 with the recorded restored default Yes](https://www.qualitycomix.com/comics/search?title=Batman&min_issue=&max_issue=&grading_company=Raw+Books&min_comic_grade_id=18&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=100&restored=1&pending=0) with [the same search with Include Restored No](https://www.qualitycomix.com/comics/search?title=Batman&min_issue=&max_issue=&grading_company=Raw+Books&min_comic_grade_id=18&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=100&restored=0&pending=0). Keep Pending No and other fields fixed. Look for the reflected switch and any visibly restored example excluded by No. Identical samples without a restored example are inconclusive. If needed, repeat the comparison with a broader title-only search.
- If deciding whether the adapter may omit the parameter, test [the same URL with restored omitted](https://www.qualitycomix.com/comics/search?title=Batman&min_issue=&max_issue=&grading_company=Raw+Books&min_comic_grade_id=18&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=100&pending=0) in a fresh session. Omission is a targeted hypothesis and differs from a normal form submission. Compare its visible state and restored examples with the explicit Yes and No runs.
- For every dealer, use the first prioritized URL as the session-independent replay probe. A separate replay link would duplicate that check.

## Smallest practical starting set

The QualityComix, Reece’s Rare Comics and Dale Roberts Comics starting probes are retained for reference with their outcomes recorded above.

Start with these probes, with the first link per dealer opened fresh. Add controls only for ambiguous results. This set screens the core parameter paths. Use the full matrix to close remaining criteria before marking capabilities verified.

| Dealer | Starting probes | Why |
| --- | --- | --- |
| QualityComix | [T02](https://www.qualitycomix.com/comics/search?title=Incredible+Hulk&min_issue=340&max_issue=340&grading_company=CGC&min_comic_grade_id=4&max_comic_grade_id=4&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0), [T05](https://www.qualitycomix.com/comics/search?title=&min_issue=&max_issue=&grading_company=CGC&min_comic_grade_id=3&max_comic_grade_id=3&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=0), [T06](https://www.qualitycomix.com/comics/search?title=Batman&min_issue=&max_issue=&grading_company=Raw+Books&min_comic_grade_id=18&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=100&restored=1&pending=0) | Replay and filter recognition passed for T02. T05 verified observed exact matches and T06 was sample-validated. The T06 restoration comparison remains open. |
| ComicConnect | [T02](https://www.comicconnect.com/browse/?filtertype=Comics&title=Incredible+Hulk&issue=340&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=9.80&max_grade=9.80&listing_type=&grader=2&button=&advanced_search_on=1), [T04](https://www.comicconnect.com/browse/?filtertype=Comics&title=Amazing+Spider-Man&issue=129&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=6.00&max_grade=8.00&listing_type=&grader=1&button=&advanced_search_on=1) | Issue with CGC and equal bounds, then raw and unequal bounds. |
| Reece’s Rare Comics | [T02](https://reececomics.com/search?title=Incredible+Hulk&issue_number=340&publisher=&signature_series=0&page_quality=&condition_min=9.8&condition_max=9.8&price_min=&price_max=&since=&pedigree=&grading_company%5B%5D=CGC), [T06](https://reececomics.com/search?title=Batman&issue_number=&publisher=&signature_series=0&page_quality=&condition_min=4.0&condition_max=&price_min=&price_max=100&since=&pedigree=) | Unrestricted-grader Action Comics #520 fresh replay passed. T02 loaded with a grader display discrepancy and inconclusive inventory matching. The planned T06 query remains open. Batman range controls are recorded above. |
| Superworld Comics | [T04](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=Amazing+Spider-Man&issue_numbers=129&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=1&min_grade_index=6&max_grade_index=8&submit=Search), [T05](https://www.superworldcomics.com/book-results/?title_starts_with=&title_contains=&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=2&min_grade_index=9.9&max_grade_index=9.9&submit=Search) | Historical candidates. See the [completed December 1 run](#superworld-december-1-test-reconciliation). |
| Dale Roberts Comics | [T02](https://www.dalerobertscomics.com/advanced-search?q=Incredible+Hulk+%23340&title=&publisher=&age=&label=cgc&condition=9.8&condition_max=9.8&pedigree=&price=&price_max=&genre=), [T06](https://www.dalerobertscomics.com/advanced-search?q=&title=Batman&publisher=&age=&label=raw&condition=4.0&condition_max=&pedigree=&price=&price_max=100&genre=) | Historical issue-keyword and raw-price candidates. The completed DRC run is recorded above. |

## Archived plans

### Gray Skull Hobbies

**Archived by owner decision in #032.** The #031 plan below is historical and unexecuted. No further owner browser testing is required. [Scope decision](../DECISIONS.md#active-dealer-scope)

**Original preparation.** Start with a positive listing confirmed in the owner’s browser. Keep the product URL, actual title/volume/issue, variant, holder and grade, displayed currency, purchase state and presale wording. For all comparisons record the exact final URL, active controls and positive and contrasting results. Stop at any access challenge. Empty results without a known matching listing are inconclusive.

| ID and public URL | Procedure and expected observation | Evidence required and limits |
| --- | --- | --- |
| GSH-01 · [In-house catalog](https://www.grayskullhobbies.com/collections/entire-in-house-catalog) · [Batman keyword candidate](https://www.grayskullhobbies.com/search?q=Batman&options%5Bprefix%5D=last) | Choose a known purchasable in-stock comic and, if available, a contrasting sold-out item. Search the known title through the header. Use Batman only if it supplies useful controls. | Pass for the observed query if the known item returns. Record whether it is a product result and actively purchasable. Save the actual form-generated URL. |
| GSH-02 · [Quoted title and issue syntax candidate](https://www.grayskullhobbies.com/search?q=%22Absolute+Batman%22+%22%231%22&options%5Bprefix%5D=last) | Use a known series and issue from GSH-01. Compare title alone, adding the issue, and quoting the same terms only when the first comparison leaves ambiguity. The linked values are an encoding example. | Known issue remains and known neighbors are excluded to support narrowing. Record false positives, similarly named volumes and variants. A pass still establishes scoped keyword behavior. |
| GSH-03 · [CGC In Stock](https://www.grayskullhobbies.com/collections/cgc-in-stock) · [CGC Presales](https://www.grayskullhobbies.com/collections/cgc-presales) | Compare known stocked and presale products across collections. On one collection with positive controls, apply In stock alone and record the exact generated URL. Reset before checking Out of stock if needed. | Known stocked product stays and known sold-out product drops out. Inspect product state and expected release. A presale with an active order option is a separate state. |
| GSH-04 · [Catalog filters](https://www.grayskullhobbies.com/collections/entire-in-house-catalog) | Where visible, select CGC and 9.8 individually, then together. Capture exact keys, encoded values, repeated keys if generated, active chips and known listings with both or only one tag. Check whether the same controls exist on GSH-01 search results. | Evidence requires known intersection or union comparisons with actual holder and grade. Match all is a visible hint. Tag agreement does not establish coverage of all CGC copies, exact grade, or multi-company OR. Record alias labels if present; skip unsupported combinations. |
| GSH-05 · [Title-free CGC 9.8 keyword candidate](https://www.grayskullhobbies.com/search?q=CGC+9.8&options%5Bprefix%5D=last) | Use a verified positive holder and grade from earlier results. Compare a title-free keyword run with the title-free collection result and inspect actual products. | A known match supports title-free discovery in the observed route. Mixed holders and grades remain keyword false positives. |
| GSH-06 · Replay the exact positive URLs from GSH-02 and GSH-04 | In separate fresh private sessions, paste one positive combined keyword URL and one positive combined collection-facet URL, if available, before visiting the site. Keep the observed defaults intact. | Pass per URL if route, criteria, visible filter state and known matches survive. Note redirect, session or market changes. A load alone cannot confirm matching. |

**Conditional follow-up.** **GSH-07** compares the same proven partial last-word query with the captured `last` value and documented platform `none`, only if distinguishing product and nonproduct matches would inform launch behavior. **GSH-08** inspects live price, market or edition controls and captures form-generated URLs if found. For a price boundary, choose an observed price and compare listings on both sides in one market. Record edition-specific evidence only for known editions. **GSH-09** can compare the [site-restricted fallback](https://www.google.com/search?q=site%3Awww.grayskullhobbies.com+Batman) with GSH-01. Relevant on-domain results support a scoped fallback, while availability requires dealer evidence.

### Harley Yee Rare Comics

**Archived by owner decision.** No further owner testing is required while deferred. HY-01 was attempted by the owner without confirming a positive inventory control. HY-02–08 have no recorded execution. The original #033 plan follows.

**Prompt #033 preparation.** Record the exact public URL and input, visible controls, listing series/volume and issue, holder and grade, displayed price/currency, and purchase or inquiry state. Compare a small number of known matches. Stop on access restrictions. Empty results without a known indexed product leave matching inconclusive.

| ID and public URL | Procedure and expectation | Evidence required and limits |
| --- | --- | --- |
| HY-01 · [Purchase Comics](https://harleyyeerarecomics.com/103-2/) · [All DC Titles](https://harleyyeerarecomics.com/all-dc-titles/) | Open the ordinary public pages and locate one apparently current, available comic. Note whether it is an inventory-list entry, gallery image or actual WooCommerce product. Prefer a product page with a visible purchase option when testing native search. | Record the series, issue and listing URL and what supports its availability. An inventory-list row or gallery alone is an inventory lead. If no product is visible, mark the subsequent positive product comparison limited. |
| HY-02 · [Product keyword candidate](https://harleyyeerarecomics.com/?s=Batman&post_type=product) | Submit the known HY-01 title using the header. Use Batman only if confirmed as a useful control. Record the actual result URL and compare the known product with any catalog-only example. | A known product returning supports keyword discovery for that query. A catalog-only item missing from results leaves cross-surface coverage open. |
| HY-03 · [Title and issue example](https://harleyyeerarecomics.com/?s=Batman+%231&post_type=product) | Use a known issue from HY-02. Append its issue number to the title and compare against known other issues. The linked example illustrates encoding. | Retaining the known issue while excluding neighbors supports scoped keyword narrowing. Record variants and unrelated results. A dedicated issue filter remains unestablished. |
| HY-04 · Replay the exact positive HY-02 or HY-03 URL | Paste the form-generated positive URL into a fresh private session before visiting Harley Yee. Keep all observed keys. | Route, query and known product survive without a prior visit. If positive product stock cannot be confirmed, distinguish route execution from matching. |
| HY-05 · [Batman category](https://harleyyeerarecomics.com/product-category/batman/) | Inspect the public category or positive results for actual attribute, tag, price, stock, edition or market controls. If present, choose one control with a known positive and contrasting listing and capture its generated URL and literal keys. | Positive matching and exclusion of a known contrasting result support the specific filter. Record absence of controls where observable and stop there. A category or a dollar sign alone does not establish filter enforcement or currency. |

**Optional follow-ups.** **HY-06** compares a proven positive title with [quoted Batman](https://harleyyeerarecomics.com/?s=%22Batman%22&post_type=product) or [partial Batm](https://harleyyeerarecomics.com/?s=Batm&post_type=product), adapting the literal to observed stock, and records known differences before claiming syntax support. **HY-07** tries [title-free CGC 9.8](https://harleyyeerarecomics.com/?s=CGC+9.8&post_type=product) only with a known matching product; inspect actual labels and treat mixed results as approximations. **HY-08** compares a [site-restricted Google candidate](https://www.google.com/search?q=site%3Aharleyyeerarecomics.com+Batman) with native results. Relevant on-domain hits support discovery, while current stock requires the dealer’s evidence.

### Raremarq

Original December 5 preparation, preserved for provenance. Start with RM-01. Use ordinary signed-out browser navigation and stop at any access or sign-in barrier. Observe listing status without using bid, offer or purchase controls. Preserve full UI-generated URLs, selected labels, representative matching and excluded listing URLs, and counts when visible. Unavailable or empty pages leave positive behavior unconfirmed.

| ID | Objective and exact observed starting URL | Owner action and pass evidence |
| --- | --- | --- |
| RM-01 · viability | [Graded Comics](https://www.raremarq.com/graded?category_id=271) and [For Sale](https://www.raremarq.com/graded?filter=for-sale) | Open the category signed out on desktop and iPhone Safari. Find a currently purchasable published comic and open its detail. Apply For Sale through the UI if needed. Record category/format controls, final URL, title/issue, publisher, status and whether category stayed selected. Identify any cards, art or gallery leakage. If useful comic inventory or normal browser access cannot be established, pause for owner scope review. |
| RM-02 · core keyword | [Graded Comics](https://www.raremarq.com/graded?category_id=271) and observed [Batman series](https://www.raremarq.com/graded/series/batman) | Start with an active title from RM-01. Submit the title, then add its issue, recording exact URLs and selections. A positive known match and fewer outside issues support scoped narrowing. Inspect variants, reprints, series and cards. Compare the series link only if its distinction from keyword results is useful. |
| RM-03 · core grader and grade | [CGC Universal](https://www.raremarq.com/graded?graded_type=cgc_universal), [CGC Signature Series](https://www.raremarq.com/graded?graded_type=cgc_signature_series), [9.9](https://www.raremarq.com/graded/grade/9-9), [10](https://www.raremarq.com/graded/grade/10-0) | Start with a known graded comic. Compare one label selection against the baseline and verify the actual slab. Try an exact grade using a known positive inventory control. Clear the title and inspect the 9.9 and 10 links where useful. Record whether each result is a CGC comic and whether category is retained. Test range or one-sided grades only if actual controls can express them and positive listings exist. |
| RM-04 · price and format | [For Sale](https://www.raremarq.com/graded?filter=for-sale) and [Graded Comics Auctions](https://www.raremarq.com/auctions?category_id=271) | Use one stable published-comic ask near a visible bucket boundary and an outside-price control. Apply a bucket through the UI and capture URL, status and explicit currency evidence. Compare the separate auction Current Bid bucket only when a live comic is available. Record whether a zero-bid amount is a starting price and whether completed lots leak. Attempt custom, equal or unequal bounds only if exposed. |
| RM-05 · portability | Replay the strongest exact URL from RM-01–04. The observed [category + newest](https://www.raremarq.com/graded?category_id=271&sort=newest) is a baseline reference. | Combine relevant controls through the UI when supported. In a clean private session paste the captured URL and confirm criteria, category and a positive listing if still active. If keyword or filter choices leave the URL unchanged, replay it to see whether the base view or state reappears. Record redirects or lost controls. |
| RM-06 · contingent | Use the relevant observed route above, or an ordinary `site:www.raremarq.com` title-and-issue query. | If necessary, check additional graders, multiple selection, foreign editions or omission only when a corresponding control or URL variant was captured. Verify publication origin independently of seller location. For external search, inspect whether relevant indexed results remain accessible and active. |

#### Raremarq executed-test reconciliation

Owner deferral closed the investigation on December 5, 2026. [Exact URLs and evidence](dealers/raremarq.md#december-5-owner-closeout)

| Executed ID | Outcome |
| --- | --- |
| RM-01 | Desktop viability, certified inventory, displayed facets and one listing detail observed. Mobile and purchase behavior deferred. |
| RM-02A | Signed-out general Batman search returned 3,777 mixed results, with an unrelated featured comic. |
| RM-02B | Graded Comics category URL retained; sponsored artwork appeared. Category enforcement remains incomplete. |
| RM-02C | Experimental issue query with encoded hash rejected. |
| RM-02D | Experimental issue query without hash returned fewer, mostly artwork results. Owner deferred Raremarq. |

Original RM-01 and RM-02 were partially exercised. RM-03–06 remain unexecuted, including certification, numeric grade, price, active inventory, private replay, external search and other follow-ups.

### eBay

Deferred by owner decision in #047. The previously planned discovery and #048 closeout are canceled. The [historical verification plan](dealers/ebay.md#historical-verification-plan) proposed manual Comics category review, category-specific facets and listing-format comparison, plus separate API approval research. The original plan had no dealer-specific test IDs recorded. These browser checks were never executed. The [archived directory record](dealers/ebay.md#archived-directory-record) preserves the original candidates and evidence.
