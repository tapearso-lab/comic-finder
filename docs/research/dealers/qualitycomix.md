# QualityComix

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://www.qualitycomix.com)
- External fallback candidate: `site:www.qualitycomix.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The preserved advanced form contains title, issue bounds, grading company, grade bounds, pedigree, publisher, price bounds and Include Restored and Include Pending toggles. Grading company values are blank for All, plus Certified, Raw Books, CGC and CBCS. Both grade lists are exactly identical in their labels, values, order and selected default. Both map Mint 9.9 to 3, VF 8.0 to 10 and FN 6.0 to 14. The extract preserves None (1), Inc 0.3 (35), CV 0.1 (36), duplicate labels and blank options. Restored is an inclusion switch, with company-specific label filtering unverified. No listing-format or preorder control appeared. Ordinary HTML constructs the GET. The inline title autocomplete enhances entry and auto-submits only the header search on selection. The response set a PHP session cookie, with search dependency unknown. No developer inventory API or automation permission was established.

## Basic form

[Source HTML page](https://www.qualitycomix.com/comics/advanced). Action `GET https://www.qualitycomix.com/comics/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `search` | text | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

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

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract from the earlier investigation](qualitycomix-options.tsv) contains 413 option rows: 5 grading company, 29 minimum grade, 29 maximum grade, 64 pedigree and 286 publisher.

## Outstanding verification

Check fresh-session submission, grade ordering, one-sided and equal bounds, inclusivity, and restored/pending semantics. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
