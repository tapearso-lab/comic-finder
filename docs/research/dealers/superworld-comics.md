# Superworld Comics

**Discovery November 29, 2026 (US Central).** HTML confirmed. **Priority browser validation December 1, 2026 (US Central).** Owner-performed results are recorded below.

- [Directory homepage](https://www.superworldcomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.superworldcomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [Custom Search](https://www.superworldcomics.com/custom-search/) documents issue lists and ranges as text. It exposes title starts-with and contains, issue numbers, publisher, genre, age, third-party grader and grade bounds. The inline submit handler requires at least one criterion and rejects a positive maximum below the minimum. Standard GET is declared, and only the client-side rules were observed. [Ordering help](https://www.superworldcomics.com/ordering/) documents Buy It Now, offers and login for want-list matching. No price, offer, availability, preorder, pending or pedigree field was observed in this form. Official inventory API and automation restrictions remain unknown.

## Custom form

[Source HTML page](https://www.superworldcomics.com/custom-search/). Action `GET https://www.superworldcomics.com/book-results/`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `title_starts_with` | text | `""` | No |
| `title_contains` | text | `""` | No |
| `issue_numbers` | text | `""` | No |
| `publisher_id` | select | `0` | No |
| `genre_id` | select | `0` | No |
| `age_id` | select | `0` | No |
| `tp_grader_id` | select | `0` | No |
| `min_grade_index` | select | `0` | No |
| `max_grade_index` | select | `0` | No |
| `submit` | submit | `Search` (only if used to submit) | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](superworld-comics-options.tsv) contains 96 option rows in markup order.

## December 1 browser outcomes

| Search criteria | Owner-reported outcome |
| --- | --- |
| Batman, grader unrestricted | 152 results. |
| Batman #67 | One matching result. |
| Batman issue list | Three matches: #67, #72 and #78. The exact submitted list literal was not supplied. |
| Batman issue range | Six matching results. The range endpoints and submitted URL were not supplied for this case. This observation is separate from SWC-24. |
| Batman, No Third-Party Grading | 150 results, all confirmed raw by the owner. |
| Title-free CGC | 124 results. |
| CGC exact 4.0 | Seven matching listings. All seven were included in the maximum-only 4.0 results. |
| CGC minimum-only 4.0 | 99 results. The closeout gives a count without a listing-level breakdown. |
| CGC maximum-only 4.0 | 28 results, all CGC and 4.0 or below. The presence of all seven exact 4.0 listings establishes inclusive maximum behavior for this case. |
| Reported grade-range case | 29 results. The actual SWC identifier, tested bounds and listing-level observations were not supplied. Keep this count separate from the defined SWC-11 candidate and the confirmed raw ranges. |
| CGC exact 9.8 | Four matching listings. |
| CGC exact 9.9 | One match, Wonder Woman (2016) #750 at $750. |
| CGC 9.9–10.0 | The same 9.9 listing. Positive 10.0 matching remains unverified. |
| Raw Batman 4.0–5.0 | 17 results. The owner confirmed all criteria. |
| Raw Batman exact 4.5 | Three results, #72, #119 and #120. |

If the two one-sided searches used the same inventory snapshot and overlapped only at the seven exact 4.0 matches, their counts would imply 120 distinct listings. The unrestricted grade control returned 124. The closeout does not establish comparable inventory snapshots or explain the difference. Keep the counts as reported and scope the inclusive upper-bound finding to the observed overlap.

### Grader selections

The captured single selector submits `0` No Preference, `1` No Third-Party Grading, `2` CGC, `3` CGG, `4` CBCS, `5` PGX and `6` PSA. CBCS returned six listings, all CBCS. CGG and PGX each returned zero listings. Their mappings are established and positive matching remains unverified. PSA returned one listing, Spawn #1, PSA 9.6, scarce logo error edition, at $2,500. SWC-23, PSA exact 9.6, returned the same listing.

### SWC-24 fresh private-session replay

The owner pasted the [exact advanced GET URL](https://www.superworldcomics.com/book-results/?title_starts_with=batman&title_contains=&issue_numbers=66-120&publisher_id=0&genre_id=0&age_id=0&tp_grader_id=1&min_grade_index=4&max_grade_index=5&submit=Search) in a fresh private session. All nine returned listings were confirmed as Batman, issues within 66–120 inclusive, raw, and grades within 4.0–5.0 inclusive. This establishes direct replay for that URL, which retains the blank title-contains key, zero-valued defaults and named submit key. The nine listings satisfy the requested bounds. The observation does not identify individual endpoint listings.

### Adapter guidance and outstanding verification

- Preserve the captured parameters, grade literals and defaults. Keep prefix searches through `title_starts_with` distinct from substring searches through `title_contains`. The general candidate title binding remains Title Contains. SWC-24 provides separate evidence for the prefix query.
- Native `issue_numbers` has observed single-issue, list and range behavior. The literal `66-120` is documented for SWC-24. Recover the exact list syntax before implementing it. Issue lists and ranges remain exploratory Phase 1 research.
- No Preference leaves grading company unrestricted. The captured selector has neither an any-certified value nor a native multi-company OR value. The subsequent approved company policy permits separate links for supported requested companies.
- Disclose unenforced price and foreign-edition constraints. The captured form exposes no corresponding controls, and currency remains unknown. Displayed dollar signs do not establish a currency code.
- Priority research is complete. Broader replay, parameter omission, positive CGG/PGX/10.0 matching, and other untested controls remain open. The #062 custom GET passed [scoped owner acceptance](../../TESTING.md#superworld-comics-owner-review) in #063. Behavioral observations remain scoped to the reported queries.

## #062 local implementation

SWC-form-vocabulary compares both complete captured selectors against the shared scale. Each has 32 options: unrestricted `0` labeled (None), all 25 shared numeric grades, and six dealer-specific numeric values (5.8, 6.2, 7.8, 8.2, 9.3 and 9.5). No disabled options or other nonnumeric descriptors were captured. Minimum and maximum use the captured literal for each grade and match each other across the vocabulary. Exact uses the same value on both bounds. The shared 0.5–10.0 range sends `0.5` and `10`. Source-only options stay in the [capture](superworld-comics-options.tsv) and outside the shared inputs. The capture also contains all seven grader values. CGG remains a distinct recorded option outside the current shared controls.

The custom GET follows the existing `title_contains` binding and leaves `title_starts_with` blank. Title is presented as approximate substring matching. The native issue field receives one numeric issue, with a leading # stripped and the remaining digits preserved. Lists and ranges stay outside the shared integration. The adapter retains blank title and issue fields, zero publisher, genre and age defaults, zero unset grade or grader controls and `submit=Search`. No price or edition-origin filter was captured. Requested price boundaries are disclosed independently and price-only searches are unavailable. Currency stays unknown in the directory. The foreign-edition exclusion remains unenforced, and inclusion coverage is unverified.

The approved company planner represents CGC, CBCS, PGX and PSA with separate single-company links. Raw sends `1`. Certified-only without a representable requested company has no native control. Preserve other applicable criteria and disclose broader results and named omissions. CGG is neither CGC nor a translation of Other. Positive CGG and PGX matching remains unverified after historical zero-result probes. Numeric bounds preserve inclusive search intent and disclose the inability to guarantee raw interval overlap.

SWC-local-integration covers fifth-dealer order, independent failure, diagnostics privacy, operational disclosures and exact Open and Copy URLs. The generated queries have no equivalent fully recorded historical request, so their native criteria remain incompletely verified. Local tests do not promote historical inventory observations. [Owner review](../../TESTING.md#superworld-comics-owner-review)

### #062 historical reconciliation

- The exact [SWC-24 replay](#swc-24-fresh-private-session-replay) remains intact. The local scope fixture compares endpoint, order and shared defaults and verifies that the app sends the title through Contains, leaves Starts With empty, and omits the exploratory issue range. SWC-24 establishes replay of the historical prefix/range URL and supports the transport decision. It supplies no filtering verification for the changed parameters.
- Local issue and raw fixtures reflect the criteria of SWC-02 and the grouped raw cases, including Batman 4.0–5.0 and exact 4.5. The original title mode and final URLs remain unspecified. SWC-03 and SWC-04 remain separate exploratory list/range observations. The omission probes SWC-05, SWC-06 and SWC-14 remain planned.
- Title-free CGC fixtures cover unrestricted grade, exact/minimum/maximum 4.0, exact 9.8 and 9.9 and the 9.9–10.0 range. The 124 baseline and the 99/28/7 reconciliation still yield the unexplained four-listing gap under the same-snapshot assumption. The inclusive maximum finding applies to the historical 4.0 comparison. Positive 10.0 matches remain unverified. SWC-unattributed-29 preserves the unattributed range count separately from SWC-11.
- CBCS positive and PGX zero-result observations and PSA exact 9.6 have separate mapped local parameters. CGG remains manual discovery and historical evidence. No positive native matching is inferred from selector availability. [Behavioral reconciliation](../BEHAVIORAL_TEST_PLAN.md#superworld-december-1-test-reconciliation)
