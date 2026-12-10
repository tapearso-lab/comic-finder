# Proposed implementation decisions

**Owner review draft · Prompt #048.** Approved policy remains in [DECISIONS.md](DECISIONS.md), [REQUIREMENTS.md](REQUIREMENTS.md) and [ARCHITECTURE.md](ARCHITECTURE.md). IR-001–004 were approved in #050. Their original proposal rows and review text are historical. The [approved contracts](DECISIONS.md#approved-phase-1-foundational-contracts) govern implementation. IR-005–014 remain proposed. Owner approval is required to adopt the proposed policy, clarify an ambiguity or change approved behavior. Existing requirements need no reapproval.

## Prioritized register

P0 blocks the affected shared foundation contract. P1 gates a feature or adapter. P2 gates acceptance. P3 can be deferred. The impact column covers implementation, interaction and verification. **Schema** refers to the approved dealer schema.

| ID · priority · category | Approved baseline and open question | Options, recommendation and tradeoff | Impact, dependencies and schema |
| --- | --- | --- | --- |
| IR-001 · P0 · Approved · input clarification | Standard 0.5–10.0 and inclusive grade modes are approved. Which values and aliases are canonical? | Adopt the discrete reference below. Reject arbitrary decimals and 0.0. Retain observed nonstandard source values, which limits input choices but avoids fabricated comparisons. | Shared parser and picker, equal/one-sided/inclusive tests. No dealer schema change. |
| IR-002 · P0 · Approved with overlap · raw grade clarification | Traditional aliases, combined grades and descriptors are approved. How should uncertain or interval grades match? | Use whole-interval containment for ranges, lower bound for minimum and upper bound for maximum. Exact numeric requires a point. Preserve ambiguous aliases unless the user chooses an interpretation. Overlap would show more books with weaker guarantees. | Depends on IR-001. Preserve label provenance and descriptor choice. Test crossing endpoints and unsupported route disclosure. No. |
| IR-003 · P0 · Approved with hybrid links and PSA · certification clarification | Any condition, Raw only and Certified only, OR, configurable companies and optional applicable labels are approved. How to normalize groups? | Separate condition, company and label. Keep CGC/CBCS/PGX, Any company and Other as approved. Consider PSA as a configurable addition. Prefer complete coverage, then retain the supported subset with explicit omitted-company and coverage disclosures under #052. | Form accessibility, adapter OR/label validation and negative cases. No. |
| IR-004 · P0 · Approved with USD operating default · price clarification | Nonnegative inclusive USD bounds, equal values and withholding incompatible currency are approved. Which listing amount may receive the bounds? | Apply only to a reviewed route amount, with prominent basis labels. Ask and active current bid are distinct. Withhold unverified amount types. A universal total-cost criterion would be misleading and require more data. | Shared validated price input and result disclosure. Test currency and amount basis separately. No for initial slice. |
| IR-005 · P1 · new format and stock policy | Optional restrictions require request or approval. Heritage current-auction scope is already approved. General default open. | Recommend respecting documented native defaults, with known restrictions disclosed and no extra toggles until owner settles UI scope. Fixed-only drops auctions, auction-inclusive can mislead on prices, and active/offer defaults require reliable provider mappings. | Reconcile approved generic format criterion with decision about dedicated controls. Tests for default leakage and explicit flags. Depends on IR-004. No. |
| IR-006 · P1 · external keyword convention | Configurable provider, Google default and approximation disclosures approved. Which terms and quoting rules? | Use title plus issue as keywords, optional reviewed phrase strategy, company and grade only as safe approximations. Omit price and stock as keywords by default. Avoid generic global quoting because precision may cost recall. | Provider templates, host validation and exact Copy URL. Test reserved characters, multi-site grouping and stale-index disclosure. No. |
| IR-007 · P1 · dealer grade translation | R03/R04 scope evidence and approved inclusive contract. Which routes can translate? | Implement reviewed per-method maps and conservatively suppress incomplete bounds. Broad generalized translations would widen apparent coverage with fragile evidence. | Depends on IR-001–002 and [dealer rules](IMPLEMENTATION_READINESS.md#grade-boundary-operating-rules-for-review). Test successor, top endpoint, alias completeness and leakage. No. |
| IR-008 · P1 · navigation eligibility | R01/R02 criteria-aware ordering and homepage fallback approved. Shortboxed root and tested `/shop` differ. | Approve a narrow navigation option for Shortboxed when search coverage is unsuitable. Retain current ranking for eligible searches. Resolve destination through an approved configuration or navigation override. An explicit parallel manual action preserves choice. | Do not relabel navigation as search or change stable IDs without review. Test root/shop distinction, priority, copying and disclosure. No initial schema change. |
| IR-009 · P1 · settings contract | Local preferences, saved searches and versioned export approved. Which defaults persist and how migrate? | Persist explicit preferences and saved searches, keep current form transient unless saved, no automatic history. Validate and preview import atomically. | See [settings proposal](IMPLEMENTATION_PLAN.md#settings-and-persistence). Test restore/reset, malformed import, version rejection and storage failures. Separate settings version only. |
| IR-010 · P1 · foreign-edition translation | One checked-by-default control approved. Dealer enforcement remains unknown. | Keep broad defaults and tell users when coverage or exclusion is unenforced. Do not infer origin from seller location or equate a restricted category with comprehensive coverage. | Scope warnings and checkbox state in fixtures. Dealer-specific mappings require evidence. No. |
| IR-011 · P2 · PWA clarification | Static Pages and offline app resources approved. Choose update and recovery flow. | Versioned app-shell precache with deliberate reload on update. Simpler than background retrieval, with an explicit stale version cue. | [PWA proposal](IMPLEMENTATION_PLAN.md#pwa-and-offline). Test prior cache survival, offline, base path and standalone. No. |
| IR-012 · P2 · acceptance and disclosures | Revision-bound acceptance and request-level disclosures approved. Choose release gates and UI placement. | Use deterministic fixture checks plus scoped manual acceptance. Keep critical warnings visible and collapse supporting detail. | [Acceptance plan](IMPLEMENTATION_PLAN.md#testing-and-acceptance). Test disabled and suspended routes, clipboard errors and warning scope. No. |
| IR-013 · P3 · possible schema extension | v1 has no structured price-basis enum. Do automatic cross-route comparisons warrant it? | Defer until multiple comparable price bases must participate in automated ranking. Use accepted route policy and warnings in Phase 1. | See [schema fitness](#schema-fitness). Future approval and migration required. |
| IR-014 · P3 · future research | Authorized data retrieval is deferred. When to survey APIs and archived candidates? | Run the cross-dealer study in Phase 2 planning. Keep eBay’s historical access investigation and Raremarq artwork opportunity in their existing scope. | Provider permissions, costs, retention and credential contracts precede implementation. No current schema change. |

**Review batches.** The #049 dealer sequence is approved separately in [DECISIONS.md](DECISIONS.md#approved-dealer-implementation-sequence). The foundational contracts were subsequently approved in #050. IR-001–004 are resolved. Review IR-005–010 in the context of the first usable slice and settings. Resolve IR-011–012 before acceptance. Carry IR-013–014 forward.

## Canonical grade and condition proposal

Proposed ascending numeric strings are **0.5, 1.0, 1.5, 1.8, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0, 9.2, 9.4, 9.6, 9.8, 9.9, 10.0**. Accept equivalent formatting such as 9 or 9.00 where decimal parsing is exact. Reject 0.0 and nonmembers such as 9.5 in the shared scale. Preserve 9.5 in dealer evidence. PSA lists 0.3 for some incomplete comics, and Beckett describes a 0.1 floor in its CBCS signature service. Preserve these as source-specific values outside the approved shared input scale. Do not infer company-by-company availability for each number. [CGC comic scale](https://www.cgccomics.com/grading/grading-scale/?scale=standard) · [PSA comic standards](https://www.psacard.com/gradingstandards?type=comics) · [Beckett CBCS signature grading](https://www.beckett-authentication.com/services/verified-signature)

| Grade grouping | Proposed display aliases for numeric-intent input |
| --- | --- |
| 0.5–1.8 | PR 0.5, FR 1.0, FR/GD 1.5, GD− 1.8 |
| 2.0–4.5 | GD 2.0, GD+ 2.5, GD/VG 3.0, VG− 3.5, VG 4.0, VG+ 4.5 |
| 5.0–7.5 | VG/FN 5.0, FN− 5.5, FN 6.0, FN+ 6.5, FN/VF 7.0, VF− 7.5 |
| 8.0–9.4 | VF 8.0, VF+ 8.5, VF/NM 9.0, NM− 9.2, NM 9.4 |
| 9.6–10.0 | NM+ 9.6, NM/MT 9.8, MT 9.9, Gem Mint 10.0 |

A standard alias describes user intent within a named vocabulary. Dealer-assigned **NM** can cover several grades, and “VF/NM to NM-” may denote a range. Dealer-specific plus/minus and split labels require provenance. Recognize spelling, punctuation and whitespace variants only when meaning is stable. Use literal dealer mappings for supported traditional searches and ask for clarification or disclose ambiguity otherwise. Preserve seller descriptions separately from recognized condition labels. [MyComicShop’s two grading scales](https://www.mycomicshop.com/help/grading) · [Worldwide ambiguous labels](research/dealers/worldwide-comics.md)

Nonnumeric Ungraded, No Grade, Incomplete, Coverless and Pending grade stay distinct. A supported explicitly assigned numeric value may coexist with a descriptor. Apparent, restored, qualified and conserved grades retain qualifiers. An apparent grade cannot silently substitute for an unqualified numeric grade. Pedigree belongs to internal provenance, and additional label controls require approval. Company-specific interpretation matters for qualified or authenticated signatures. [CGC labels](https://www.cgccomics.com/grading/labels/)

A future machine-readable reference could contain ordered decimal values, canonical display labels, scoped aliases, descriptor vocabulary, source provenance and optional interval endpoints. Represent standard splits such as VG/FN separately from uncertain seller intervals. Exact-range equality is a future explicit interval criterion. Overlap increases recall, while upper-bound-only matching can admit copies below a minimum. Recommend the containment rules in IR-002 as request semantics. Phase 1 never inspects returned listings automatically. Where a native route cannot guarantee containment or descriptor matching, disclose the gap.

## Search criteria and method policy

Title and issue may be optional if another meaningful criterion survives. Any grade, any condition and blank prices are neutral. Permit Grade-only and Certified-only requests, including Any company. Optional certification labels already approved include Universal, Signature/authenticated, Qualified, Restored and Conserved where applicable. Preserve observed company IDs verbatim within dealer maps. For example, Superworld exposes CGG separately and “no preference” includes raw. A fixed CGC/CBCS group cannot stand in for a single grader or a wider OR set. Use complete individual links when an exact combined route is unavailable. Under the #052 revision, keep supported companies and disclose omitted companies for incomplete coverage. The historical #049 review below predates both approvals. Format, publisher, year and variant are present in the approved requirements. The initial form control design and dedicated advanced filters need owner clarification, with no silent deletion of approved criteria or addition of pedigree, page quality or similar controls.

Compare eligible, enabled and accepted methods by actual enforced coverage, then actual approximations, native preference and configured order. Discard methods that cannot construct a meaningful search for the request. Currency or scope can disqualify a price binding even if it exists nominally. A misleading result set or price basis may reduce real coverage. Keep accepted direct navigation distinct and display a manual instruction. For Shortboxed, review IR-008 before preferring manual `/shop` over the limited-value external test. External query strings use allowlisted provider and dealer origins, safe encoding and documented site syntax. No guarantee of current stock or sold exclusion. [Approved selection](research/DEALER_METADATA_SCHEMA.md#method-selection-and-disclosure)

## Schema fitness

v1 already covers stable IDs, independent lifecycle and acceptance, evidence-based support and validation, method order, reserved adapter IDs, string maps, repeated parameters, literals on unset, fixed purposes, currency and per-criterion warnings. Use shared bindings for straightforward maps. Use reviewed adapter logic for discrete enumeration, comma-delimited values, exclusive bounds, grouped certification, and route-specific composition. Keep acceptance revision-bound to the generated contract. No schema change blocks foundation.

Price basis is an actual structured representation gap if automatic comparisons across routes are later required. The smallest candidate extension is a method-level price-basis enum with absent meaning unknown. Old records remain readable by a new reader, while strict v1 readers reject the new field. Adoption should therefore use a new schema version, explicit migration, route-by-route evidence review, lifecycle/acceptance recheck, and tests for unknown and incompatible basis. Phase 1 can use route-specific policy and warning text under v1. Availability and navigation preference likewise need evidence and policy before considering new fields. [Schema](research/DEALER_METADATA_SCHEMA.md)

## Historical #049 foundational review

The following preserves the pre-approval record. Where it differs, #050 supersedes it. The approved sequence changes the first fixtures and acceptance scope. It does not change these recommendations.

### IR-001 · input clarification

Approve the discrete 0.5–10.0 vocabulary above. Any grade submits no grade criterion. Exact submits equal endpoints where supported, Minimum and Maximum each submit one inclusive endpoint, and Range requires two ordered inclusive endpoints. Normalize equivalent decimal spelling. Reject malformed, nonfinite, negative, out-of-scale and unlisted values such as 0.0 or 9.5 as canonical input. Preserve literal dealer values and company-specific scales without automatically converting them. For example, exact 9.8 equals 9.8–9.8, and minimum 9.8 includes 9.8, 9.9 and 10.0 in the shared intent. No Grade, Ungraded, Incomplete and Coverless are descriptors with no implied number. A dealer-supplied explicit grade may coexist with a descriptor.

A continuous decimal range admits empty or ambiguous translations. A union of source vocabularies makes grade validation dependent on company and dealer. The discrete contract gives predictable validation while requiring a disclosed limitation for missing dealer mappings. Reece’s uses scoped native numeric bounds and nonnumeric NG. Dale Roberts and High Grade translate via their own mappings with no shared assumption about IDs or coverage. Later discrete and exclusive routes need individual translation. No architecture or dealer schema change is required. **Owner question:** Approve the discrete vocabulary and validation rules for IR-001?

### IR-002 · raw interval clarification

Retain the traditional numeric-intent alias table above. Use named aliases for the intended grade, and preserve provenance for informal seller labels, ambiguities, and actual intervals. Standard VF/NM means 9.0 in the reference, while a seller’s explicitly stated range remains an interval. Prefer whole-interval containment. Minimum uses the listed lower endpoint, maximum the upper, and exact requires an explicit point. Alternative policies trade precision for recall.

| Request · listing interval | Containment | Any overlap | Lower endpoint only | Upper endpoint only | Equal endpoints only |
| --- | --- | --- | --- | --- | --- |
| 4.0–6.0 · 4.5–5.5 | Yes | Yes | Yes | Yes | No |
| 4.0–6.0 · 3.5–4.5 | No | Yes | No | Yes | No |
| 4.0–6.0 · 5.5–6.5 | No | Yes | Yes | No | No |
| Minimum 8.0 · 7.5–8.5 | No | Yes | No | Yes | Inapplicable |
| Exact 9.0 · 8.5–9.2 | No | Yes | No | No | No |

Endpoint-only means comparing that endpoint as if it were a point. Equal endpoints requires the listed interval to equal both requested bounds and gives low recall for bounded queries. Containment reduces doubtful matches. Phase 1 translates requests to native filters and discloses when the dealer cannot express the semantics. It performs no listing retrieval or post-filtering. Reece’s cannot guarantee strict raw-only results. Dale Roberts and High Grade have scoped numeric raw evidence, with no general interval guarantee. Worldwide’s ambiguous labels and Shortboxed’s displayed intervals are later concerns. No schema change. **Owner question:** Approve the source-scoped aliases and conservative interval semantics for IR-002?

### IR-003 · certification clarification (historical pre-#052 proposal)

Separate condition, grading company and certification label. Any condition is unrestricted, Raw only is distinct from any-certifier or unknown company, and Certified only with Any company excludes raw only where enforced. CGC, CBCS and PGX remain the approved initial list, with Other and Any company. PSA is a configurable addition proposal. Company keys and aliases require exact dealer evidence. Signature Series, authenticated signatures, Universal, Qualified, Restored and Conserved need applicable company-specific mappings. Do not infer equivalence from a label string or add a control beyond approved labels.

CGC only and CBCS only need independent selectors. CGC or CBCS can use demonstrated repeated keys or a tested exact group. CGC or PSA requires both selections to be covered. If a route only supports one company, omit the whole OR criterion with an explicit warning and continue only when another meaningful criterion applies. A broader native search with an explicit warning is equivalent if it leaves company selection unenforced. A provider query is an approximation. Multiple native links could preserve one company per link but fragment results and need separate approval. Reece’s supplies scoped repeated-key OR evidence. Dale Roberts has a fixed CGC/CBCS pair and scoped singles. High Grade illustrates single-selection disclosure. Later dealer groups, misclassified holdings and label gaps remain route-specific. No schema change. **Owner question:** Approve the separate condition/company/label model and full-OR-or-disclose rule for IR-003?

### IR-004 · price clarification

Validate optional nonnegative finite USD amounts. A blank endpoint is unrestricted, negatives and reversed bounds prevent generation, and equal bounds are valid. A $100 maximum includes a qualifying $100 advertised amount. $75–$100 includes both endpoints. Exact $100 means equal bounds and requires a route that can enforce both. A $100 ask and $100 current bid meet an applicable threshold on their own bases. A listing at $100 plus a premium can qualify for an advertised-price constraint while total cost exceeds it. Keep tax and shipping separate.

Apply bounds only to reviewed route amounts and compatible USD. Label an advertised or discounted asking amount only where its basis is established. Do not substitute an offer, starting bid, reserve, final auction result, or total purchase cost for a tested current bid or ask. Reece’s remains scoped to the tested cap and bounded prices. Dale Roberts and High Grade have owner-designated USD and scoped advertised-price evidence. Later, ComicLink Exchange is asking price and ComicLink Auction and Heritage current-auction routes use scoped current bids. MyComicShop supports the tested advertised minimum and lacks a documented maximum. Other fixed USD records still require route-specific support. For unknown currency, including a dollar sign without corroboration, withhold bounds and disclose. WTC, HipComic, Superworld and Shortboxed remain unknown.

Alternatives are withholding auction bounds entirely, which loses useful filtering, or implying final costs, which the evidence cannot support. IR-005 still governs availability and format defaults. The v1 currency object, route policy and warnings suffice for this contract. **Owner question:** Approve the reviewed route-basis and USD gating policy for IR-004?

## Currency representation

The v1 currency field accepts fixed, selectable or unknown. Fixed describes a configured denomination and selectable requires an evidenced mechanism. Neither encodes a normal US operating assumption alongside independent currency evidence. Unknown still correctly describes the unresolved fixed/selectable classification for Superworld, HipComic, WTC and Shortboxed. The owner designation lives in the approved policy, keyed by its explicit bundled roster. A reviewed application policy can use that roster without parsing evidence prose, changing metadata shape, or applying the assumption to user-added dealers. Known incompatible currency overrides it. This suffices for the first Reece’s slice.

If a future machine-readable designation is required, add an optional currency operating-default object with USD code and owner-decision provenance while preserving mode and code semantics. New readers can treat absence as no operating assumption. Strict v1 readers reject an added field, so adoption needs explicit owner approval, version bump, migration of the approved roster, archive/example validation and price acceptance regression. No migration is authorized here. IR-013’s potential price-basis extension remains separate.

## Remaining decision gates

| ID | Priority | Status | Earliest relevant milestone | Blocks initial foundation |
| --- | --- | --- | --- | --- |
| IR-005 Format and stock policy | P1 | Open | C where restrictions affect a route | No |
| IR-006 External keyword conventions | P1 | Open | E or earlier external fallback | No |
| IR-007 Dealer grade translation | P1 | Open | C for route-specific edge cases; advanced translation D | No |
| IR-008 Navigation eligibility | P1 | Open | D batch 4 | No |
| IR-009 Settings contract | P1 | Open | B when defining persistent settings | No, gate persistence scope |
| IR-010 Foreign-edition translation | P1 | Open | C, disclose unenforced default | No |
| IR-011 PWA update and recovery | P2 | Open | F | No |
| IR-012 Acceptance and disclosures | P2 | Open | C owner acceptance and G release | No |
| IR-013 Structured price basis | P3 | Deferred proposal | Future automated comparison | No |
| IR-014 Authorized API research | P3 | Deferred proposal | Phase 2 planning | No |

IR-007 inherits inclusive overlap without approving any dealer translation. IR-008 remains open for manual navigation. IR-012 must exercise grouped links and amount labels under the new policy without broadening acceptance. IR-005 remains independent of IR-004.

Reece’s [scoped #053 method acceptance](TESTING.md#reece-scoped-owner-acceptance-closeout) does not resolve IR-012’s application-wide acceptance and disclosure decisions.

### #055 grader policy reconciliation

| Option | Benefit and trade-off | Implementation and acceptance impact |
| --- | --- | --- |
| A — retain supported companies | Keeps useful focused filtering and explicitly reduces grader coverage. A supported grader alone can launch. | Current approved behavior. No URL change and no reopening CF-001. |
| B — broaden incomplete OR | May discover the omitted company. Raw or unrelated holders can appear and the supported restriction is lost. Suppress the link if no meaningful constraint remains. | Requires new approval and reworking planner fallback tests. Regresses the previously accepted Reece’s CF-001 behavior by design; revisit acceptance and targeted retest on both dealers. |
| C — offer labeled alternatives | Gives both focused and discovery-oriented choices. Adds actions and interpretation burden, and the broader branch needs other meaningful criteria. | Unapproved enhancement. Would require a result-selection and copy contract review, multiple-link tests and scoped acceptance on affected routes. |

The #055 recommendation was Option A. The owner passed #056 Test 7 under Option A. [Current approved policy](DECISIONS.md#052-ir-003-revision-after-owner-acceptance). Options B and C require separate approval. IR-012 broader acceptance and presentation decisions remain open. The #055 operational disclosure boundary is a compatible refinement.

### #066A ComicConnect terminal policy resolution

The owner approved the [9.9 ceiling translation](DECISIONS.md#066a-comicconnect-99-upper-boundary). The 10.00 ceiling preserves a bounded discovery attempt with explicit approximation. The previously proposed withholding branch is superseded. The #067A replay and comparison support the [owner decision to retain All](DECISIONS.md#067a-comicconnect-category-default).

### #068 ComicLink method selection

Use dealer-local planning for complementary Exchange and Auctions routes. Preserve R02 ranking for alternative routes and use only the approved exact grouped CGC/CBCS policy until the owner resolves broader requests for one member of the pair. Any-certified requires independent coverage under IR-003. Exchange omits the optional sale-pending flag to preserve broad discovery. Auctions retains its recorded replay flag with unverified effect. [Architecture](ARCHITECTURE.md#complementary-comiclink-inventory-channels) · [Research and capture](research/dealers/comiclink.md#068-local-exchange-and-auctions-implementation)

### #068A ComicLink complete native profiles

The new complete form submissions supersede the provisional #068 runtime profiles. Keep the older private replay URLs as historical evidence. The two current profiles share the four captured numeric vocabularies, each with independently documented provenance. [Owner-approved company and price policy](DECISIONS.md#068a-comiclink-certification-and-exchange-price-compatibility)

### #070 Worldwide Comics approach

Use the complete advanced GET profile and the owner-approved For Sale default for this dealer. Preserve historically observed sparse profiles separately. Numeric grade enumeration applies when the grouped certified filter can be sent. Raw and unrestricted condition searches omit the native grade filter to preserve traditional raw discovery. [Detailed mapping](research/dealers/worldwide-comics.md#070-advanced-adapter)

### #071 Worldwide Comics raw grade acceptance

The owner manually rechecked raw grade behavior and accepted preserving traditionally graded inventory with a blank native grade and an explicit unenforced disposition. Retain the caveat about comics removed from graded holders. #071A is unnecessary. Possible local grade filtering stays deferred to Phase 2, conditional on authorized inventory retrieval. [Owner observation](research/dealers/worldwide-comics.md#071-owner-replays)
