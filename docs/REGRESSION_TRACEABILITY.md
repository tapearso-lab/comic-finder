# Regression traceability

Use the [suite](../tests/suite.mjs), [fixture catalog](../tests/dealer-fixtures.json), [traceability index](../tests/traceability.json) and [coverage report](../tests/report_traceability.py) together. The [directory](../data/dealers.json), dealer reports and [behavioral plan](research/BEHAVIORAL_TEST_PLAN.md) own original criteria, outcomes, exact URLs, dates and qualifications. The detailed report resolves those references and provides reverse links from tests to evidence.

Run `python3 tests/run_cli.py` for combined validation. Select `--tables` or `--details` on that invocation for expanded results. See the [local workflow](TESTING.md#local-regression-workflow).

Development [tiers](TESTING.md#development-and-qualification-tiers) retain the complete CLI and trace pass. The development inventory only describes registered groups. Browser selection counts do not extend evidence coverage.

## Inventory and counting

The #057 inventory covers all 13 active dealers, captured discovery, and separately identified owner acceptance, shared behavior, defects and research gaps. Four archived reports were reviewed and verified unchanged. They are outside the current implementation denominator. The unit is a stable dealer/evidence key or named acceptance scenario. Grouped records with unavailable individual attribution remain grouped. Observations sharing a prepared test ID can stay separate when their actual criteria differ. Shortboxed SB-01 and Worldwide WWC-01 reference their constituent evidence as aliases. Local presentation and live tests remain separate when they verify different claims. A missing URL or setting remains missing.

- **Full** covers the recorded application scenario. For T3 this includes both destinations. Actual external navigation remains separately controlled by the dealer.
- **Partial** links local tests while retaining an external portion of the historical scenario. The separate local-completeness column measures coverage of the application-controlled portion.
- **Uncovered** flags an implemented deterministic gap. The validator rejects unexplained gaps.
- **Planned** records future implementation work, including route and parameter expectations derived from discovered interfaces.
- **Manual** covers live behavior, physical-device checks or historical or alternate route observations that supply no local target for the accepted adapter.
- **Insufficient** marks missing attribution, controls or observations. For example, MCS-07 has only a count and the original Superworld 29-result range cannot be reconstructed.

The local denominator is full plus partial plus uncovered for implemented/shared scenarios. The comparison is against the committed #056 suite. The 26 new Dale query fixtures add complete outgoing parameter comparisons for cases that previously used individual criterion, equivalent-input or different-scope assertions. The shared additions cover exact combined Open/Copy, bounded CGC/PSA and CGC/CBCS, and visible Clipboard fallback. Percentages refer to the inventoried application contract.

## Dale verification evidence

[DRC-A, DRC-C and DRC-A0](HTTP_BETA_READINESS.md#094-b6a-dale-filtered-inventory) map to [A](../tests/dale-a.txt), [C](../tests/dale-c.txt) and [A0](../tests/dale-a0.txt) in the standalone [094-B6a Dale tests](../tests/grants.test.mjs). These check Worker response handling, separate from the unchanged native planner catalog. Retain [092-D controls](HTTP_BETA_READINESS.md#092-d-dale-roberts-inventory-evidence) and the [shared verification presentation](../tests/suite.mjs).

[B6n](TEST_EVIDENCE.md#094-b6n-paragraph-checks) extends A in grants.test.mjs with paragraph and wrapper variations, missing and changed merchandising, incidental text, conflicting notices and incomplete markup. Retain the B6k mappings below.

B6k maps capture 12 and A to issue-specific zero, C and capture 4 to reflected generic zero, A0 and Batman grids to unchanged positives. [Grants regressions](../tests/grants.test.mjs) vary the C form with A markup synthetically and exercise primary conflicts, shelf independence and diagnostics. Browser 087C-FE-1 checks the shared zero representation, details and actions at both widths. [Evidence](TEST_EVIDENCE.md#094-b6k-offline-checks).

## Adding a trace

Assign a stable fixture ID. Include normalized criteria or lossless test inputs, dealer, expected method, exact URL or parameter lists, link availability, relevant dispositions, codes and omissions. Preserve scope in the cited evidence. Keep scores, stock counts and expected dealer-state changes out of deterministic output. Use standalone tests for behavior that does not fit the shared fixture. Link evidence to tests in the index and run the report to verify both directions, stable IDs and local sources.

When a dealer changes its interface, preserve the original record and scope new evidence to the changed behavior. Update only affected fixtures. Justify any live retest and use a positive and contrasting control where possible. The local browser verifies Open and Copy destinations with a stub clipboard and does not follow dealer links.

## Implementation backlog by dealer

| Dealer | First local fixtures and evidence boundaries |
| --- | --- |
| ComicConnect | The local adapter uses captured All and historical fixed fields. Preserve planned Comics URLs and T08 scopes independently. The #066A terminal 9.9 approximation is tested. [Reconciliation](#comicconnect-scenario-reconciliation) |
| QualityComix | #060 implements paired issue fields and grade IDs. Historical planned URL comparisons omit the optional pending exclusion. [Case reconciliation](#qualitycomix-scenario-reconciliation) |
| Superworld | Preserve the exact SWC-24 replay and assert where the app’s substring and numeric-single-issue route differ. Grade mappings, grader IDs and native defaults have local coverage. |
| MyComicShop | Preserve combined and maximum replay, repeated empty keys, exact grades and price floor. Warn about reprints, price basis and catalog entries versus purchasable copies. |
| High Grade Comics | Use the [prepared backlog](#high-grade-comics-next-slice). |
| WTC Comics | Compare keyword and catalog routing, quote encoding, discrete grades, repeated graders and exact WTC-09C. Verify the dealer-specific In stock facet and USD gating separately. |
| Worldwide Comics | Retain the issue placeholder and exact WWC-08 replay. Test status and price mapping and recurring manual-verification warning. Preserve ambiguous raw grades. |
| ComicLink | Separate Exchange and Auction defaults, scope and price meaning. Cover NG/PG leakage, pending stock, grouped holders and both replay cases. |
| Heritage Auctions | Preserve Current Auctions and HA-07. Cover title approximation, grade group averages and current bid versus final cost. |
| HipComic | Preserve HC-08, keyword approximation, company and grade expressions, fixed-price limits and listing type. Retain qualifications around repeated grade and currency. |
| Shortboxed | Test marketplace navigation with explicit manual filtering. Preserve the observed listing URL separately. External keyword utility and deep-link support remain scoped. |

## High Grade Comics next slice

Prepare HGC-09A and HGC-19 exact fixtures for prefix title, issue, CGC, equal/bounded numeric grades, prices and retained zeros and blanks. HGC-20–24 support title-free CBCS, PGX, PSA and any-certified controls and raw bounded search. PSA and title-free 9.9 had zero results. Plan local serialization and incomplete-validation cases. HGC-25 documents substring behavior as a separate candidate. Verify dynamic, submit, the single grader selector, numeric grade indexes, both price fields and the separation of inventory location from edition origin. Test multiple-company planning against current IR-003 once a representation is reviewed. Keep the quick and external candidates separate. [Dealer evidence](research/dealers/high-grade-comics.md#december-4-owner-browser-results) · [Approved OR policy](DECISIONS.md#052-ir-003-revision-after-owner-acceptance)

Reuse exact HGC-09A and HGC-19 evidence when the accepted implementation emits those URLs with the tested defaults. Ask for one owner card review if a new selection or warning materially affects coverage. A concise statement of coverage and one copied URL suffice. Open a live page only if the route, query or behavior claim materially differs from recorded evidence. Use a positive and contrasting control. A fresh private replay is justified for a newly relied-on direct link or suspected session dependence. Request a screenshot only for ambiguous control state, grade labels or listing distinctions. Existing shared form, Copy, Reset and layout evidence carry forward.

The #058 adapter generates seven historical URLs verbatim. HGC-25 remains a planned substring route with a separate executable regression proving the current prefix boundary. The basic, external, homepage discovery and generic fallback records remain planned. HGC-01–08 remains insufficient for individual attribution. [Owner review](TESTING.md#high-grade-comics-owner-review)

## Native grade vocabulary backlog

Prompt #058B reviewed the active roster's existing artifacts. Use the documented route and form when interpreting each extract. Captured options can be broader or narrower than the shared 25-grade scale, and recorded options and observed inventory behavior remain separate.

| Dealer or route | Captured vocabulary and implementation backlog |
| --- | --- |
| High Grade Comics advanced | Both complete selectors are captured. All 25 shared values map in minimum, maximum and exact modes. HGC-grade-vocabulary links exhaustive local URL checks to the capture. [Research](research/dealers/high-grade-comics.md#058b-firefox-grade-selector-capture) |
| Reece’s and Dale Roberts advanced | Each has 27 saved options per bound. The Batch 1 audit and closeout below confirm complete standing coverage. [Reece’s options](research/dealers/reeces-rare-comics-options.tsv) · [Dale options](research/dealers/dale-roberts-comics-options.tsv) |
| QualityComix advanced | Complete lists of 29 options per bound supply all 25 shared grades. Both selectors are compared against the saved capture in the local suite. [QualityComix options](research/dealers/qualitycomix-options.tsv) |
| Superworld advanced | Each selector has 32 captured options, supplying all 25 shared values. Both bounds are checked against the capture. [Superworld options](research/dealers/superworld-comics-options.tsv) |
| ComicConnect advanced | Both 77-option selectors contain all 25 shared grades. The suite independently checks the captured bindings and distinguishes documented values from terminal limitations. [Option extract](research/dealers/comicconnect-options.tsv) |
| Worldwide Comics advanced | The saved Condition selector has 26 options with serialized threshold lists. Capture and evidence are specific to that selector. Exact and custom ranges, maximum-only behavior and ambiguous traditional raw labels require separate treatment. [Option extract](research/dealers/worldwide-comics-options.tsv) · [Dealer findings](research/dealers/worldwide-comics.md) |
| MyComicShop advanced | Complete Firefox capture gives 33 options per bound, including all 25 shared grades. Both bounds are checked independently. [Selector capture](research/dealers/mycomicshop-options.json) |
| ComicLink Exchange and Auction | All four independently captured selectors map the full 25 shared values plus blank. CL-native-vocabulary checks 75 inputs and 150 route-level mappings. [Dealer findings](research/dealers/comiclink.md) |
| Heritage Current Auctions | Six numeric tokens are documented. Local coverage checks the other 19 shared grades as unknown. Capture both native bound inputs before expanding. Preserve the distinction between average lot grades and individual grades. [Dealer findings](research/dealers/heritage-auctions.md) |
| WTC | Fifteen shared values have captured native labels, including both 8.0 aliases. Ten owner-authorized inferred grades are tested separately. Exact, minimum and maximum cases cover all 25 on both routes. Historical availability scope remains separate. [WTC audit](research/dealers/wtc-comics.md#076-shopify-candidate) |
| HipComic | All 25 shared slugs are documented. Exact, minimum and maximum tests cover every shared value, and bounded cases exercise both newly mapped grades. Result-level scope remains sample-specific. [Mapping and audit](research/dealers/hipcomic.md#075-scoped-owner-acceptance) |
| Shortboxed web marketplace | Manual grade UI was observed. A criteria-preserving public search URL and submitted grade vocabulary remain unestablished. Keep navigation and manual filtering separate. [Marketplace findings](research/dealers/shortboxed.md) |

## Batch 1 grade completeness audit

On December 8, 2026, a read-only local audit compared the existing production-path URL generation with each dealer’s saved advanced form options. The audit checked all 25 inputs independently in minimum-only, maximum-only and exact mode, including the blank opposite bound in one-sided searches. All 75 cases per dealer matched the capture. Existing scoped acceptances remain in effect.

| Dealer | Minimum | Maximum | Exact | Native evidence | Permanent grade URL cases |
| --- | ---: | ---: | ---: | --- | --- |
| Reece’s Rare Comics | 25/25 | 25/25 | 25/25 | Complete for `condition_min` and `condition_max`. Each has 27 options, including a blank Any and `NG` for No Grade. Canonical decimal strings pass through directly. [Capture](research/dealers/reeces-rare-comics-options.tsv) | 75 · RR-grade-vocabulary. |
| Dale Roberts Comics | 25/25 | 25/25 | 25/25 | Complete for `condition` and `condition_max`. Each has 27 options, including a blank Any Grade and `0.1` for No Grade. Both decimal maps match the controls. [Capture](research/dealers/dale-roberts-comics-options.tsv) | 75 · DRC-grade-vocabulary. |

| High Grade Comics | 25/25 | 25/25 | 25/25 | Complete for `min_grade_index` and `max_grade_index`. Each has 34 options, including unrestricted `0`. [Capture](research/dealers/high-grade-comics.md#058b-firefox-grade-selector-capture) | 75 · HGC-grade-vocabulary. |

#059 makes the Reece’s and Dale Roberts audit permanent using the same test loop as High Grade. Each of nine registered tests checks 25 grade URLs against the relevant capture, for 225 mapping cases. Both query parameters are asserted in every case, including the documented unrestricted value in one-sided mode. The existing behavioral and URL fixtures retain their original scope. [Coverage requirement](DECISIONS.md#058b-phase-1-native-grade-coverage)

## QualityComix scenario reconciliation

The five browser records link to deterministic fixtures for the documented criteria. T02, T05 and T06 compare with preserved planned URLs after omitting the pending exclusion. T07 and T09 compare documented settings under reviewed app defaults. The fixtures establish serialization and incomplete-verification disclosures. T01, T03 and T04 remain planned live controls, and the basic and external routes remain planned. The advanced form capture is discovery evidence. All 75 grade mappings and the guarded four-dealer integration have permanent local coverage. QC-pending-omission covers the exact Test A serialization and Open/Copy equality. The Test A owner record separately establishes observed execution and shopping controls. QC-061-B is completed manual evidence of the explicit pending comparison. It has no production URL fixture. [Case details](research/dealers/qualitycomix.md#060-historical-case-reconciliation) · [Owner check](TESTING.md#qualitycomix-owner-acceptance)

## Superworld scenario reconciliation

The saved form drives 75 grade URL cases across three registered tests. Sixteen fixtures cover known criteria and serialized URLs under the current app defaults. The SWC-24 guard preserves the exact historical URL and asserts differences in the app’s title and issue fields. The fixtures establish local behavior for reported criteria. They leave individual behavioral observations scoped to their historical evidence. Omission probes and alternate routes remain planned, and the unattributed 29-result range remains insufficient. CGG and exploratory issue lists and ranges remain historical research. [Detailed reconciliation](research/dealers/superworld-comics.md#062-historical-reconciliation)

## MyComicShop scenario reconciliation

The sixth local adapter is `implemented` and passed scoped owner acceptance in #065. MCS-grade-vocabulary now compares both selectors independently against the full saved capture. It covers 75 grade cases across three registered tests, 62 more than #064 and 450 across all six dealers. Full-scale range tests send both documented bounds. The captured combined company label drives dedicated tests for pair, partial and any-certified searches.

The four [#087A](research/dealers/mycomicshop.md#087a-affiliate-attribution) fixtures compare the historical GETs with one appended attribution parameter. The minimum 8.0, MCS-06 and MCS-13 search fields match exactly. MCS-17 also clears both historical year bounds. Title-free 9.9, 10.0 and bounded controls keep their limited historical findings. The isolated headline observations behind MCS-07–09 stay insufficient where settings or attribution are missing. Historical year filtering and alternate routes remain deferred. [Scope and case details](research/dealers/mycomicshop.md#064-historical-url-reconciliation)

## ComicConnect scenario reconciliation

The grade matrix executes 75 local planning cases, including exact and maximum 9.9 with the approved native 10.00 ceiling and a partial exact 10.0 floor. Across seven local adapters the suite exercises 525 cases. The 25 minimum and both native selectors are fully documented. Additional tests cover bounded 9.9 requests, equal native URLs with different original intent and the corresponding dispositions and notices. This establishes local translation coverage while retaining existing live evidence scopes.

Five fixtures link current serialization to captured form and historical observations. The tests compare planned T01 and T02 URLs to their current equivalents and keep the original T08 positive samples and grouped boundary observation at their historical scope. T08 URLs, ancillary settings and replay remain unverified. The #067A cases below record a separate owner replay and comparison. [Scope details](research/dealers/comicconnect.md#066-evidence-reconciliation)

### #067A owner replay coverage

CC-067A links the exact All fixture to owner-assisted fresh replay and the three matching-listing dispositions. Nearby title, issue, grader, range, edition and price requests and superseded evidence retain incomplete verification. CC-067B records the Comics-only parameter comparison and supports a title-only related-series and reprint notice. The browser suite checks the rendered notice and matching-listing label and keeps evidence identifiers internal. Both scenarios preserve the difference between deterministic assertions and sampled owner evidence. [Owner observations](research/dealers/comicconnect.md#067a-owner-replay-and-category-comparison)

### #068A ComicLink evidence reconciliation

The four captured selectors are linked to CL-native-vocabulary. The complete advanced fixtures preserve the recorded or deterministically reconstructed forms while the older CL-09A and CL-09B URLs remain historical. Basic route observations stay planned for research. Failed simplified submissions and the failed dual independent flags inform negative regression expectations. CL-N18 supports a CBCS sample but leaves the price disposition incomplete. CL-N19–22 inform the scoped Exchange fallback. [Owner test log](research/dealers/comiclink.md#068a-owner-captures-and-observations)

### #069 ComicLink scoped acceptance evidence

Six separate owner replay records trace to the exact URL and scope regression. It checks the pinned generated URLs, method acceptance, lack of runtime evidence promotion, and the Exchange CBCS omitted-price case. The browser suite independently checks clipboard equality, disclosures and method isolation. [Owner replay outcomes](TESTING.md#069-comiclink-scoped-owner-acceptance)

### #069B runtime metadata equivalence

RM-runtime links artifact determinism, contract validation, isolated failure handling and both browser mounts to the generated directory contract. The existing dealer scenarios and historical fixtures also exercise authoritative-versus-runtime search model parity under the same inputs. [Runtime validation](TESTING.md#069b-runtime-directory-validation)

### #070 Worldwide Comics

Two shared fixtures pin the advanced combined and title-free paths. The combined fixture also preserves the exact WWC-08 historical replay independently. WWC-070-grade adds 75 certified planning assertions against the captured vocabulary and the WWC-05B terminal token. Separate cases test raw and unrestricted-condition omission, unsupported companies, precise price serialization, scoped incomplete dispositions, availability disclosures, clipboard equality and synthetic evidence isolation. The same inputs exercise exact authoritative-versus-runtime parity. [Route mapping and historical limits](research/dealers/worldwide-comics.md#070-advanced-adapter)

### #071 Worldwide Comics scoped acceptance

WWC-A01–A03 are three new exact-case owner observations on the advanced method. A shared regression verifies the application URLs against the captured strings, unchanged criterion disclosures, acceptance state, and projected evidence predicates. Raw grade omission remains explicitly unenforced. The existing local browser Copy URL checks and historical WWC-08 fixture retain their original scope. [Acceptance results](TESTING.md#071-worldwide-comics-scoped-owner-acceptance)

#073 adds exact Heritage HA-A01 and HA-A02 acceptance fixtures. The first preserves the inconclusive empty observation, and the second checks representative company and grade matching with incomplete bid exclusion validation. [Acceptance trace](TESTING.md#073-heritage-scoped-owner-acceptance)

Shortboxed evidence and its manual comparison remain in the traceability report under the deferred portfolio. The report reads the archived snapshot while runtime planning uses only the 12 active dealers. [Archived record](research/dealers/shortboxed.md#archived-directory-record)
