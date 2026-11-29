# Superworld Comics

**Checked 2026-11-29 (US Central).** HTML confirmed. Search behavior untested.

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

## Outstanding verification

Validate native grade-bound behavior and third-party-grader choices, especially whether a title-free minimum or maximum works. Compile unverified filters only after confirming their meaning in normal browser use. See the [methodology and status definitions](../README.md).
