# Reece's Rare Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://reececomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:reececomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

Advanced search is embedded on the public homepage. It has separate title and issue, grade and price bounds, publisher, signature series, page quality, a date field and pedigree. Checkbox submitted values are captured with the fields. No independent format, pending or preorder control was observed. The grade bounds both offer No Grade → `NG`. Signature series is narrower than a general company-specific certification label mapping. The advanced form is declared as GET. Search-specific JS and backend requirements remain untested. The [terms](https://www.reececomics.com/terms-conditions) describe optional accounts with some limitations and API access to user data, with no documented public inventory API access identified. The stated acceptable-use and limited content rights do not establish automation permission.

## Basic form

[Source HTML page](https://reececomics.com). Action `GET https://reececomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `title` | text | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://reececomics.com). Action `GET https://reececomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `title` | text | `""` | No |
| `issue_number` | text | `""` | No |
| `publisher` | select | `""` | No |
| `signature_series` | select | `0` | No |
| `page_quality` | text | `""` | No |
| `condition_min` | select | `""` | No |
| `condition_max` | select | `""` | No |
| `price_min` | text | `""` | No |
| `price_max` | text | `""` | No |
| `since` | date | `""` | No |
| `comic_age[]` | checkbox | `platinum` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `golden` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `silver` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `bronze` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `copper` (unchecked; omitted) | No |
| `comic_age[]` | checkbox | `modern` (unchecked; omitted) | No |
| `grading_company[]` | checkbox | `CGC` (unchecked; omitted) | No |
| `grading_company[]` | checkbox | `CBCS` (unchecked; omitted) | No |
| `grading_company[]` | checkbox | `PSA` (unchecked; omitted) | No |
| `grading_company[]` | checkbox | `Other` (unchecked; omitted) | No |
| `pedigree` | select | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](reeces-rare-comics-options.tsv) contains 99 option rows in markup order.

## Outstanding verification

Check condition/grader combinations and date interpretation. Verify whether dealer labels map to native filters and whether equal bounds are exact. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
