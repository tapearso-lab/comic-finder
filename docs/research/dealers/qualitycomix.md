# QualityComix

**Checked 2026-11-29 (US Central).** HTML confirmed. Advanced GET replay and selected filters were checked in a browser. Adapter implementation and testing remain pending.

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

Keep T01 title and issue matching, T03 any-certified searches, T04 issue-specific raw ranges, CBCS, restoration, pending sales, maximum-only grades, minimum price and remaining form criteria open. Supplement T02 inventory evidence when known matching inventory is available. Use known boundary listings and adjacent grades when verifying broader inclusivity or exactness. Independent restoration and pending comparisons require listings with the relevant status. Before method acceptance, test and disclose pending behavior on omission. The optional `pending=0` restriction cannot be a default launch parameter. Adapter implementation and testing are still required for integration verification.
