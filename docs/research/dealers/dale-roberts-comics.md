# Dale Roberts Comics

**Discovery November 29, 2026 (US Central).** HTML confirmed. **Priority browser validation December 1, 2026 (US Central).** Owner-reported checks are recorded below.

- [Directory homepage](https://www.dalerobertscomics.com)
- Initial direct homepage response: HTTP 200.
- External fallback candidate: `site:www.dalerobertscomics.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [advanced search](https://www.dalerobertscomics.com/advanced-search) exposes keyword and title, publisher, age, label, grade and price bounds, pedigree and genre. Label here groups holders: Unslabbed Only → `raw`, CGC Only → `cgc`, CBCS Only → `cbcs`, and CGC & CBCS Only → `cgc_cbcs`. It exposes no separate certification label category. Both grade lists contain No Grade with submitted value `0.1`. Preserve that value as a dealer sentinel. No standalone grading-company, issue, listing-type, availability, preorder or pending control appeared. GET is declared. Search scripts, authenticated features, public inventory API and automation permissions remain unestablished.

## Basic form

[Source HTML page](https://www.dalerobertscomics.com). Action `GET https://www.dalerobertscomics.com/search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | text | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

## Advanced form

[Source HTML page](https://www.dalerobertscomics.com/advanced-search). Action `GET https://www.dalerobertscomics.com/advanced-search`.

| Name | Type | Initial value or submitted value | Required in HTML |
| --- | --- | --- | --- |
| `q` | search | `""` | No |
| `title` | text | `""` | No |
| `publisher` | select | `""` | No |
| `age` | select | `""` | No |
| `label` | select | `""` | No |
| `condition` | select | `""` | No |
| `condition_max` | select | `""` | No |
| `pedigree` | select | `""` | No |
| `price` | text | `""` | No |
| `price_max` | text | `""` | No |
| `genre` | select | `""` | No |

Hidden controls: none in the inspected form. The page response set a cookie. Search-session dependence was untested. No CSRF field was observed in this search form.

[Complete dropdown extract](dale-roberts-comics-options.tsv) contains 149 option rows in markup order.

## December 1 browser outcomes

The product owner reported the outcomes from the Prompt #021 run (DRC-01–DRC-16) for the #022 closeout. The record preserves the observed criteria below. The #021 URLs were preparation candidates. The final run used DRC-14 for the maximum-price revisit, DRC-15 for minimum price and DRC-16 for the price range. The available closeout does not assign individual outcomes to DRC-01–DRC-13 or preserve final URLs for those earlier cases.

- Native basic and advanced searches returned matching inventory. Batman #130 keyword searches returned two raw 4.5 copies at $99.99 each. No dedicated issue-number control was captured. Evidence for the Batman keyword query does not establish general exact issue parsing.
- Title-free searches worked. Any Label, Unslabbed Only, CGC Only, CBCS Only and CGC & CBCS Only were tested. The combined option expresses the CGC/CBCS pair. Results for arbitrary company sets or every certified company remain unverified.
- Certified searches demonstrated inclusive exact, minimum-only, maximum-only and bounded grade behavior in the observed inventory. The closeout does not supply the individual certified grades, listings or exact URLs. Raw Batman 4.0–5.0 included both grade endpoints.
- Advanced results were grouped by series, with expandable listings. The owner observed series ordered by descending match count. The initially displayed listings and counts do not establish exhaustive inventory or a guaranteed sort order.

The observed parameter examples were `title=batman`, `label=raw`, `label=cgc_cbcs`, `condition=4.0`, `condition_max=5.0`, `price=129.99` and `price_max=149.99`. The other literals and field names remain traceable to the captured forms and option extract.

### Final price tests

Each case used Batman, Unslabbed Only and grades 4.0–5.0. The table lists the displayed results inspected by the product owner. The original price report did not include full URLs. Prompt #022B supplied the exact DRC-16 replay URL below.

| Test | Price input | Displayed matches | Outcome |
| --- | --- | --- | --- |
| DRC-14 | Maximum $99.99 | Batman #130, 4.5, $99.99 (two copies); #183, 4.5, $79.99 | All three qualified, including two at the cap. The final revisit supersedes the provisional result and confirms the inclusive maximum for this query. |
| DRC-15 | Minimum $129.99 | Batman #114, 4.0, $129.99; #119, 5.0, $159.99; #124, 5.0, $139.99; #148, 4.0, $149.99; #163, 4.0, $149.99; #251, 4.5, $374.99 | All six qualified, including one at the floor. Inclusive minimum confirmed for this query. |
| DRC-16 | $129.99–$149.99 | Batman #114, 4.0, $129.99; #124, 5.0, $139.99; #148, 4.0, $149.99; #163, 4.0, $149.99 | All four qualified, including both price boundaries. Inclusive range confirmed for this query. |

### Fresh private-session DRC-16 replay

On December 1, 2026, the product owner pasted the [exact advanced GET URL](https://www.dalerobertscomics.com/advanced-search?label=raw&title=batman&condition=4.0&condition_max=5.0&price=129.99&price_max=149.99) into a fresh private session. It retained Batman, Unslabbed Only, grades 4.0–5.0 and prices $129.99–$149.99. The four displayed results exactly matched DRC-16 in the table above, including both price boundaries.

The URL omits the blank `q`, `publisher`, `age`, `pedigree` and `genre` keys. Direct GET replay and omission worked for this specific query. The captured form-default bindings remain in the directory, and omission in other combinations is unverified.

### Outstanding verification

Priority behavioral research is complete. Replay and omission for other parameter combinations, foreign-edition coverage and filtering, broader certification coverage, and other untested controls remain open. The DRC-01–13 summaries retain their original scope. No further testing is required for this milestone. UI grouping leaves coverage beyond the inspected results unknown. Adapter implementation and method acceptance are pending.

Prompt #022B designates fixed USD by product owner approval under the [currency policy](../DEALER_METADATA_SCHEMA.md#currency). The browser evidence records the displayed dollar prices. The currency code comes from the owner designation.
