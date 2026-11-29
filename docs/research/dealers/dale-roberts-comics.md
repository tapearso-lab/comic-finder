# Dale Roberts Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://www.dalerobertscomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.dalerobertscomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [advanced search](https://www.dalerobertscomics.com/advanced-search) exposes keyword and title, publisher, age, label, grade and price bounds, pedigree and genre. Label here groups holders: Unslabbed Only → `raw`, CGC Only → `cgc`, CBCS Only → `cbcs`, and CGC & CBCS Only → `cgc_cbcs`. It exposes no separate certification label category. Both grade lists contain No Grade with submitted value `0.1`. Preserve that value as a dealer sentinel. No standalone grading-company, issue, listing-type, availability, preorder or pending control appeared. GET is declared. Search scripts, authenticated features, public inventory API and automation permissions remain unestablished.

## Basic form

[Source HTML page](https://www.dalerobertscomics.com). Action `GET https://www.dalerobertscomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | text | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://www.dalerobertscomics.com/advanced-search). Action `GET https://www.dalerobertscomics.com/advanced-search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | search | `""` | No |
| `title` | text | `""` | No |
| `publisher` | select | `""` | No |
| `age` | select | `""` | No |
| `label` | select | `""` | No |
| `condition` | select | `""` | No |
| `condition_max` | select | `""` | No |
| `pedigree` | select | `""` | No |
| `price` | text | `""` | No |
| `price_max` | text | `""` | No |
| `genre` | select | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](dale-roberts-comics-options.tsv) contains 149 option rows in markup order.

## Outstanding verification

Verify whether issue text is parsed in keyword search and whether label selection distinguishes raw books from certified holders. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
