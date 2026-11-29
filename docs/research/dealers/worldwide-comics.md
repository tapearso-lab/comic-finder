# Worldwide Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://www.worldwidecomics.com)
- Initial direct homepage response: HTTP 200.
- Candidate homepage HTTP 200. The advanced page also returned HTTP 200.
- External fallback candidate: `site:www.wwcomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [directory domain](https://www.worldwidecomics.com) returned a minimal HTML script pointing to /lander, with no comic branding or search. The [candidate domain](https://www.wwcomics.com) returned a branded Worldwide Comics homepage with a comic catalog and an [advanced search page](https://www.wwcomics.com/advancedSearch.asp). This is strong evidence for the candidate as the dealer website. No redirect or canonical relationship between these domains was observed. The master directory remains intact. The candidate homepage publishes CGC and NOT_CGC variants of era and publisher links, for example [CGC](https://www.wwcomics.com/comic_search_results.asp?era=Golden+Age&cgc=CGC) and [NOT_CGC](https://www.wwcomics.com/comic_search_results.asp?era=Golden+Age&cgc=NOT_CGC). These links establish literal values. Whether NOT_CGC means raw only remains unknown. The advanced form has a single grade selector, publisher, pedigree, price bounds, a CGC checkbox and a status checkbox. The grade dropdown labels threshold choices with a plus sign and submits explicit comma-delimited grade sets, such as 9.8+ → `9.8,9.9`. No single exact-grade control or second bound was observed. The For Sale checkbox submits `For Sale` when selected. Backend semantics await testing. Inline quick-search JavaScript validates a title and then submits. No developer API or automation permission was established.

## Basic form

[Source HTML page](https://www.wwcomics.com). Action `GET https://www.wwcomics.com/comic_search_results.asp`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `txtsearchParamType` | hidden | `ANY` | No |
| `prodnameplural` | text | `Search by Title` | No |
| `issue` | text | `Issue #` | No |

Hidden controls: `txtsearchParamType`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://www.wwcomics.com/advancedSearch.asp). Action `GET https://www.wwcomics.com/comic_search_results.asp`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `era` | select | `""` | No |
| `txtsearchParamMan` | select | `""` | No |
| `genre` | select | `""` | No |
| `prodnameplural` | text | `""` | No |
| `issue` | text | `""` | No |
| `pedigree` | select | `""` | No |
| `grade` | select | `""` | No |
| `cgc` | checkbox | `CGC` (unchecked; omitted) | No |
| `prodStatus` | checkbox | `For Sale` (unchecked; omitted) | No |
| `txtPriceStart` | text | `""` | No |
| `txtPriceEnd` | text | `""` | No |
| `txtsearchParamTxt` | text | `""` | No |
| `txtsearchParamType` | select | `ALL` | No |
| `btnReset` | reset | No submission | No |
| `btnSearch` | submit | `""` (only if used to submit) | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](worldwide-comics-options.tsv) contains 515 option rows in markup order.

## Outstanding verification

Approve the domain correction separately. Check CGC checkbox, NOT_CGC, grade direction, price and status in ordinary browser use. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
