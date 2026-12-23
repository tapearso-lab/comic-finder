# Project status

**As of December 22, 2026 (US Central).** This is the project’s status summary. The linked requirements, decisions, test records and dealer reports hold the detailed evidence. Use the [session handoff](SESSION_HANDOFF.md) for the next action and current checkout state.

## Current engineering milestone

**#085C closed.** See [owner acceptance](TESTING.md#hosted-acceptance-and-085d-closeout) and [publication evidence](PUBLIC_BETA.md#085c-owner-publication-steps). The [beta-only exceptions](DECISIONS.md#085c-desktop-beta-authorization) leave production qualification outstanding, including the failed virtual-clock cell and four deferred pressure cells.

**#087A closed December 17.** The owner confirmed [local and hosted acceptance](TESTING.md#087a-affiliate-acceptance) for the [published affiliate beta](PUBLIC_BETA.md#087a-p-publication). Actual commission attribution remains unverified. The [2.8 ms submit exception](DECISIONS.md#087a-p-beta-exception) is beta-only. The 2 ms production limit still applies.

**#087C-FE-1-R2 awaits owner acceptance.** Hosted selection passed at `6d1bf43`, then capture failed. [Local capture and dependency repairs](TESTING.md#r2-activity-capture-and-dependency-review) passed focused checks including workspace. Hosted acceptance remains open. [Reported listing counts](DECISIONS.md#inventory-count-presentation) passed focused fixture checks. Reece’s card and browser client passed [focused offline checks](TESTING.md#087c-fe-1-frontend-verification). [Browser ingress and challenge](ARCHITECTURE.md#frontend-verification-checkpoint) remain unconfigured. TEST remains suspended. [Owner sequencing](DECISIONS.md#hosted-live-regression) defers TEST-2C/2D and dedicated regression ingress.

**#087C-TEST-1 included in accepted baseline `87adad0`.** [Startup recovery](TESTING.md#087c-test-1-hosted-browser-startup) passed focused local checks. Hosted run details were not supplied with baseline acceptance.

**#087C-HTTP-1B-OP2 accepted at `4fb3b87`.** Owner confirms unchanged hosted rerun passed and restricted Reece’s qualification remains accepted. [OP20](TESTING.md#op20-functional-qualification) passed the affected clock, suspension, concurrent rejection and functional checks. Five standard and four conservative raw cases qualified in restricted TEST. OP2-R reconciled all 24 outcomes. AC1 and AC2 passed for this bounded workload only. Cumulative dealer use 17/20 local, 9/20 remote. Private caller closed, retained TEST suspended. [Hosted prerequisites](HTTP_BETA_READINESS.md#first-functional-test-promotion) and broader release acceptance remain open.

