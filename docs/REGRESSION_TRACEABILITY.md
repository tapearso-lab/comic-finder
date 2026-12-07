# Regression traceability

Use the [suite](../tests/suite.mjs), [fixture catalog](../tests/dealer-fixtures.json), [traceability index](../tests/traceability.json) and [coverage report](../tests/report_traceability.py) together. The [directory](../data/dealers.json), dealer reports and [behavioral plan](research/BEHAVIORAL_TEST_PLAN.md) own original criteria, outcomes, exact URLs, dates and qualifications. The detailed report resolves those references and provides reverse links from tests to evidence.

## Inventory and counting

The #057 inventory covers all 13 active dealers, captured discovery, and separately identified owner acceptance, shared behavior, defects and research gaps. Four archived reports were reviewed and verified unchanged. They are outside the current implementation denominator. The unit is a stable dealer/evidence key or named acceptance scenario. Grouped records with unavailable individual attribution remain grouped. Observations sharing a prepared test ID can stay separate when their actual criteria differ. Shortboxed SB-01 and Worldwide WWC-01 reference their constituent evidence as aliases. Local presentation and live tests remain separate when they verify different claims. A missing URL or setting remains missing.

- **Full** covers the recorded application scenario. For T3 this includes both destinations. Actual external navigation remains separately controlled by the dealer.
- **Partial** links local tests while retaining an external portion of the historical scenario. The separate local-completeness column measures coverage of the application-controlled portion.
- **Uncovered** flags an implemented deterministic gap. The validator rejects unexplained gaps.
- **Planned** records future implementation work, including route and parameter expectations derived from discovered interfaces.
- **Manual** covers live behavior, physical-device checks or historical or alternate route observations that supply no local target for the accepted adapter.
- **Insufficient** marks missing attribution, controls or observations. For example, MCS-07 has only a count and the original Superworld 29-result range cannot be reconstructed.

The local denominator is full plus partial plus uncovered for implemented/shared scenarios. The comparison is against the committed #056 suite. The 26 new Dale query fixtures add complete outgoing parameter comparisons for cases that previously used individual criterion, equivalent-input or different-scope assertions. The shared additions cover exact combined Open/Copy, bounded CGC/PSA and CGC/CBCS, and visible Clipboard fallback. Percentages refer to the inventoried application contract.

## Adding a trace

Assign a stable fixture ID. Include normalized criteria or lossless test inputs, dealer, expected method, exact URL or parameter lists, link availability, relevant dispositions, codes and omissions. Preserve scope in the cited evidence. Keep scores, stock counts and expected dealer-state changes out of deterministic output. Use standalone tests for behavior that does not fit the shared fixture. Link evidence to tests in the index and run the report to verify both directions, stable IDs and local sources.

When a dealer changes its interface, preserve the original record and scope new evidence to the changed behavior. Update only affected fixtures. Justify any live retest and use a positive and contrasting control where possible. The local browser verifies Open and Copy destinations with a stub clipboard and does not follow dealer links.

## Implementation backlog by dealer

| Dealer | First local fixtures and evidence boundaries |
| --- | --- |
| ComicConnect | Preserve category and fixed values. Cover equal and one-sided grade behavior with observed boundary anomalies. Category omission, foreign compatibility and high-grade inclusivity remain open. |
| QualityComix | Map grade IDs, paired issue fields and exact replay. Keep pending and restoration optional and retain the narrower T02/T05/T09 evidence. |
| Superworld | Encode SWC-24 literally. Guard prefix versus contains, individual grader IDs and default zeros. List syntax, unsupported price and foreign-edition criteria need explicit handling. |
| MyComicShop | Preserve combined and maximum replay, repeated empty keys, exact grades and price floor. Warn about reprints, price basis and catalog entries versus purchasable copies. |
| High Grade Comics | Use the [prepared backlog](#high-grade-comics-next-slice). |
| WTC Comics | Compare keyword and catalog routing, quote encoding, discrete grades, repeated graders and exact WTC-09C. Review availability and USD gating separately. |
| Worldwide Comics | Retain the issue placeholder and exact WWC-08 replay. Test status and price mapping and recurring manual-verification warning. Preserve ambiguous raw grades. |
| ComicLink | Separate Exchange and Auction defaults, scope and price meaning. Cover NG/PG leakage, pending stock, grouped holders and both replay cases. |
| Heritage Auctions | Preserve Current Auctions and HA-07. Cover title approximation, grade group averages and current bid versus final cost. |
| HipComic | Preserve HC-08, keyword approximation, company and grade expressions, fixed-price limits and listing type. Retain qualifications around repeated grade and currency. |
| Shortboxed | Test marketplace navigation with explicit manual filtering. Preserve the observed listing URL separately. External keyword utility and deep-link support remain scoped. |

## High Grade Comics next slice

Prepare HGC-09A and HGC-19 exact fixtures for prefix title, issue, CGC, equal/bounded numeric grades, prices and retained zeros and blanks. HGC-20–24 support title-free CBCS, PGX, PSA and any-certified controls and raw bounded search. PSA and title-free 9.9 had zero results. Plan local serialization and incomplete-validation cases. HGC-25 documents substring behavior as a separate candidate. Verify dynamic, submit, the single grader selector, numeric grade indexes, both price fields and the separation of inventory location from edition origin. Test multiple-company planning against current IR-003 once a representation is reviewed. Keep the quick and external candidates separate. [Dealer evidence](research/dealers/high-grade-comics.md#december-4-owner-browser-results) · [Approved OR policy](DECISIONS.md#052-ir-003-revision-after-owner-acceptance)

Reuse exact HGC-09A and HGC-19 evidence when the accepted implementation emits those URLs with the tested defaults. Ask for one owner card review if a new selection or warning materially affects coverage. A concise statement of coverage and one copied URL suffice. Open a live page only if the route, query or behavior claim materially differs from recorded evidence. Use a positive and contrasting control. A fresh private replay is justified for a newly relied-on direct link or suspected session dependence. Request a screenshot only for ambiguous control state, grade labels or listing distinctions. Existing shared form, Copy, Reset and layout evidence carry forward.
