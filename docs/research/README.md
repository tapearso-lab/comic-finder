# Dealer technical research

Discovery completed November 29, 2026 (US Central) for all 17 original directory records. The current directory contains 12 active dealers, all with completed priority research (100%), and five archived or deferred candidates. Start with the [capability matrix](DEALER_CAPABILITY_MATRIX.md). Each linked report identifies source URLs, observations and gaps. The six TSV files snapshot literal public form mappings, including 413 preserved QualityComix rows. They are evidence for adapter design and carry no release verification status.

## Method and evidence

1. Start with official public documentation and the directory homepage. Use ordinary unauthenticated GET requests, limited to the homepage and selected search interfaces. Stop on a 403 or challenge. Initial discovery used no result-page pagination, API calls, authenticated searches or search submissions. Some public search interfaces include results by default. The investigation extracted form metadata only.
2. Parse public HTML locally. Record declared actions, methods, named controls, selected/default values, and relevant inline submission logic. Preserve dropdown order, duplicate labels, blank values and dealer-specific grade values. HTML entities are decoded and labels use browser-style whitespace normalization.
3. Separate visible controls and published links from endpoint behavior. Cookie presence is recorded without values. No raw HTML, account data, session values or challenge material is included. Public taxonomy labels in dropdowns are recorded as shown, including publisher and creator credits.
4. For release verification, check the dealer's access terms and use a small number of ordinary manual browser searches where permitted. Record the exact request, applied filters and any limitations by method and criterion. Report blocked access without trying to bypass it.

| Status | Meaning |
| --- | --- |
| Publicly documented | The cited dealer or platform describes the feature. Platform documentation alone establishes neither dealer access nor authorization. |
| HTML confirmed | The returned form declares the control, value or action. A cookie-free request loaded the form, with search execution still untested. |
| Observed URL | A public page or source supplies the link. The meaning and stability of its query parameters remain untested. |
| Behaviorally verified | Browser testing confirmed how the search handles representative inputs. Scope this status to the tested criteria. |
| Unverified | The evidence is insufficient. A missing control in the inspected form leaves other interfaces open. |
| Unsupported | The cited interface or official documentation explicitly rules out the capability. |
| Blocked | Direct HTTP returned an access denial or a challenge. Documentation findings can still be reported separately. |

The form tables use `""` for empty values. Checkbox values describe what would be submitted if selected. Unchecked values are omitted, and named submit-button values depend on the submitter. The `default` TSV flag denotes selection in the server-rendered markup or the first single-select option when none is explicitly selected. The exact field values in these files are snapshots and may drift.

## Adapter priorities

