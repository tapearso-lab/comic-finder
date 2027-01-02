# Roadmap

This roadmap owns scope and sequence. Keep progress in [project status](PROJECT_STATUS.md#current-engineering-milestone). Completed milestones below retain their historical exit evidence.

## Phase 1 — Search portal

### Accelerated public beta

The [online public beta](PUBLIC_BETA.md) launched on GitHub Pages on December 13, 2026. Preserve all 12 scoped dealer integrations, accessible responsive search, accurate limitations and exact Open/Copy destinations. Search works without Activity setup. Activity remains local and encrypted. Describe the beta as online and disclose unverified platforms. Broader search, dealer editing, settings and appearance requirements remain tracked in [Requirements](REQUIREMENTS.md). Advertise only implemented and verified features.

| Order | Milestone | Exit evidence |
| --- | --- | --- |
| 1 | #081C functional integration accepted | Preserve the [two performance misses](TESTING.md#081c-1-logging-integration-review) and the effective 47-action boundary. |
| 2 | #081D [Activity workspace and exports](TESTING.md#081d-activity-workspace-and-exports), locally validated | Password setup and lifecycle, locked recording, independent controls, protected browsing, filtering, restore, deletion and redacted or personal JSON, CSV, text and clipboard output. |
| 3 | #081E essential acceptance complete | [Integrated evidence](TESTING.md#081e-public-beta-acceptance) supports owner review for online publication. |
| 4 | #082 publishing branch and #083 public beta closeout complete | [Owner hosted acceptance passed](TESTING.md#083-hosted-owner-acceptance). No release blockers identified in scope. |
| 5 | #083A–#083F desktop beta complete | [All 15 hosted checks passed](TESTING.md#083f-hosted-desktop-acceptance) in Chrome and Firefox. |
| 6 | #085C desktop beta closed | [Owner manual acceptance](TESTING.md#hosted-acceptance-and-085d-closeout) |

### #087A MyComicShop affiliate links

[Published](PUBLIC_BETA.md#087a-p-publication) and [accepted](TESTING.md#087a-affiliate-acceptance) December 17, 2026. Actual commission attribution remains unverified.

### Deferred usability improvements

Both enhancements are optional and do not block the [accepted #094-C release](TEST_EVIDENCE.md#094-c5-owner-acceptance).

- **#094-D1 — Desktop information density.** Evaluate tighter spacing, smaller controls and modest font-size reductions on desktop. Retain the current visual identity, readability and accessibility. Evaluate mobile layouts independently.
- **#094-D2 — Multiple-destination visual hierarchy.** Make it easier to see which destinations belong to each dealer. Start with ComicLink Exchange and Auctions. Compare indentation, subtle vertical guides and shared containers. Apply a consistent treatment across multi-destination dealers, including grading-specific destinations. Keep independent Open Search and Copy URL actions for each destination.

### #086B-3 portable gateway architecture

**After [#092-G](TESTING.md#092-g-firefox-acceptance).** The initial four-dealer HTTP gateway phase is complete. Prioritize development tooling and efficiency, then UI and usability, then usage analytics and monitoring. Defer HipComic until the next weekly reset.

**#096 deferred by owner.** Retain the existing architecture until measurements, operational evidence or a concrete integration requirement warrants change. Future review may cover parallel dealer verification, API request orchestration, SQLite writer contention and accounting or scalability improvements. HipComic integration can proceed independently of #096. Preserve [operating limits and provisional HipComic budgets](ARCHITECTURE.md#initial-operating-budgets). No new capacity tests, thresholds or infrastructure requirements.

Deferred improvements include verification eligibility for Reece’s price filters and High Grade decimal prices, and separate UI messages for unsupported criteria and operational failures. [D43–D50](DECISIONS.md#http-beta-decisions) govern the [readiness gates](HTTP_BETA_READINESS.md).

The [#086D baseline](DECISIONS.md#086d-gateway-baseline) follows the portability assessment. The [delivery plan](IMPLEMENTATION_PLAN.md#gateway-implementation-and-recovery) separates [gateway development from live dealer permission](IMPLEMENTATION_READINESS.md#gateway-readiness).

| Order | Sequence and gates |
| --- | --- |
| #086D | Closed after [final owner approval](DECISIONS.md#086d-gateway-baseline) |
| #084I | Closed with [permanent hosted Regression reactivation](TESTING.md#084i-hosted-regression-closeout) |
| **#087B** | [Portable planning, authorization and grants](GATEWAY_COORDINATION.md#proposed-work-and-owner-gates), offline configuration and trust only, then isolated Cloudflare qualification before HTTP quota design, implementation and qualification |
| #087C | Qualify Reece’s under separate authorization |
| #087D | [Public Beta frontend with restricted TEST gateway](HTTP_BETA_READINESS.md#reeces-release-composition) |
| #087C and #087D | Separately qualify High Grade, Superworld and Dale Roberts, then complete four-dealer frontend integration |
| HTTP beta | Acceptance and separately authorized republication, operational measurement, then HipComic API integration |
| #088 | Dealer selection, bulk copy and visit tracking |
| #089 | Saved searches and favorites |
| #090 | Mobile qualification, retaining Safari and physical iPhone obligations |
| #091 | Release qualification and publication |

**Full website backlog.** Add a privacy disclosure page and footer link. Determine mandatory interim disclosures before public verification.

The [owner decision](DECISIONS.md#accelerated-phase-1-public-beta) changes sequencing. It does not establish production readiness.

### Automated code coverage evaluation

Separate future assignment under [T1–T33](DECISIONS.md#project-wide-engineering-and-regression-policy). Evaluate statement, branch, function and line coverage with emphasis on security-sensitive and correctness-critical gateway decisions, including authorization, dispatch restrictions and false-zero prevention. Requirements traceability measures links to evidence. Executable coverage measures code exercised. Review tooling, implementation and any numerical acceptance thresholds with the owner separately. No tool or target selected.

### Beta refinement backlog

The [accepted desktop release](PUBLIC_BETA.md#desktop-beta-publication-083e) completed two #083 backlog items. The introduction now counts active dealers dynamically, and search link counts use consistent terminology and singular or plural labels. #085 implements the seven refinements below locally and sorts dealer cards alphabetically across rows. [Local checks](TESTING.md#085-local-usability-checks) are recorded. The owner accepted all nine #085 and all nine #085A checks. The [#085C owner decision](DECISIONS.md#085c-desktop-beta-authorization) accepts the local candidate for desktop beta preparation. [Password-reset notifications](#phase-2-password-reset-notifications) remain separate Phase 2 work.

| Area | Local candidate |
| --- | --- |
| Export filenames | Include the UTC timestamp with millisecond precision and the selected export profile. |
| Search history | Give title-free searches meaningful summaries using the submitted criteria. |
| Filtering | Offer a dealer-name dropdown instead of requiring users to enter a dealer ID. |
| Record details | Present human-readable fields with expandable raw JSON. |
| Text exports | Improve TXT formatting for readability. |
| Storage | Show utilization and remaining capacity percentages with greater precision. |
| Diagnostics | Record a meaningful application release identifier. |

### Dealer search result verification feasibility

**#086A research.** V0 generates links only (current beta). V1 recognizes a valid search response. V2 reliably distinguishes positive results from explicit empty responses. V3 provides individual listing summaries. V4 normalizes inventory.

Owner-executed local HTTP tests identified four technically feasible V2 candidates. These reported means have not been independently reproduced and establish neither production authorization nor cloud compatibility.

| Dealer | Mean observed elapsed time |
| --- | ---: |
| Reece’s | 0.736 s |
| Dale Roberts | 0.898 s including redirect |
| High Grade | 1.459 s |
| Superworld | 3.273 s |

The owner stopped after QualityComix returned HTTP 403, without retry or bypass. Shopify authentication and search fidelity remain research questions for We The Collectors. See [current access dispositions](IMPLEMENTATION_READINESS.md#dealer-authorization-queue).

The [approved verification rules](REQUIREMENTS.md#dealer-result-verification) supersede the earlier proposal to hide empty dealers. Preserve unsupported and approximated criteria disclosures.

- Define dealer-specific evidence for matching listings and an explicit zero-result state tied to the submitted search. Treat a generated link, a click, HTTP 200 alone, missing markup, loading shells, challenges, errors and ambiguous redirects as unknown. Assess stale responses, ignored filters and pagination with authorized saved fixtures including positive, zero and ambiguous cases.
- Inventory permitted interfaces, terms, rate limits and required dealer authorization. Review same-origin restrictions and CORS for each approved interface. An opaque response cannot establish zero. Never bypass restrictions or assume that permission to navigate authorizes automation.
- Apply [gateway privacy controls](ARCHITECTURE.md#data-minimization). Automatic verification is separate from [optional diagnostic reporting](#phase-2-opt-in-beta-diagnostics).

### Dealer metadata milestones

Prompts #017 and #017B completed the [approved versioned schema](research/DEALER_METADATA_SCHEMA.md) using ComicConnect, QualityComix and Reece’s Rare Comics as examples. Prompt #018 migrated and validated all 17 authorized records. Prompt #019 reviewed the foundation and Prompt #020 resolved the findings. The owner committed and pushed the foundation. The Dale Roberts closeout is committed. Superworld closeout is committed. The MyComicShop, High Grade Comics and WTC Comics closeouts are committed. Prompt #032 removed Gray Skull Hobbies by owner decision. Harley Yee Rare Comics was subsequently deferred by owner decision. The active scope is 12 dealers, all with completed priority research and scoped acceptance. Five original candidates are archived or deferred, accounting for all 17. ComicLink is committed and Heritage priority validation is complete for current auctions. HipComic priority validation is complete. Shortboxed was deferred because the native URL did not reliably transfer criteria. Raremarq was strategically deferred from Phase 1. Original comic artwork is a possible future product expansion pending owner approval. eBay was strategically deferred for future market research. Batch 4 closed under #078, including the originally planned #079 closeout. [Approved metadata architecture](ARCHITECTURE.md#approved-dealer-metadata-architecture)

## Phase 2 verification and offline work

These obligations remain open and do not block the public beta. Keep the original targets and record results separately.

- Verify Safari and physical mobile devices including iPhone. Cover hosted cold/warm startup, touch, accessibility, clipboard, restart, vault lifecycle, filtering and exports at approved capacities. Desktop viewport tests cannot establish device support.
- Investigate the root throttled cold and submit misses, Firefox window timer delays, sustained memory and listener retention, paced Long Tasks, scaling and extended capacity, responsiveness and export performance.
- Exercise actual quota exhaustion and eviction, independent suspended tabs, delayed policy changes, lock propagation and resumed writes. Retain simulated failures and ordinary multi-tab safety in the beta gate.
- Complete installation, manifest and service-worker scoping, offline assets and directory consistency, update recovery, offline messaging and cache isolation. Never cache personal Activity content. Check browser privacy on the online beta independently.

### Phase 2 opt-in beta diagnostics

Backlog only. Evaluate centralized beta-user logging and owner diagnostic reporting. Require explicit revocable opt-in, a preview of shared fields, strict minimization, redaction, authenticated owner access, retention and deletion controls, security review and separate approval for infrastructure and costs. Exclude search criteria, URLs, personal history, credentials and vault material. Keep reporting disabled by default. No collection endpoint, transmission or implementation is authorized.

### Phase 2 password-reset notifications

Investigate email notifications to configured recipients after an Activity password reset. Use trusted infrastructure for delivery and keep credentials out of public client code. This is a notification request only. Preserve explicit destructive reset, with no password recovery or disclosure of passwords, keys or log contents. The current beta sends no reset emails.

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

### Phase 1 sequence history

#069A–#079B covered directory projection, dealer closeout and engineering review. #080–#081C covered design, cryptographic feasibility, storage and capture. See the [current sequence](#accelerated-public-beta) and [project status](PROJECT_STATUS.md).
