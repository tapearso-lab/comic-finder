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

## #066 native adapter and vocabulary audit

The local adapter uses the public advanced GET at `https://www.comicconnect.com/browse/`. The canonical homepage remains `https://www.comicconnect.com`. The custom route sends separate title and single numeric issue fields. It strips a leading # and preserves the remaining digits. Title, issue and title-free execution retain incomplete-verification dispositions. Only the advanced route is implemented locally. Basic, external and homepage alternatives remain research candidates.

CC-grade-vocabulary independently compares all 25 standard values on each captured selector. Both lists have 77 enabled options in identical value order, with blank unrestricted placeholders labeled Min. Grade and Max. Grade. Submitted values use two decimals as captured. Each list has seven nonnumeric-condition options encoded as values from -1.00 to 0.30, 19 other numeric grades within the comic scale and 25 values above 10.00 alongside the 25 shared grades and blank. Traditional labels are preserved with their submitted values. Nonshared options remain discovery evidence. A new form capture is unnecessary. The grader capture has 29 enabled options, with `999` All Graders selected in the saved markup and a distinct blank Grader option. Raw uses `1`. Individually captured shared companies are CGC `2`, CBCS `12`, PGX `3` and PSA `19`. Other is unmapped. The form has no established combined-company or certified-only control. All Graders is unrestricted, and the planner uses separate supported links. Positive historical grader/grade observations are CGC-scoped.

The emitted `filtertype=` uses the captured All default while retaining the key. Planned historical URLs used Comics. Appending the captured unrestricted value avoids introducing a category restriction. This is a provisional implementation choice, with category necessity, omission, foreign coverage and replay remaining open before acceptance. `show_sold` is omitted as in the unchecked form, and `listing_type` stays blank. Fixed Price, Auction and Flash Sale are captured listing types, with no additional app restriction. Other blank fields and `advanced_search_on=1` remain in form order. Native price fields were absent. The owner-designated USD currency mode is preserved, and neither price filtering nor asking-price, bid or final-cost semantics follow from that designation. Requested price bounds are disclosed separately and price-only searches are unavailable. No origin or inventory-status filter is inferred.

### #066 boundary policy

| App intent | Native minimum / maximum | Scope |
| --- | --- | --- |
| Minimum 4.0 or higher | `4.00` / blank | Direct captured encoding. Tested lower bounds appeared inclusive within the historical CGC probes. |
| Maximum 4.0 / exact 4.0 | blank / `4.50` or `4.00` / `4.50` | Next shared grade is the native ceiling. The app discloses that intermediate dealer grades can appear. The individual translated queries remain unverified. |
| 4.0–6.0 or 9.6–9.8 | `4.00` / `6.50` or `9.60` / `9.90` | Keep the lower bound. Translate the inclusive upper to the next captured shared grade. |
| Exact or maximum 9.9 | blank / blank, with a 9.9 limitation | The native 10.0 ceiling admitted 10.0. Withhold the unfaithful grade criterion pending guidance. With no other supported criterion, generate no link. |
| Range ending at 9.9 | requested minimum / blank | Keep the useful floor and disclose the omitted upper limit. |
| Minimum 9.9 or 10.0 | `9.90` or `10.00` / blank | Captured values. Historical high-minimum probes showed out-of-scale catalog entries. |
| Exact 10.0 | `10.00` / blank | Disclosed minimum-only fallback. Exactness is unenforced and catalog anomalies may appear. |
| Maximum 10.0 or range ending at 10.0 | blank or requested minimum / `10.00` | The historical 9.9–10.0 probe included genuine 10.0. Other configurations and true 9.9 inclusion remain unverified. Full spectrum sends `0.50` / `10.00`. |

For 9.9, retaining the current precision-first treatment avoids claiming a useful exclusive ceiling. A recall-oriented fallback could explicitly allow the native 10.0 ceiling for maximum/range or use 9.90–10.00 for exact. It may include 10.0, and the corresponding historical range produced no observed genuine 9.9. Applying only a 9.90 minimum could retain more listings but the historical minimum-only result also admitted catalog anomalies. Owner guidance is required before adopting a broader fallback or completing the terminal policy. The implementation stays `inProgress`. Upper-translation and terminal notices are conditional on emitted parameters. Raw interval overlap remains unenforced. There is no inventory post-filtering.

### #066 evidence reconciliation