1. **Validate the existing GET forms first.** QualityComix, ComicConnect, Reece's, Superworld and Dale Roberts are the strongest candidates for shared, parameterized forms. Worldwide Comics exposes GET search on its owner-approved canonical domain. Use its numeric grade observations within their tested scope. Keep grade IDs, numeric strings, condition descriptors and selector sentinels dealer-specific.
2. **Use a shared keyword pattern for simpler forms.** WTC Comics and High Grade Comics expose basic keyword GET forms. Keep fixed parameters where the form supplies them. Title and issue terms are keywords until verified separately.
3. **Keep safe navigation options for unresolved access.** For blocked or app-first dealers, prefer an official homepage or a user-initiated external site-restricted search only after confirming the right domain. External search is index-dependent and provides no verified inventory filtering. An inaccessible search leaves inventory unknown.
4. **Treat programmatic access separately.** eBay documents an OAuth-based Browse API with production approval. See [HipCommerce read-only access and remaining gates](dealers/hipcomic.md#hipcommerce-access). Reece's terms discuss access to user data. Shopify and WooCommerce platform documentation establishes no dealer-specific integration. Use permitted browser navigation for Phase 1.

## Manual validation progress

Prompt #018 migrated the [dealer directory](../../data/dealers.json) to version 1. This records existing evidence and candidate methods. Release eligibility still requires implementation and method acceptance.

ComicConnect grading investigation T08A–T08H is complete. Tested title-free and CGC behavior is documented alongside provisional grade translations, catalog inconsistencies and the required dealer warning. Broader ComicConnect verification remains open. [ComicConnect report](dealers/comicconnect.md)

QualityComix advanced GET replay, filter recognition and title-free CGC 9.9 matching have browser evidence. Sampled results support equal CGC 9.8 bounds, raw grade filtering and the tested price cap. The existing mappings are complete, and deferred checks remain in the dealer report. [QualityComix test record](BEHAVIORAL_TEST_PLAN.md#qualitycomix-browser-outcomes)

Reece’s Rare Comics direct GET replay loaded. Reported title-free counts support individual and combined CGC/CBCS filtering, exact grades, inclusive ranges and one-sided grade bounds. Priority testing is performed and documented, including visually verified exact issue and maximum-price matches, price-range count evidence and the Batman raw/mixed inventory controls. Priority behavioral validation is complete. On November 30, fresh private-session replay returned both expected Action Comics #520 listings with company unrestricted. Grader-specific fresh replay remains unconfirmed. [Reece’s browser outcomes](BEHAVIORAL_TEST_PLAN.md#reeces-rare-comics-browser-outcomes)

Dale Roberts Comics priority validation is complete. Native matching, title-free searches, the tested holder selections, and inclusive grade and price behavior are recorded for the observed inventory. The issue route uses keywords and the combined holder is limited to CGC/CBCS. The owner designated fixed USD and confirmed fresh private GET replay with unused blank keys omitted for DRC-16. [December 1 outcomes](dealers/dale-roberts-comics.md#december-1-browser-outcomes)

## Manual validation still required

Superworld Comics priority validation is complete. The owner recorded native issue probes, scoped grade boundaries and exact SWC-24 private replay. Omission, price and foreign-edition behavior remain open. [Superworld outcomes](dealers/superworld-comics.md#december-1-browser-outcomes)

MyComicShop priority validation is complete. Owner-performed tests established scoped advanced GET replay, grade and advertised-price behavior, and reprint exclusion by publication year. Exact one-sided 8.0 queries, MCS-06 private replay and the MCS-13 minimum-price URL are recorded. USD is owner-designated for advertised prices. Automatic broadening and auctions require disclosures. [MyComicShop results](dealers/mycomicshop.md#december-2-owner-browser-results)

High Grade Comics priority validation is complete for Bob’s Book Finder. The owner recorded native issue and grading behavior, inclusive advertised USD price bounds and exact HGC-09A replay. Quick search and Google remain separate candidates. [Owner browser results](dealers/high-grade-comics.md#december-4-owner-browser-results)

WTC Comics priority validation is complete. Owner tests distinguish keyword search from title-free catalog facets, with issue false positives, grader tag errors and USD storefront conditions preserved. [WTC findings](dealers/wtc-comics.md#december-5-owner-browser-outcomes)

Gray Skull Hobbies was removed from active Phase 1 scope by owner decision. The [research report](dealers/gray-skull-hobbies.md) and [archived plan](BEHAVIORAL_TEST_PLAN.md#gray-skull-hobbies) preserve #031. No owner tests are required. Harley Yee Rare Comics is also outside active scope by owner decision. Its [research](dealers/harley-yee-rare-comics.md) and [prepared tests](BEHAVIORAL_TEST_PLAN.md#harley-yee-rare-comics) remain archived for reconsideration after the new site launches. Worldwide Comics priority validation is complete. Its [owner run](BEHAVIORAL_TEST_PLAN.md#worldwide-comics-december-5-test-reconciliation) covers exact replay, numeric grade and price behavior, and optional For Sale filtering. Phase 1 remains user-initiated browser navigation. ComicLink priority validation is complete. Exchange and auction replay, price semantics, and remaining scope differences are recorded separately. Heritage Auctions priority validation is complete for Current Auctions. Fixed-price follows the owner’s deferral. HipComic priority validation is complete. The [owner run](BEHAVIORAL_TEST_PLAN.md#hipcomic-december-5-test-reconciliation) covers keyword approximation, discrete grades, fixed-price boundaries and exact private replay. Currency remains unknown. Shortboxed is deferred from Phase 1. Historical priority research established manual web search, limited external keyword utility and fresh private navigation to the unfiltered marketplace. Portable query URLs and authorized programmatic access remain unresolved. [Owner reconciliation](BEHAVIORAL_TEST_PLAN.md#shortboxed-december-5-reconciliation). Raremarq was deferred by owner decision after desktop tests showed insufficient practical comic search precision. Its [archived directory record](dealers/raremarq.md#archived-directory-record) and [original and executed tests](BEHAVIORAL_TEST_PLAN.md#raremarq) retain its discovery and authorized API assessment. The ID is reserved for future reconsideration. eBay was strategically deferred to future market research. Its [archived record and evidence](dealers/ebay.md#archived-directory-record) and [unexecuted browser plan](BEHAVIORAL_TEST_PLAN.md#ebay) are preserved. All 17 original candidates have a recorded disposition. [Heritage reconciliation](BEHAVIORAL_TEST_PLAN.md#heritage-auctions-december-5-test-reconciliation) [Owner results](dealers/comiclink.md#december-5-owner-browser-outcomes)

- Run narrow title-and-issue and grade-only searches, then repeat in a fresh session and, where appropriate, with JavaScript disabled. Verify whether visible controls survive submission and whether the destination applies them.
- Check exact grades, either bound alone, equal bounds, inclusive endpoints, raw/certified and grader combinations, and special condition values. Confirm label semantics independently for each company. Check price, publisher and pedigree controls where observed.
- Distinguish auction, fixed price, offers and sold history. Confirm pending and preorder behavior where the interface exposes it, and record unsupported or unavailable controls as explicit outcomes.
- Confirm terms and authorized access before integrating programmatic methods.

The [implementation readiness matrix](../IMPLEMENTATION_READINESS.md#dealer-implementation-matrix) consolidates the 13 active dealers. Dealer reports and exact owner URLs remain authoritative.

[Reece’s December 6 owner evidence](dealers/reeces-rare-comics.md#december-6-owner-acceptance) adds scoped capped, bounded and independent minimum asking-price checks. Selected-grader private replay remains open.
