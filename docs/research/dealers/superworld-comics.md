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
- No Preference leaves grading company unrestricted. The captured selector has neither an any-certified value nor a native multi-company OR value. Separate company-specific links are a possible future design and require approval.
- Disclose unenforced price and foreign-edition constraints. The captured form exposes no corresponding controls, and currency remains unknown. Displayed dollar signs do not establish a currency code.
- Priority research is complete. Broader replay, parameter omission, positive CGG/PGX/10.0 matching, and other untested controls remain open. Method acceptance and implementation remain pending.
