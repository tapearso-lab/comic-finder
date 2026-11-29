# ComicConnect

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://www.comicconnect.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.comicconnect.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The desktop basic form has a text search and a sold toggle. The [advanced interface](https://www.comicconnect.com/browse?advanced_search_on=1) exposes separate title and issue, comments, publisher, pedigree, grade bounds, grader, listing type and sold controls. The grader list is dealer-specific and includes Raw → `1`, CGC → `2`, CBCS → `12`, PGX → `3` and All Graders → `999`. No separate certification label selector appeared. Both grade lists preserve dealer-specific entries such as PRE-PRESS, Ungraded and Coverless, plus values above the comic grading scale. The bound placeholders differ in label and both submit blank. Treat each entry as a literal until its meaning is verified. No separate price, preorder or pending toggle was seen. Login and signup are separate forms and outside scope. No public inventory API or marketplace automation permission was established. Search form markup supports GET. Live submission and any script interception remain untested. The alternative small-screen form is commented out in the inspected homepage HTML.

## Basic form

[Source HTML page](https://www.comicconnect.com). Action `GET https://www.comicconnect.com/browse/`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `filtertype` | select | `""` | No |
| `search` | text | `""` | No |
| `save` | submit | `submit` (only if used to submit) | No |
| `show_sold_search` | checkbox | `1` (unchecked; omitted) | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://www.comicconnect.com/browse?advanced_search_on=1). Action `GET https://www.comicconnect.com/browse/`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `filtertype` | select | `""` | No |
| `title` | text | `""` | No |
| `issue` | text | `""` | No |
| `comments` | text | `""` | No |
| `publisher_id` | select | `""` | No |
| `genre` | select | `""` | No |
| `creator` | select | `""` | No |
| `pedigree` | select | `""` | No |
| `min_grade` | select | `""` | No |
| `max_grade` | select | `""` | No |
| `listing_type` | select | `""` | No |
| `grader` | select | `999` | No |
| `show_sold` | checkbox | `1` (unchecked; omitted) | No |
| `button` | submit | `""` (only if used to submit) | No |
| `advanced_search_on` | hidden | `1` | No |

Hidden controls: `advanced_search_on`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](comicconnect-options.tsv) contains 4,703 option rows in markup order.

## Outstanding verification

Check which sort of grades and grader variants each listing type accepts and whether equal bounds behave as exact. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