Historical T08 findings remain in the [behavioral record](../BEHAVIORAL_TEST_PLAN.md#comicconnect-grading-investigation-t08at08h), separate from QualityComix. Equal bounds produced empty results; maximum-only 9.8 sorted with 9.6 first; native 9.9–10.0 returned four genuine 10.0 listings; minimum-only 9.9 and 10.0 each showed four genuine 10.0 and eight out-of-scale records. #066 also supplies 2,137 for 9.6–9.8, 2,230 for 9.8–9.9, 2,245 for the 9.8 minimum and 9,394 for the 9.8 maximum. Those four counts are not present in the repository’s original behavioral record and are retained here as prompt-supplied context only. No exact final T08 URLs, ancillary values or fresh-session replay are established.

CC-local-form preserves planned T01/T02 URLs in the historical plan and verifies current differences locally: explicit blank category rather than Comics for both, and `9.90` rather than equal `9.80` as the T02 ceiling. The T08 terminal and high-minimum fixtures use their documented inputs and the captured defaults; they are serialization checks. CC-local-integration verifies seven-dealer ordering, Copy/Open equality, privacy, isolation and unsupported-only suppression. [Owner decision and review](../../TESTING.md#comicconnect-owner-review)

## #066A approved 9.9 ceiling

The owner selected Option B, superseding the provisional withholding policy above. Requested exact 9.9 sends `9.90` / `10.00`. Maximum 9.9 sends blank / `10.00`. Every range ending at 9.9 retains its documented floor and sends `10.00` as the ceiling. Examples are `9.60`, `4.00` and `0.50` as native floors. The complete grade criterion is shown as approximate. Exact and upper-bound messages disclose the possibility of 10.0 results and unverified 9.9 coverage.

A real 10.0 ceiling can produce the same URL as the approved approximation. The original normalized intent controls the display, so a 10.0 result is within the requested grade criterion for an inclusive 10.0 ceiling. Historic minimum-only catalog anomaly warnings remain scoped to high minimum-only requests. The existing exact 10.0 fallback sends just a `10.00` minimum and retains its limitation.

The T08 observations still establish only their recorded historical behavior. The owner approved a targeted discovery attempt and did not add live inventory evidence. No new capture or live search was performed. The implemented method remains a candidate pending #067 category and fresh-session review. [Decision](../../DECISIONS.md#066a-comicconnect-99-upper-boundary) · [Tests](../../TESTING.md#comicconnect-owner-review)

## #067A owner replay and category comparison

On December 8, 2026, the owner opened Test A in a fresh Firefox private window and compared Test B in the same private session. The shared request was Incredible Hulk, any issue, Certified with CGC only, inclusive 9.0–9.8, Include foreign editions checked, and no price bounds. Both URLs sent native bounds 9.00–9.90 and grader 2.

- [CC-067A · All replay](https://www.comicconnect.com/browse/?filtertype=&title=Incredible+Hulk&issue=&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=9.00&max_grade=9.90&listing_type=&grader=2&button=&advanced_search_on=1) loaded at approximately 9:02 PM. The screenshot showed 112 results across six pages, 20 per page, Ending Soonest sort, and a blank Applied Filters panel.
- [CC-067B · Comics comparison](https://www.comicconnect.com/browse/?filtertype=Comics&title=Incredible+Hulk&issue=&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=9.00&max_grade=9.90&listing_type=&grader=2&button=&advanced_search_on=1) loaded at approximately 9:06 PM with the same displayed count, pagination, sort, and blank Applied Filters panel. Only the category parameter differed.

| Test | First visible listings in order | Grader | Grade | Buy Now | Grade evidence |
| --- | --- | --- | --- | --- | --- |
| A | Incredible Hulk (1962–99) #198 | CGC | 9.4 | $155 | Slab image |
| A | Incredible Hulk (1962–99) #181 | CGC | 9.4 | $15,750 | Slab image |
| A | Incredible Hulk (1962–99) #346 | CGC | 9.8 | $100 | Slab image |
| A | Incredible Hulk (1962–99) #309 | CGC | 9.8 | $100 | Listing text only, no image |
| B | Incredible Hulk and Wolverine #1 | CGC | 9.8 | $350 | Slab image |
| B | Incredible Hulk (1962–99) #363 | CGC | 9.8 | $78 | Slab image |
| B | Incredible Hulk (1962–99) #140 | CGC | 9.6 | $700 | Slab image |
| B | Incredible Hulk (1962–99) #258 | CGC | 9.8 | $475 | Slab image |

All eight displayed listings were CGC and within 9.0–9.8. Seven listings belonged to the original series. The listing description for Incredible Hulk and Wolverine #1 identifies it as a reprint of Incredible Hulk #180–181. No obvious non-comic merchandise appeared in the eight sampled listings. The first four listings differed between the two searches. The cause and overlap of the full result sets are unknown.

Test A confirms fresh-session execution and positive title, grader and range samples for the exact application request. Test B is separate category evidence and demonstrates that native title searches can include related series and reprints. The blank panel leaves visible filter retention unconfirmed. The samples leave foreign-edition coverage, non-comic inventory beyond the sample, comprehensive filtering, category equivalence, broader replay, other graders, raw and universal grade behavior unverified. Displayed Buy Now prices are listing observations. Price-bound support, final transaction costs and genuine 9.9 coverage remain unverified.

The owner approved retaining All and accepted the implemented method with these limitations. [Category decision](../../DECISIONS.md#067a-comicconnect-category-default) · [Scoped acceptance](../../TESTING.md#comicconnect-owner-review)
