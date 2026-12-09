# Acceptance defects and enhancement backlog

This register tracks application corrections, owner retest and proposed usability work. Dealer evidence remains in its research report. Automated regression coverage does not close a defect or confer method acceptance.

| ID | Priority | Status | Owner finding and correction |
| --- | --- | --- | --- |
| CF-001 | High | Closed · owner retested | Test 10 exposed the former all-or-nothing grader fallback. #052 preserves supported companies and names all omissions. |
| CF-002 | High | Closed · owner retested | Invalid submissions showed a distant banner. #052 adds inline errors, a submission summary, focus and dependent-field recovery. |

CF-001 and CF-002 were corrected in #052, regression tested, and closed by the owner on December 6 in #053. [Original acceptance evidence](TESTING.md#december-6-owner-evidence-and-targeted-retest) · [Passed retests](TESTING.md#reece-scoped-owner-acceptance-closeout)

## Proposed enhancements

These are deferred proposals, with a proposed review after Reece’s, Dale Roberts and High Grade Comics. Priority and timing remain subject to owner review.

| ID | Proposed priority | Enhancement |
| --- | --- | --- |
| UX-001 | Medium | Reduce excessive vertical spacing and padding. |
| UX-002 | Medium | Put title and issue side by side where space permits, with more width for title. |
| UX-003 | Medium | Use two grading-company columns where space permits. |
| UX-004 | High | Compact result cards with expandable details. |
| UX-005 | Medium | Use simpler language for technical disclosures. |

## #055 findings

| ID | Priority | Status | Finding, correction and verification |
| --- | --- | --- | --- |
| CF-003 | High | Closed · owner verified December 7 | Reece’s CGC 9.8 result described the historical private 9.9 replay, and DRC-16 named its private test. Both adapters mixed research narrative and operational prose in free-form warnings, which the renderer printed verbatim. Review-only internal evidence and catalog-only Dealer notes now have separate paths. Browser isolation and both scoped replay regressions pass. |
| CF-004 | Medium | Closed · owner verified December 7 | Positive owner samples frequently remained in the generic incomplete bucket. Dale’s adapter now classifies exact outgoing queries using scoped confirmations, samples and otherwise incomplete validation. Scope tests include CGC 9.8, CBCS 9.6 and zero CGC 9.9. |
| CF-005 | Low | Closed · owner verified December 7 | No-link paths speculated about raw results and raw overlap used inconsistent requested/effective certification logic. Both adapters distinguish unavailable search from broader links and test possible raw overlap by effective filtering. Dale title searches disclose related series. |
| IR-003 discrepancy | High | Resolved · current policy confirmed | CGC or PSA reproductions kept CGC, consistent with #052 and closed CF-001. Test 7 passed under the current policy. Alternatives require separate approval. Characterization regressions preserve the current policy. |
| UX-005 | Medium | Deferred | Include replacing “supported holder” terminology with plain grading-company language in the disclosure copy review. |
| UX-006 | Low proposed | Deferred | Adjacent dealer cards could use additional vertical spacing. No general layout change in #055. |

[Acceptance reconciliation](TESTING.md#dale-roberts-december-6-reconciliation) · [Disclosure architecture](ARCHITECTURE.md#operational-disclosures-and-research-evidence)

### #056 owner closeout

CF-003–005 were corrected in #055 with owner retest pending at that time. The December 7 owner tests close all three. T1–T3 and T9 verified criterion-specific scope and clean dealer notes. T4A and T4B verified applicability and no-link behavior, subject to T4A’s accepted retained-price qualification. T7 confirmed the approved #052 policy. CF-001 and CF-002 retain their existing disposition. UX-006 stays deferred, and the unspecified device in T8A leaves physical iPhone verification outstanding. [Acceptance record](TESTING.md#dale-roberts-december-7-owner-acceptance)

### #057A local favicon defect

| ID | Priority | Status | Finding and remediation |
| --- | --- | --- | --- |
| CF-006 | Low | Corrected · browser regression verified | **Missing favicon generates repeated HTTP 404 errors.** The app and test page had no favicon declaration and no fallback favicon file. The browser’s implicit request had no asset to serve. Both pages now reference a locally hosted SVG speech balloon with a lightning bolt. Chrome verified HTTP 200, SVG decoding and no favicon HTTP 404s at either deployment path. |

[Regression procedure](TESTING.md#local-regression-workflow) · [Browser icon asset](../favicon.svg)

### #059 Batch 1 acceptance closeout

The owner accepted Bob’s Book Finder’s advanced method within its documented scope. The permanent 225-case grade URL regression closes the Batch 1 engineering gate. Physical iPhone verification and application-wide release testing remain open. [High Grade acceptance](TESTING.md#059-high-grade-comics-scoped-owner-acceptance) · [Batch 1 traceability](REGRESSION_TRACEABILITY.md#batch-1-grade-completeness-audit)

### #060 QualityComix owner review

The #061 owner comparison closed the pending omission gate. The owner accepted the ordinary shopping route in scope. Preview inventory semantics and completeness remain unconfirmed. Production release gates remain open. [Acceptance](TESTING.md#qualitycomix-owner-acceptance)

### #062 Superworld owner review

The owner accepted Superworld’s custom GET in #063 and waived the optional local UI demonstration based on automated coverage. SWC-24 retains its exact historical replay scope. Production release checks remain open. [Acceptance](TESTING.md#superworld-comics-owner-review)

### #064A MyComicShop owner review

The Firefox capture closed the grade vocabulary gate and clarified the native CGC/CBCS pair. #065 records scoped owner acceptance based on the existing implementation, capture, historical evidence and regressions. No further owner-assisted testing was required. [Acceptance](TESTING.md#mycomicshop-owner-review)

### #066 ComicConnect implementation gate

The owner resolved the 9.9 policy in #066A and the local advanced adapter is implemented. Category and fresh replay checks remain scoped to #067. [Owner review](TESTING.md#comicconnect-owner-review)

### #067A ComicConnect owner closeout

Passed scoped owner acceptance on December 8, 2026. The advanced method is available and production remains `notReady`. The owner approved native All and accepted the existing terminal-grade limitations. The related-series notice reflects the observed reprint. Positive replay evidence applies to the exact All request. [Acceptance scope](TESTING.md#comicconnect-owner-review) · [Owner observations](research/dealers/comicconnect.md#067a-owner-replay-and-category-comparison)

### #068 ComicLink implementation gate

Exchange and Auctions are separate candidate methods. Both complete grade selector captures and owner policy for wider grouped-holder searches remain open. Acceptance is reserved for #069 after implementation completion. [Implementation evidence](research/dealers/comiclink.md#068-local-exchange-and-auctions-implementation)

### #068A ComicLink implementation closeout

The four selector captures and independent advanced certification research resolved the #068 implementation gate. Both candidate methods are implemented with scoped Exchange CBCS price handling. The owner observations are research evidence. #069 remains the separate acceptance gate for the current application links. [Local validation](TESTING.md#068a-comiclink-implementation-closeout)

### #069 ComicLink owner acceptance

All six designated replays passed on December 9, 2026. Exchange and Auctions are available and production stays `notReady`. The owner replays cover independent CGC and unrestricted certification on both routes, along with the Exchange CBCS price fallback and the grouped exact-grade and price case. The two remaining Auction links were validated locally. [Scoped owner acceptance](TESTING.md#069-comiclink-scoped-owner-acceptance)
