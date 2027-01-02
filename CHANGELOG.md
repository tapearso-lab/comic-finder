# Changelog

## January 2, 2027 · Responsive search and compact results

- The [public Beta](docs/PUBLIC_BETA.md#094-c4-frontend-publication) now fits search controls to the available width. Scan compact dealer summaries by inventory, open or copy native links directly, and expand individual details or all results. Activity remains available in the banner.

## January 2, 2027 · Dale Roberts stock notices

- [Dale Roberts verification](docs/PUBLIC_BETA.md#094-b6o-worker-activation) now recognizes the primary out-of-stock paragraph across more page layouts. Clearly separate recommendations do not affect availability. [Firefox acceptance passed](docs/TEST_EVIDENCE.md#094-b6p-owner-acceptance).

## January 1, 2027 · Dale Roberts inventory

- [Dale Roberts](docs/PUBLIC_BETA.md#094-b6l-coordinated-activation) now shows “0 results” when the primary search confirms no matches. Separate recommendations do not affect that result. Expand details for keyword limitations.

## January 1, 2027 · Dale Roberts verification

- [Dale Roberts verification](docs/PUBLIC_BETA.md#094-b6b-dale-worker-activation) now recognizes more filtered pages with no matching listings while keeping inventory uncertainty visible.

## January 1, 2027 · Beta pricing

- Search prices start at $1.00. High Grade rounds native bounds outward to whole dollars. Verification checks exact price limits for High Grade and Reece’s. [Publication](docs/PUBLIC_BETA.md#094-b5-coordinated-pricing).

## December 26, 2026 · Permanent Beta domain

- [Comic Finder](https://mycomicfinder.com/) now serves the existing affiliate release at the new address. Activity starts fresh there. [Cutover evidence](docs/TESTING.md#dom-2-publication). Verification remains off.

## December 18, 2026 · Offline verification core (#087B-2)

- Added [gateway contracts](docs/ARCHITECTURE.md#offline-gateway-contracts) and [offline tests](docs/TESTING.md#087b-2-offline-core). Recorded [API and HTML policy](docs/DECISIONS.md#087b-2-verification-policy). No live verification or browser changes.

## December 18, 2026 · Shared search planner extracted (#087B-1)

- Reused the [same planner](docs/ARCHITECTURE.md#shared-planning-and-api) in Node and the browser with [exact fixture parity](docs/TESTING.md#087b-1-planner-parity). Activity stays local. No verification is enabled.
- [Development authorization](docs/DECISIONS.md#087b-1-gateway-implementation-authorization) removes the direct API prerequisite. Live access and qualification gates remain.

## December 17, 2026 · Hosted Regression restored and gateway design approved (#084I, #086D)

- Recorded the [approved verification design](docs/DECISIONS.md#086d-gateway-baseline), including automatic checks per link, visible dealer cards and independent browser search.
- Documented [qualification and authorization gates](docs/IMPLEMENTATION_READINESS.md#gateway-readiness), cost controls and [release recovery](docs/IMPLEMENTATION_PLAN.md#gateway-implementation-and-recovery). The published beta is unchanged. The owner approved the [authorization limits](docs/ARCHITECTURE.md#initial-operating-budgets). At #086D closeout, #087B still required separate authorization.
- Permanently restored [hosted Regression](docs/TESTING.md#084i-hosted-regression-closeout) with owner approval after an ordinary full pass. The startup failure remains unexplained.

## December 17, 2026 · MyComicShop affiliate beta published (#087A)

- New MyComicShop searches include affiliate attribution and a visible commission disclosure. Open, Copy and saved URLs agree. Historical URLs and default export redaction are preserved.
- The owner passed [all eight local and hosted checks](docs/TESTING.md#087a-affiliate-acceptance). [Publication details](docs/PUBLIC_BETA.md#087a-p-publication). Actual commission attribution remains unverified.

## #085C desktop beta · December 15, 2026

- Alphabetical cards, clearer Activity history, filtering, record details, export labels and storage usage.
- Versioned assets and integrity-checked metadata updates preserve local Activity at the same origin and mount. Added a local Bash launcher on main.
- [Published and accepted](docs/PUBLIC_BETA.md#085c-owner-publication-steps) with [beta-only exceptions](docs/DECISIONS.md#085c-desktop-beta-authorization).

## December 13, 2026 · Desktop beta accepted (#083A–#083F)

- Updated the search form, dynamic dealer count and search link labels. Compact cards keep actions and material limitations visible while details are collapsed. Added Edit search criteria and Expand all / Collapse all.
- [Published](docs/PUBLIC_BETA.md#desktop-beta-publication-083e) accepted main `d64ce86` as `a625aca`, retaining `3e595b9` for rollback. The owner confirmed [15 of 15 hosted checks](docs/TESTING.md#083f-hosted-desktop-acceptance) in Chrome and Firefox.

## December 13, 2026 · Public beta published (#082–#083)

- Published [Comic Finder on GitHub Pages](https://tapearso-lab.github.io&#47;comic-finder/) from the dedicated `pages-beta` branch at `3e595b9`, with the runtime from accepted main `707dd57`.
- The owner passed [hosted acceptance](docs/TESTING.md#083-hosted-owner-acceptance) for search across 12 dealers, protected Activity, diagnostics and exports. No release-blocking defects were identified. [Refinements](docs/ROADMAP.md#beta-refinement-backlog) remain open.

## December 13, 2026 · Activity workspace and exports (#081D)

- Add optional local password setup, locked recording, protected search history and diagnostics, restoration, independent storage controls and historical URL removal.
- Add filtered and selected exports with shared redaction, previews, safe CSV cells, downloads and bounded clipboard copies. Load the workspace on demand. Larger capacity presets remain disabled pending validation.

## December 13, 2026 · Logging performance review (#081C-1)

- Skip ignored diagnostic construction, coalesce drain scheduling and defer the writer import until activation observers run. Equalize benchmark delivery, separate profiling and document [all 24 events and corrected results](docs/TESTING.md#081c-1-logging-integration-review). Root throttled cold startup and submit remain above their paired limits.

## December 13, 2026 · Logging capture and integration (#081C)

- Adds independent diagnostic and search activity capture for configured local vaults. Records submissions, validation and planning outcomes, reviewed destinations and Open/Copy actions. Loads the encrypted writer asynchronously after initialization. Activity controls and exports remain scheduled for #081D.

## December 12, 2026 · Compact action boundary (#081B-2)

- Verifies locked action attempts through 65, ordering, overflow, accounting and cascade cleanup. The approved byte limit permits at most 47 current v4 actions per parent.

## December 12, 2026 · Encrypted Activity storage (#081B)

- Adds an isolated IndexedDB vault, independent v4 HPKE writes while locked, policy and capacity rotation, linked actions, URL scrubbing and synthetic browser tests. Capture and workspace integration remain scheduled for separate milestones.

## December 10, 2026 · Shortboxed deferral and Batch 4 closeout (#078)

- Archives Shortboxed because tested native URLs could not carry criteria. Preserves its research and closes Batch 4, incorporating #079. All 12 active dealers are accepted in scope.

## December 10, 2026 · WTC Comics scoped acceptance (#077)

- Makes both WTC search routes available after scoped owner replays confirmed the approved In stock filter. Keeps inferred grade mappings disclosed and production readiness pending.

## December 10, 2026 · WTC grade vocabulary completion (#076B)

- Adds ten owner-authorized inferred labels alongside 15 captured WTC grades. Preserves both 8.0 aliases and discloses unverified inferred filters.

## December 10, 2026 · WTC Comics candidate (#076)

- Adds native Shopify keyword and catalog filters, 15 documented grades including both 8.0 aliases, repeated grader selection, and USD price bounds. Leaves availability unset and owner acceptance pending #077.

## December 10, 2026 · HipComic scoped acceptance and Batch 3 closeout (#075)

- Adds the owner-captured 10.0 and 1.5 grade slugs, records the combined CGC/CBCS replay, and makes marketplace search available. Closes Batch 3 implementation and acceptance with #075A pending.

## December 10, 2026 · HipComic marketplace candidate (#074)

- Adds keyword and title-free searches, 23 documented grade slugs, scoped company combinations, and Buy It Now USD asking-price filters. Preserves the exact historical HC-08 URL and leaves acceptance pending #075.

## December 10, 2026 · Heritage Current Auctions scoped acceptance (#073)

- Records two integrated owner replays, preserves the distinction between an empty result and a positive sample, and makes the method available. Retains the positive whole-dollar bid policy and regenerates the pinned runtime directory.

## December 10, 2026 · Heritage native capability completion (#072B)

- Maps all 25 shared grades and adds CBCS, PSA and native company combinations alongside CGC and Uncertified. Records the positive whole-dollar bid restriction and retains fractional-bound omission. Scoped owner acceptance awaits #073.

## December 10, 2026 · Heritage Current Auctions candidate (#072)

- Adds the scoped native auction GET, current-bid bounds, CGC and Uncertified filters, and documented compound-grade mappings. Adds exact replay, grade vocabulary gap, runtime parity and local UI coverage. Scoped acceptance awaits #073.

## December 9, 2026 · Sanitized history publication (#071B–#071G-B)

- Completes privacy remediation and historical reference repairs, replaces GitHub main with the independently verified sanitized lineage, and records the published Chrome regression recovery and fresh checkout verification.

## December 9, 2026 · Worldwide Comics scoped acceptance (#071)

- Records three passing owner replays and makes the advanced method available. Preserves the accepted raw grade omission and existing search disclosures.
- Regenerates the runtime directory and shell pin with the scoped acceptance evidence.

## December 9, 2026 · Worldwide Comics candidate (#070)

- Adds the advanced search with grouped certification, certified grade enumeration, USD asking-price bounds and a disclosed For Sale policy.
- Preserves exact historical replay evidence and adds generated-runtime parity and local application coverage. Scoped owner acceptance remains pending #071.

## December 9, 2026 · Generated runtime metadata (#069B)

- Loads a deterministic compact directory with a shell integrity pin and a separate runtime contract.
- Adds regeneration, freshness, parity and recovery regressions while retaining complete authoritative metadata.

## December 9, 2026 · Interim performance and scalability assessment (#069A)

- Measured the committed eight-adapter application and evaluated an isolated runtime metadata projection. Recorded a proposed #069B design.
- Added the approved post-Batch 4 persistent logging and search activity milestone.

## December 9, 2026 · ComicLink scoped owner acceptance (#069)

- Recorded all six owner private-browser replay passes for the current Exchange and Auctions profiles.
- Made both methods available and preserved historical evidence and documented limitations. Production remains `notReady`.

## December 8, 2026 · ComicLink implementation closeout (#068A)

- Completed the 25-grade vocabulary on both methods and implemented independent CGC, independent CBCS and grouped certification.
- Adopted the complete captured form profiles and added a scoped Exchange CBCS price fallback and upcoming-auction disclosure.
- Preserved historical URLs and scoped all new owner observations. Both methods remain candidates for #069 acceptance.

## December 8, 2026 · ComicLink Exchange and Auctions (#068)

- Added two complementary native links with independent price meanings, disclosures and destination checks.
- Added local coverage for verified parameter mappings and missing grade vocabulary. Implementation remains in progress pending selector capture and grouped-holder policy review.

## December 8, 2026 · ComicConnect scoped owner acceptance (#067A)

- Recorded the private Firefox replay and category comparison. Retained the native All default and existing grade policy.
- Added a related-series and reprint notice and matching-listing indicators for the exact observed All request.
- Made the advanced method available with scoped acceptance. Production remains `notReady`.

## December 8, 2026 · ComicConnect terminal-grade policy (#066A)

- Implemented the owner-approved native 10.00 ceiling for requested upper 9.9, with explicit approximation and separate disclosures for identical outgoing URLs.
- Completed the seventh dealer implementation. Scoped acceptance remains pending.

## December 8, 2026 · ComicConnect native search candidate (#066)

- Added the seventh local adapter with captured native grade values and documented upper-bound translation. Terminal 9.9 exactness and upper-bound policy remain open.
- Added 75 grade planning cases, historical-scope fixtures, and explicit disclosures for unsupported pricing, company and edition constraints.

## December 8, 2026 · MyComicShop acceptance and Batch 2 closeout (#065)

- Recorded scoped owner acceptance of MyComicShop’s advanced GET and closed Batch 2 implementation and acceptance.
- Preserved the historical replay scopes, recorded acceptance payload and documented the Batch 2 engineering comparison. The full performance checkpoint follows the combined commit.

## December 8, 2026 · MyComicShop native vocabulary completion (#064A)

- Preserved the complete Firefox discovery capture and mapped all 25 shared numeric grades independently on both bounds.
- Used the captured CBCS, CGC option for a single native combined link and disclosed that same coverage limit on any-certified requests. MyComicShop awaits scoped owner acceptance.

## December 8, 2026 · MyComicShop local candidate (#064)

- Added the sixth local adapter with combined keyword searches, documented grade bounds, native grader selection and a USD advertised minimum. Preserved exact default ordering and repeated blank keys.
- Added deterministic historical URL comparisons and 13 documented grade cases. Full vocabulary capture and owner acceptance remain pending.

## December 8, 2026 · Superworld Comics scoped acceptance (#063)

- Recorded scoped owner acceptance of the custom GET and all 25 grade mappings. The owner waived the optional local UI demonstration based on automated coverage.
- Preserved the SWC-24 historical replay scope and recorded the payload change from acceptance metadata.

## December 8, 2026 · Superworld Comics implementation (#062)

- Added the fifth dealer using the custom GET, Title Contains, single numeric issues, all 25 native grades and separate supported grader links.
- Added 75 mapping cases and historical scope regressions. Price filtering remains unsupported and owner acceptance is pending.

## December 8, 2026 · QualityComix scoped acceptance (#061)

- Recorded the owner’s private-browser Include Pending comparison and accepted the ordinary search with pending omitted.
- Updated the preview-inventory disclosure, added the exact accepted URL and Copy/Open regressions, and recorded Upcoming Inventory Discovery as a future proposal.

## December 8, 2026 · QualityComix implementation (#060)

- Integrated the advanced native GET as the fourth dealer with complete grade IDs, paired issue fields, supported condition and grader selection, and USD bounds.
- Added 75 grade URL cases and scoped historical comparisons. The optional pending parameter stays omitted. #061 records the subsequent owner acceptance.

## December 8, 2026 · Batch 1 engineering and acceptance closeout (#059)

- Recorded scoped owner acceptance for High Grade’s advanced method. Production readiness remains pending.
- Added permanent Reece’s and Dale Roberts grade URL matrices against the saved form captures. Batch 1 now has 225 mapping cases across the three dealers. QualityComix is next under separate authorization.

## December 8, 2026 · Phase 1 native grade coverage (#058B)

- Mapped all 25 shared numeric grades for High Grade Comics, preserved both Firefox selectors and added deterministic URL checks for every grade in each mode.
- Recorded the owner-approved Phase 1 coverage gate and audited the existing Reece’s and Dale Roberts mappings. High Grade awaits owner acceptance.

## December 7, 2026 · High Grade Comics implementation (#058)

- Added Bob’s Book Finder as the third local search adapter. Preserved the captured blanks and zeros, scoped validation and separate links for supported grader selections.
- Added High Grade fixtures and verified existing dealer behavior. High Grade awaits owner acceptance.
- #058A retains a mapped single grade boundary when the other is unavailable, with a specific disclosure. Clarified the six captured grade mappings and scoped PSA execution evidence.

## December 7, 2026 · Engineering foundation (#057)

- Added repeatable local testing at both deployment paths, traceability to historical evidence and deterministic dealer fixtures.
- Centralized local diagnostics with bounded sanitized history and isolated invalid or failed dealer results. Both accepted dealer slices were already committed at the start.

- Fixed CF-006 by adding a local comic speech-balloon favicon. Chrome verified the asset at root and under /comic-finder/ with no favicon HTTP 404s.

## December 7, 2026 · Dale Roberts acceptance closeout (#056)

- Recorded nine passing owner acceptance groups, including the accepted retained-price qualification. Closed CF-003–005 and confirmed the approved grading-company subset policy.
- Added separate exact-query price observations, reconciled Reece’s PSA discovery, and added local regression coverage. Dale Roberts remains uncommitted and production readiness remains open.

## Unreleased

- Separated operational Dealer notes from research evidence, reconciled Dale Roberts owner findings, and corrected scope-sensitive disclosures without changing the approved grader policy.

- Added Dale Roberts Comics as the second native dealer. One request now generates separate Reece’s and Dale Roberts cards. Added dealer-specific disclosures, DRC-16 replay regression and owner acceptance checks.

- Closed CF-001 and CF-002 after all 12 owner retests passed. Recorded scoped Reece’s advanced method acceptance and exact title-free CGC 9.9 private replay with the checkbox display limitation.

- Corrected partial grader coverage and form validation visibility (CF-001, CF-002). Recorded owner Thor #148 boundary evidence, including independent minimum-only asking price. Both defects await owner retest.

- Implemented the dependency-free local search application and first Reece’s adapter, with scoped native links, exact URL copying, warnings and deterministic tests. Owner acceptance remains pending.

- Recorded the approved 25-grade vocabulary, inclusive raw overlap, hybrid grader OR and owner-designated USD operating defaults. Preserved the dealer sequence and existing evidence.

- Recorded the owner-approved Reece’s-first implementation sequence and prepared individual reviews of the four pending foundational contracts.

- Consolidated active dealer evidence into a Phase 1 readiness assessment, proposed decision register and implementation plan.

- Deferred direct eBay integration to future market research and archived its record and browser plan. Closed individual priority research for all 13 active dealers, with dispositions recorded for all 17 original candidates.

- Archived Raremarq by owner decision after desktop tests showed insufficient published-comic search precision. Preserved the dealer ID, exact URLs, metadata, test plan and API feasibility research. Active research is 13 of 14 complete (92.9%).

- Recorded Raremarq graded and live-auction browse candidates, public integration findings and a viability-first owner browser plan.

- Closed Shortboxed priority research with private marketplace navigation, an exact product link and scoped external keyword utility evidence. Retained the active dealer and documented manual navigation guidance.

- Recorded Shortboxed owner-confirmed manual marketplace search and filters, evaluated historical release API and marketplace integration leads, and drafted an unsent vendor inquiry.

- Recorded Shortboxed public web shell and indexed detail routes. Prepared owner viability checks for guest inventory search and exact URL replay. Retained the existing candidate fallbacks and provisional scope.

- Closed HipComic priority behavioral research with scoped keyword, certification, comma-delimited grade, format and inclusive fixed-price findings and exact private replay. Retained unknown currency and unrun method acceptance.

- Recorded HipComic public marketplace search and facet links, added a native GET candidate, and prepared owner tests for keyword matching, discrete grades, certification, prices, formats and guest replay. Priority behavioral research remains in progress.

- Initialized project requirements, architecture, decision log, development roadmap and acceptance test plan.
- Added contributor instructions and Git ignore rules for local files, credentials and private data.
- Seeded a configurable directory of 17 dealer and marketplace candidates pending verification.
- Finalized Phase 1 search, offline and settings import requirements, documented the proposed dealer adapter contract, expanded acceptance coverage and refined private-file exclusions.
- Expanded Phase 1 grading requirements, dealer adapter capabilities and acceptance coverage for raw, certified and title-free grade searches.
- Recorded completed ComicConnect grading tests, provisional inclusive-grade translations and the need for a dealer-specific warning.
- Reconciled QualityComix browser outcomes and deferred checks, and identified Reece’s Rare Comics as the next dealer for behavioral validation.
- Approved a single Include foreign editions checkbox for broad discovery with dealer-specific capability disclosure.
- Recorded Reece’s Rare Comics browser evidence for direct replay, title and issue, and CGC/CBCS grade filtering, including the grader checkbox display discrepancy.
- Established permanent project status and session handoff documents and their maintenance rules.
- Reconciled Reece’s exact issue, price and raw/mixed inventory evidence and recorded its adapter guidance and raw-only warning.
- Completed Reece’s priority behavioral validation with fresh private-session replay and positive inventory matching for Action Comics #520. Recorded the documentation audit and proposed dealer metadata conventions for review.
- Recorded the November 30 search, price, foreign-edition, dependency and hybrid dealer metadata approvals.
- Completed the approved dealer metadata architecture, documentation ownership and future acceptance criteria for the versioned schema proposal.
- Proposed a versioned dealer metadata schema with three evidence-scoped examples and a migration plan for product owner review.
- Recorded November 30 approval of dealer metadata schema version 1 and refinements R01–R08. Migration awaits explicit instruction.
- Migrated all 17 dealer records to approved metadata schema version 1, preserving seed identity and scoped research evidence. All search methods remain candidates.
- Completed the independent foundation review and corrected ComicConnect evidence scope and category classification, QualityComix toggle evidence and acceptance checks, and continuity wording.
- Closed Dale Roberts Comics priority browser research with scoped native matching, holder, grade and price evidence. Recorded the final DRC-14 revisit, grouped series behavior, owner-designated fixed USD and exact DRC-16 fresh replay with unused blank keys omitted. Selected Superworld Comics as the next priority dealer.
- Closed Superworld Comics priority browser research with native issue and grader observations, scoped grade evidence and exact SWC-24 fresh private replay. Preserved unresolved test attribution, omission behavior and currency.
- Closed MyComicShop priority browser validation with scoped grading, advertised minimum price, publication year and exact MCS-17 replay evidence. Recorded issue broadening and remaining access and stock questions. Reconciled the exact one-sided grade and minimum-price URLs, MCS-06 replay and owner-designated fixed USD.
- Prepared High Grade Comics owner browser tests for native keyword search, fresh replay, purchasable inventory and Google site-restricted fallback.
- Closed High Grade Comics priority behavioral validation with Bob’s Book Finder mappings, exact HGC-09A replay, scoped grade and advertised-price evidence, and owner-designated fixed USD.
- Recorded WTC Comics public catalog facets and prepared owner tests for keyword matching, prefix behavior, structured refinements and replay.
- Closed WTC Comics priority validation with scoped keyword, catalog facet, stock, USD storefront price and exact WTC-09C replay evidence. Preserved currency and catalog accuracy limitations.
- Recorded Gray Skull Hobbies public collection and tag discovery and prepared owner keyword, availability, facet and private replay tests.
- Removed Gray Skull Hobbies from active Phase 1 scope by owner decision. Preserved its research and archived its unexecuted tests. The retired dealer ID remains reserved.
- Recorded Harley Yee Rare Comics public inventory and series navigation and prepared owner tests for product keyword matching, optional facets and private replay.
- Deferred Harley Yee Rare Comics from active scope by owner decision while its website is being worked on. Preserved #033 research and archived the tests, including the attempted HY-01 inventory discovery. Reconsider after the new site launches.
- Recorded Worldwide Comics owner viability, repeated visitor verification, the exact basic GET and dealer-specific grade ambiguities. Prepared advanced owner tests and retained the candidate homepage pending approval.
- Closed Worldwide Comics priority validation with owner-approved homepage and USD, numeric grade and price evidence, optional For Sale and exact WWC-08 private replay. Preserved manual verification and raw-grade limitations.
- Recorded ComicLink public search controls, exchange redirect, auction channel distinctions and dealer-documented USD. Prepared owner form capture and replay tests.
- Closed ComicLink priority validation with separate exchange asking-price and active-auction current-bid evidence, exact private replays, and scoped grade and status limitations. Heritage Auctions is next.
- Documented Heritage Auctions public comic marketplace, auction and archive navigation, scoped premium terms and owner search, status and replay probes.
- Closed Heritage Auctions priority validation for Current Auctions, with scoped USD current-bid filtering, grade and group-lot evidence, and exact HA-07 replay. Deferred fixed-price validation and designated HipComic next.