**Historical B2 checkpoint.** B1 accepted at `4b6adaf` with owner-confirmed hosted regression. [SQLite stage 3](GATEWAY_COORDINATION.md#local-sqlite-writer) passed [local parity and restart checks](TESTING.md#087b-3d-b2-sqlite-parity). Hosted B2 acceptance, AC1 provider accounting, AC2 contention, CPU and latency, and four dealer gates remain open. No operations authorized.

**#087B-4A-OP accepted at `e03d4c2`.** Owner confirms comprehensive hosted regression passed. [Suspended TEST](TESTING.md#087b-4a-op-remote-qualification) passed 20/20 probes. Driver removed. Only inaccessible TEST remains.

**#087B-3CR-4 accepted at `898e806`.** At accepted `53d2462` the owner confirms hosted regression passed. [Independent verification](TESTING.md#087b-3cr-4-independent-maintenance-verification) closes B2, B3 and S4 for the reference store. S5 stays deferred with HTTP trust disabled. [D43–D50](DECISIONS.md#http-beta-decisions) are recorded. Isolated Cloudflare qualification precedes quota design. See [runtime gate](HTTP_BETA_READINESS.md#operational-evidence-and-owner-gate). No operational work authorized.

**Earlier checkpoints.** #087B-3DOC-B3 was accepted at `2e704ad`. [Component routes](CONTEXT.md#reading-and-updating-matrix) connect six scoped instruction files. B2 was accepted at `d17bb06`. The owner accepted [#087B-3C-2](TESTING.md#087b-3c-2-grant-lifecycle) with hosted regression passed, closed #087B-3DOC-A and accepted B1 at `4263e9c`. [Ownership](CONTEXT.md#responsibilities-and-authority), [execution policy](TESTING.md#engineering-policy) and [capacity decisions](DECISIONS.md#gateway-capacity-ceilings) are documented.

**Prior checkpoints.** Owner reports acceptance and hosted passes for #087B-1, #087B-2, #087B-3A through #087B-3BR-1 and #087B-3C-1. See [planner parity](TESTING.md#087b-1-planner-parity) and [offline core](TESTING.md#087b-2-offline-core). Owner reports the combined 17-file #087B-3A through #087B-3BR-1 change committed and pushed with hosted regression passed at `d1c4ed6bff85f19213b07178d22f95c3aff62635`. [Isolated transactional admission and challenge claims](GATEWAY_COORDINATION.md#portable-admission-and-claims) passed [focused offline checks](TESTING.md#087b-3c-1-authorization-foundation). That checkpoint did not include grants or a persistent provider. [T1–T27](DECISIONS.md#project-wide-engineering-and-regression-policy) apply project-wide. The owner reports #087B-2 accepted and #087B-2R complete. [D11–D20](DECISIONS.md#087b-3a-authorization-and-quotas) remain approved. Free-tier sufficiency and Firefox upgrade qualification remain open. No dealer verification is active. [HipCommerce findings](research/dealers/hipcomic.md#hipcommerce-access) leave browser attribution and live integration for separate work.

**#086B preparation.** The owner reports Cloudflare account preparation complete and local ARM64 development ready with fnm 1.39.0, Node.js 24.24.0 and npm 11.21.3. Pinned development Wrangler installed for #087B-4A-1. The isolated TEST deployment is recorded above. AWS migration is deferred.

[Cache-enabled upgrades](TESTING.md#085a-cache-and-persistence) passed locally in Chrome and Firefox at both mounts. The original Firefox response remains unknown. [Dealer result verification](ROADMAP.md#dealer-search-result-verification-feasibility) has local feasibility evidence only. [Opt-in reporting](ROADMAP.md#phase-2-opt-in-beta-diagnostics) remains planning only.

**#084I closed.** The owner approved permanent [hosted Regression reactivation](TESTING.md#084i-hosted-regression-closeout) after the ordinary full run passed. The intermittent startup failure remains unexplained. Preserve prior failures and the [release gate](PERFORMANCE.md#disposition-and-bounded-release-gate).

[#084D focused reliability evaluation](PERFORMANCE.md#084d-focused-initialization-evaluation) recommends retaining all release cells. Two experimental virtual-clock QualityComix failures and the [#084C root development timeout](TESTING.md#084c-bounded-validation) remain unexplained. Selection remains for development only. No replacement or release change is approved.

**Desktop public beta accepted December 13, 2026.** The owner confirmed [15 of 15 hosted checks](TESTING.md#083f-hosted-desktop-acceptance) in Chrome and Firefox, closing #083A–#083F. The [release record](PUBLIC_BETA.md#desktop-beta-publication-083e) links accepted main `d64ce86` to published `a625aca` and rollback checkpoint `3e595b9`. All 12 active dealers remain accepted in scope and five remain archived or deferred. Production readiness is unchanged.

The [#083B initialization timeout](TESTING.md#083b-desktop-acceptance) remains unresolved despite the successful #083C comparison and #083D bounded round. The Activity overhead exception applies only to the public beta.

The [v4 design](PERSISTENT_LOGGING_DESIGN.md) and [storage evidence](TESTING.md#081b-2-compact-action-boundary) remain in force. The 25 KiB combined cap permits 47 compact actions in the current fixture. The nominal 64-action ceiling is unreachable. [#081C-1](TESTING.md#081c-1-logging-integration-review) missed root throttled cold startup (51.3 ms added p95 against 10 ms) and submit (2.2 ms against 2 ms). The #083D capture fixture measured 2.4 ms added submit p95. Performance acceptance remains open. See the [Phase 2 obligations](ROADMAP.md#phase-2-verification-and-offline-work), [beta gates](TESTING.md#public-beta-acceptance) and [bounded reliability protocol](PERFORMANCE.md#disposition-and-bounded-release-gate).

The sections below preserve background, dated checkpoints and prior planning questions. Maintain current progress only in the milestone above. Consult the [authorities](CONTEXT.md#responsibilities-and-authority) for current scope and decisions.

## Project objective and current development phase

Build a personal, iPhone-first comic search and market research tool with secondary support for Mac and Windows. **The Phase 1 online public beta is available.** The repository contains planning documents, research and a 12-record active version 1 dealer directory. Reece’s, Dale Roberts and High Grade Comics are implemented, accepted in scope and committed. QualityComix is implemented, accepted in scope and committed as the first Batch 2 dealer. Superworld Comics is implemented, accepted in scope and committed. MyComicShop is implemented, accepted in scope and committed. Batch 2 implementation and acceptance are complete. Batch 3 began with ComicConnect, whose advanced method passed [scoped owner acceptance](TESTING.md#comicconnect-owner-review).

## Approved architecture, stack and development environment

The beta is a static HTML, CSS, vanilla JavaScript and JSON application targeting GitHub Pages under `/comic-finder/`. Search needs no account or backend. Activity uses local IndexedDB and password-protected v4 encryption. Keep the $0 budget and approved dependency policy. Full PWA and offline work moves to Phase 2.

The continuity session used a local macOS Git checkout with zsh. Keep desktop Firefox functional and responsive layout checks for beta. Safari and physical phone checks remain release obligations under [#090](ROADMAP.md#086b-3-portable-gateway-architecture). The proposed coordinator, shared URL-template adapter, custom adapter registry, grading representation and manifest/service-worker details are design guidance. Python, FastAPI, PostgreSQL and Supabase are provisional later-phase options. [Architecture](ARCHITECTURE.md) · [Decisions](DECISIONS.md) · [Testing](TESTING.md)

## Approved functional requirements

- Launch native and external keyword searches for individual dealers or selected groups, with Google as the configurable external default. Accept title and issue, or meaningful title-free criteria. Offer exact URL copying. Disclose validated or incompletely validated native filters, approximations and unenforced criteria. Failed searches leave inventory unknown.
- Support raw and certified grading, OR company selection and applicable labels, grade descriptors and aliases, and exact, one-sided and inclusive range searches. Equal bounds are valid.
- Provide a single **Include foreign editions** checkbox for broad discovery. Select it by default and disclose dealer-specific coverage and exclusion limits.
- Support optional inclusive USD price bounds. Reject invalid inputs before generating a search. International currencies and conversion are deferred.
- Save searches locally, support editable dealers and versioned settings import/export with validation, preview and confirmation, and limit offline caching to application resources and the dealer directory.
- Support iPhone installation, accessible keyboard navigation, visible focus, responsive layouts and light and dark modes. Keep credentials, collections, want lists and private settings exports out of the repository.

[Requirements](REQUIREMENTS.md) · [Approved decisions and open questions](DECISIONS.md)

## Roadmap and completion status

| Phase | Scope | Status |
| --- | --- | --- |
| 1 | Search portal and local settings | Foundation and active dealer priority research complete. Batch 1 implementation and scoped owner acceptance complete. Batch 2 implementation and scoped owner acceptance are complete. Batch 3 implementation and scoped owner acceptance are complete. The #075A engineering checkpoint is complete. Batch 4 is complete. WTC Comics passed scoped acceptance and Shortboxed was deferred. Public beta publication and scoped hosted acceptance are complete. |
| 2 | Authorized consolidated listings, availability, sorting and filtering | Deferred |
| 3 | Personal want lists, alerts and synchronization | Deferred |
| 4 | Market research, deduplication, price history, listing formats and exports | Deferred |
| 5 | ComicBase interoperability investigation | Deferred |

[Roadmap](ROADMAP.md)

## Dealer research progress and implementation findings

Initial discovery is recorded for all 17 original dealers. All 12 active dealers have completed priority behavioral research (100%), with zero remaining. Five are archived or deferred, and all 17 original candidates have a recorded disposition. The table distinguishes documented or HTML-observed controls from browser-tested behavior. All three Batch 1 advanced methods are available with scoped passing acceptance. Progress is 12 implemented, accepted in scope and committed, with 0 production-ready. No active dealer implementations remain. [Research methodology](research/README.md) · [Capability matrix](research/DEALER_CAPABILITY_MATRIX.md) · [Behavioral test plan](research/BEHAVIORAL_TEST_PLAN.md) · [Dealer directory](../data/dealers.json)

| Dealer | Research and behavioral evidence | Implementation finding or outstanding check |
| --- | --- | --- |
| [MyComicShop](research/dealers/mycomicshop.md) | Initial discovery challenged. December 2 owner priority run complete, including exact MCS-06 and MCS-17 replay. | Issue broadening, reprints and advertised-price limitations require disclosure. Advertised prices use owner-designated USD. Omission and catalog-versus-stock behavior remain open. |
| [ComicLink](research/dealers/comiclink.md) | Historical private replays and later complete form and selector captures are recorded. | Both methods are implemented with 25 shared grades and independent CGC and CBCS. Exchange applies the scoped CBCS price fallback. #069 scoped owner acceptance passed. |
| [ComicConnect](research/dealers/comicconnect.md) | Priority grading validation T08A–T08H complete. Title-free and CGC searches observed. | Equal bounds returned empty. Upper bound below 10.0 appears exclusive. High-grade catalog anomalies and the 10.0 exception require a dealer warning. The exact All replay showed matching samples, and the owner retained All after the Comics comparison. Category omission, foreign coverage and broader filtering remain unverified. |
| [Heritage Auctions](research/dealers/heritage-auctions.md) | December 5 owner priority validation complete for Current Auctions. Exact HA-07 replay passed. | Current Auctions is available with scoped owner acceptance. Current bids use scoped USD. All 25 shared grades map to the documented numeric range. CGC, CBCS and PSA can be combined. Group averages and positive whole-dollar bid limits apply. Fixed-price deferred. |
| [Shortboxed](research/dealers/shortboxed.md) | Owner verified manual marketplace search and scoped combined filtering at `/shop`. | Deferred from Phase 1. The tested native URL did not carry criteria into a fresh session. [Phase 2 reconsideration](research/dealers/shortboxed.md#078-phase-1-deferral) |
| [HipComic](research/dealers/hipcomic.md) | December 5 owner priority validation complete. Exact HC-08 private replay passed. | Marketplace method available with #075 scoped owner acceptance. It maps all 25 shared grades, preserves scoped CGC/CBCS OR and sends Buy It Now bounds under the approved US USD assumption. Currency mode remains unknown. |
| [QualityComix](research/dealers/qualitycomix.md) | Priority browser validation complete and documented. Fresh advanced GET replay passed. Title-free exact CGC 9.9 observed. Raw grade and price behavior supported by samples. | Advanced adapter implemented with 25/25 grades on each bound and separate CGC/CBCS links. Historical replay and samples remain scoped. Scoped acceptance passed with pending omitted. Preview inventory lifecycle and completeness remain open. |
| [WTC Comics](research/dealers/wtc-comics.md) | December 5 owner priority run complete. Native keyword and title-free catalog behavior recorded. | Keyword and catalog methods are available with #077 scoped owner acceptance. All 25 shared grades are mapped, with 15 captured values, both 8.0 aliases and 10 owner-authorized inferences. Both routes apply the #076A owner-approved In stock facet. Price is conditional on USD storefront, and grader tags can be incorrect. |
| [Reece’s Rare Comics](research/dealers/reeces-rare-comics.md) | Priority behavioral validation complete, including exact issue, grade, price and fresh private replay for Action Comics #520 with company unrestricted. | Counts support title-free exact, range and one-sided grades and CGC/CBCS OR behavior. Mixed inventory establishes that raw-only is unenforced. Grader-specific fresh private replay remains unconfirmed and the grader checkbox discrepancy persists. |
| [Worldwide Comics](research/dealers/worldwide-comics.md) | December 5 owner priority validation complete. Exact WWC-08 fresh replay, numeric grades, price boundaries and For Sale behavior recorded. | Advanced method available after three passing owner replays. Raw grade omission explicitly accepted. Production remains notReady. |
| [Superworld Comics](research/dealers/superworld-comics.md) | Priority browser validation complete. Native issue probes, raw and certified cases, grade boundaries and exact SWC-24 fresh private replay recorded. | The accepted custom GET uses Title Contains and numeric single issues, complete grade mappings and separate supported grader links. Price and edition exclusion lack native controls. Currency remains unknown. |
| [High Grade Comics](research/dealers/high-grade-comics.md) | December 4 advanced priority run complete. Native issue, holder, grade, advertised price and exact HGC-09A replay recorded. | Both controls now map all 25 shared grades. USD is owner-designated. Quick search, Google, positive PSA and CGC 9.9, and omission remain open. |
| [Dale Roberts Comics](research/dealers/dale-roberts-comics.md) | December 1 priority browser validation complete. Matching basic and advanced searches, title-free and holder searches, inclusive observed grade behavior and scoped price boundaries recorded. | Issue searches use keywords. Combined holder covers CGC/CBCS. Expand series to inspect results. Fresh private replay and omitted blank keys confirmed for DRC-16. Fixed USD is owner-designated. Foreign-edition behavior remains open. |

## Completed milestones

- Established the Phase 1 foundation, grading amendment, foreign-edition checkbox decision and acceptance plan.
- Seeded 17 unique dealer records and completed initial discovery, including recorded access barriers and six saved option extracts.
- Recorded ComicConnect and QualityComix priority browser findings, and reconciled Reece’s replay, issue, grade, price and inventory evidence.
- Established permanent status and session handoff documentation.
- Recorded the November 30 functional and dependency decisions and the approved versioned metadata and adapter architecture.
- Recorded November 30 product owner approval of the [dealer metadata schema specification](research/DEALER_METADATA_SCHEMA.md), including R01–R08.
- Migrated all 17 dealer records to version 1 on December 1, preserving identity, inclusion and evidence.

- Foundation milestone committed and pushed by the owner at `74de1ec`. Prompt #021 prepared Dale Roberts tests and #022 recorded the completed priority run. Prompt #022B recorded the exact DRC-16 replay, owner-designated fixed USD and selection of Superworld Comics as the next priority.

## Outstanding tasks and next milestone

**ComicLink passed scoped owner acceptance.** Both methods are available. The combined ComicLink commit is recorded at `807abd0`. The #069A assessment and #069B runtime projection are complete. The optimization is committed at `e569d04`. Worldwide Comics passed #071 scoped owner acceptance. The combined #070–071 work is committed at `6850ca9`. Heritage Current Auctions passed #073 scoped owner acceptance and is committed at `2c7a9f6`. HipComic passed #075 scoped owner acceptance and is committed at `1c2f394`. Batch 3 is closed. #075A completed the engineering review. WTC Comics passed #077 scoped owner acceptance. #078 deferred Shortboxed and closed Batch 4, incorporating the planned #079 closeout. The #079A post-Batch 4 performance recheck is complete. Sampled application budgets passed. The #079B comparison and 10,000-submission retention review are complete. Historical browser incidents remain open under a bounded release-validation protocol. [Reliability and retention review](PERFORMANCE.md#079b-targeted-browser-reliability-and-mixed-retention) [Engineering results](PERFORMANCE.md#079a-batch-4-performance-and-initialization-investigation) [Engineering review](PERFORMANCE.md#075a-batch-3-performance-and-initialization-review) [HipComic acceptance](TESTING.md#075-hipcomic-scoped-owner-acceptance) Persistent logging and search activity are approved after Batch 4 and before final Phase 1 integration and release validation. The regression suite covers 975 dealer-grade route checks. The nine-adapter payload checkpoint and scoped owner cases are recorded in [Performance](PERFORMANCE.md#070-worldwide-comics-payload-checkpoint) and [Testing](TESTING.md#071-worldwide-comics-owner-acceptance). Follow the current beta scope and Phase 2 list above. [Batch 3 plan](IMPLEMENTATION_PLAN.md) · [Release checks](TESTING.md#browser-and-deployment-acceptance-after-implementation)

Review the canonical grade vocabulary, traditional raw mappings, ambiguous grades, company and label normalization, and dealer-specific boundaries. Reconcile price and currency semantics, auction versus fixed price, availability defaults, foreign editions, native method selection, manual navigation, unsupported-criteria disclosures and external keyword conventions. Review settings schema and versioning, service worker and offline behavior, method-specific acceptance and authorized API feasibility. Preserve unresolved decisions for owner review before implementation.

Record verified, unavailable and unsupported methods and their limitations before release. Implement and test the portal and adapters only under approved scope. [Session handoff](SESSION_HANDOFF.md) · [Release acceptance plan](TESTING.md)

## Deferred capabilities

Consolidated retrieval and listing-level filtering, live availability, synchronized want lists, alerts, price history, market analysis and exports, and ComicBase interoperability belong to later phases. [Roadmap](ROADMAP.md)

## Unresolved architectural and functional decisions

Provider query conventions and additional providers, dealer canonical domains and supported methods, exact settings schema and compatibility policy, cache versioning, dealer-specific grade aliases and company-label mappings and later-phase infrastructure remain open. [Decision log](DECISIONS.md) · [Worldwide Comics evidence](research/dealers/worldwide-comics.md)

## Known risks, limitations and current implementation readiness

Dealer forms and result counts can change. Form controls, parameter reflection and sampled matches establish different levels of evidence. A failed search leaves inventory unknown, and a zero-result replay alone cannot prove matching. Search engine indexing limits coverage. Observe dealer access terms, stop at challenges and confirm authorization separately for any programmatic access.

The approved foundation and preserved search mappings support future Phase 1 implementation planning. The public beta is hosted. General production readiness remains pending. Continuity documents summarize readiness at the capability level. Detailed gaps belong in the linked dealer or project records. [Session gap audit](SESSION_HANDOFF_ARCHIVE_ffd0800.md#documentation-gap-audit)

The #049 sequence starts with Reece’s, Dale Roberts and High Grade Comics. Dale Roberts passed scoped owner acceptance. The tested price and disclosure scopes are recorded in TESTING.md.

#071B–#071F privacy remediation and reference repairs are complete. #071G replaced GitHub main with the independently verified sanitized published history (36 commits and 546 reachable blobs). #071G-A recovered the published Chrome regression and #071G-B verified the sanitized development workspace. GitHub Desktop, VS Code and Codex use that checkout. Residual GitHub-managed historical exposure and private backup retention remain separate owner follow-up items. [Handoff](SESSION_HANDOFF_ARCHIVE_ffd0800.md#071g-publication-and-sanitized-workspace)
