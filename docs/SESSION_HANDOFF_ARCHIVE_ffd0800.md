# Session handoff

**Last updated:** December 19, 2026 (US Central)

**Current phase:** Phase 1 online public beta live. All 12 active dealers accepted in scope.

## Most recent working session

**#087B-3C-2 awaits owner acceptance.** Started clean on main at `d5ca64fb6629d28f8248f68f5acd0e3a89309b0c`. Owner confirms #087B-3C-1 committed, pushed and hosted regression passed. Include the new grant module and fixtures with changed gateway, regression and documentation files. Review [test evidence](TESTING.md#087b-3c-2-grant-lifecycle), [approved D21–D36](DECISIONS.md#087b-3c-2-admission-and-trust-policy) and the separate [grant capacity proposal](GATEWAY_COORDINATION.md#grant-capacity). No hosted checks for these changes until owner push. No operational activation. Stop before #087B-3C-3. Keep persistent budgets in #087B-3D.

**Previous #087B-3C-1 checkpoint.** Started clean on main at `d1c4ed6bff85f19213b07178d22f95c3aff62635`. Owner confirms the preceding 17-file change accepted, committed and pushed with hosted regression passed. Review [portable state and remaining decisions](GATEWAY_COORDINATION.md#portable-admission-and-claims) and [test evidence](TESTING.md#087b-3c-1-authorization-foundation). Include both new gateway modules, lifecycle fixtures, runner and selection updates and documentation in any owner commit. No changes to active endpoints, frontend or deployment. Hosted regression awaits owner push. Stop before #087B-3C-2. Extend disposition atomically when grants are authorized. Keep #087B-3D accounting and provider work separate.

**Earlier #087B-3BR-1 review checkpoint.** Preserved both untracked files and combined changes at `275d2ae`. [Focused validation](TESTING.md#087b-3br-1-contract-hardening) passed after reproducing B1, B2, S1–S3 and M1. Review [offline boundaries](GATEWAY_COORDINATION.md#offline-enforcement) and [T1–T11](DECISIONS.md#project-wide-engineering-and-regression-policy). Commit, push and comprehensive hosted validation remain owner gates. Keep #087B-3C and #087B-3D separate. No live operations.

**Previous #087B-3B checkpoint.** Built on the uncommitted #087B-3A documentation at `275d2ae`. See [offline evidence](TESTING.md#087b-3b-portable-scope). Include both new files, gateway/scope.mjs and docs/GATEWAY_COORDINATION.md. No commits or deployment. Keep verification inactive. Await separate approval for #087B-3C lifecycle work and #087B-3D accounting.

**#087B-3A documentation only.** Clean starting main `275d2ae512ec657b5a6a7584fdc48f3286a71173`. Owner reports #087B-2 accepted, committed, pushed and hosted regression passed. #087B-2R is complete. Review [D11–D20](DECISIONS.md#087b-3a-authorization-and-quotas), [wire changes](GATEWAY_COORDINATION.md#scope-and-wire-format), [capacity assumptions](GATEWAY_COORDINATION.md#free-tier-gate) and [owner choices](GATEWAY_COORDINATION.md#proposed-work-and-owner-gates) for the original #087B-3B scope. Include the new design document with linked documentation. No implementation or cloud work in this session.

The owner reports #087B-1 accepted and hosted regression passed. Retain [Firefox evidence](TESTING.md#087b-1-planner-parity) for isolated upgrade qualification before release. A future frontend publication must include the shared planner and exclude gateway code. No beta, Activity, dealer acceptance or production gate changes.

### Previous documentation closeout

**#084I and #086D closed.** [Ordinary hosted Regression passed](TESTING.md#084i-hosted-regression-closeout). The owner approved permanent reactivation and waived the diagnostic pair. Retain startup instrumentation, the nine-second deadline and unresolved failure history. [Gateway body limits](ARCHITECTURE.md#initial-operating-budgets) are approved.

At that closeout, #087B still required separate approval. The [subsequent decision](DECISIONS.md#087b-1-gateway-implementation-authorization) supersedes that prerequisite.

### Previous release closeout

**#087A-C closed December 17.** Recorded [publication and rollback evidence](PUBLIC_BETA.md#087a-p-publication) and [owner acceptance](TESTING.md#087a-affiliate-acceptance). Actual commission attribution remains unverified. Preserve the [beta exception and production qualification obligations](DECISIONS.md#087a-p-beta-exception). Documentation only, with local Git, whitespace, privacy and portability checks.

### Previous documentation session

**#085D / #086A documentation closeout.** Recorded [#085C publication and checksum gap](PUBLIC_BETA.md#085c-owner-publication-steps), [owner acceptance](TESTING.md#hosted-acceptance-and-085d-closeout) and [local feasibility findings](ROADMAP.md#dealer-search-result-verification-feasibility). Preserve the original failure archives and [production qualification requirements](DECISIONS.md#085c-desktop-beta-authorization). No regression run, dealer requests, provisioning or deployment this session.

The earlier #084 hosted suspension was superseded by [#084I](TESTING.md#084i-hosted-regression-closeout). Preserve incident evidence and the full eight-cell matrix.

### Previous #084H session

**#084H investigation.** See [hosted lifecycle evidence](TESTING.md#084h-hosted-browser-lifecycle) and the [preserved artifact](084H_HOSTED_FAILURE.json) for run 49343936246. Both snapshots were pending. Controlled probes reproduced the exact lengths and demonstrated the driver mismatch. The hosted delay remains unexplained. One local CDP completion pair passed and the deliberate failure was reported correctly. Verify the new SHA after the next authorized push. No retries, release runs or deployment.

### Previous #084G session

**#084G pending owner review.** The [hosted investigation](TESTING.md#084g-hosted-browser-investigation) records run 49338406513 at `2cef3b1`, the original output digest, executable ambiguity, reporting omission and limited validation. The first hosted run stopped at the standard browser pair before security and Activity jobs. Keep the failure open. After an authorized push verify the new SHA once. Preserve any failure artifact before expiry. No hosted rerun, publication or release change.

### Previous #084F session

**#084F ready for owner review.** Preserve pending #084D–F work. [Closeout](REGRESSION_RATIONALIZATION.md#084f-closeout) records measured savings and deferred investigation. Configuration checks only. No regression launch, dispatch, push or deployment. After the next authorized qualifying main push follow [hosted verification](TESTING.md#084f-github-desktop-verification). The PR-only trigger below is superseded. Keep the complete release matrix and unresolved incidents.

### Previous #084E session

**#084E ready for owner review.** Preserve uncommitted #084D–E work. Review [automation and cost controls](TESTING.md#084e-local-and-ci-orchestration). Offline replay preserved the failed #083B output and condensed #083D to five lines. No live release round, hosted CI, account change or deployment occurred. Check the first authorized PR and costs before relying on CI. Retain the full release matrix and unresolved incidents. Await owner direction.

### Previous #084D session

**#084D evaluation complete.** Review the [experiment and recommendation](PERFORMANCE_HISTORY.md#084d-focused-initialization-evaluation). Preserve the standard pair and full eight CDP cells. Two unforced virtual QualityComix failures reached a metadata response followed by cancellation. The timing relative to removal is unknown. [First traces](084D_INITIALIZATION_EVIDENCE.json) are extracted from raw local logs in ignored build/084d. The #084C process deadline remains unexplained. No release round, runtime changes or test tooling changes. Await owner direction on diagnostic correlation or reporting. No substitution approved.

### Prior #084C handoff (subsequently committed at a469744)

**#084C ready for owner review.** Preserve uncommitted #084A–C work. Use the [tiered workflow](TESTING.md#development-and-qualification-tiers). The [bounded validation](TESTING.md#084c-bounded-validation) records one unresolved root development smoke timeout and the separate diagnostic result. Standard and UI pairs passed. Full jobs were checked in groups. No release round or runtime changes. CI, narrower CLI selection and release substitutions remain undecided. Await owner direction.

### Previous session

**#083A–#083F closed.** The owner confirmed [15 of 15 hosted desktop checks](TESTING.md#083f-hosted-desktop-acceptance) in Chrome and Firefox. [Release references](PUBLIC_BETA.md#desktop-beta-publication-083e) are main `d64ce86`, published `pages-beta` at `a625aca` and rollback parent `3e595b9`.

**Next session** — Check the sanitized main branch and working tree first. The #083E–F documentation edits were uncommitted at handoff. Preserve them. Await owner selection from the [seven remaining beta refinements](ROADMAP.md#beta-refinement-backlog). Suggested first scope is title-free history summaries, a dealer-name dropdown and readable record details with expandable JSON. No implementation or further publication is authorized.

