# Roadmap

## Phase 1 — Search portal

Launch native dealer searches and combined external keyword searches for individual dealers or selected groups. Offer title and issue searches and title-free searches with meaningful criteria, saved searches, editable dealers and local settings import and export. Provide iPhone installation, responsive layouts and light and dark modes. Distinguish native dealer searches from external keyword searches and identify unsupported criteria. The [approved Phase 1 requirements](REQUIREMENTS.md#approved-phase-1-requirements) govern URL copying, OR grader selection, foreign editions and USD price filtering. International currency support and conversion are deferred.

### Dealer metadata milestones

Prompts #017 and #017B completed the [approved versioned schema](research/DEALER_METADATA_SCHEMA.md) using ComicConnect, QualityComix and Reece’s Rare Comics as examples. Prompt #018 migrated and validated all 17 authorized records. Prompt #019 reviewed the foundation and Prompt #020 resolved the findings. The owner committed and pushed the foundation. The Dale Roberts closeout is committed. Superworld closeout is committed. The MyComicShop, High Grade Comics and WTC Comics closeouts are committed. Prompt #032 removed Gray Skull Hobbies by owner decision. Harley Yee Rare Comics was subsequently deferred by owner decision. The active scope is 12 dealers, all with completed priority research and scoped acceptance. Five original candidates are archived or deferred, accounting for all 17. ComicLink is committed and Heritage priority validation is complete for current auctions. HipComic priority validation is complete. Shortboxed was deferred because the native URL did not reliably transfer criteria. Raremarq was strategically deferred from Phase 1. Original comic artwork is a possible future product expansion pending owner approval. eBay was strategically deferred for future market research. Batch 4 closed under #078, including the originally planned #079 closeout. [Approved metadata architecture](ARCHITECTURE.md#approved-dealer-metadata-architecture)

## Phase 2 — Consolidated search results

Use authorized dealer-specific integrations to retrieve and unify listings. Show cover thumbnails where permitted, asking prices, grades, shipping costs and listing URLs. Verify availability, support sorting and filtering, and report search coverage and integration status.

## Phase 3 — Personal want lists

Add persistent want lists with target grades and prices, variant tracking, new listing and price reduction notifications, and cross-device synchronization.

## Phase 4 — Market research

Support broad searches across all comic publication years, publishers, variants, grades and grading label types. Capture CGC certification numbers, detect duplicate listings, track historical asking prices, and provide market analysis and CSV and Excel exports. Report dealer coverage and listing verification timestamps.

Support fixed-price, Buy It Now and Best Offer listings. Make auction-only exclusion configurable and capture starting bids when auctions also offer Buy It Now or Best Offer.

### eBay market research candidate

Prioritize eBay for research into historical sold listings, comparable sales, auction results, price trends, valuations and active asking prices. Explore raw and certified comparisons, grade-specific pricing, certification-number deduplication and repeat sales, accepted Best Offer visibility, currency, shipping and buyer-cost normalization, sales frequency and source links. Distinguish asking prices, current bids, final auction prices and completed transaction prices. These are research opportunities pending data access and product approval.

Investigate current official APIs, developer eligibility, registration, authentication, authorization and production approval. Verify active search and historical/sold data access separately, including retention windows, markets, categories, item specifics, grades and certifications. Review costs, limits, license, caching, retention, credential and backend requirements, and permitted monitoring and analysis. Historical access and actual accepted Best Offer prices require explicit evidence. [Archived eBay evidence](research/dealers/ebay.md#owner-decision-and-future-disposition)

## Phase 5 — ComicBase integration

Investigate supported ComicBase import and export formats. Evaluate collection and want list integration and the potential to identify collection gaps. Determine whether ComicBase offers a supported API before considering an API integration.


### Proposed authorized dealer API research

A future research task could catalog supported public and partner APIs, REST/SOAP/GraphQL interfaces, marketplace feeds and affiliate programs across active dealers and strategically deferred eBay. Record source and authorization, authentication and secret handling, costs, rate limits, terms for linking, retention and monitoring, live versus historical inventory coverage, and title, issue, grading and price capabilities. Assess Phase 2 aggregation suitability after reviewing provider permission and technical requirements. This proposal does not change approved architecture or authorize outreach, probes or implementation. [Shortboxed feasibility example](research/dealers/shortboxed.md#programmatic-access-feasibility) · [Raremarq feasibility example](research/dealers/raremarq.md#authorized-api-and-integration-feasibility)

### Phase 1 readiness handoff

Owner review begins with the shared grade, certification and price contracts. [Readiness assessment](IMPLEMENTATION_READINESS.md) · [Proposed decisions](IMPLEMENTATION_DECISIONS.md) · [Proposed implementation plan](IMPLEMENTATION_PLAN.md)

The [owner-approved #049 sequence](DECISIONS.md#approved-dealer-implementation-sequence) begins with Reece’s, Dale Roberts and High Grade Comics. The initial usable slice is independent of the specialized and limited routes. IR-001–004 await individual owner decisions.

The #050 foundational contracts are approved. Next is the separately authorized #051 Reece’s slice. Potential enhancements include company-specific grades, alternate interval policy only if usage justifies it, deeper raw normalization, international/session currency support, conversion, total-cost filtering, authorized inventory retrieval, consolidated listings, historical transactions, market analysis and fuller Shortboxed integration. Existing phase boundaries remain in effect.

### Upcoming Inventory Discovery

Proposed capability for optionally finding publicly previewable inventory and scarce issues before ordinary purchase availability where the dealer confirms that relationship. Phase 2 could classify active and preview-only records by dealer and aggregate them through authorized interfaces. Phase 3 could match want lists and notify users when availability changes. Phase 4 could evaluate provisional or inactive prices separately from ordinary asking prices and completed sales.

Implementation requires separate owner authorization and dealer-specific access permission, terms and rate-limit review. Scope research to publicly exposed and authorized interfaces. Unpublished product pages, hidden images, undocumented endpoints and restricted systems are outside this proposal. [QualityComix comparison](research/dealers/qualitycomix.md#061-pending-inventory-comparison)

### Remaining Phase 1 sequence

1. #069A interim performance and scalability assessment.
2. #069B generated runtime metadata, complete and committed.
3. #070–071 Worldwide Comics implemented and accepted in scope. Combined owner commit recorded at `6850ca9`.
4. #072–073 Heritage Auctions.
5. #074–075 HipComic.
6. #075A Batch 3 performance assessment.
7. #076–078 WTC Comics accepted and Shortboxed deferred. #078 closes Batch 4 and incorporates #079.
8. Post-Batch 4 performance and initialization recheck.
9. Post-Batch 4 engineering milestone for persistent logging, search activity and diagnostics.
10. Final Phase 1 integration, security, performance and release acceptance.
11. Phase 1 production deployment.

The owner approved the post-Batch 4 milestone without assigning its implementation prompt number. [Requirements](REQUIREMENTS.md#persistent-local-logging-and-search-activity) · [Privacy decision and design proposals](DECISIONS.md#persistent-logging-and-search-history)
