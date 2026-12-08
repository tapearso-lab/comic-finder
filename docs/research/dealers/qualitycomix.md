# QualityComix

**Checked 2026-11-29 (US Central).** HTML confirmed. Advanced GET replay and selected filters were checked in a browser. The historical evidence is summarized below. [Local implementation](#060-local-implementation)

- [Directory homepage](https://www.qualitycomix.com)
- External fallback candidate: `site:www.qualitycomix.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The preserved advanced form contains title, issue bounds, grading company, grade bounds, pedigree, publisher, price bounds and Include Restored and Include Pending toggles. Grading company values are blank for All, plus Certified, Raw Books, CGC and CBCS. Both grade lists are exactly identical in their labels, values, order and selected default. Both map Mint 9.9 to 3, VF 8.0 to 10 and FN 6.0 to 14. The extract preserves None (1), Inc 0.3 (35), CV 0.1 (36), duplicate labels and blank options. Restored is an inclusion switch, with company-specific label filtering unverified. No listing-format or preorder control appeared. Ordinary HTML constructs the GET. The inline title autocomplete enhances entry and auto-submits only the header search on selection. The response set a PHP session cookie. T02 replay worked without a prior visit. No developer inventory API or automation permission was established.

## Basic form

[Source HTML page](https://www.qualitycomix.com/comics/advanced). Action `GET https://www.qualitycomix.com/comics/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `search` | text | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Basic search replay remains untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://www.qualitycomix.com/comics/advanced). Action `GET https://www.qualitycomix.com/comics/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `title` | text | `""` | No |
| `min_issue` | text | `""` | No |
| `max_issue` | text | `""` | No |
| `grading_company` | select | `""` | No |
| `min_comic_grade_id` | select | `0` | No |
| `max_comic_grade_id` | select | `0` | No |
| `comic_pedigree_id` | select | `0` | No |
| `comic_title_publisher_id` | select | `""` | No |
| `min_price` | text | `""` | No |
| `max_price` | text | `""` | No |
| `restored` | radio | `0` (unchecked; omitted) | No |
| `restored` | radio | `1` (selected) | No |
| `pending` | radio | `0` (selected) | No |
| `pending` | radio | `1` (unchecked; omitted) | No |

Hidden controls: none in the inspected form. The page response set a cookie. T02 verified direct replay in a fresh private session. No CSRF field was observed in this search form.

[Complete dropdown extract from the earlier investigation](qualitycomix-options.tsv) contains 413 option rows: 5 grading company, 29 minimum grade, 29 maximum grade, 64 pedigree and 286 publisher.

## Browser evidence and implementation implications

The [behavioral test record](../BEHAVIORAL_TEST_PLAN.md#qualitycomix-browser-outcomes) contains the reported November 29 results and their provenance.

- T02 verified fresh-session direct navigation to the native advanced GET and recognition of title, issue bounds, grader and grade bounds. The empty result leaves inventory matching inconclusive.
- T05 verified title-free exact CGC 9.9 matching for the four observed results. T09, carried forward from the prior status reconciliation, supports title-free equal bounds at CGC 9.8 from four inspected listings.
- T06 sample-validates the combination of Raw Books, minimum 4.0 and maximum price $100. The T07 Batman control supports an inclusive raw 4.0–5.0 range for the eight returned results.
- Results headings may display “and up” alongside equal grade bounds. Use applied filters and listing grades to evaluate the maximum. The heading alone is insufficient evidence that the maximum is ignored.
- Reuse the preserved grade IDs and grading company values for both bounds and company selection. The complete mappings are already available in the [option extract](qualitycomix-options.tsv).

The planned T02 and T05 URLs use `restored=1&pending=0`. The final URLs and actual toggle values were not independently recorded. Keep the T02 replay and filter recognition and the T05 observed matches scoped to their historical queries. In T09, the restoration and pending toggles were reported set to exclude, with the final URL unrecorded. The sample supports matching grades. Exclusion effects and behavior with `pending` omitted remain unverified for these cases.

## Outstanding verification

Keep T01 title and issue matching, T03 any-certified searches, T04 issue-specific raw ranges, CBCS, restoration, pending inventory lifecycle and completeness, maximum-only grades, minimum price and remaining form criteria open. Supplement T02 inventory evidence when known matching inventory is available. Use known boundary listings and adjacent grades when verifying broader inclusivity or exactness. Independent restoration and pending comparisons require listings with the relevant status. The optional `pending=0` setting is not an app default. The #061 comparison closes the scoped omission check. [Pending inventory evidence](#061-pending-inventory-comparison)

## #060 local implementation

QC-grade-vocabulary reconciles both full grade selectors independently against the shared scale. Each has 29 options, including all 25 standard grades, unrestricted `0`, None (`1`), Inc 0.3 (`35`) and CV 0.1 (`36`). Both captures agree per grade. The TSV records default flags and has no separate disabled-state column. Each exact grade uses the same recorded ID on both bounds. The [capture](qualitycomix-options.tsv) and [advanced metadata](../../../data/dealers.json) hold the literals. A 0.5–10.0 request submits IDs `26` and `2` in minimum–maximum order. No owner capture is needed. The five grading-company choices are fully captured. The application sends Raw Books, Certified, CGC or CBCS when requested and retains blank for unrestricted condition.

The adapter uses the advanced GET at `/comics/search`, with title and a single numeric issue copied to both issue fields. The submitted issue bounds do not establish exact inventory filtering. It retains the documented blank fields and unrestricted grade and pedigree zeros. It sends `restored=1`, the form's Include Restored setting, and omits the optional `pending=0` exclusion. It does not send `restored=0` or a replacement pending value. Pedigree and publisher stay unrestricted. There are no additional controls or automatic availability restrictions. QC-pending-omission verifies URL generation. The owner subsequently accepted the omitted request after the #061 comparison. [Fixed-parameter policy](../DEALER_METADATA_SCHEMA.md#fixed-parameters-and-inventory-restrictions)

The scalar grader control represents CGC and CBCS requests with separate links. Unsupported requested companies are named, including when the documented Certified choice supplies broader fallback. Certified coverage and raw exclusion remain incompletely verified. Native numeric bounds cannot guarantee the shared inclusive overlap intent for raw grades. Price bounds target displayed USD asking prices. Minimum-only, broader maximum behavior and inclusivity beyond observed samples remain incompletely verified. The foreign-edition control has no native mapping. An exclusion request is disclosed as unenforced, and broad discovery discloses unknown edition coverage.

QC-local-integration checks fourth-dealer order, exact Open and Copy actions, diagnostics privacy and independent failures. Dealer notes come from the shared disclosure catalog. For equal grade bounds, the heading caveat explains the possible “and up” wording. Both documented bounds are transmitted. Heading wording alone establishes no filtering behavior. [Regression traceability](../../REGRESSION_TRACEABILITY.md#qualitycomix-scenario-reconciliation)

### #060 historical case reconciliation

| Case | Historical evidence | Current local coverage |
| --- | --- | --- |
| T02 | Fresh private replay reflected title, issue, CGC and 9.8 bounds. Zero matches left inventory enforcement inconclusive. | Compare generated URL with the preserved planned URL, omitting only `pending=0`. Leave sent criteria incompletely verified. |
| T05 | Four title-free CGC 9.9 matches. Actual toggle values and final URL were unrecorded. | Compare the planned URL with pending omitted. Keep observed matches scoped to the historical query. |
| T06 | Sixteen sampled raw Batman results out of 44 met minimum 4.0 and maximum $100. | Verify the preserved planned core arguments with pending omitted. Keep the sample distinct from independent price verification. |
| T07 | All eight raw Batman listings in the documented search fell within 4.0–5.0. | Verify documented bounds and condition under current defaults. The local fixture is a serialization check. |
| T09 | The first four of 207 title-free CGC listings matched 9.8. The owner reported excluding restored and pending, and the final URL was unrecorded. | Verify equal 9.8 bounds under current defaults. Preserve the differing historical toggle scope. |
| T01, T03, T04 | Planned title/issue, any-certified and issue-specific raw comparisons. | Keep planned. Exercising underlying parameters locally adds no live outcomes. |

All currently generated queries omit pending. The pre-#061 historical cases do not establish equivalent toggle handling. The #061 observation verifies execution of Test A within its scope. Sent filtering criteria remain incompletely verified, and historical research stays out of result cards. Basic, external and homepage navigation alternatives remain deferred. [Owner acceptance gate](../../TESTING.md#qualitycomix-owner-acceptance)

## #061 pending inventory comparison

The owner ran both URLs in Firefox private browsing on December 8, 2026. These observations describe those historical results.

- [QC-061-A · Pending omitted](https://www.qualitycomix.com/comics/search?title=batman&min_issue=&max_issue=&grading_company=&min_comic_grade_id=0&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1) was the exact app-generated search for `batman`, with Include Restored and unrestricted issue, holder, grade and price. It loaded 137 books, including 25 certified (24 CGC and one CBCS) and 112 raw. The sample showed cover images and Add buttons. Related Batman titles appeared, along with coverless and incomplete listings including labels 0.3 and 0.5. These listing labels do not establish selector mappings.
- [QC-061-B · Explicit pending=1](https://www.qualitycomix.com/comics/search?title=batman&min_issue=&max_issue=&grading_company=&min_comic_grade_id=0&max_comic_grade_id=0&comic_pedigree_id=0&comic_title_publisher_id=&min_price=&max_price=&restored=1&pending=1) returned 2,626 books, including 814 certified (728 CGC and 83 CBCS reported) and 1,812 raw. The sample displayed titles, grades, descriptions, identifiers and prices, with unavailable covers and Preview in place of Add. Examples were Batman #1 CBCS 2.0 at $100,000, #2 Fair 1.0 at $2,500, #3 Poor 0.5 at $1,850, and #4 CGC 8.0 Restored at $5,290. The owner confirmed Preview was a noninteractive image and the cover-area link led to the dealer homepage. The inspected listing had no observed functional product page or purchase mechanism. Certified company subtotals are retained as reported and do not exhaust the certified count.

The captured form labels the control Include Pending. The comparison supports interpreting the additional result behavior as consistent with publicly previewable, staged or otherwise inactive records. The earlier pending-sale interpretation is superseded. The dealer’s lifecycle classification, inventory freshness, result-set overlap, final asking prices, publication timing and future purchase availability remain unknown. The displayed values in B are historical observations of preview records.

The owner approved the ordinary shopping route demonstrated by A with `restored=1` and `pending` omitted. A establishes execution and observed shopping controls for this exact search, with related titles present. Other filters retain their original evidence scope. B remains manual evidence and does not generate an app link. [Acceptance](../../TESTING.md#qualitycomix-owner-acceptance) · [Upcoming Inventory Discovery](../../ROADMAP.md#upcoming-inventory-discovery)
