# High Grade Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

- [Directory homepage](https://www.highgradecomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.highgradecomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The homepage links an [online catalog](https://www.highgradecomics.com/online-catalog/) and alphabet navigation. It exposes an inventory quick-search action and a separate Google site-search action. The native form has no separate issue, raw/certified, grade, price, listing type, availability, publisher or pedigree control. JavaScript interception and account features were not established. No official inventory API or automation permission was located.

## Basic form

[Source HTML page](https://www.highgradecomics.com). Action `GET https://www.highgradecomics.com/search-results/` (GET is the HTML default).

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `dynamic` | hidden | `search_results` | No |
| `quick_search` | text | `""` | No |
| `submit_search` | image | Coordinate inputs on click | No |

Hidden controls: `dynamic`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## External form

[Source HTML page](https://www.highgradecomics.com). Action `GET https://www.google.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | text | `""` | No |
| `sitesearch` | hidden | `highgradecomics.com` | No |
| `submit_search` | image | Coordinate inputs on click | No |

Hidden controls: `sitesearch`. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Phase 1 preparation

The native candidate sends form-encoded `quick_search` to the dealer with the observed hidden `dynamic=search_results`. The external form sends `q` with `sitesearch=highgradecomics.com` to Google. Spaces serialize as `+` in the prepared links. Actual browser submissions may include image-button coordinate keys. The generic external candidate in metadata uses `www.highgradecomics.com` as the site domain. Verify the captured form restriction independently before treating both forms of site restriction as equivalent.

Use native keyword and external site-restricted keyword search as separate candidates. Apply the approved criteria-aware selection rules only after acceptance. Report keyword approximations as such and disclose unenforced issue, grader OR, exact or inclusive grades, price bounds and foreign-edition criteria where applicable. Title-free keyword search is a candidate for meaningful input. A grade, holder or price term alone supplies no evidence of enforcement. No initial access challenge is documented; the homepage returned HTTP 200 and search/session behavior remains untested.

See the [owner browser plan](../BEHAVIORAL_TEST_PLAN.md#high-grade-comics) for the positive controls and exact candidate URLs.

## Outstanding verification

Check where the catalog exposes additional facets and verify quick-search input and site restriction in a browser. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).

## December 4 owner browser results

The owner discovered **Bob’s Book Finder**, a structured form on the same native GET endpoint as quick search. These results are owner-reported. The earlier quick-search and Google discovery remains relevant as separate routes. See the [test reconciliation](../BEHAVIORAL_TEST_PLAN.md#high-grade-comics-december-4-test-reconciliation).

The advanced form retains `dynamic=search_results` and `submit=Search`. Both title text fields, `issue_numbers`, `min_price` and `max_price` default to empty. `publisher_id`, `genre_id`, `age_id`, `pedigree_id`, `tp_grader_id`, `min_grade_index`, `max_grade_index` and `location_id` use zero for the tested unrestricted settings. Omission equivalence remains unverified. Inventory location is a stock-location control, separate from edition origin.

### Title and issue observations

- Quick Batman returned 1,187 matches including Absolute Batman. Advanced Title Starts With Batman returned 1,130. Full quick-search validation remains incomplete.
- Batman #73 unrestricted returned CGC 5.5 at $1,750, CGC 4.5 at $1,350 and raw Pr at $250, incomplete and missing its back cover. The CGC and Any Third-Party Grader selections each returned both CGC copies. No Third-Party Grading returned the raw copy.
- The issue-list query returned 20 matches across applicable Batman titles. The separate range query returned four matches, Batman #55, #56, #61 and #62. Submitted list and range literals and early run IDs were not supplied.
- HGC-25 Title Contains Spider-Man with issue 129 passed owner validation. Count unrecorded. Prefix and substring controls can include related titles, volumes and variants.

### Grader and grade observations

The single `tp_grader_id` selector uses `0` No Preference, `-1` Any Third-Party Grader, `1` No Third-Party Grading, `2` CGC, `3` PGX, `4` CBCS and `5` PSA. These IDs are dealer-specific. The legacy “CGC/PGX Graded Books Only” label can appear for CBCS results. Check listing holder labels. The wording does not establish PGX matches in CGC-only searches.

| Test | Owner observation |
| --- | --- |
| HGC-09 / HGC-09A | Batman #73 CGC exact 4.5 returned one $1,350 listing. Exact fresh private replay returned the same listing. |
| HGC-10 | CGC minimum 4.5, maximum unrestricted, returned both CGC copies. |
| HGC-11 | CGC maximum 4.5, minimum unrestricted, returned the CGC 4.5 copy. |
| HGC-12 | CGC 4.5–5.5 returned both endpoint copies. |
| HGC-13 | Title-free CGC exact 9.9 returned zero. Execution passed and matching remains inconclusive. |
| HGC-14 | Title-free CGC exact 9.8 returned 447, all confirmed by the owner as CGC 9.8. |
| HGC-20 | Title-free CBCS returned 48. Visible examples were Amazing Spider-Man #9 and #15, both CBCS 9.4, at $18,000 and $14,000. |
| HGC-21 | Title-free PGX returned 25. Visible examples were Amazing Adventures (1970) #17, PGX 9.4, $175 and Amazing Spider-Man #200, PGX 9.8, $225. |
| HGC-22 | PSA used ID 5 and returned zero. Positive inventory matching remains unverified. |
| HGC-23 | Title-free any-certified results included multiple grading companies. Count, exhaustive raw exclusion and complete company coverage were not established. |
| HGC-24 | Raw Batman 4.0–5.0 returned 32. The owner confirmed all were raw and within range. Examples were #132 VG+ at $125, #138 VG at $90 and #167 VG+ at $42. The range is VG through VG/F, including VG+. |

Numeric grades use their tested numeric values in both bounds. Equal bounds support exact grades in tested cases. Coverless and Wrap/Page are nonnumeric conditions and remain unmapped. Exact 10.0, 9.9–10.0 and broader raw-grade boundaries remain untested.

### Advertised price observations

Fixed USD is owner-designated. The results concern displayed prices. The site presents Make An Offer and, on some listings, Spin the Wheel. Displayed prices do not establish final transaction price or immediate purchase availability.

| Test | Batman #73 criteria | Outcome |
| --- | --- | --- |
| HGC-15 | Minimum $1,350 | Both CGC copies. |
| HGC-16 | Maximum $1,350 | CGC 4.5 and raw Pr. |
| HGC-17 | $1,350–$1,750 | Both CGC copies, including both price boundaries. |
| HGC-18 | $1,350–$1,350 | CGC 4.5 only. |
| HGC-19 | CGC, grades 4.5–5.5, $250–$1,350 | CGC 4.5 only. |

### Exact advanced GET evidence

- [HGC-09A](https://www.highgradecomics.com/search-results/?dynamic=search_results&title_starts_with=batman&title_contains=&issue_numbers=73&publisher_id=0&genre_id=0&age_id=0&pedigree_id=0&tp_grader_id=2&min_grade_index=4.5&max_grade_index=4.5&min_price=&max_price=&location_id=0&submit=Search)
- [HGC-19](https://www.highgradecomics.com/search-results/?dynamic=search_results&title_starts_with=batman&title_contains=&issue_numbers=73&publisher_id=0&genre_id=0&age_id=0&pedigree_id=0&tp_grader_id=2&min_grade_index=4.5&max_grade_index=5.5&min_price=250&max_price=1350&location_id=0&submit=Search)
- [HGC-20](https://www.highgradecomics.com/search-results/?dynamic=search_results&title_starts_with=&title_contains=&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&pedigree_id=0&tp_grader_id=4&min_grade_index=0&max_grade_index=0&min_price=&max_price=&location_id=0&submit=Search)
- [HGC-21](https://www.highgradecomics.com/search-results/?dynamic=search_results&title_starts_with=&title_contains=&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&pedigree_id=0&tp_grader_id=3&min_grade_index=0&max_grade_index=0&min_price=&max_price=&location_id=0&submit=Search)
- [HGC-22](https://www.highgradecomics.com/search-results/?dynamic=search_results&title_starts_with=&title_contains=&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&pedigree_id=0&tp_grader_id=5&min_grade_index=0&max_grade_index=0&min_price=&max_price=&location_id=0&submit=Search)
- [HGC-23](https://www.highgradecomics.com/search-results/?dynamic=search_results&title_starts_with=&title_contains=&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&pedigree_id=0&tp_grader_id=-1&min_grade_index=0&max_grade_index=0&min_price=&max_price=&location_id=0&submit=Search)
- [HGC-24](https://www.highgradecomics.com/search-results/?dynamic=search_results&title_starts_with=batman&title_contains=&issue_numbers=&publisher_id=0&genre_id=0&age_id=0&pedigree_id=0&tp_grader_id=1&min_grade_index=4&max_grade_index=5&min_price=&max_price=&location_id=0&submit=Search)
- [HGC-25](https://www.highgradecomics.com/search-results/?dynamic=search_results&title_starts_with=&title_contains=Spider-Man&issue_numbers=129&publisher_id=0&genre_id=0&age_id=0&pedigree_id=0&tp_grader_id=0&min_grade_index=0&max_grade_index=0&min_price=&max_price=&location_id=0&submit=Search)

### Candidate adapter limits

Use the structured GET candidate before the other candidates when eligible under approved method selection. The candidate title binding uses Title Starts With and preserves Title Contains blank. A future approved mode can use the documented HGC-25 substring behavior. Keep single-issue and exploratory list/range semantics distinct. Exact list/range serialization remains open. Preserve all tested defaults and scope direct replay to HGC-09A.

The single grader selector cannot represent arbitrary multiple-company OR. Disclose the unenforced constraint rather than substituting a subset or any-certified. Any-certified coverage is partial. Foreign-edition inclusion and exclusion, parameter omission, broader replay, automated access and Phase 2 integration remain unverified. The milestone is priority behavioral research only.
