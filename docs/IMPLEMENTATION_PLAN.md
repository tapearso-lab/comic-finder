# Proposed Phase 1 implementation plan

## Gateway implementation and recovery

Follow the [current sequence](ROADMAP.md#086b-3-portable-gateway-architecture) and [development and operational boundaries](IMPLEMENTATION_READINESS.md#gateway-readiness). The original dealer batches below are historical. [#087B-1](TESTING.md#087b-1-planner-parity) isolates shared planning. [#087B-2](ARCHITECTURE.md#offline-gateway-contracts) supplies offline contracts and policy dispatch. [#087B-3A](GATEWAY_COORDINATION.md#proposed-work-and-owner-gates) now includes accepted admission and [#087B-3C-2 portable grants](GATEWAY_COORDINATION.md#portable-search-grants) pending review. #087B-3C-3 covers fixed trusted sessions, daily identity rotation and validated environment configuration after separate authorization. #087B-3D covers quota coordination. Provider transport and Cloudflare implementation remain future work. #087C adds the first permitted classifier under dealer-specific controls. #087D integrates the asynchronous [verification behavior](REQUIREMENTS.md#dealer-result-verification) after qualification. No AWS work is scheduled.

| Environment | Boundary |
| --- | --- |
| DEV | Local, offline fixtures |
| TEST | Cloud, authorized testers only, reduced limits for qualification |
| BETA | Anonymous public early access |
| PROD | Future separate anonymous production environment |

Separate configuration, secrets and access controls by environment while sharing aggregate enforcement as specified in [architecture](ARCHITECTURE.md#quotas-and-suspension). Build each component once, promote identical application artifacts and independently validate each environment’s nonsecret configuration and secret bindings. Release and roll back the frontend and gateway independently. Never deploy automatically on push. Each deployment, promotion and rollback requires explicit owner authorization. The existing Pages publishing-branch push triggers deployment. Keep this historical procedure separate from the future release design and never treat a source or CI push as authorization. Qualify the future controlled release path before use.

Maintain a local versioned ZIP for each component release containing exact deployable artifacts, source snapshot, nonsecret configuration templates, manifest and checksums, qualification evidence, release notes and recovery instructions. Exclude secrets, private exports and personal data. Index component versions, revisions, artifact hashes, environment deployments and rollback designations. Retain the latest ten qualified releases per component plus deployed and designated rollback releases. Preserve major milestone archives and release history permanently. No automatic deletion.

Recovery targets are five minutes for global or dealer disablement, 15 minutes for gateway rollback, 30 minutes for frontend rollback and four hours for development-machine recovery. [Demonstrate recovery](TESTING.md#gateway-qualification) before relying on these targets.

## Original Phase 1 sequence

Sequence approved in #049. The foundational contracts were approved in #050. Implementation remains separately authorized. Begin foundation work after explicit development authorization. Follow the [approved contracts](DECISIONS.md#approved-phase-1-foundational-contracts). Keep the static PWA, $0 objective and no planned runtime dependencies.

| Milestone | Work and exit criteria |
| --- | --- |
| A · decisions | IR-001–004 resolved in #050. Scope outstanding dealer behaviors individually. |
| B · foundation | Accessible shell and form, normalized input, safe URL generation, directory loading and local settings foundation. Assert that invalid requests produce no URL. Shell and test scaffolding are independent of route-specific decisions. |
| C · Batch 1, foundational | Reece’s Rare Comics, Dale Roberts Comics, then High Grade Comics. Deliver a Reece’s-first vertical slice and extend the shared search and warning contracts across all three. |
| D · Batch 2, core expansion | QualityComix, Superworld Comics, then MyComicShop. Add internal grade IDs, raw/single-grader routes and combined keyword composition. Keep issue lists/ranges exploratory. |
| D · Batch 3, specialized | ComicConnect, ComicLink, Worldwide Comics, Heritage Auctions, then HipComic. Review exclusive bounds and top-grade anomalies, method-specific auction prices, raw metadata defects and visitor verification, group-average grades, and discrete facets and currency gating. Retain Heritage’s current-auction scope. |
| D · Batch 4, limited | WTC Comics accepted in scope. Shortboxed deferred under #078. |
| E · application experience | Finish dealer cards, Copy URL, saved searches, dealer management, import/export, responsive design and accessibility. |
| F · PWA | Manifest, icons, scoped service worker, offline behavior and installation after stable shell/assets exist. |
| G · acceptance and deployment | Check each released revision, run mobile and desktop acceptance, review public artifacts and Pages base path, and obtain explicit owner authorization before publishing. |

[Dealer matrix and acceptance blockers](IMPLEMENTATION_READINESS.md#dealer-implementation-matrix)

## First vertical slice

Start with Reece’s advanced GET. Deliver a mobile title/issue form with meaningful title-free queries, certification and company selection, numeric grade modes, USD bounds and the foreign-edition preference. Connect validation, URL generation, result cards, Open and always-visible Copy URL. Verify exact unrestricted-grader replay, repeated grader keys and disclosed constraints in deterministic fixtures. Reece’s has a tested inclusive cap and a bounded price observation. Independent minimum-only price has scoped evidence for Thor #148. Warn about raw-only, checkbox reflection and unsupported company groups. Do not apply an unverified exclusion for foreign editions.

Next, use Dale Roberts to verify shared mapping with its keyword issue, tested holder combinations, scoped advertised price boundaries and DRC-16 omission. High Grade adds structured advanced search, scoped raw/certified selection, equal price boundaries and a single-company route where unsupported OR must be disclosed. Preserve related-series, variant and final transaction-price caveats. The shared application retains approved inputs when a dealer cannot enforce them.

Use the approved 25-grade reference, traditional aliases and inclusive raw interval intent. Group one or more generated links under each dealer with link-specific actions and warnings. Reece’s can start with the scoped combined selection. Dale Roberts and High Grade exercise exact groups and complete individual links. Apply USD defaults separately from price support. Build the shared serializer and disclosure model while integrating Reece’s. Scope additional dealer prerequisites within their batches. No technical dependency was identified that requires advancing WTC, Shortboxed or ComicConnect. The #048 proposal to use those routes in the early slice is superseded by the owner-approved #049 order.

## Textual interface proposal

Use a single-column mobile form. Place optional Title and Issue first, then condition, conditional company and optional applicable label controls, and grade mode with the required value or bounds. Provide two labeled USD price inputs, the default-selected Include foreign editions checkbox and dealer selection. Keep meaningful title-free entry. Clarify initial format and availability controls with the owner before introducing toggles. Provide Generate links, Clear criteria, Reset to defaults and Settings as separate actions.

Dealer cards show dealer, method kind, search availability and distinct Open and always-visible Copy URL actions for each generated link. Display major restrictions, incompatible currency, current-bid basis, approximate issue and manual-filter guidance upfront. Expand supporting criterion detail. Announce copy success or failure, with selectable exact URL fallback if privacy mode denies clipboard access. Avoid layout overflow from long names or URLs. Use large touch targets, labeled fieldsets, visible focus, accessible error summaries, keyboard navigation, zoom, and understandable warnings independent of color. Preserve reading order on desktop and test light/dark contrast.

## Settings and persistence

Propose a separate versioned local settings envelope for enabled dealers and order, validated custom dealer definitions, preferred provider, approved defaults, appearance and explicitly saved searches. Keep unsaved form criteria transient. No automatic history, analytics or synchronization. If storage is unavailable, preserve current navigation and report that saving failed.

Export as comic-finder-settings.json without secrets or account information. Validate shape, version, stable IDs, safe URLs and templates before preview. Migrate only known older versions with a deterministic transformation. Require confirmation before applying a validated import. Invalid data or cancellation leaves prior settings intact. Reset is distinct from Clear criteria and identifies what it replaces.

## PWA and offline

Propose manifest name and short name Comic Finder, standalone display, suitable icons, and repository-relative URLs under the GitHub Pages /comic-finder/ base path. Test physical iPhone home-screen installation and desktop installation where supported. Register a scope-bound service worker with versioned preloaded shell, static assets and dealer metadata. Keep the prior cache if an update cannot finish. Prompt for a coherent reload when a complete update is ready, then remove obsolete app-owned caches. Offline generation and copying remain available from cached resources, with a clear message that dealer navigation requires connectivity. No dealer pages or inventory belong in the cache.

## Testing and acceptance

| Layer | Checks |
| --- | --- |
| Unit | Criteria validity, numeric and traditional normalization, descriptor grades, interval and exclusive translation, complete company OR, price validation, safe URL encoding, repeated/fixed/unset parameters, eligibility and method ranking, warnings and settings validation. |
| Adapter regression | Preserve owner fixtures such as DRC-16, SWC-24, HGC-09A, MCS-06/17, WTC-09C, WWC-08, ComicLink exchange/auction replay, HA-07 and HC-08. Assert origin, semantic values, repeated keys, relevant blank/omitted flags, punctuation and zero padding. Exact captured URLs remain evidence. Equivalent parameter order or encoding is permitted only when it does not change semantics. Clipboard output must exactly match the generated URL. |
| Method acceptance | For each revision verify eligible criteria, disclosure scope, fixed restrictions, currency and price basis. Owner opens representative positive results and verifies fresh replay where applicable. Use known mismatches as negative controls. Document failures and re-evaluate eligibility when routes or evidence change. |
| Integration | Form to single/multiple dealer results, title-free requests, invalid inputs, missing constraints, disabled methods, preferences, saved searches, imports, exports, clipboard and offline state. |
| Mobile/PWA | iPhone Safari home-screen and standalone, touch, clipboard, offline and updates, keyboard and screen reader, Safari/Firefox desktop and GitHub Pages scope. |

Prefer a dependency-free platform test harness. Keep deterministic tests separate from manual live checks. Changing inventory counts are observational evidence and should not be automated assertions. Accept useful subsets with explicit unsupported-criterion warnings. Candidate methods require independent revision-bound acceptance before release.

## Deferred work

Keep the authorized cross-dealer API survey in Phase 2 planning. Preserve the unsent Shortboxed and Raremarq inquiries, eBay historical pricing opportunities and the archived dealers’ reconsideration conditions. Consolidated retrieval, want lists, alerts, sync, historical pricing, valuation, certification deduplication and ComicBase work remain in the [approved roadmap](ROADMAP.md).

## #051 implementation checkpoint

The local foundation and Reece’s portion of milestone C are implemented. The adapter reads reviewed v1 parameters, retains tested defaults and uses fixed USD for Reece’s. Under #052, unsupported companies are omitted individually with disclosure. The scoped Thor #148 minimum-only case is applied with evidence, while other minimum-only cases remain incompletely validated. The first slice treats an issue by itself as a meaningful native field with incomplete validation. Include foreign editions remains a default preference and adds no speculative parameter. Reece’s scoped owner acceptance passed in #053. Owner commit and separate authorization precede Dale Roberts. [Local startup](../README.md#run-locally) · [Owner checklist](TESTING.md#reece-owner-acceptance-for-the-local-slice)

## #054 two-dealer checkpoint

Dale Roberts is implemented after Reece’s. One normalized request is evaluated independently in registered order. The existing planner, form, validation, rendering and clipboard contract are reused. Dale Roberts’ scalar holder, keyword issue and replay behavior are localized to its adapter. Reece’s method source and acceptance are unchanged. Dale Roberts owner acceptance precedes High Grade Comics. [Acceptance checklist](TESTING.md#dale-roberts-owner-acceptance)

The #055 disclosure boundary applies before subsequent dealer integrations. Dale Roberts passed [December 7 owner acceptance](TESTING.md#dale-roberts-december-7-owner-acceptance). Test 7 confirmed the existing IR-003 policy. High Grade Comics followed under #058 authorization. [Disclosure architecture](ARCHITECTURE.md#operational-disclosures-and-research-evidence)

## Engineering gate for #058 and later

Use the [regression workflow](TESTING.md#local-regression-workflow), [dealer definition of done](../AGENTS.md#dealer-implementation-definition-of-done) and [High Grade backlog](REGRESSION_TRACEABILITY.md#high-grade-comics-next-slice). Preserve scoped existing evidence and justify each new owner check against the verified local fixture.

Batch 1 adapter implementation and scoped acceptance are complete. #059 records [High Grade acceptance](TESTING.md#059-high-grade-comics-scoped-owner-acceptance) and [permanent grade URL coverage](REGRESSION_TRACEABILITY.md#batch-1-grade-completeness-audit) for all three dealers. Subsequent dealer implementations and acceptances follow the [approved grade coverage gate](DECISIONS.md#058b-phase-1-native-grade-coverage) and [grading acceptance criteria](TESTING.md#grading-acceptance-after-implementation). QualityComix is first in Batch 2 under separate authorization.

#060 implements QualityComix’s advanced route, the first Batch 2 adapter. All 25 grade IDs are covered per mode, and the historical exclusion settings retain their original scope. #061 records [scoped owner acceptance](TESTING.md#qualitycomix-owner-acceptance) with pending omitted. The performance baseline is the next engineering activity. Superworld Comics is the next dealer implementation. Both remain outside #061.

#060A establishes the [performance baseline and checkpoint workflow](PERFORMANCE.md#checkpoints). Measure again when Batches 2, 3 and 4 close, at Phase 1 release readiness and after material architecture changes. Keep timing separate from functional acceptance. Superworld is the next dealer under separate implementation authorization.

#062 integrates Superworld Comics as the second Batch 2 dealer. Its local candidate ships Title Contains and numeric single issues, all 25 native grade values and separate supported grader links. #063 records [scoped owner acceptance](TESTING.md#superworld-comics-owner-review). MyComicShop is next under separate authorization. The next full [performance checkpoint](PERFORMANCE.md#checkpoints) remains Batch 2 closeout.

#064 integrates the documented MyComicShop advanced GET as the sixth local dealer. #064A completes both grade vocabularies and reconciles the native CGC/CBCS pair. [Scoped owner acceptance](TESTING.md#mycomicshop-owner-review) closed in #065. The full performance checkpoint follows the combined commit. ComicConnect requires separate authorization.

## #065 Batch 2 closeout

QualityComix, Superworld and MyComicShop are implemented and accepted in scope, with available native methods, complete shared grade mappings and permanent URL regressions. Each remains `notReady`. Batch 1 status is preserved. MyComicShop acceptance is recorded locally and awaits the owner’s combined commit. ComicConnect is first in Batch 3 under separate authorization.

| Metric | Batch 1 closeout | Batch 2 closeout |
| --- | ---: | ---: |
| Implemented and accepted dealers | 3 | 6 |
| Command line passed / browser-only skips | 203 / 11 | 254 / 15 |
| Browser passes per deployment path | 214 | 269 |
| Permanent grade mapping cases | 225 | 450 |
| Traceability scenarios | 296 | 311 |
| Referenced tests | 112 | 168 |
| Shared fixtures | 50 | 76 |
| Historical evidence records | 257 | 260 |
| Uncompressed startup bytes | 435,260 | 464,584 |

Batch 1 used the High Grade selector capture, the previously documented Reece’s and Dale owner retests and prior replay evidence. Batch 2’s additional owner work was QualityComix’s focused pending comparison and MyComicShop’s single read-only selector capture. Superworld reused historical SWC-24 and local checks. All Batch 2 integrations reused the coordinator, company planner, disclosure catalog, logger, shared grade matrix and deterministic fixture workflow. QualityComix’s optional pending field, Superworld’s prefix-versus-contains scope and MyComicShop’s ordered repeated blanks and scalar pair setting required dealer-local handling. Complete selector capture early and isolated tests for defaults and replay scope can reduce rework. The six-dealer directory remains the main payload component. Physical iPhone, release browser and offline/PWA verification remain open. [Performance checkpoint](PERFORMANCE.md#065-batch-2-acceptance-payload)

#066 starts Batch 3 with the ComicConnect advanced adapter. Native vocabulary is complete. #066A implements the owner-approved 10.00 ceiling for a requested upper grade of 9.9. The owner accepted ComicConnect in #067A after the [scoped replay and comparison](TESTING.md#comicconnect-owner-review). ComicLink Exchange and Auctions are implemented under #068–#068A, with complete grade vocabulary and independently selectable CGC and CBCS. Both methods passed #069 scoped acceptance. #069A follows the owner’s combined ComicLink commit, and the mandatory full performance checkpoint remains Batch 3 closeout.

#069B implements runtime generation and freshness validation. Starting with #070 Worldwide Comics, regenerate and validate the directory after both implementation and acceptance changes. [Contract and workflow](RUNTIME_METADATA_PROJECTION_DESIGN.md#implemented-runtime-contract)

## #070 Worldwide Comics candidate

Worldwide Comics is the ninth local dealer adapter. The advanced candidate preserves captured defaults and applies the owner-approved dealer-specific For Sale selection with disclosure. Existing sparse replay evidence stays on its original method. #071 recorded scoped owner acceptance of the advanced method and explicit acceptance of its raw grade limitation. Heritage Auctions follows the combined owner commit under #072. [Mapping](research/dealers/worldwide-comics.md#070-advanced-adapter) · [Owner cases](TESTING.md#071-worldwide-comics-owner-acceptance)

## #072 Heritage Current Auctions candidate

Heritage is the tenth adapter and targets Current Auctions only. The documented compound grade and USD current-bid encodings are implemented with explicit gaps for uncaptured grade values, grading services and decimal bids. Scoped owner acceptance is pending #073. [Native mapping](research/dealers/heritage-auctions.md#072-current-auctions-candidate) · [Owner cases](TESTING.md#073-heritage-auctions-owner-cases)

## #072B Heritage native capability completion

Owner observations establish the 0–100 Comic Grade domain, scoped PSA/CBCS OR, and positive whole-number Bid Range inputs. The candidate maps all 25 shared grades and three certified services plus Uncertified. Decimal bid bounds remain withheld pending a separate policy decision on directional conversion. [Owner evidence and mappings](research/dealers/heritage-auctions.md#072b-owner-firefox-evidence) · [Integrated #073 check](TESTING.md#073-integrated-heritage-check-after-072b)

## #073 Heritage scoped acceptance

Current Auctions passed scoped owner acceptance, with decimal amounts still explicitly withheld. Production readiness remains pending. HipComic follows under separate #074 authorization. [Acceptance](TESTING.md#073-heritage-scoped-owner-acceptance)

## #074 HipComic marketplace candidate

HipComic is the eleventh adapter. The scoped implementation uses marketplace keyword and title-free search, discrete grade lists, reviewed certification expressions and Buy It Now asking-price filtering for requested USD bounds. Unpriced searches keep the native format default. #075 owner acceptance remains separate. [Mapping](research/dealers/hipcomic.md#074-marketplace-candidate) · [Owner checks](TESTING.md#074-hipcomic-local-validation-and-075-owner-checks)

## #075 Batch 3 implementation and acceptance closeout

HipComic passed scoped owner acceptance with all 25 shared grades mapped and with the retained CGC/CBCS combination. All five Batch 3 dealers are implemented and accepted in scope. Production readiness remains pending. #075A is next, followed by Batch 4 under separate authorization. [Acceptance](TESTING.md#075-hipcomic-scoped-owner-acceptance) · [Performance procedure](PERFORMANCE.md#075a-browser-initialization-investigation)

## #076 WTC Comics candidate

WTC starts Batch 4 as the twelfth adapter. Quoted titles use the Shopify search route, and meaningful title-free criteria use the catalog. Both routes apply documented grade aliases, repeated grader facets, and USD price bounds without an automatic availability constraint. Owner review of the availability policy and scoped #077 acceptance remain pending. [Mapping and policy](research/dealers/wtc-comics.md#076-shopify-candidate) · [Owner cases](TESTING.md#076-wtc-local-validation-and-077-owner-checks)

#076A approves the WTC-specific In stock default on both candidate routes. The two revised URLs are ready for #077 owner review. [Policy](DECISIONS.md#076a-wtc-comics-in-stock-default) · [Replays](TESTING.md#076-wtc-local-validation-and-077-owner-checks)

#076B adds ten owner-approved inferred WTC labels alongside the 15 captured grades. Both routes cover all 25 shared grades and disclose inference where used. [Mapping exception](DECISIONS.md#076b-wtc-grade-vocabulary-exception)

## #077 WTC scoped acceptance

The WTC keyword and catalog methods passed the exact scoped owner replays with In stock. Both are available. Shortboxed follows under separate #078 authorization, and Batch 4 remains open through #079. [Acceptance](TESTING.md#077-wtc-scoped-owner-acceptance)

## #078 Batch 4 closeout

Shortboxed was deferred because its native URLs could not reliably transfer criteria. The original #079 closeout is incorporated here. All 12 active dealers are implemented and accepted in scope. The post-Batch 4 performance and stability recheck, persistent logging and release work remain pending. [Decision](DECISIONS.md#078-shortboxed-deferral-and-batch-4-closeout)