**Carry forward** — Keep the [#083B timeout](TESTING.md#083b-desktop-acceptance) and earlier incidents unresolved. Preserve the [bounded release protocol](PERFORMANCE.md#disposition-and-bounded-release-gate), the public-beta-only Activity exception (2.4 ms p95 against 2 ms) and all [Phase 2 obligations](ROADMAP.md#phase-2-verification-and-offline-work), including Safari and physical mobile verification. Production classifications are unchanged.

## Earlier session records

Prompts #016, #016B, #017, #017B and #018 are complete. On November 30 the product owner approved the [version 1 specification](research/DEALER_METADATA_SCHEMA.md). On December 1 the authorized migration validated and replaced the seed data with the [version 1 directory](../data/dealers.json), preserving all 17 IDs, names, homepages, flags and historical information. Three generic seed notes were replaced with scoped research summaries.

Prompt #019 performed an independent read-only review and found five items to correct. Prompt #020 narrowed ComicConnect’s positive evidence, corrected its category classification, scoped QualityComix toggle evidence and clarified lifecycle and historical documentation. Static checks passed for 17 dealer records, three schema examples, 49 candidate methods, 64 live evidence records and 364 local references. The review used existing evidence, with browser behavior and method acceptance statuses preserved except for the narrower ComicConnect capability validation.

- **R01–R02.** Independent, revision-bound method acceptance and deterministic selection by eligible coverage, native preference and configured order.
- **R03–R04.** Exact, reviewed conditional and reviewed general evidence applicability. Safe, documented native filters may run through accepted methods with explicit incomplete-validation disclosure.
- **R05.** Fixed, selectable and unknown currency modes. The three schema examples, Dale Roberts Comics and MyComicShop are designated USD. Withhold USD amounts for unknown or incompatible filters and disclose the limitation. Conversion is deferred to a future shared component.
- **R06.** Classify fixed parameters by purpose, disclose unavoidable restrictions and unresolved effects, and prevent silent optional restrictions or partial OR substitution. QualityComix pending behavior on omission was an acceptance check, closed by the scoped #061 comparison.
- **R07–R08.** Strict version and shape checks, validated migrations, and one consolidated Phase 1 file without build or generation infrastructure.

The product owner confirmed the foundation commit and push before Prompt #021. That prompt prepared Dale Roberts Comics tests read-only. Prompt #022 reconciled the owner’s December 1 results, including the final DRC-14 revisit and inclusive DRC-15–16 price bounds. [Dealer evidence](research/dealers/dale-roberts-comics.md#december-1-browser-outcomes)

Prompt #022B recorded owner-approved fixed USD and the exact DRC-16 fresh private-session replay with unused blank keys omitted. The owner selected Superworld Comics as the next priority for its dedicated issue controls and different grading mappings.

Prompt #023 verified the committed Dale Roberts milestone and prepared Superworld browser probes. Prompt #024 recorded the December 1 owner outcomes and exact SWC-24 private replay. The earlier proposed IDs and missing run definitions are reconciled in the [behavioral plan](research/BEHAVIORAL_TEST_PLAN.md#superworld-december-1-test-reconciliation).

Prompt #025 confirmed the Superworld closeout commit and prepared the [MyComicShop test sequence](research/BEHAVIORAL_TEST_PLAN.md#mycomicshop) from existing research. No browser behavior or lifecycle changes were recorded.

Prompt #026 recorded the December 2 owner results and scoped MCS-17 replay. Prompt #026B recorded owner-designated fixed USD, both exact one-sided grade URLs, the MCS-06 private replay and the exact MCS-13 minimum-price URL. See the [MyComicShop test reconciliation](research/BEHAVIORAL_TEST_PLAN.md#mycomicshop-december-2-test-reconciliation).

Prompt #028 recorded owner-discovered Bob’s Book Finder, the December 4 scoped outcomes and fixed USD by owner designation. [Test reconciliation](research/BEHAVIORAL_TEST_PLAN.md#high-grade-comics-december-4-test-reconciliation)

Prompt #029 confirmed the High Grade Comics closeout commit and recorded public WTC catalog discovery. Keyword results were unavailable to the research tool. No behavioral promotion was recorded.

Prompt #030 recorded the owner’s December 5 run, including title-free catalog routing, discrete grade and company OR, and exact WTC-09C replay. [Reconciliation](research/BEHAVIORAL_TEST_PLAN.md#wtc-comics-december-5-test-reconciliation)

Prompt #031 confirmed the WTC closeout commit, inspected Gray Skull’s public collection surfaces and prepared owner tests. [Archived browser plan](research/BEHAVIORAL_TEST_PLAN.md#gray-skull-hobbies)

Prompt #032 removed Gray Skull Hobbies from active scope by owner decision, retained its #031 evidence and archived the unexecuted tests. Active counts are 16 dealers, eight priority validations complete and eight remaining.

Prompt #033 verified the committed Gray Skull removal and prepared Harley Yee tests using public purchase and series navigation. [Archived owner plan](research/BEHAVIORAL_TEST_PLAN.md#harley-yee-rare-comics)

#034 reconciled the previously applied Harley Yee scope change. HY-01 was attempted without positive inventory confirmation. Preserve the #033 archive and reconsider after the new site launches. Current counts are 15 active, eight priority validations complete, seven remaining and two removed.

Prompt #037 confirmed the committed Worldwide closeout and recorded ComicLink public entry pages, exchange redirect and dealer-documented USD. [Owner plan](research/BEHAVIORAL_TEST_PLAN.md#comiclink)

Prompt #038 reconciled owner tests, separate exchange/auction GETs and exact private replay. [Owner results](research/dealers/comiclink.md#december-5-owner-browser-outcomes)

Prompt #039 verified the ComicLink closeout commit and recorded Heritage’s public marketplace, observed navigation URLs and price distinctions. [Owner plan](research/BEHAVIORAL_TEST_PLAN.md#heritage-auctions)

Prompt #040 recorded the owner-approved Current Auctions scope, exact private replay, scoped current-bid USD evidence and remaining grade limitations. [Owner results](research/dealers/heritage-auctions.md#december-5-priority-validation-closeout)

Prompt #041 confirmed the committed Heritage closeout and recorded HipComic’s public keyword and facet links, candidate marketplace GET and HC-01–10 test plan. Some filtered destinations were unavailable to the research tool. No owner behavior was tested. Currency, format scope and compound facet serialization remain open. [HipComic evidence](research/dealers/hipcomic.md#december-5-public-discovery)

Prompt #042 recorded the December 5 owner run, scoped inclusive fixed-price bounds, discrete grade serialization and exact HC-08 replay. Owner-observed USD is session evidence. Currency remains unknown. [Executed test reconciliation](research/BEHAVIORAL_TEST_PLAN.md#hipcomic-december-5-test-reconciliation)

Prompt #043 verified the committed HipComic closeout and documented the Shortboxed public web shell and indexed detail routes. Guest browser search and replay remain unresolved. [Owner viability plan](research/BEHAVIORAL_TEST_PLAN.md#shortboxed)

Prompt #043B recorded owner-confirmed manual search and filtering at `/shop` with an unchanged URL. Historical REST release data and a secondary GraphQL lead establish no authorized inventory integration. [Shortboxed findings](research/dealers/shortboxed.md#programmatic-access-feasibility)

Prompt #044 closed Shortboxed priority research. Private `/shop` navigation loaded the full marketplace, an exact product URL opened, and the tested Google query had limited practical value. The owner retained Shortboxed. [Closeout evidence](research/dealers/shortboxed.md#december-5-priority-research-closeout)

Prompt #045 confirmed the committed Shortboxed closeout and recorded Raremarq’s public graded and auction routes, terms, API findings and owner test plan. Guest viability and criteria portability remain open. [Raremarq discovery](research/dealers/raremarq.md#december-5-public-discovery)

Prompt #046 recorded Raremarq desktop viability, mixed keyword results, category leakage and encoded hash rejection. The owner deferred the dealer strategically and reserved its ID. [Raremarq archive](research/dealers/raremarq.md#archived-directory-record)

Prompt #047 recorded the owner’s eBay deferral to market research and preserved the former directory record and test plan. The originally planned eBay #047 discovery and #048 closeout were superseded. [eBay archive](research/dealers/ebay.md#archived-directory-record)

Prompt #048 consolidated dealer evidence and proposed implementation contracts, milestones and acceptance gates. [Readiness assessment](IMPLEMENTATION_READINESS.md) · [Proposed decisions](IMPLEMENTATION_DECISIONS.md) · [Proposed implementation plan](IMPLEMENTATION_PLAN.md)

Prompt #049 records the [approved Reece’s-first sequence](DECISIONS.md#approved-dealer-implementation-sequence) and prepares four pending P0 reviews.

Prompt #050 recorded all four [approved foundational contracts](DECISIONS.md#approved-phase-1-foundational-contracts). Inclusive overlap and hybrid OR supersede the prior proposals. The normal US USD default applies to the owner-approved roster separately from the v1 currency field.

Prompt #051 implemented the local static application, shared criteria, Reece’s advanced GET adapter and deterministic tests. [Startup](../README.md#run-locally) · [Owner acceptance](TESTING.md#reece-owner-acceptance-for-the-local-slice)

Prompt #052 corrected partial grader coverage and validation visibility, documented the December 6 owner tests and added scoped minimum-only price evidence. Chrome passed 97 checks at root and the nested base path. [Retest checklist](TESTING.md#december-6-owner-evidence-and-targeted-retest)

Prompt #053 recorded all 12 owner passes, closed CF-001 and CF-002, and accepted the Reece’s advanced method in scope. Production status remains notReady. [Acceptance record](TESTING.md#reece-scoped-owner-acceptance-closeout)

Prompt #054 added Dale Roberts using the shared planner and result controller. Chrome passed 122 checks at root and under /comic-finder/. Reece’s source and accepted record remain unchanged.

Prompt #055 separated operational Dealer notes from internal evidence, reconciled Dale Roberts’ December 6 results, and preserved #052 grader OR behavior. [Defects and policy gate](ACCEPTANCE_REGISTER.md#055-findings)

Prompt #056 recorded December 7 owner acceptance and verified 135 Chrome checks at each deployment path. The command-line suite passed 129 with six browser-only skips. The static review verified all 255 prior evidence records and two additions.

Prompt #057 added 29 shared fixtures, two browser checks and seven diagnostic checks. Command line passed 165 with eight browser-only skips. Chrome passed 173 at each path. The traceability inventory resolves 289 scenarios, and all 257 prior evidence records and four archives were preserved. See the [local workflow](TESTING.md#local-regression-workflow).

## Git and uncommitted work

Prompt #054 started clean on main at `feba611`, matching local origin/main, with Reece’s committed. Dale Roberts code, targeted tests and documentation were unstaged at that milestone. The owner subsequently committed them in 0d61961 before #057.

## Stopping point and outstanding validation

- ComicConnect priority browser validation is complete. Grade translation remains provisional.
- QualityComix priority browser validation is complete and documented. Deferred capability checks remain in its report.
- Reece’s priority behavioral validation is complete. Fresh private replay and both inventory matches are confirmed for Action Comics #520 with company unrestricted. Grader-specific fresh replay remains unconfirmed. The grader checkbox discrepancy, inconclusive Hulk inventory result and unenforced raw-only constraint remain documented.
- Dale Roberts priority behavioral research is complete. Fixed USD is owner-designated. DRC-16 replay and omission are confirmed for the exact query. Other combinations, foreign-edition behavior and broader holder coverage remain open. No further testing is required for this milestone.
- Superworld priority validation is complete. SWC-24 fresh replay applies to its exact URL, including defaults. Omission, list syntax, broader evidence and currency remain open.
- MyComicShop priority research is complete. MCS-06 and MCS-17 exact replay passed in the owner’s private sessions. Fixed USD is owner-designated for advertised prices. Omission, broader access and stock behavior remain open.
- High Grade Comics priority validation is complete. Exact HGC-09A replay is scoped to its URL. Early test attribution, list/range inputs and further capability checks remain open.
- WTC priority validation is complete. Keep issue approximation, grader tag errors and the USD market caveat. The v1 currency mode remains unknown, with an owner-approved USD operating default. Availability has no default.
- Worldwide Comics priority validation is complete. Canonical homepage and USD are owner-approved. Exact WWC-08 replay, optional availability and bounded numeric behavior are scoped.
- ComicLink priority validation is complete. Preserve separate asking-price and current-bid findings, NG/PG leakage, and the exact private replay URLs.
- Heritage Auctions priority validation is complete for Current Auctions. Fixed-price is deferred. Preserve scoped HA-07 replay, group-average grades and price caveats.
- HipComic priority validation is complete. Preserve exact HC-08 replay, scoped grade and grader evidence, and the distinction between unknown v1 currency mode and owner-designated USD default. All 25 shared grades are mapped. Auction price basis and foreign-edition enforcement remain open.
- The **Include foreign editions** checkbox is approved and selected by default.
- Reece’s is implemented for local review. Reece’s advanced method has scoped owner acceptance. Production readiness remains pending.

## Immediate next actions

Review the open refinements with the owner before starting implementation. Keep future releases separate from the completed first publication. The Phase 2 email notification proposal requires trusted infrastructure and does not change the beta password-reset policy.

## Resume in ChatGPT

Provide this file and the project status, or open the repository through an available connector. Provide the approved specification and live directory as context for the next authorized task. Preserve open decisions and pass an explicit, scoped task to Codex.

## Resume in Codex

Open the Comic Finder repository. Read the required documents, inspect current branch and diffs, and preserve existing edits. Use the approved specification and archived research for the next authorized task. Use the sanitized checkout and the latest milestone below to distinguish current working changes from historical checkpoints.

## Required reading

1. [Agent instructions](../AGENTS.md), [project status](PROJECT_STATUS.md), this handoff and the [project README](../README.md).
2. [Requirements](REQUIREMENTS.md), [architecture](ARCHITECTURE.md), [roadmap](ROADMAP.md), [decisions](DECISIONS.md), [testing](TESTING.md) and [changelog](../CHANGELOG.md).
3. [Research methodology](research/README.md), [capability matrix](research/DEALER_CAPABILITY_MATRIX.md), [behavioral test plan](research/BEHAVIORAL_TEST_PLAN.md), [Reece’s report](research/dealers/reeces-rare-comics.md) and [dealer directory](../data/dealers.json). Consult the dealer reports and saved mappings for the scope of the new task.

## Division of responsibilities

| Role | Responsibility |
| --- | --- |
| Product owner | Supplies or confirms manual evidence, selects priorities, approves requirements, architecture changes and dependencies, and authorizes repository or release actions. |
| ChatGPT | Helps review evidence and scope, surfaces open decisions and drafts the next prompt. Preserve conclusions in the repository through the approved workflow. |
| Codex | Reviews and updates the repository within approved scope, validates changes, reports limitations and keeps durable project records current. |

## Documentation gap audit

- **Reece’s evidence:** Fresh private-session replay passed for unrestricted Action Comics #520 and the exact title-free CGC 9.9 URL. Other selected-grader replays and deferred filters remain unverified.
- **Research versus configuration:** The directory now records candidate methods and scoped evidence. All seed verification dates were null. Reece’s advanced method is available with scoped passing acceptance. Production readiness is notReady. Nine active dealers record fixed USD for applicable routes, including Heritage current bids. Four retain unknown v1 mode. All 13 have owner-designated USD operating defaults.
- **Dealer coverage:** ComicConnect translations remain provisional, and QualityComix deferred filters still need evidence. Dale Roberts has scoped priority browser results, owner-designated fixed USD and a confirmed fresh replay for DRC-16. Superworld has scoped priority browser results and exact SWC-24 replay, with currency and omission unresolved. Dealers without browser evidence still require behavioral checks or documented unavailable outcomes. Worldwide Comics’ owner-approved domain differs from the historical seed.
- **Requirements and design:** Dealer-specific foreign-edition mappings, dealer-specific grade aliases and company-label mappings, provider query conventions, settings schema, cache versioning, future backend, database, monitoring and ComicBase infrastructure remain open. Consult the [decision log](DECISIONS.md) for the approved scope and open decisions.
- **Implementation and testing:** Two local adapters have scoped acceptance. Settings and offline application-shell work and physical iPhone installation verification remain open.

## #057A local favicon closeout

CF-006 added a local SVG browser icon and mount-relative declarations. Chrome passed 174 checks at each path with no favicon HTTP 404s. The command-line suite passed 165 with nine browser-only skips. [Defect record](ACCEPTANCE_REGISTER.md#057a-local-favicon-defect)

## #058 regression results

The #058 suite passed 188 command-line checks with ten browser-only skips and 198 at each local Chrome deployment path. The 19 new fixtures verify seven exact advanced URLs, the HGC-25 prefix/substring boundary and recorded parameter controls. All 257 prior evidence records and all four archives were preserved.

#058A preserved the six documented grade literals, added two one-sided partial-boundary fixtures, and reconciled the PSA distinction. High Grade remains awaiting owner acceptance. [Grade and PSA review](research/dealers/high-grade-comics.md#058a-grade-mappings-and-psa-reconciliation)

## #058B closeout

The owner supplied both complete Bob’s Book Finder selectors from Firefox and authorized implementation. High Grade now maps all 25 shared grades for both bounds. Newly documented mappings use incomplete-verification disclosures where behavioral evidence is unavailable. Scoped acceptance remains `notRun` and production remains `notReady`. [Capture and evidence](research/dealers/high-grade-comics.md#058b-firefox-grade-selector-capture)

The command-line suite passed 197 checks with 11 browser-only skips. Chrome passed 208 at both deployment paths with zero failures and no favicon HTTP 404s. Repository validation preserved 257 historical evidence records and four archived reports against HEAD. Traceability resolves 294 scenarios, 106 referenced tests and 50 shared fixtures.

The audit confirmed all 75 URL cases for each of Reece’s and Dale Roberts against saved options. At #058B, both had complete numeric mappings and representative standing checks. #059 adds exhaustive standing tests. No additional live grade searches are required by the audit. [Batch 1 audit](REGRESSION_TRACEABILITY.md#batch-1-grade-completeness-audit)

The checkout remained on `main` at `dfe47c5` with #058–#058B uncommitted.

## #059 closeout

The owner approved High Grade’s Bob’s Book Finder advanced GET within the recorded scope. Method and dealer acceptance passed after final regressions. Production remains `notReady`. Batch 1 implementation and scoped acceptance are complete. [Acceptance record](TESTING.md#059-high-grade-comics-scoped-owner-acceptance)

Reece’s and Dale Roberts now share the evidence-driven grade URL checks with High Grade. The suite covers 225 grade mapping cases in nine registered tests, with 150 new cases across six registered tests. Earlier adapters, dealer records and acceptance scopes were preserved. [Grade coverage](REGRESSION_TRACEABILITY.md#batch-1-grade-completeness-audit)

The command-line suite passed 203 with 11 browser-only skips. Chrome passed 214 at each path with zero failures, zero skips and no favicon HTTP 404s. Traceability resolved 296 scenarios, 112 referenced tests and 50 shared fixtures. All 257 historical evidence records and four archived reports match HEAD. Browser validation used local fixtures and simulated layouts. Physical iPhone, Safari and Firefox release flows, offline/PWA checks and other application-wide release verification remain open.

The #059 closeout ended at `dfe47c5` with work unstaged. Before #060, the owner committed and synchronized Batch 1 at `796f838`.

## #060 QualityComix implementation

The session began clean on `main` at `796f838`, matching local `origin/main`. The committed baseline passed 203 command-line checks with 11 browser-only skips and 214 Chrome checks at each deployment path. All 257 historical evidence records and four archived reports were present. The baseline traceability inventory contained 296 scenarios, 112 referenced tests and 50 shared fixtures.

QualityComix is the fourth implemented dealer and the first in Batch 2. Its advanced method remains a candidate with acceptance `notRun` and production `notReady`. The saved selectors supply all 25 grade IDs for minimum, maximum and exact intent. The adapter omits pending, retains Include Restored and uses the existing result and disclosure flow. Prior dealer implementations and accepted records were preserved. [Implementation and evidence](research/dealers/qualitycomix.md#060-local-implementation)

The suite passed 216 command-line checks with 12 browser-only skips and 228 Chrome checks at both deployment paths with zero failures. #060 adds 75 grade URL cases across three registered tests and five historical-scope fixtures. Traceability resolves 302 scenarios, 127 referenced tests and 55 shared fixtures. Metadata validation preserved all 257 evidence records and four archives against `796f838`. The working tree contains only unstaged #060 changes.

At #060, the pending omission comparison remained open. #061 records the comparison and subsequent acceptance. Physical iPhone verification remains a release gate. Superworld requires separate implementation authorization. [Owner check](TESTING.md#qualitycomix-owner-acceptance)

## #061 QualityComix acceptance and closeout

QualityComix passed scoped owner acceptance after the Firefox private-browser comparison and final regressions. Test A established ordinary shopping execution for the exact generated Batman URL with `restored=1` and pending omitted. Test B observed preview behavior under the explicit Include Pending setting. Exact lifecycle, completeness and availability remain unknown. The adapter’s URL behavior was preserved, and its disclosure now describes preview-only records. [Owner evidence](research/dealers/qualitycomix.md#061-pending-inventory-comparison) · [Acceptance](TESTING.md#qualitycomix-owner-acceptance)

The suite passed 217 command-line tests with 13 browser-only skips and 230 Chrome tests at each deployment path, with zero failures. It retains all 300 grade mapping cases. Traceability resolves 304 scenarios, 129 referenced tests and 56 shared fixtures. All 257 historical evidence records and four archives match HEAD, with two new owner evidence records. There are four implemented, four accepted, three committed and zero production-ready dealers.

The checkout is on `main` at `796f838`, matching local `origin/main`. #060–#061 remain unstaged and uncommitted. Await owner review. The performance baseline is next in engineering and Superworld Comics is the next dealer. Upcoming Inventory Discovery remains a future proposal. Physical iPhone, release browser and offline/PWA verification remain open.

## #060A performance baseline

The checkout began clean on `main` at `587edd6`, matching local `origin/main`, with four implemented, accepted and committed dealers and zero production-ready. QualityComix #060–#061 was already committed. The new test-only Chrome benchmark measures current and synthetic workloads without opening dealer destinations. Production files were unchanged.

The startup payload is 445,990 bytes uncompressed. At 4× CPU in the 390 px viewport, the four-dealer disclosure-heavy search had 4.30 ms submit p95, and the synthetic 13-dealer planning plus detached render p95 was 2.90 ms. No startup long tasks were reported. The 1,000-search probe retained stable node and listener counts, and the diagnostics buffer retained 100 events. Physical iPhone and hosted release measurements are still required. [Performance record](PERFORMANCE.md)

Functional validation passed 217 command-line checks with 13 browser-only skips and 230 Chrome checks at both deployments, with zero failures. It preserved 259 evidence records and four archives and resolved 304 traceable scenarios. #060A changes remain unstaged and uncommitted. No optimization or subsequent dealer implementation was authorized in this session.

## #062 Superworld Comics implementation

The checkout began clean on `main` at `eb034d4`, matching local `origin/main`. QualityComix acceptance and #060A performance tooling were committed. The baseline passed 217 command-line checks with 13 browser-only skips and 230 browser checks per path. The Superworld custom GET uses the existing substring binding, single numeric issues, complete grade maps and separate supported grader links. Price bounds are disclosed and omitted. The exact SWC-24 prefix/range replay remains historical evidence. No new live dealer verification is required for the scoped owner review. [Owner review](TESTING.md#superworld-comics-owner-review)

The suite passed 241 command-line tests with 14 browser-only skips and 255 at each browser path, with zero failures. The matrix checks 375 grade mapping cases across five dealers. Traceability resolves 309 scenarios, 154 referenced tests and 72 shared fixtures. All 259 historical evidence records and four archives were preserved. The five-dealer startup payload is 453,204 bytes uncompressed. [Performance checkpoint](PERFORMANCE_HISTORY.md#062-superworld-payload-checkpoint)

Superworld remains a candidate with acceptance `notRun` and production `notReady`. There are five implemented, four accepted, four committed and zero production-ready dealers. #062 is unstaged and uncommitted. MyComicShop is next under separate authorization. A full performance checkpoint remains due at Batch 2 closeout.

## #063 Superworld acceptance and closeout

The owner approved scoped acceptance and waived the optional local UI demonstration based on automated coverage. Superworld’s custom GET is `available`, acceptance is `passed`, and production stays `notReady`. SWC-24 remains evidence for the exact historical prefix and issue-range URL. No new live observations were recorded. [Acceptance](TESTING.md#superworld-comics-owner-review)

The complete local suite passed 241 command-line tests with 14 browser-only skips and 255 Chrome tests per deployment path, with zero failures. It retained all 375 grade cases, 309 traceability scenarios, 154 referenced tests, 72 shared fixtures, 259 historical evidence records and four archives. Both acceptance revision hashes were verified. The acceptance metadata raised the startup payload by 465 bytes to 453,669. The next full performance checkpoint remains Batch 2 closeout. [Performance record](PERFORMANCE_HISTORY.md#062-superworld-payload-checkpoint)

There are five implemented and accepted dealers, four committed, and zero production-ready. `main` remains at `eb034d4`, matching local `origin/main`. #062–#063 remain unstaged and uncommitted. Await owner review and separate implementation authorization for MyComicShop. Release browser, physical iPhone and offline/PWA verification remain open.

## #064 MyComicShop implementation

The checkout began clean on `main` at `10af5c4`, matching local `origin/main`, with Superworld implemented and accepted in the committed baseline. The baseline matched 241 command-line tests, 14 browser-only skips and 255 browser tests per path. Prior adapters, dealer records, 259 historical evidence records and four archives were preserved.

MyComicShop is the sixth locally registered adapter. Its lifecycle remains `inProgress`, acceptance `notRun` and production `notReady`. Current evidence supports four minimum, five maximum and four exact grade mappings. Native vocabulary gaps require the single Firefox capture of both grade controls and the grader selector. No new inventory search or replay is required for the implemented scope. MCS-06 reproduces exactly. The current MCS-17 analogue leaves both publication years blank and preserves the remaining parameter order and values. [Owner action](TESTING.md#mycomicshop-owner-review)

The suite passed 254 command-line checks with 15 browser-only skips and 269 browser checks at each path with zero failures. Traceability resolves 311 scenarios, 168 referenced tests and 76 shared fixtures. The startup payload is 463,195 bytes. #064 is unstaged and uncommitted. Await owner review and capture. Batch 2 remains open and ComicConnect requires separate authorization.

## #064A native vocabulary completion

The checkout remained on `main` at `10af5c4`, matching local `origin/main`, with #064 unstaged and uncommitted. The owner’s December 8 read-only Firefox capture closes the vocabulary gap. Both grade selectors contain 33 options, and all 25 shared grades now map on both bounds. The captured CBCS, CGC label establishes `tpg=all` for one combined link, including partial requests with both supported graders. An explicitly any-certified request discloses the same two-company limit. The method stays a candidate, acceptance stays `notRun`, and production stays `notReady`. [Discovery capture](research/dealers/mycomicshop.md#064a-firefox-selector-capture)

Final validation passed 254 command-line tests with 15 browser-only skips and 269 Chrome tests at each path, with zero failures. The suite now covers 450 permanent grade mapping cases. Traceability resolves 311 scenarios, 168 referenced tests and 76 fixtures. It preserves all 259 prior historical records and four archives, with one added discovery record. Startup totals 464,047 bytes uncompressed, leaving 35,953 bytes against the provisional budget.

There are six implemented, five accepted, five committed and zero production-ready dealers. #064–#064A remain unstaged and uncommitted. No additional capture or live replay is needed for scoped review. Await separate #065 acceptance. Batch 2, its full performance checkpoint, and ComicConnect implementation remain outside this closeout.

## #065 MyComicShop acceptance and Batch 2 closeout

The owner accepted the documented MyComicShop advanced GET in scope using the #064/#064A implementation, historical results, Firefox capture and automated coverage. No additional owner-assisted capture, search, replay or demonstration was required. The method is available with acceptance passed and production notReady. Batch 2 implementation and acceptance are complete, while Batch 3 remains unstarted. [Acceptance](TESTING.md#mycomicshop-owner-review) · [Batch 2 comparison](IMPLEMENTATION_PLAN.md#065-batch-2-closeout)

Final validation passed 254 command-line tests with 15 browser-only skips and 269 Chrome tests at each deployment path with zero failures. All 450 grade cases, 311 traceability scenarios, 168 referenced tests, 76 fixtures, 260 evidence records and four archives were preserved. Existing acceptance records were checked against their committed records and documented hashes. MyComicShop’s two new acceptance hashes were verified against the reviewed implementation and pre-acceptance dealer object.

The checkout remains on `main` at `10af5c4`, matching local `origin/main`. #064–#065 remain unstaged and uncommitted. There are six implemented, six accepted, five committed and zero production-ready dealers, with seven implementations remaining. The 464,584-byte startup payload leaves 35,416 bytes of headroom. Await owner review and the combined MyComicShop commit before #065A. ComicConnect requires separate implementation authorization. [Performance checkpoint](PERFORMANCE_HISTORY.md#065-batch-2-acceptance-payload)

## #065A Batch 2 performance review

The session began clean on `main` at `d3b6647`, matching local `origin/main`. MyComicShop and Batch 2 closeout were committed, bringing the project to six implemented, accepted and committed dealers. The benchmark used the same Mac and Chrome versions as #060A and measured both loopback deployment paths. Six-dealer partial submission p95 was 2.0 ms desktop and 7.3 ms at 4× CPU on root, with nine links. The 4× root synthetic 13- and 100-dealer planning plus detached rendering p95 was 2.5 and 18.3 ms. Startup remained 464,584 bytes. A read-only projection experiment remained outside application startup. [Review and decision](PERFORMANCE_REVIEW_BATCH_2.md)

Recommend A, proceeding to ComicConnect under separate authorization. Recheck payload after the first two Batch 3 implementations. No production changes or optimization were made. The full functional workflow passed 254 command-line checks with 15 browser-only skips and 269 Chrome checks at both deployment paths, with zero failures. All 260 evidence records, four archives and six acceptance records were preserved. Benchmark outputs remain local, and review documentation and test-only harness edits are unstaged and uncommitted.

## #066 ComicConnect implementation

The checkout began clean on `main` at `97e529a`, matching local `origin/main`, with Batch 2 and #065A committed. The local ComicConnect advanced GET is the seventh adapter. All 25 native values are documented per bound. It translates ordinary requested ceilings to the next shared captured value, withholds the unfaithful 9.9 ceiling, and discloses the minimum-only exact 10.0 fallback. Category defaults to captured All without a restriction. No new live evidence was collected. Lifecycle remains `inProgress`, acceptance `notRun`, production `notReady`. [Policy and evidence](research/dealers/comicconnect.md#066-native-adapter-and-vocabulary-audit)

Validation passed 267 command-line checks with 16 browser-only skips and 283 Chrome tests per deployment path, with zero failures. Traceability resolves 314 scenarios, 182 referenced tests and 81 shared fixtures. The suite exercises 525 grade cases, including withheld and partial ComicConnect cases. All 260 historical evidence records and four archives were preserved. Startup totals 473,843 bytes uncompressed. [Payload checkpoint](PERFORMANCE_HISTORY.md#066-comicconnect-payload-checkpoint)

There are six completed, accepted and committed dealers and one in-progress local candidate. #066 remains unstaged and uncommitted. Await owner guidance on 9.9. The proposed #069A checkpoint is after ComicLink acceptance, and the full checkpoint remains Batch 3 closeout.

## #066A ComicConnect implementation closeout

The checkout remained on `main` at `97e529a`, matching local `origin/main`, with #066 unstaged. The owner approved Option B. A requested 9.9 ceiling now sends native 10.00 with an approximate grade disposition. The tests distinguish request intent when the outgoing URL matches a genuine 10.0 ceiling query. Existing exact 10.0 fallback and minimum-only catalog cautions remain scoped. No new live behavioral evidence was added. [Decision](DECISIONS.md#066a-comicconnect-99-upper-boundary)

Validation passed 269 command-line tests with 16 browser-only skips and 285 Chrome tests per deployment path, with zero failures. The grade matrix remains at 525 planning cases. Traceability resolves 314 scenarios, 184 referenced tests and 81 shared fixtures. All 260 evidence records, four archives and six prior acceptance records were preserved. Startup totals 474,153 bytes. There are seven implemented dealers, six accepted, six committed and zero production-ready. #066–#066A remain unstaged and uncommitted. ComicConnect remains a candidate with acceptance notRun and production notReady pending #067.

## #067 ComicConnect owner review checkpoint

On December 8, 2026, local validation reproduced the #066A baseline on `main` at `97e529a`, matching local `origin/main`. The saved selectors show All as the blank default and list Comics, Foreign Books, Artwork and other non-comic categories separately. Historical Comics URLs were planned test configurations. The effect of All versus Comics on live inventory remains unknown.

Await owner observations and explicit acceptance. Review the generated All link for Incredible Hulk, any issue, CGC, inclusive 9.0–9.8, Include foreign editions selected and prices blank. It sends native `9.00` / `9.90`. Compare with Comics in the same Firefox private session by changing only `filtertype=` to `filtertype=Comics`. Record loading, visible filters, counts if shown and a small listing sample. No terminal-grade replay is requested.

```text
https://www.comicconnect.com/browse/?filtertype=&title=Incredible+Hulk&issue=&comments=&publisher_id=&genre=&creator=&pedigree=&min_grade=9.00&max_grade=9.90&listing_type=&grader=2&button=&advanced_search_on=1
```

## #067A ComicConnect scoped acceptance

On December 8, 2026, the owner accepted the advanced method and retained native All. Both Firefox private-session URLs loaded with 112 displayed results. The exact All replay showed four matching listings. The Comics comparison showed a related-series reprint among its four CGC listings. Two evidence records preserve the screenshots' reported observations and limitations. The app recognizes samples only for the exact All request and displays a related-series notice on title searches. URL generation and the approved terminal-grade policy are unchanged. [Owner observations](research/dealers/comicconnect.md#067a-owner-replay-and-category-comparison)

The command line passed 271 checks with 16 browser-only skips. Chrome passed 287 checks at both deployment paths, with zero failures or skips. All 525 grade planning cases, 260 prior evidence records, four archives and six prior acceptance records were preserved. Traceability resolves 316 scenarios, 186 referenced tests and 82 shared fixtures. Startup totals 478,459 uncompressed bytes, leaving 21,541 bytes of headroom. [Payload](PERFORMANCE_HISTORY.md#067a-comicconnect-acceptance-payload)

There are 13 active dealers, seven implemented and accepted, six committed and zero production-ready. ComicConnect is available and remains `notReady`. All #066–#067A changes remain unstaged and uncommitted on `main` at `97e529a`, matching local `origin/main`. Batch 3 remains open. ComicLink requires separate authorization, with the #069A payload checkpoint after its acceptance.

## #068 ComicLink Exchange and Auctions

Began clean on `main` at `c966c96`, matching local `origin/main`, with ComicConnect accepted and committed. Both ComicLink candidate native GET routes are wired under one card. Exchange omits the optional pending exclusion and uses asking prices. Auctions retains its observed pending flag with unknown effect and uses active-lot current bids. The local adapter isolates methods and keeps R02 ranking for alternative routes unchanged. [Implementation and historical evidence](research/dealers/comiclink.md#068-local-exchange-and-auctions-implementation)

ComicLink remains `inProgress`, acceptance `notRun` and production `notReady`. The four complete selectors are missing. Exchange documents five shared values per bound and Auctions one. Await the read-only Firefox captures and the owner's decision on admitting the other member of the CGC/CBCS group when only one is requested. Any-certified remains unenforced under current policy. [Capture procedure](research/dealers/comiclink.md#read-only-firefox-selector-capture)

Validation passed 280 command-line tests with 17 browser-only skips and 297 Chrome tests at each deployment path with zero failures. All 525 existing complete grade cases and 75 new input cases with 150 route-level checks passed, including explicit unmapped cases. Traceability resolves 317 scenarios, 196 referenced tests and 84 fixtures. All 262 prior evidence records, four archives and seven prior acceptances were preserved. Startup totals 487,655 bytes with 12,345 bytes of headroom.

Seven dealers remain implemented, accepted and committed. ComicLink is the eighth local adapter and remains one of six implementations awaiting completion. Batch 3 is open, zero dealers are production-ready, and #069 and the #069A interim checkpoint remain pending. All #068 changes are unstaged and uncommitted.

## #068A ComicLink implementation closeout

The checkout remained on `main` at `c966c96`, matching local `origin/main`. The #068 work remains alongside the uncommitted #068A closeout. Both ComicLink methods are implemented with complete 25-grade vocabularies and separate CGC and CBCS flags. The owner approved the grouped flag for any-certified with the coverage limit disclosed. The complete form profiles supersede #068 serialization and preserve the historical replay fixtures. Exchange independent CBCS keeps both requested grade bounds and omits prices when both bounds are sent. Equal grades follow the same policy as a precaution. Upcoming auction inventory may lack a current bid. [Owner observations](research/dealers/comiclink.md#068a-owner-captures-and-observations)

Validation passed 290 command-line tests with 17 browser-only skips and 307 Chrome tests at both deployment paths with zero failures. The suite exercises 600 complete grade cases, including 75 ComicLink inputs with 150 method checks. Traceability resolves 342 scenarios, 206 referenced tests and 92 fixtures. All 262 prior evidence records and four archived dealers were preserved. The 26 additions bring the evidence total to 288. All seven prior acceptance records remain intact.

Eight of 13 active dealers are implemented, seven accepted and committed, five awaiting implementation and none production-ready. ComicLink’s methods remain `candidate`, acceptance `notRun`, production `notReady`. Await separate #069 authorization. Startup totals 520,004 bytes, 20,004 over the provisional threshold. Keep #069A immediately after acceptance. Batch 3 remains open.

## #069 ComicLink owner replay checkpoint

On December 8, 2026, `main` remained at `c966c96`, matching local `origin/main`. The #068–#068A implementation remains unstaged and uncommitted. The complete suite passed 290 command-line checks with 17 browser-only skips and 307 Chrome checks at each deployment path, with zero failures. A separate temporary browser check generated all eight owner-case links from the local UI and verified parameters, visible disclosures and Copy URL equality. No dealer destination was opened.

The four cases and six owner replays are recorded in the [owner replay checklist](TESTING.md#069-comiclink-owner-replay-checklist). Await observations and explicit acceptance authorization. Implementation remains `implemented`, both native methods remain `candidate`, acceptance remains `notRun`, and production remains `notReady`. Startup remains 520,004 bytes. Keep #069A immediately after ComicLink acceptance.

## #069 ComicLink owner acceptance closeout

The owner reported all six Firefox private-browsing replays passed with matching results on December 9, 2026. Six exact-case evidence records distinguish the owner replays from the eight links checked locally. Both native methods are available and acceptance passed. Discovery remains completed, behavior priorityComplete, implementation implemented and production notReady. Previous acceptance and historical replay scopes remain intact. [Owner acceptance](TESTING.md#069-comiclink-scoped-owner-acceptance)

Validation passed 291 command-line tests with 17 browser-only skips and 308 Chrome tests at each deployment path with zero failures. A new regression checks the exact generated URLs and scoped records. All 600 grade cases, 288 pre-closeout evidence records, four archives and seven prior acceptances were preserved. Traceability resolves 348 scenarios, 207 referenced tests and 92 fixtures. The evidence total is 294.

There are 13 active dealers, eight implemented and accepted, seven committed, five awaiting implementation and none production-ready. Batch 3 remains open and Batch 4 has not started. All #068–#069 work remains unstaged and uncommitted on `main` at `c966c96`, matching local `origin/main`. Startup totals 530,783 bytes, 30,783 over the provisional target. Await owner review and commit confirmation before #069A. [Payload checkpoint](PERFORMANCE_HISTORY.md#069-comiclink-owner-acceptance-payload)

## #069A interim performance and scalability assessment

The session began clean on `main` at `807abd0`, matching local `origin/main`, with eight implemented, accepted and committed dealers. Startup measured 530,783 bytes, 30,783 above the provisional budget. Full local measurements and the temporary minification and projection comparison are recorded in [Performance](PERFORMANCE_HISTORY.md#069a-interim-performance-and-scalability-assessment). The temporary projection measured 177,934 startup bytes and preserved the local model and browser regression behavior. Recommend #069B under separate owner approval. Worldwide Comics is next in dealer order. No production changes were made.

The baseline command-line suite passed 291 with 17 browser-only skips and Chrome passed 308 at both deployment paths, with zero failures. The assessment also preserved all 294 evidence records, four archives and eight acceptances. Only assessment and governance documentation is pending commit.

Persistent logging, search activity and diagnostics are now approved Phase 1 work after Batch 4 dealer implementation and before final integration, security, performance and release acceptance. Detailed storage, retention, opt-in, export and UI choices remain proposals for owner approval. [Roadmap](ROADMAP.md#accelerated-public-beta) · [Privacy policy and proposals](DECISIONS.md#persistent-logging-and-search-history)

## #069B generated runtime metadata closeout

Began clean at `51b569c` on `main`, matching local `origin/main`. The generated directory and shell integrity pin are in place. Source metadata, all 294 evidence records, four archives and eight acceptance records remain intact. Regenerate and check using `node tools/generate-runtime-directory.mjs` and `node tools/generate-runtime-directory.mjs --check`. The local suite enforces parity and freshness. Remote deployment has no enforced gate, and PWA cache implementation is deferred. [Runtime contract](RUNTIME_METADATA_PROJECTION_DESIGN.md#implemented-runtime-contract)

The command line passed 296 tests with 18 browser-only skips and Chrome passed 312 at each mount, with zero failures. Exact model comparisons were 1,199 command line and 1,210 per Chrome path. Traceability resolves 349 scenarios, 213 tests and 92 fixtures. Startup is 179,040 bytes. The 4× median cold-ready time stayed near 70 ms, with slower p95 samples at both paths. The 1,000-submission probe showed no repeated metadata requests or node/listener growth. [Performance](PERFORMANCE_HISTORY.md#069b-generated-runtime-directory)

#069B is unstaged and uncommitted. Await owner review and commit authorization. Worldwide Comics remains next under #070, with required regeneration and parity validation after implementation and acceptance. Persistent logging remains scheduled after Batch 4.

## #070 Worldwide Comics implementation

Began clean on `main` at `e569d04280593bb8f3c317ae16357695b25cd321`, matching local `origin/main`. The committed #069B artifact and shell pin passed freshness validation. The ninth adapter is implemented locally with candidate status, acceptance `notRun` and production `notReady`. It uses the full advanced profile, 25 documented certified grade tokens, scoped group and price dispositions, For Sale, and raw or unrestricted grade omission. WWC-08 remains exact historical evidence on its original route. No owner replays or live requests occurred. [Implementation scope](research/dealers/worldwide-comics.md#070-advanced-adapter)

The regenerated directory and shell pin passed freshness. Validation passed 306 command-line tests with 19 browser-only skips and 323 Chrome tests at both deployment paths, with zero failures. Exact parity comparisons totaled 1,307 command line and 1,321 per browser path. Traceability resolves 352 scenarios, 224 tests, and 94 fixtures, and the permanent suite covers 675 dealer-grade planning cases plus the existing 150 ComicLink method checks. All 294 evidence records, four archives and eight prior acceptances remain intact. Startup totals 192,556 uncompressed bytes. [Payload and #075A requirements](PERFORMANCE_HISTORY.md#070-worldwide-comics-payload-checkpoint)

The repository has nine implemented, eight accepted, eight committed and zero production-ready dealers, with four remaining implementations. #070 is unstaged and uncommitted on `main`. Await owner review and separate #071 acceptance using the three scoped replay cases. Heritage Auctions follows Worldwide Comics acceptance and commit. Batch 3 remains open. The post-Batch 4 diagnostics milestone and release checks remain pending. [Owner checklist](TESTING.md#071-worldwide-comics-owner-acceptance)

## #071 Worldwide Comics acceptance preparation

Verified `main`, `HEAD`, and local `origin/main` at `e569d04280593bb8f3c317ae16357695b25cd321` with the #070 unstaged and untracked changes intact. All eight previously accepted dealer records match HEAD. No application, test, metadata, lifecycle, or generated artifact changes were needed. Worldwide Comics remains implemented with an advanced candidate, acceptance `notRun` and production `notReady`.

The three acceptance cases passed local form submission, exact Open Search and intercepted Copy URL comparison, query safety, and visible disposition and disclosure checks at both deployment paths. No dealer destinations were opened. The URLs and observation instructions are recorded in [Testing](TESTING.md#071-locally-captured-replay-urls). The existing WWC-08 historical replay remains separate.

The generated artifact and shell pin passed the read-only freshness check. Command-line validation passed 306 with 19 browser-only skips and 1,307 parity comparisons. Chrome passed 323 at each path with 1,321 comparisons per path and no failures. Traceability remains at 352 scenarios, 224 referenced tests, and 94 fixtures, with 294 authoritative evidence records, four archives, and eight prior acceptances preserved. Startup remains 192,556 bytes. Await the owner replay outcomes before recording acceptance. Working changes remain unstaged and uncommitted.

## #071 Worldwide Comics acceptance closeout

Verified the #070–071 working tree on `main` at `e569d04280593bb8f3c317ae16357695b25cd321`, matching local `origin/main`. The owner reported matching results and passes for WWC-A01, WWC-A02, and WWC-A03 in Firefox private browsing on December 9, 2026. The owner explicitly accepted raw grade omission after a manual recheck. The advanced method is available with acceptance passed, and production remains `notReady`. #071A is unnecessary. [Owner acceptance and revision hashes](TESTING.md#071-worldwide-comics-scoped-owner-acceptance)

Regenerated the runtime directory and shell integrity pin. The freshness and authoritative checks passed. All 294 prior evidence records, eight prior accepted dealers, and four archives were preserved. Three new evidence records bring the total to 297. The suite passed 307 command-line tests with 19 browser-only skips and 324 Chrome tests at both paths, with zero failures. Exact model comparisons totaled 1,310 on the command line and 1,324 per browser path. Traceability resolves 355 scenarios, 225 referenced tests, and 94 fixtures. The grade matrix remains at 675 cases and the ComicLink method matrix at 150. Startup totals 193,859 bytes. [Payload checkpoint](PERFORMANCE_HISTORY.md#071-worldwide-comics-acceptance-payload)

There are 13 active, nine implemented and accepted, eight committed, four awaiting implementation, and zero production-ready dealers. Batches 1 and 2 are complete and Batch 3 remains open. #070–071 remains unstaged and uncommitted. Await owner review and commit authorization before #072. #075A and the post-Batch 4 persistent logging milestone remain scheduled.

## #071B Repository privacy and documentation portability

Began clean on `main` at `6850ca91f93cfa1bded9bb6daaf052e38d9d37e5`, matching local `origin/main`. The combined Worldwide Comics implementation and acceptance had been committed. The audit covered all 82 tracked files and 37 reachable commits. Removed the personal checkout path from the README and replaced fixed scratch output paths in two benchmark documents. Public dealer support contacts and synthetic URL safety fixtures remain intact. No credential or machine hostname was identified in the audited file contents. [Engineering policy](../AGENTS.md#repository-privacy-and-portability) · [Validation workflow](TESTING.md#local-regression-workflow)

The personal path and username appear in 15 historical snapshots of one file and in one commit message. Generic fixed temporary paths appear in nine historical snapshots across two benchmark documents. Author and committer metadata each use the same single handle and consumer email across all 37 commits. Current file edits leave these historical records accessible. No history or Git identity changes were made. Any historical cleanup requires separate owner approval.

The repository validator now reports path, hostname URL, and private-key marker findings by file, line, and category, including case and URL-encoded path variants. A synthetic smoke check verified detection and redacted diagnostics. The static, whitespace, freshness, and link checks passed. The full suite passed 307 command-line tests with 19 browser-only skips and 324 Chrome tests at both deployment paths, with no failures. Exact parity comparisons totaled 1,310 on the command line and 1,324 per browser path. Runtime and authoritative data, including 297 evidence records and nine accepted dealer records, remain identical to HEAD. The #071B edits are unstaged and uncommitted. Await owner review.

## #071F Historical reference repair

The isolated publication lineage has 35 rewritten main commits with the original tracked tree at the rewritten baseline. Historical commit references in this checkout identify the corresponding sanitized revisions. The original lineage and auxiliary tool history remain separate.

The validator pins the unchanged historical dealer seed as a reachable Git blob. The blob identifier survives commit-history rewrites and fresh clones. The validator reads the same seed bytes for the existing checks. Documentation provenance references were updated to the corresponding sanitized commits. Content and acceptance revision hashes retain their original meaning.

The publication clone has local, uncommitted reference repairs and no remote. The application, authoritative evidence and generated artifacts are unchanged. GitHub replacement and Heritage Auctions require separate authorization.

## #071G publication and sanitized workspace

#071B–#071F completed privacy remediation and historical reference repairs. #071G replaced GitHub main with the independently verified sanitized history of 36 commits and 546 reachable blobs. #071G-A passed both published Chrome deployment-path suites. #071G-B verified the active sanitized workspace. GitHub Desktop, VS Code and Codex use the sanitized checkout. Residual GitHub-managed historical exposure and private backup retention remain separate owner follow-up items. [Browser recovery](TESTING.md#071g-a-published-chrome-recovery) · [Timeout investigation](PERFORMANCE_HISTORY.md#075a-browser-initialization-investigation)

## #072 Heritage Current Auctions implementation

Began clean on sanitized `main` at `906d17c73528a9444c64aeffc587d9a096fbedd5`, matching local `origin/main`. Heritage is the tenth implemented adapter with method status `candidate`, acceptance `notRun` and production `notReady`. The adapter preserves the exact HA-07 combined URL, title keywords, scoped CGC and Uncertified, six numeric tokens and whole-dollar current bids. Nineteen grade tokens and decimal bids remain undocumented. No live dealer checks occurred. [Mapping and limits](research/dealers/heritage-auctions.md#072-current-auctions-candidate) · [#073 owner cases](TESTING.md#073-heritage-auctions-owner-cases)

Final validation passed 314 command-line tests with 20 browser-only skips and 1,517 exact model comparisons. Chrome passed 332 tests at each deployment path with 1,532 comparisons per path. Traceability resolves 357 scenarios, 232 referenced tests and 96 fixtures. The previous 675 grade cases and 150 ComicLink method checks remain. Heritage adds 75 grade-mode checks over all shared grades, including nontransmission for undocumented values. All 297 evidence records, 9 prior accepted records and 4 archives are preserved. Startup totals 205,098 bytes. [Payload](PERFORMANCE_HISTORY.md#072-heritage-current-auctions-payload-checkpoint)

The first Chrome run found an outdated nine-card assertion on both paths and a nested-path Heritage Open/Copy initialization timeout. The next run after the count correction initialized both paths and found a test setup error in the foreign-edition checkbox. Both deterministic assertions were corrected. The final sequential run passed at both paths with the existing timeout. The initialization timeout cause remains unconfirmed and joins #075A. The first sandboxed browser invocation could not bind loopback. The approved local Chrome runner subsequently ran with external host resolution blocked.

The #072 working changes are unstaged and uncommitted. Await #073 authorization. Batch 3 remains open. HipComic, #075A, the post-Batch 4 diagnostics milestone and release validation remain pending.

## #072A Heritage native capability investigation

Reviewed the #072 working changes and local Heritage evidence. No complete control extract, range configuration, or saved public serializer was found. Six grade tokens and two grading-service values remain documented. The other tokens and services, the grade widget mechanism, native service combinations and decimal bid behavior await owner evidence. The owner procedure combines a single-page control capture with one decimal bid probe and makes any further high-grade check conditional. Application code, metadata and regression tests were untouched. [Capture and probe](research/dealers/heritage-auctions.md#072a-targeted-native-capability-capture)

## #072B Heritage native capability completion

Recorded six December 10 owner observations. The candidate now maps all 25 shared grades, preserves lot-average caveats, supports CBCS, CGC and PSA with native OR, and limits Any Certified to those three services. Positive whole-dollar bid bounds pass directly. Decimal bounds are withheld pending separate approval of approximate directional conversion. Zero bounds are omitted and disclosed, preserving a positive maximum where applicable. Method stays `candidate`, acceptance `notRun`, production `notReady`. No live dealer requests or additional decimal probes occurred. [Owner evidence](research/dealers/heritage-auctions.md#072b-owner-firefox-evidence) · [Integrated #073 check](TESTING.md#073-integrated-heritage-check-after-072b)

Validation passed 318 command-line tests with 20 browser-only skips and 336 Chrome tests at each deployment path, with 1,499 and 1,514 exact comparisons respectively. Distinct inputs increased by 21 on each surface. The total comparisons decreased by 18 because the grade matrix no longer regenerates the model just to assert each previously-missing token’s disclosure. The suite still checks all 75 Heritage cases in addition to the 675 earlier grade cases and 150 ComicLink method checks. Traceability resolves 363 scenarios, 236 referenced tests and 98 fixtures. All nine accepted records, 297 old evidence records and four archived reports are preserved. The candidate introduces no new transient failure. [Payload](PERFORMANCE_HISTORY.md#072b-heritage-capability-payload-checkpoint)

All changes remain unstaged and uncommitted on `main`. Await separate #073 authorization. The three earlier browser initialization observations remain with #075A.

## #073 Heritage acceptance closeout

Heritage Current Auctions passed scoped owner acceptance on December 10. HA-A01 is an inconclusive empty result. HA-A02 retained the maximum bid and showed a representative CBCS/PSA sample with grades at both endpoints. The title-free multi-company profile reproduces the owner URL. Decimal bid omission and the positive whole-dollar restriction remain approved. The implementation is complete, the method is `available`, acceptance is `passed`, and production is `notReady`. No dealer requests were made during the closeout. [Evidence](research/dealers/heritage-auctions.md#073-scoped-owner-acceptance) · [Acceptance](TESTING.md#073-heritage-scoped-owner-acceptance)

The full suite passed 321 command-line tests with 20 browser-only skips and 339 Chrome checks at each deployment path, with 1,507 and 1,522 exact model comparisons respectively. Traceability resolves 365 scenarios, 239 referenced tests and 100 fixtures. There are 305 evidence records, four archives and ten scoped acceptances. Startup is 210,282 bytes. All nine previously accepted dealer records are unchanged. No new transient failure occurred. Preserve the three earlier initialization observations for #075A. [Payload](PERFORMANCE_HISTORY.md#073-heritage-scoped-acceptance-payload-checkpoint)

The #072–#073 working changes are unstaged and uncommitted. Await owner review and commit authorization. HipComic is next under separately authorized #074. Batch 3 remains open and production readiness remains pending.

## #074 HipComic marketplace candidate

Began clean on sanitized `main` at `2c7a9f60d15265f0d40924ab715957efea2747d1`, matching local `origin/main`. HipComic is the eleventh implemented adapter. It reproduces HC-08, maps 23 documented grades, preserves scoped CGC/CBCS OR, uses separate PSA/PGX selections as applicable and sends Buy It Now asking-price filters only for compatible USD price requests. 10.0 and 1.5, strict raw, independent Any Certified, auction pricing and broader currency/availability remain open. Listing-type controls and defaults beyond the unpriced marketplace and priced Buy It Now route remain deferred. Method is `candidate`, acceptance `notRun`, production `notReady`. [Scope and mapping](research/dealers/hipcomic.md#074-marketplace-candidate) · [#075 owner checks](TESTING.md#074-hipcomic-local-validation-and-075-owner-checks)

Command-line validation passed 329 with 21 browser-only skips and 1,622 exact comparisons. Sequential Chrome passed 348 checks at each deployment path with 1,637 comparisons each. Traceability resolves 367 scenarios, 248 referenced tests and 102 fixtures. All 305 prior evidence records, ten scoped acceptances and four archives remain intact. The grade matrix adds 75 HipComic inputs to the prior 750, retaining 150 ComicLink method checks. No dealer destinations were opened. No new transient failure occurred. Iframe timeout diagnostics now capture readiness facts without changing timeout settings. [Payload](PERFORMANCE_HISTORY.md#074-hipcomic-candidate-payload-checkpoint)

There are 13 active, eleven implemented, ten scoped accepted and committed, and zero production-ready dealers. Two implementations remain. Batch 3 stays open for #075. The working changes are unstaged and uncommitted. Await owner review and separate #075 authorization.

## #075 HipComic acceptance and Batch 3 closeout

HC-A01 documents the two remaining grade slugs and completes all 25 shared mappings. HC-A02 confirms the scoped Batman CGC/CBCS search, with the owner checklist supplying both company examples and the screenshot visibly supporting CGC. HC-08 remains the combined priced replay. No new manual checks were needed for acceptance, and local tests did not contact HipComic. Marketplace search is `available`, method and dealer acceptance are `passed`, and production is `notReady`. [Owner evidence](research/dealers/hipcomic.md#075-scoped-owner-acceptance) · [Validation](TESTING.md#075-hipcomic-scoped-owner-acceptance)

Final validation passed 333 command-line tests with 21 browser-only skips and 352 Chrome checks per deployment path, with 1,635 and 1,650 exact model comparisons respectively. Traceability maps 370 scenarios, 252 referenced tests, and 105 fixtures. There are 308 evidence records, 11 scoped acceptances and four archives. All ten prior accepted dealer records are preserved. Startup is 225,067 bytes. No new transient failure occurred. [Payload](PERFORMANCE_HISTORY.md#075-hipcomic-scoped-acceptance-payload-checkpoint)

Batch 3 dealer implementation and acceptance are closed. Eleven of 13 active dealers are accepted in scope, ten are committed, and two remain for Batch 4. #074–#075 changes are unstaged and uncommitted on `main`. Await owner review. #075A is ready and has not begun.

## #075A Batch 3 engineering closeout

Started clean on sanitized `main` at `1c2f394a542723bff248fb667270c6abb99d05d7`, aligned with local `origin/main`. Production code and dealer data remain byte-identical to the baseline. The benchmark measured 360 startup loads with zero failures across both mounts, three viewport/CPU profiles and cold/warm conditions. The current app is within the provisional payload, planning, rendering and local LCP targets. The 4× cold tail and synchronous burst elapsed outliers warrant follow-up, while stable DOM counts and a tapering post-GC heap increase give no evidence of unbounded retention within 2,000 submissions. [Results and reproducibility](PERFORMANCE_HISTORY.md#075a-batch-3-performance-and-initialization-review)

The routine and six-worker pressure Chrome passes each had 352 passes per path and 1,650 exact model comparisons. The three historical initialization timeouts did not recur. The slowest observed startup was predominantly pre-fetch, which does not establish a historical cause. Existing timeout settings were preserved. CLI validation retained 333 passes, 21 browser-only skips and 1,635 exact comparisons. Static and traceability checks passed, with 308 evidence records, 11 accepted dealers, four archives, 370 scenarios, 252 referenced tests and 105 fixtures. Startup remains 225,067 bytes with 94,434 bytes of runtime metadata.

Only benchmark/diagnostic tooling and project documentation are changed. Batch 4 can proceed after separate #076 authorization. Keep the real 13-adapter measurement for Batch 4 closeout and physical iPhone verification for release.

## #076 WTC Comics marketplace candidate

Started clean on sanitized `main` at `ff21ae5ba00f38adab25fa4d7b6ec8b0f75a284e`, matching local `origin/main`. The twelfth adapter uses Shopify keyword and catalog GET routes, 15 documented shared grades plus the second 8.0 alias, supported repeated graders and scoped USD price filtering. Ten grade values remain undocumented. Both routes omit availability. The keyword candidate differs from the historical WTC-09C replay only by availability omission. Acceptance is `notRun` and production is `notReady`. [Mapping and availability choices](research/dealers/wtc-comics.md#076-shopify-candidate) · [#077 owner checks](TESTING.md#076-wtc-local-validation-and-077-owner-checks)

Validation passed 341 command-line checks with 22 browser-only skips and 1,826 exact model comparisons. Sequential Chrome passed 361 checks with 1,841 comparisons per deployment path. Traceability resolves 372 scenarios, 261 referenced tests and 107 fixtures. The 150 WTC grade-route checks supplement 825 earlier dealer-grade cases. All 308 evidence records, 11 previously accepted records and four archives are intact. Startup is 236,885 bytes. No browser initialization failures occurred and no dealer destinations were opened. [Payload and diagnostics](PERFORMANCE_HISTORY.md#076-wtc-comics-candidate-payload-checkpoint)

The workspace contains unstaged and uncommitted #076 changes. Await separate #077 authorization. Batch 4 remains open and Shortboxed has not begun.

## #076A WTC availability policy

The owner approved the WTC-only In stock default on both keyword and catalog links. Both send `filter.v.availability=1` and disclose the restriction without guaranteeing current stock. WTC-A02 reproduces the historical WTC-09C URL. WTC-A03 uses the title-free equal-price catalog combination. Both methods remain candidates, acceptance `notRun` and production `notReady`. No live dealer requests were made. [Decision](DECISIONS.md#076a-wtc-comics-in-stock-default) · [Revised #077 replays](TESTING.md#076-wtc-local-validation-and-077-owner-checks)

Validation passed 342 command-line tests with 22 browser-only skips and 1,828 exact comparisons. Sequential Chrome passed 362 tests per deployment path with 1,843 comparisons each. Traceability resolves 372 scenarios, 262 tests and 108 fixtures. All 11 previously accepted dealers, 308 evidence records and four archives are preserved. Startup is 237,208 bytes. Changes remain unstaged and uncommitted. Await owner review.

## #076B WTC grade vocabulary completion

Both WTC routes map all 25 shared grades using 15 captured grades and 10 owner-approved inferred labels, with both 8.0 aliases retained. Inferred values are disclosed and remain behaviorally unverified. WTC-A01 records inventory-specific facet absence. A02 and A03 confirm scoped search behavior before the In stock restriction. The two exact #076A replays remain the minimum #077 review. [Mapping and evidence](research/dealers/wtc-comics.md#076b-grade-vocabulary-exception-and-owner-evidence) · [Acceptance checks](TESTING.md#revised-077-minimum-after-076b)

Validation passed 343 CLI checks with 22 browser-only skips and 1,830 exact comparisons. Chrome passed 363 per path with 1,845 comparisons each. There are 311 evidence records, 375 scenarios, 263 referenced tests and 109 fixtures. All 11 previously accepted records and four archives remain intact. Startup is 238,738 bytes. The candidate methods remain acceptance `notRun` and production `notReady`. Changes remain unstaged and uncommitted. Await owner review.

## #077 WTC scoped acceptance closeout

The owner confirmed all six observations from WTC-A02 and WTC-A03. Both candidate methods are now `available`, with method and dealer acceptance `passed` and production `notReady`. The 15 captured and 10 inferred shared grade mappings, approved In stock default and prior limitations remain in force. No additional owner test was required. [Acceptance](TESTING.md#077-wtc-scoped-owner-acceptance)

Validation passed 344 CLI checks with 22 browser-only skips and 1,832 exact model comparisons. The first root Chrome pass timed out during WTC Open and Copy initialization with metadata status 200 and controls still disabled. Nested passed. One unchanged sequential confirmation passed 364 checks with 1,847 comparisons per path. Traceability resolves 377 scenarios, 264 referenced tests and 109 fixtures. There are 313 evidence records, 12 scoped acceptances and four archives. Startup is 240,076 bytes. [Payload and diagnostic details](PERFORMANCE_HISTORY.md#077-wtc-scoped-acceptance-payload-checkpoint)

All changes remain unstaged and uncommitted. Shortboxed is the last active dealer to implement. It is ready for separate #078 authorization and has not started. Batch 4 remains open until #079.

## #078 Shortboxed deferral and Batch 4 closeout

Started clean on sanitized `main` at `b168275`. Shortboxed is deferred because tested native URLs did not transfer criteria into a fresh browser session. Its complete record and all ten evidence entries are archived with Phase 2 reconsideration criteria. The active directory has 12 accepted dealers and the research archive has five deferred or removed dealers. The planned #079 closeout is incorporated into #078. [Owner decision](DECISIONS.md#078-shortboxed-deferral-and-batch-4-closeout) · [Archive](research/dealers/shortboxed.md#archived-directory-record)

The CLI passed 344 checks with 22 browser-only skips and 1,832 exact comparisons. Initial root Chrome reproduced the WTC Open/Copy initialization timeout while nested passed. One unchanged sequential confirmation passed 364 tests and 1,847 exact comparisons at each deployment path. Traceability retains 377 scenarios, 264 referenced tests and 109 fixtures. All 12 accepted records are identical to HEAD, with 303 active evidence records and 10 moved to the archive. Startup totals 239,441 bytes. Preserve the four earlier timeout observations and this recurrence for the separately authorized Batch 4 recheck. [Payload and incidents](PERFORMANCE_HISTORY.md#078-batch-4-closeout-payload-and-pending-recheck)

Changes are unstaged and uncommitted. Await owner review. Performance recheck, persistent logging, PWA work and release validation remain pending.

## #079A Post-Batch 4 performance and stability review

Began clean on sanitized `main` at `eb0ab5ede6810e8dc2e51fcd8cfad23ffa6e2b34`, matching local `origin/main`. All 12 accepted records and production files remain unchanged. The fixed matrix recorded a QualityComix iframe timeout in an uninstrumented root run and a distinct pre-navigation Chrome process timeout in an instrumented nested pressure run. WTC Open/Copy passed every run that reached it (47/47). The five earlier initialization incidents remain unresolved. No timeouts or retry behavior were changed. [Incident evidence](PERFORMANCE_HISTORY.md#initialization-matrix-results-and-incident-disposition)

All 360 startup samples completed. At 4×, cold-ready p95 was 93.0 ms root and 80.1 ms nested. Worst attached submit p95 was 22.4 ms. The measured application budgets passed in local workloads. Stress bursts registered long tasks, and post-GC heap rose about 40–55 KiB over 2,000 submits with stable DOM and listener counts and no directory refetches. The payload remains 239,441 bytes at HEAD. Hosted and physical iPhone validation remain release gates. [Performance and reproduction](PERFORMANCE_HISTORY.md#079a-batch-4-performance-and-initialization-investigation)

The CLI passed 344 with 22 browser-only skips and 1,832 exact comparisons. Successful full Chrome cases passed 364 with 1,847 comparisons per path. Static, parity, runtime freshness, privacy, whitespace and traceability checks passed. Only test instrumentation, benchmark tooling and the performance, testing, project status and handoff documents are modified. No remediation, logging, PWA or deployment work began. Await owner review.

## #079B Targeted browser reliability and resource retention

Began clean on sanitized `main` at `aeaeb9c92568f21e1917fc25857afabd3fa70ebf`. All 24 matched CDP clock/path/pressure runs passed, with correlated WTC metadata completion and activation each time. All seven prior incidents remain unresolved at their recorded scopes. Two tooling mechanics were corrected or qualified during measurement: the CDP virtual budget initially began on the blank tab, and the immediate Long Task collector missed delayed entries. Neither establishes a historical cause. [Incident reconciliation and release protocol](PERFORMANCE_HISTORY.md#079b-targeted-browser-reliability-and-mixed-retention)

Both retention arms completed 10,000 mixed submissions. The 5k–10k heap slopes were −2.0 and −1.0 KiB per 1,000 for paced and burst arms. Early paced DOM/listener elevations cleared, and no metadata refetches occurred. The short delayed-observer control recorded zero paced long tasks and four tasks of 193–207 ms across four synchronous batches. The original full-length Long Task counts remain inconclusive. Continue monitoring with the bounded release gate. [Retention and disposition](PERFORMANCE_HISTORY.md#mixed-workload-retention-findings)

Standard Chrome passed 364 tests and 1,847 exact comparisons per path. CLI passed 344 checks with 22 browser-only skips and 1,832 comparisons. Static checks and traceability passed. Production files and all 12 accepted records match HEAD. Only diagnostic tooling, benchmark code and documentation are modified, unstaged and uncommitted. Await owner review.

## #080A Finalized logging and security design

Verified sanitized `main` at `36a4b6bb72bb8c7b10bcc9e127ea0fa8cc4ef668` and carried forward the uncommitted #080 draft. The [final design](PERSISTENT_LOGGING_DESIGN.md) specifies password setup, continuous hybrid-encrypted writes while locked, separate Open/Copy action envelopes, 15-minute Activity inactivity locking, private-key rewrapping and approved rotation and capacity presets. The first durable capture begins after password setup. Native crypto and maximum capacity performance are implementation verification items. No design blocker is known. All 12 accepted records and the [bounded reliability gate](PERFORMANCE.md#disposition-and-bounded-release-gate) remain in effect. Stop for final design review before #081.

## #081A Cryptographic foundation and feasibility

Began clean at `96d14ef85c23b3ffb3fdbc63920fe3eb637ce115`. Isolated native Web Crypto, security fixtures and synthetic benchmarks are implemented. In Chrome, compact maximum search export work extrapolates to roughly 122 seconds before download overhead against the approved five-second desktop gate. Review a bounded batch wrapping design before storage integration. Physical iPhone and Safari verification remain pending. Production paths and dealer records are untouched. [Reproduction and results](CRYPTO_FEASIBILITY.md)

## #081A-1 Cryptographic performance remediation

Continued uncommitted #081A work at `96d14ef85c23b3ffb3fdbc63920fe3eb637ce115`. Added isolated AES-KW and AES-GCM batch wrapping experiments, public-only writer and integrity fixtures, and a native P-256 key-management comparison. The original v1 results and fixtures remain available. Packed and sparse workload evidence and proposed design amendments are recorded for owner review. Production files and 12 accepted dealer records remain unchanged. [Comparative results and threat model](CRYPTO_FEASIBILITY.md#081a-1-batch-performance-remediation)

## #081A-2 Architecture and fragmentation feasibility

Continued uncommitted #081A work at `96d14ef85c23b3ffb3fdbc63920fe3eb637ce115`. Measured complete synthetic IndexedDB exports on Chrome and Firefox with retrieval, joins, redaction and Blob creation. Chrome's 100 MB RSA singleton layout took 97.45 s and its X25519 experimental layout took 7.50 s. Firefox's fragmented RSA layout took 150.12 s. No candidate established the approved first-export gate. The copied-profile requirement rules out a persisted wrap-only symmetric key. The nested ComicLink incident is registered and the bounded release protocol is preserved. Physical iPhone and Safari verification remain available via the local HTTPS procedure. No production storage, capture or Activity code began. [Measurements, security analysis and machine-readable reports](CRYPTO_FEASIBILITY.md#081a-2-architecture-and-fragmentation-feasibility)

## #081A-3 Independent HPKE candidate

Continued the uncommitted feasibility work at `96d14ef85c23b3ffb3fdbc63920fe3eb637ce115`. The owner changed only the export completion thresholds. The isolated candidate uses RFC 9180 Base mode with X25519, HKDF-SHA256 and AES-256-GCM, one fresh encapsulation per record and a password-wrapped recipient private key. The [report](CRYPTO_FEASIBILITY.md#081a-3-final-independent-hpke-candidate) distinguishes direct per-format screening, 20-sample joint runs, restart and cancellation probes, and device checks still owned by the reviewer. No architecture was adopted in production.

Chrome and Firefox met the approved desktop tiers in the joint 20-sample matrix. Maximum compact-history Blob p95 was 11.58 s in Chrome and 21.59 s in Firefox. The independently measured screening cases and browser restart probe are archived. No Safari or physical iPhone acceptance is claimed. CLI and sequential root/nested Chrome checks passed. Keep the approved security and ownership boundaries in place until separate authorization.

## #081A-4 Platform verification and architecture review

Chrome and Firefox each completed all 480 independent export deliveries across eight workloads and three formats. Both met all desktop p95 budgets. The slowest maximum-capacity p95 was 11.492 s in Chrome and 14.223 s in Firefox. The independent reports preserve earlier joint and interrupted checkpoint provenance. Full content-filter and export cancellation suppressed pending output in both browsers. Firefox window timer outliers recurred without a confirmed cause.

Safari and physical iPhone testing were deferred at the owner's request. The synthetic HTTPS server passed loopback validation with normal certificate checks and temporary certificate material outside the checkout. Proceed with device verification when the owner resumes it. The v4 candidate remains staged for final owner architecture approval. The unresolved browser reliability incident register and bounded release protocol remain in effect. [Evidence, design proposal and platform procedure](CRYPTO_FEASIBILITY.md#081a-4-final-platform-verification)

## #081A-4A Approved architecture documentation closeout

The owner approved independent v4 HPKE. The design now specifies one production profile for new vaults, with no migration from the historical prototypes. #081A through #081A-4 are complete and #081B awaits separate authorization. The mandatory Apple platform gates, #081E Firefox responsiveness follow-up, and bounded release reliability protocol remain open under their existing requirements. [Implementation specification](PERSISTENT_LOGGING_DESIGN.md) · [Owner decision](DECISIONS.md#081a-4a-independent-v4-hpke-adoption)

## #081B Persistent storage and rotation

Started from clean main at `008ce2d1a71c96c2d1ff726a7f2005161632e20f`. The [storage modules](ARCHITECTURE.md#activity-storage-boundary) are isolated from application startup. [Synthetic checks](TESTING.md#081b-persistent-storage-and-rotation) cover locked recording across process restart, concurrency, policy and quota paths. Keep #081C capture and #081D workspace work pending separate authorization. Retain mandatory pre-release Apple checks, unresolved Firefox timing observations for #081E and the existing bounded release protocol. Changes await owner review.

## #081B-1 Storage integrity and security review

The [coverage matrix](TESTING.md#081b-1-storage-integrity-and-security-review) records 91 passing storage assertions, corrections to queue admission, quota and pruning, and the limits of local evidence. The uncommitted storage changes await owner review. Carry independent suspended tabs, physical quota, browser-cache inspection and Firefox responsiveness into #081E. Keep mandatory Apple pre-release verification and the bounded reliability protocol.

## #081B-2 Final storage boundary verification

The [compact action fixture](TESTING.md#081b-2-compact-action-boundary) verified locked append through attempt 65 and subsequent cleanup. The 25 KiB rule limits retention to 47 valid actions, preventing direct testing of count-based replacement at 64. The 111 storage assertions passed. No production change was made. Preserve the #081E follow-ups, mandatory Apple verification and bounded release protocol.

## December 13, 2026 · #081C

Started at clean main `cd5ea5ebf84cd605bb4b1c1f56ccbc1b5243d907`. The [capture integration](ARCHITECTURE.md#activity-capture-integration) is uncommitted. All 12 dealers remain unchanged. [Local validation](TESTING.md#081c-logging-capture-and-integration) includes 715 capture checks. Setup and Activity controls remain outside this checkpoint. Before writer readiness, submissions are dropped and only bounded startup diagnostics can wait for policy verification.

Keep the 10 ms startup and 2 ms submit gates open. Investigate the paired startup outliers and complete handler cost in #081E alongside Firefox timer delays, suspended tabs, physical quota, browser-cache privacy and sustained resource checks. Keep the bounded release protocol and mandatory Safari and physical iPhone checks. No release or deployment authorization.

## December 13, 2026 · #081C-1

Continued uncommitted #081C on the same baseline. [Review and measurements](TESTING.md#081c-1-logging-integration-review) preserve the original results and record the single corrected matrix, handler gate, separate component profile and 24-event audit. The nested misses cleared in this sample. Root throttled cold startup and submit remain over budget. The largest delays preceded metadata fetch. No storage or crypto dependency on activation was observed. The cause of the tail remains unresolved.

Stop for owner review before #081D. Keep #081E pre-fetch and submit attribution, paced Long Tasks and resource retention, independent suspended tabs, physical quota, browser-cache privacy and Firefox timer delays. Preserve the 47-action effective boundary, mandatory Safari and physical iPhone checks and [bounded release protocol](PERFORMANCE.md#disposition-and-bounded-release-gate). No acceptance limits changed.

## December 13, 2026 · Accelerated public beta planning

Documentation only. The owner accepted capture functionality and changed the release order. Preserve all earlier results, the 47-action limitation and first-failure evidence. No new benchmark, integrated acceptance, publication or hosted smoke run took place. Follow the [roadmap](ROADMAP.md#accelerated-public-beta).

## December 13, 2026 · #081D Activity workspace

Implemented [on-demand Activity](ARCHITECTURE.md#activity-workspace-and-exports) and protected exports from the clean #081D baseline. [Local evidence](TESTING.md#081d-activity-workspace-and-exports) records 77 workspace checks, the lock race correction and regression outcomes. Chrome clipboard and download handoff were simulated. Unvalidated higher capacities are disabled. Concurrent writes may require refreshing a snapshot. Retain the compact action ceiling, earlier performance evidence, Phase 2 list and bounded release protocol.

Stop for owner review. The next separate task is #081E essential acceptance. Publication and hosted smoke testing remain pending.

## December 13, 2026 · #081E essential release acceptance

Verified the clean candidate and both desktop browser paths, real inactivity timers, native transfer and restart behavior, storage privacy and the bounded release protocol. No first failure in the scheduled round. Local TLS verified the proposed 34-file runtime tree. Publication, remote Pages configuration and hosted smoke testing remain pending. Keep the larger capacities disabled, compact action limitation and previous performance misses open. Do not repeat the bounded round to improve results or treat local checks as hosted acceptance.

## December 13, 2026 · #083 public beta closeout

Recorded the owner-confirmed GitHub Pages publication of `pages-beta` at `3e595b963d3e4aa7c1baff6874ccb02c3cadcda7` against accepted main `707dd57454ce846f00507880d580d006ebae61f6`. The 34 runtime files match locally. This session changed documentation only. No new hosted tests, benchmarks or deployment. Preserve the #081C-1 startup and submit misses, higher-capacity restrictions, 47-action compact fixture limit and the bounded reliability protocol.
