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

## #058 local implementation

The Phase 1 adapter uses Bob’s Book Finder, with Title Starts With, a single numeric issue and the exact advanced parameter order. HGC-09A and HGC-19–24 reproduce seven recorded URLs byte for byte. HGC-25 boundary coverage preserves the eighth URL and verifies that the current adapter sends the same title through the prefix field while leaving the substring field blank. The exploratory list and range input remains deferred. Basic keyword, site search and homepage remain research candidates.

The earlier candidate warning above concerned the single native selector. The current approved IR-003 planner can represent supported OR selections with separate labeled links, keeping each independent title, issue, grade and price criterion. Any Third-Party Grader applies to an explicit any-company request. If every explicit company is unsupported, use other meaningful criteria and disclose the wider coverage. The title-free PSA parameter is captured, while positive matching remains unverified.

The initial adapter translated six recorded grade literals. [#058B expands coverage](#058b-firefox-grade-selector-capture). The initial #058 implementation withheld both native grade parameters if either bound was unmapped. The #058A reconciliation below updates that behavior. Raw interval overlap remains unenforced for the wider Phase 1 contract, including the tested raw 4.0–5.0 query. HGC-19’s displayed upper price is supported for that exact route. Its $250 floor did not have a matching certified boundary control and remains incompletely verified. No edition filter or inventory-location restriction is added. [Accepted policy](../../DECISIONS.md#052-ir-003-revision-after-owner-acceptance) · [Owner review](../../TESTING.md#high-grade-comics-owner-review)


## #058A grade mappings and PSA reconciliation

The original discovery captured the quick and Google forms. The owner later supplied Bob’s Book Finder settings and selected advanced URLs. No complete grade-option extract for either advanced dropdown was retained. At #058A, the six available mappings were 4.0 to 4, 4.5 to 4.5, 5.0 to 5, 5.5 to 5.5, 9.8 to 9.8 and 9.9 to 9.9. Findings are scoped to the controls and cases documented in HGC-09A–14, HGC-19 and HGC-24. The 9.9 query executed with zero results. 9.8 and the lower boundary controls have scoped positive observations. Nonnumeric labels such as Coverless and Wrap/Page are outside the shared numeric grade contract.

Among the 25 shared values, the remaining 19 had no recorded route-specific submitted value: 0.5, 1.0, 1.5, 1.8, 2.0, 2.5, 3.0, 3.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.2, 9.4, 9.6 and 10.0. Listings at some of these grades do not establish dropdown values. The limit at #058A was missing discovery evidence. Once exact native values are documented and reviewed, the approved incomplete-verification policy permits safe transmission without requiring a positive listing for each value. The appropriate follow-up, if broader coverage is prioritized, is to capture labels and submitted values for both selectors through ordinary owner browser use.

HGC-10 and HGC-11 establish independent lower and upper controls. For a mixed mapped/unmapped range, the adapter retains the mapped side, sends the recorded unrestricted zero on the omitted side, and identifies the exact unenforced boundary. The link is presented as one-sided. An unmapped exact grade remains wholly unenforced. This applies the existing policy to preserve safe applicable criteria with disclosure. [Regression cases](../../TESTING.md#high-grade-grade-boundary-reconciliation)

HGC-22 documents the exact title-free PSA GET with tp_grader_id=5 and successful execution with zero results. The implemented advanced route can safely serialize that value while reporting incomplete verification. Reece’s PSA is a captured form checkbox outside its accepted CGC/CBCS map. The available Reece’s evidence does not establish PSA-specific execution, effective selection on reopen or its OR behavior. Both adapters keep route support separate from inventory validation. No Reece’s mapping or acceptance was changed. [Reece’s reconciliation](reeces-rare-comics.md#psa-discovery-and-december-7-implementation-reconciliation)

## #058B grade selector capture pending

Repository and tracked history review found no saved advanced form HTML, complete option extract, or independent minimum and maximum grade vocabulary. The initial #058B review left the six existing mappings unchanged and requested one owner-assisted capture from Bob’s Book Finder for the select controls named min_grade_index and max_grade_index. Record option labels, exact values, defaults, disabled options and grouping. Compare the two lists before changing either bound’s mapping. An observed dropdown value can support an incomplete-verification mapping without an inventory search for that grade. The owner subsequently supplied the capture below. [Cross-dealer checklist](../../REGRESSION_TRACEABILITY.md#native-grade-vocabulary-backlog)

## #058B Firefox grade selector capture

The owner supplied a read-only Firefox on macOS option capture on December 8, 2026, from Bob’s Book Finder. The form submits to the existing advanced GET route, `https://www.highgradecomics.com/search-results/`. The [complete capture](high-grade-comics-options.json) preserves both selectors independently in form order with exact labels, submitted values, default flags, disabled flags and group membership.

Each control has 34 enabled options and no option groups. All nonzero options match between `min_grade_index` and `max_grade_index`. Their unrestricted options are labeled `(No Min.)` and `(No Max.)` and submit `0`, as in the previously captured advanced URLs. All captured default flags are false. Initial selected state was not recorded in this capture. Six extra numeric values (5.8, 6.2, 7.8, 8.2, 9.3 and 9.5) and the descriptors Coverless (`0.3`) and Wrap/Page (`0.1`) remain in the research artifact outside the shared numeric vocabulary.

HGC-grade-vocabulary implements all 25 shared grades on both bounds and uses equal bounds for exact intent. The capture documents native submitted values. Newly mapped searches use **Sent · filtering not fully verified** where scoped behavioral evidence is unavailable. The original replay and sample scopes still apply, including zero-result PSA and CGC 9.9 cases and the raw interval overlap limitation. The capture adds no live result observations. The owner subsequently accepted the advanced method in scope. [Acceptance](../../TESTING.md#059-high-grade-comics-scoped-owner-acceptance) · [Testing](../../TESTING.md#high-grade-grade-boundary-reconciliation)
