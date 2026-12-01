# ComicConnect

**Checked 2026-11-29 (US Central).** HTML confirmed. Manual advanced-search grading investigation T08A–T08H complete. Grade filtering has known limitations.

- [Directory homepage](https://www.comicconnect.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.comicconnect.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The desktop basic form has a text search and a sold toggle. The [advanced interface](https://www.comicconnect.com/browse?advanced_search_on=1) exposes separate title and issue, comments, publisher, pedigree, grade bounds, grader, listing type and sold controls. The grader list is dealer-specific and includes Raw → `1`, CGC → `2`, CBCS → `12`, PGX → `3` and All Graders → `999`. No separate certification label selector appeared. Both grade lists preserve dealer-specific entries such as PRE-PRESS, Ungraded and Coverless, plus values above the comic grading scale. The bound placeholders differ in label and both submit blank. Treat each entry as a literal until its meaning is verified. No separate price, preorder or pending toggle was seen. Login and signup are separate forms and outside scope. No public inventory API or marketplace automation permission was established. Search form markup supports GET. Manual advanced-search observations are recorded below. Basic search execution and script interception remain unverified. The alternative small-screen form is commented out in the inspected homepage HTML.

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

## Manual browser findings

The [T08A–T08H test record](../BEHAVIORAL_TEST_PLAN.md#comicconnect-grading-investigation-t08at08h) covers searches run on November 29, 2026 (US Central).

- Grade-only advanced searches worked with title and issue left blank. The CGC filter (`grader=2`) worked in the tested searches.
- Identical minimum and maximum grades returned no results. The lower boundary appears inclusive. The upper boundary appears exclusive for tested grades below 10.0.
- The 9.9–10.0 search returned four genuine CGC 10.0 comics. Whether that search includes genuine CGC 9.9 comics remains unverified.
- Minimum-only searches at 9.9 and 10.0 returned the same 12 listings. Four were genuine CGC 10.0 comics and eight were incorrectly cataloged with grades above 10.0.
- The maximum-only 9.8 search, sorted by highest grade, returned 9.6 comics first, supporting the apparent exclusive upper boundary below 10.0.

The documented positive probes were title-free with blank title and issue and CGC (`grader=2`). The archived outcomes establish the bounds and result counts above. They leave each probe’s final URL and ancillary parameters, including category and sold toggle, unspecified. These positive samples and the grouped boundary observations leave exact replay and broader validation incomplete.

## Proposed grade translation

Comic Finder still accepts inclusive bounds, including equal bounds, across its standard 0.5–10.0 scale. The proposed ComicConnect mappings below are provisional. Use the next valid standard comic grade that ComicConnect exposes, using its literal option value. For example, the next valid grade after 9.8 is 9.9 (`9.90`). Keep out-of-scale catalog values out of the translation.

| Comic Finder criterion | Proposed ComicConnect bounds | Evidence and limits |
| --- | --- | --- |
| Any grade | Leave both bounds blank. | Blank is the documented form default. |
| Minimum grade or better | Set the minimum to the requested grade and leave the maximum blank. | The tested lower boundary appears inclusive. Minimum-only searches at 9.9 and 10.0 admitted out-of-scale listings. |
| Maximum grade or lower, below 10.0 | Leave the minimum blank and set the maximum to the next valid grade. | The maximum-only 9.8 observation supports the proposed rule. Inclusion of the requested grade must be verified for the translated query. |
| Inclusive range ending below 10.0 | Set the minimum to the requested lower bound and the maximum to the next valid grade after the requested upper bound. | Verify inclusion of both requested endpoints and exclusion of the next grade. |
| Exact grade below 9.9 | Set the minimum to the requested grade and the maximum to the next valid grade. | Equal dealer bounds returned no results. Verify isolation of the requested grade. |
| Exact 9.9 | Leave exact 9.9 unresolved. | The next valid grade is 10.0, and that upper bound admitted genuine 10.0 comics. |
| Maximum or range ending at 10.0 | Use 10.0 as the maximum candidate, with the requested minimum for a range. | The tested 9.9–10.0 query included 10.0. Genuine 9.9 inclusion and behavior with other lower bounds or a blank minimum remain unverified. |
| Exact 10.0 | Leave exact 10.0 unresolved. | Equal bounds returned no results in testing, and minimum-only 10.0 admitted out-of-scale listings. |

Before offering a native grade launch, show a ComicConnect-specific warning where grading criteria are used. Suggested copy follows.

> ComicConnect applies grade limits differently and some listings have incorrect catalog grades. Results may omit matching grades or include listings outside your requested range. Check the grade on each listing.

Unverified translations and known partial matches should follow the existing per-criterion disclosure requirements. The completed investigation establishes observed behavior for the tested inputs. Reliable exact-grade and inclusive-range support remains unverified.

## Outstanding verification

The captured category choices include All (blank default), Comics and Foreign Books. Planned probes used `filtertype=Comics`. Its necessity for the route, effects when omitted and coverage of foreign editions remain open. Compare category choices and omission, and verify compatibility with the selected-by-default foreign-edition checkbox before method acceptance. The tested setting establishes no approved launch default.

Check genuine CGC 9.9 inclusion, translated boundaries using known matching listings, and behavior across other graders, raw grades, descriptors and listing types. Verify clean-session URL replay and remaining non-grading controls before approving a native integration. See the [methodology and status definitions](../README.md).
