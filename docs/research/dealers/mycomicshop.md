# MyComicShop

**Checked 2026-11-29 (US Central).** Direct access blocked. Capabilities below come from official public documentation where available.

- [Directory homepage](https://www.mycomicshop.com)
- Initial direct homepage response: HTTP 200.
- A targeted advanced-page request also returned HTTP 200 with an Incapsula challenge. Both response bodies were classified after the request batch. No challenge resource was requested.
- External fallback candidate: `site:www.mycomicshop.com` with title, issue and supported keyword approximations. Index coverage and search behavior were untested.

## Capabilities and limitations

The [official advanced search](https://www.mycomicshop.com/advancedsearch) documents title, publisher, publication date, new-release timing, minimum price, grading company, signature status and signer, grade bounds and pedigree. Its search tips describe issue numbers, comma-separated issues and ranges embedded in title text. The site says setting either grade bound excludes out-of-stock items, and searching issue notes requires an account. [Dealer help](https://www.mycomicshop.com/help) separately documents preorder and auction workflows. The initial discovery could not inspect exact controls, values, method, CSRF or JavaScript. No official inventory API or automation permission was located.

## December 2 owner browser results

Ordinary manual searches succeeded after the earlier Incapsula challenge during discovery. The observations below are owner-reported. The repository closeout did not independently rerun them. See the [test reconciliation](../BEHAVIORAL_TEST_PLAN.md#mycomicshop-december-2-test-reconciliation) for discrepancies between the preparation plan and actual run.

- Advanced searches used GET `/search`. Title and issue share `q`. Results can include reprints and variants. When an exact match is unavailable, the dealer may broaden the query. CBCS Amazing Spider-Man #129 returned other Amazing Spider-Man issues. CBCS #800 returned matching CBCS variants.
- MCS-06 replayed a maximum-grade URL in a fresh private session without CAPTCHA. The exact URL and settings are recorded below. MCS-07 returned 10 items. Its criteria and listing details were not supplied.
- MCS-08 exact 8.5 and MCS-09 grade range passed according to the owner. The MCS-09 bounds and the full settings for both tests were not supplied. The separate minimum and maximum 8.0 tests demonstrated inclusion at 8.0.
- MCS-10 title-free exact CGC 9.9 returned four pages. Four screenshot examples were genuine CGC 9.9. MCS-11 title-free CGC 9.9–10.0 returned five pages with both endpoint grades observed. The record does not establish exhaustive exclusion of other grades. MCS-12 title-free exact CGC 10.0 returned 25 items, all confirmed by the owner as CGC 10.0.
- MCS-13 minimum advertised price $2,250 included the boundary listing and excluded lower-priced listings in the reported test. The exact URL and unrestricted grading settings are recorded below.
- MCS-15 reviewed previously supplied form screenshots and dealer syntax. The exposed controls include grading company, signature fields, grade bounds, minimum price and publication year bounds. Issue lists, ranges and quoted title phrases remain documented syntax pending behavior checks. No exposed raw-only, maximum-price or dedicated foreign-edition control was identified.

### One-sided 8.0 and minimum price evidence

All three URLs search Amazing Spider-Man #129 with grading company unrestricted and retain the tested blanks, including four blank `TVGroupID` entries.

| Case | Exact observed URL and original 1974 issue listings |
| --- | --- |
| Minimum grade 8.0 | [Minimum-grade GET](https://www.mycomicshop.com/search?isadvanced=1&q=amazing+spider-man+129&pl=&minyr=&maxyr=&asm=&minprc=&tpg=&ss=&ssq=&mingr=80&maxgr=&ped=&TVGroupID=&TVGroupID=&TVGroupID=&TVGroupID=&diamondid=). Displayed CGC 9.6 copies at $5,500, $7,250 and $7,350, CGC 8.5 at $2,725, and CGC 8.0 at $2,250. The 8.0 copy supports an inclusive minimum for this query. Reprints also appeared. Original test ID unconfirmed. |
| Maximum grade 8.0 and MCS-06 replay | [Maximum-grade GET](https://www.mycomicshop.com/search?isadvanced=1&q=amazing+spider-man+129&pl=&minyr=&maxyr=&asm=&minprc=&tpg=&ss=&ssq=&mingr=&maxgr=80&ped=&TVGroupID=&TVGroupID=&TVGroupID=&TVGroupID=&diamondid=). Displayed raw VF- 7.5 at $2,400, CGC 8.0 at $2,250, and CGC 6.5 at $1,500. The 8.0 copy supports an inclusive maximum for this query. Reprints also appeared. The owner replayed this exact URL in a private session, and it loaded immediately without CAPTCHA. |
| MCS-13 minimum advertised price $2,250 | [Minimum-price GET](https://www.mycomicshop.com/search?isadvanced=1&q=amazing+spider-man+129&pl=&minyr=&maxyr=&asm=&minprc=2250&tpg=&ss=&ssq=&mingr=&maxgr=&ped=&TVGroupID=&TVGroupID=&TVGroupID=&TVGroupID=&diamondid=). Both grade bounds and the grader were unrestricted. Other fields retained the tested defaults. The owner confirmed the $2,250 listing appeared and nothing below $2,250 was returned. |

These observations do not resolve catalog-versus-purchasable stock or whether omitting blank keys is equivalent.

### Original issue, price and replay

MCS-14 returned the four expected original Amazing Spider-Man #129 listings for CGC 8.0–9.6 and minimum advertised price $2,725. MCS-16 used publication year 1974 as both bounds and excluded reprints. MCS-17 replayed the [exact combined GET URL](https://www.mycomicshop.com/search?isadvanced=1&q=amazing+spider-man+129&pl=&minyr=1974&maxyr=1974&asm=&minprc=2725&tpg=CGC&ss=&ssq=&mingr=80&maxgr=96&ped=&TVGroupID=&TVGroupID=&TVGroupID=&TVGroupID=&diamondid=) in a fresh private session without CAPTCHA and returned the same four expected listings.

| Grade | Advertised price |
| --- | ---: |
| CGC 9.6 | $7,350 |
| CGC 9.6 | $7,250 |
| CGC 9.6 | $5,500 |
| CGC 8.5 | $2,725 |

Scope MCS-17 to the exact URL, including its blank fields and four repeated blank `TVGroupID` entries. Ordinary replay without a challenge establishes behavior for the tested session and URL. Automated access and future challenge-free access remain unestablished.

### Candidate adapter guidance and limitations

- Retain `isadvanced=1` as observed in the tested route. Compose title and issue into one `q` value and use blank `q` for title-free searches. Warn that broadening can return other issues, reprints or variants. Keep quoted phrases, lists and ranges unverified.
- Use `tpg=CGC` and `tpg=CBCS` for the observed individual choices. Blank `tpg` leaves grading unrestricted. `tpg=all` selects third-party graded inventory, with CGC and CBCS positively observed. Broader company coverage and arbitrary multi-company OR are unverified. Disclose unenforced raw-only and multi-company requests.
- Use separate `mingr` and `maxgr` bounds, with equal bounds for an exact grade. Observed literals include 8.0 → 80, 8.5 → 85, 9.6 → 96, 9.9 → 99 and 10.0 → 100. The dealer documents that setting either grade bound excludes out-of-stock items. The supplied results do not independently establish that effect across queries or prove that every returned item is a purchasable fixed-price copy.
- `minprc` filters advertised minimum price. Results can include active and upcoming auctions. Advertised prices may exclude the 3% consignment buyer’s premium, shipping, taxes and other charges. Disclose the lack of a verified maximum price and the distinction from final checkout cost. The owner designated advertised search prices as fixed USD under the approved currency policy in #026B. The designation is owner-supplied.
- `minyr` and `maxyr` are publication-year bounds. Preserve the equal 1974 case as dealer evidence within the existing Phase 1 scope.
- The version 1 candidate uses a proposed adapter identifier for composing `q` and serializing repeated blank `TVGroupID` entries. A fixed-query dictionary cannot represent those repetitions. Keep the exact tested blanks and defaults in replay evidence until omission equivalence is established. The #064 candidate was integrated locally with partial grade vocabulary, completed in [#064A](#064a-firefox-selector-capture).

## #064 local implementation

MCS-grade-vocabulary initially inventoried the #064 evidence independently by bound. Full option lists and their flags were missing before #064A. The recorded blank value means unrestricted on both bounds. The exact 8.5, 9.9 and 10.0 observations and recorded literals establish the documented equal-bound representations, with ancillary settings unrecorded in those cases. The 9.6 literal is evidenced only on the maximum side of the combined URL. The native format is never extrapolated to undocumented grades.

| Shared grade | Minimum | Maximum | Evidence |
| --- | --- | --- | --- |
| 8.0 | `80` | `80` | Exact one-sided GETs above. |
| 8.5 | `85` | `85` | Reported exact MCS-08 and recorded literal. |
| 9.6 | Unknown | `96` | MCS-17 combined URL. |
| 9.9 | `99` | `99` | Reported exact MCS-10, range MCS-11 and recorded literal. |
| 10.0 | `100` | `100` | Reported exact MCS-12, range MCS-11 and recorded literal. |

Both bounds are unknown for 0.5, 1.0, 1.5, 1.8, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 9.0, 9.2, 9.4 and 9.8. Coverage is 4/25 minimum, 5/25 maximum and 4/25 exact. The adapter sends a documented side of a range with explicit disclosure for the unsupported side. Exact intent requires both mappings. In the full-scale case 0.5–10.0, only the documented ceiling is sent. Nonnumeric and incomplete listing conditions retain their provenance outside numeric filter translation.

The sixth local adapter serializes `q` as title and issue keywords separated by a space and strips the leading # on a numeric issue. It preserves the remaining text and case. Both criteria are approximate, and the result card warns about related titles, issue broadening, reprints and variants. Lists and ranges passed as keyword text carry no structured filtering claim. The adapter retains the observed order, blanks and four blank `TVGroupID` entries, with `isadvanced=1`. Year, publisher, signature, pedigree and other unrequested fields remain unrestricted.

At #064, CGC and CBCS used the documented scalar values with separate links and explicit omissions. The initial any-certified interpretation sent `tpg=all`, with CGC and CBCS observed historically. Requested subsets never use that broader value. An unsupported-only company request retains other meaningful filters with disclosure or produces no link. No verified strict raw-only filter was identified. When other criteria can run, disclose possible certified results. No raw-only or maximum-price-only request launches an unrestricted search. The full grader selector and its meaning were reconciled in #064A.

The USD minimum uses `minprc` and sends the normalized decimal string without rounding. Dealer decimal precision and independent boundary handling remain unverified outside the observed integer cases. Maximum is omitted and each requested maximum is disclosed. Equal prices transmit the minimum alone. The price filter is advertised USD under the owner designation. Auctions, fixed-price and consignment listings can differ in price basis or availability. The card mentions eligible consignment premiums, shipping and taxes without applying a numerical fee to all results. The historical 3% note pertains to a possible consignment buyer’s premium, and the repository does not establish universal applicability. The dealer documents a stock effect when a grade bound is used; observed catalog rows and purchase options may differ. Foreign-edition coverage is unverified and an exclusion request is unenforced. Owner-reported issue-level eBay links remain indirect discovery evidence. No eBay endpoint or coverage is claimed.

MCS-local-integration covers six-dealer ordering, exact Open/Copy equality and isolated logging. At #064 implementation was `inProgress`. #064A completed the capture and implementation. Acceptance remains `notRun` and production `notReady`. [Owner review](../../TESTING.md#mycomicshop-owner-review)

### #064 historical URL reconciliation

The exact one-sided 8.0 and MCS-13 $2,250 URLs are reproduced byte for byte when the outgoing keyword text and other criteria match. Their scoped grade listing observations and minimum-price disposition apply only to those outgoing requests. Title and issue remain approximate even in those cases. MCS-06 supplies existing private replay evidence for the implemented native route.

The exact MCS-17 URL remains preserved above. The current equivalent request retains all fields and order, and changes only `minyr` and `maxyr` from `1974` to blank. The app has no year control. That difference prevents transferring MCS-17’s original-issue, grader, grade or price result verification to the generated query. MCS-14 lacks a separately recorded URL and year setting. MCS-16 remains a distinct year comparison. MCS-08/09 retain their incomplete settings, and MCS-10–12 support the documented grade choices without verifying the app’s complete outgoing URL. [Traceability](../../REGRESSION_TRACEABILITY.md#mycomicshop-scenario-reconciliation)

## #064A Firefox selector capture

On December 8, 2026, the owner captured both grade selectors and the grader selector in Firefox using a read-only console inspection. No search was submitted. The [complete capture](mycomicshop-options.json) preserves option order, literal values, labels and flags. Both grade selectors contain 33 enabled options: one unrestricted blank, seven descriptive aliases and the same 25 shared numeric grades. The four grader options are enabled. Every entry reports a false HTML default flag, false disabled flag and no optgroup. Runtime-selected state was not supplied. The unrestricted values remain the documented blanks.

The adapter now maps all 25 shared values for minimum and maximum. Exact searches send the grade ID on both bounds, and the full spectrum sends `5`–`100`. Descriptive aliases remain native research evidence without adding duplicate app choices. Capture establishes accepted parameter vocabulary, while inventory enforcement retains the existing behavioral evidence scopes.

The captured `tpg=all` label is **CBCS, CGC**. This clarifies the earlier interpretation of the value as an open-ended third-party graded choice. Earlier CGC and CBCS observations remain intact. One native link now represents CGC and CBCS together, including when supported companies are the pair within a larger request. Individual supported selections preserve their own literal and any omissions are named. An explicit any-certified request uses the captured pair with a CGC/CBCS-only disclosure. The blank Any option remains unrestricted. Unsupported-only and raw-only handling retain the #064 behavior. The native label supplies intended pair coverage, while exhaustive inventory behavior remains unverified.

MCS-grade-vocabulary now links both independent captured bounds to 75 deterministic cases. MCS-local-integration covers one combined Open/Copy URL. MCS-06, MCS-13 and the scoped MCS-17 comparison remain unchanged. Decimal enforcement, catalog-versus-stock behavior, broader replay and omission, and price, raw and foreign-edition limits retain their prior qualifications. [Owner acceptance preparation](../../TESTING.md#mycomicshop-owner-review)

## #065 scoped owner acceptance

The owner accepted the #064–#064A advanced method in scope using the prior research, selector capture and automated results. Its method is available with scoped passing acceptance. The capture and historical URLs retain their original evidence roles. No additional owner-assisted search, replay, capture or demonstration was required. [Acceptance record](../../TESTING.md#mycomicshop-owner-review)

## #087A affiliate attribution

The owner supplied prior ChatGPT verification of the [official linking instructions](https://www.mycomicshop.com/affiliateprogram/howtolink) for direct search results and the case-sensitive `AffID` parameter. No dealer requests were made during implementation. Commission credit and dealer-side handling have not been tested.

The advanced method’s `fixedQuery.AffID` is public attribution, neither a credential nor a user identifier. The adapter sets it once after the existing search fields. Historical evidence above applies to those search fields only. No new filtering or inventory claim follows from attribution. The shared disclosure catalog supplies the visible commission notice beside Open and Copy. Activity accepts this key only on the reviewed route when the rebuilt URL matches the planner. Export uses saved destinations without adding attribution to old records. [Offline checks and owner review](../../TESTING.md#087a-affiliate-acceptance)
