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
- The version 1 candidate uses a proposed adapter identifier for composing `q` and serializing repeated blank `TVGroupID` entries. A fixed-query dictionary cannot represent those repetitions. Keep the exact tested blanks and defaults in replay evidence until omission equivalence is established. No adapter is implemented.
