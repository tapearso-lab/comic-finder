# Project documentation audit

**November 30, 2026 (US Central), Prompt #015.** Reviewed the repository’s governance, requirements, architecture, roadmap, test plans, 17 dealer reports and directory records, and six saved option extracts. Classifications describe documentation coverage. The repository contains no application, adapter implementations, or application acceptance results. This audit records the findings as of Prompt #015.

**Prompt #016 follow-up.** The product owner subsequently approved URL copying, OR grader selection, a selected-by-default foreign-edition checkbox, USD price validation, capability disclosures, a dependency policy and hybrid dealer metadata. The findings below describe the earlier baseline. Use the [approved November 30 decisions](DECISIONS.md#approved-november-30-2026-decisions) for current scope.

**Prompt #016B follow-up.** M06’s states and M07–M12 are approved. The architecture now defines evidence traceability, warnings, the declarative and JavaScript split, readiness criteria and non-speculative schema evolution. Documentation ownership and future checks are recorded. The resulting version 1 schema was approved in #017B. Use the [approved specification](research/DEALER_METADATA_SCHEMA.md) for current field names, currency, acceptance, applicability and selection rules. Prompt #018 migrated all 17 records to the approved version 1 format. This audit’s seed-format findings remain historical. Method acceptance, production readiness and unresolved dealer behavior remain open. [Metadata architecture](ARCHITECTURE.md#approved-dealer-metadata-architecture) · [Documentation ownership](../AGENTS.md#documentation-ownership) · [Acceptance criteria](TESTING.md#dependency-and-dealer-metadata-acceptance)

## Application architecture

| Item | Coverage | Authoritative record and finding |
| --- | --- | --- |
| Static, mobile-first PWA, GitHub Pages, vanilla HTML/CSS/JavaScript | Complete | [Approved Phase 1 architecture](ARCHITECTURE.md#approved-phase-1-architecture) specifies the stack, hosting path and platform direction. |
| No backend, authentication or paid APIs | Complete | [Approved architecture](ARCHITECTURE.md#approved-phase-1-architecture) and [foundation refinements](DECISIONS.md#approved-foundation-refinements). |
| No external runtime dependencies | Partially documented | [Approved architecture](ARCHITECTURE.md#approved-phase-1-architecture) calls for minimal dependencies and approval before adding any. An absolute prohibition on external runtime dependencies has no recorded approval. |
| Offline shell and inventory disclosure | Complete | [Offline requirements](REQUIREMENTS.md#offline-behavior), [proposed module boundaries](ARCHITECTURE.md#proposed-module-boundaries), and [offline acceptance](TESTING.md#settings-and-offline-acceptance-after-implementation). |
| Configurable dealer adapters, native URLs and search-engine fallback | Complete | [Approved requirements](REQUIREMENTS.md#approved-phase-1-requirements) cover native and external navigation. The [proposed adapter contract](ARCHITECTURE.md#proposed-dealer-adapter-contract) describes the design, with dealer mappings and fallback validation still in progress. |
| Safe URL construction | Complete | [Proposed adapter contract](ARCHITECTURE.md#proposed-dealer-adapter-contract) specifies encoded inputs, approved schemes and origin preservation. [Search acceptance](TESTING.md#search-acceptance-after-implementation) covers input that could alter the origin or query. |
| Copyable dealer URLs as an app feature | Missing | [Behavioral test procedure](research/BEHAVIORAL_TEST_PLAN.md#how-to-run-the-tests) covers manually copying candidate links for replay. [Approved requirements](REQUIREMENTS.md#approved-phase-1-requirements) have no copy-link feature or acceptance case. Confirm intended scope. |

## Search functionality

| Item | Coverage | Authoritative record and finding |
| --- | --- | --- |
| Title/issue and meaningful title-free search | Complete | [Approved Phase 1 requirements](REQUIREMENTS.md#approved-phase-1-requirements) and [search acceptance](TESTING.md#search-acceptance-after-implementation). |
| Raw-only, certified-only, unrestricted and individual grading-company selection | Complete | [Grading criteria](REQUIREMENTS.md#grading-criteria) and [grading acceptance](TESTING.md#grading-acceptance-after-implementation). Dealer enforcement varies. |
| Multiple grading companies in one app search | Partially documented | [Reece’s browser evidence](research/dealers/reeces-rare-comics.md#title-free-grading-searches) supports repeated CGC/CBCS parameters and OR for that case. [Grading criteria](REQUIREMENTS.md#grading-criteria) lack an explicit multi-select requirement, UI behavior and acceptance case. Confirm scope and semantics before implementation. |
| Traditional and numeric grades | Complete | [Grading criteria](REQUIREMENTS.md#grading-criteria) approve both. The canonical grade/alias reference and company-label mappings are an [unresolved decision](DECISIONS.md#open-decisions). |
| Exact, minimum, maximum, inclusive range and any-grade modes | Complete | [Grading criteria](REQUIREMENTS.md#grading-criteria) and [grading acceptance](TESTING.md#grading-acceptance-after-implementation). Dealer translations require evidence. |
| Price filtering | Partially documented | [Approved Phase 1 requirements](REQUIREMENTS.md#approved-phase-1-requirements) include price. The [behavioral plan](research/BEHAVIORAL_TEST_PLAN.md#standard-tests-and-coverage) and dealer reports cover particular filters. Application-wide price input modes, validation and boundary acceptance are not fully specified. |
| Ungraded, incomplete and coverless | Complete | [Grading criteria](REQUIREMENTS.md#grading-criteria), [proposed representation](ARCHITECTURE.md#proposed-grading-representation) and [grading acceptance](TESTING.md#grading-acceptance-after-implementation). |
| Foreign-edition checkbox | Complete | [Foreign editions](REQUIREMENTS.md#foreign-editions) and [acceptance cases](TESTING.md#foreign-edition-acceptance-after-implementation) cover broad discovery and unsupported exclusion. The default is an [unresolved decision](DECISIONS.md#open-decisions). Dealer mappings still need evidence. |
| Unsupported and approximate search disclosure | Complete | [Approved requirements](REQUIREMENTS.md#approved-phase-1-requirements), [adapter contract](ARCHITECTURE.md#proposed-dealer-adapter-contract) and [search acceptance](TESTING.md#search-acceptance-after-implementation). |

## Settings and portability

| Item | Coverage | Authoritative record and finding |
| --- | --- | --- |
| Local storage and configurable dealer preferences | Complete | [Approved requirements](REQUIREMENTS.md#approved-phase-1-requirements), [offline behavior](REQUIREMENTS.md#offline-behavior) and [settings acceptance](TESTING.md#settings-and-offline-acceptance-after-implementation). |
| Versioned export and validated import with preview and confirmation | Complete | [Settings import and export](REQUIREMENTS.md#settings-import-and-export) and [settings acceptance](TESTING.md#settings-and-offline-acceptance-after-implementation). |
| Exact schema, compatibility and cache versioning | Unresolved decision | [Open decisions](DECISIONS.md#open-decisions). |

## Dealer integration

| Item | Coverage | Authoritative record and finding |
| --- | --- | --- |
| All 17 candidate dealers and discovery evidence | Complete | [Directory](../data/dealers.json), [research methodology](research/README.md#method-and-evidence) and [matrix](research/DEALER_CAPABILITY_MATRIX.md). Discovery includes documented access barriers. |
| Dealer URL parameters and native versus fallback capabilities | Partially documented | [Behavioral test URLs](research/BEHAVIORAL_TEST_PLAN.md#dealer-test-urls), [adapter priorities](research/README.md#adapter-priorities) and linked dealer reports. Exact mappings exist where captured. Remaining candidate methods have unverified semantics or unresolved routes. |
| Structured capability metadata | Partially documented | [Dealer directory contract](ARCHITECTURE.md#dealer-directory), [grading capabilities](ARCHITECTURE.md#grading-capabilities) and [directory data](../data/dealers.json). Fields exist, but the data shape and status vocabulary are unspecified and capability entries remain null. |
| Discovery, behavioral validation, implementation and acceptance separation | Complete | [Research methodology](research/README.md#method-and-evidence), [project readiness](PROJECT_STATUS.md#known-risks-limitations-and-current-implementation-readiness) and [release acceptance](TESTING.md#browser-and-deployment-acceptance-after-implementation) distinguish the stages. |
| Verification date semantics | Unresolved decision | [Dealer directory](ARCHITECTURE.md#dealer-directory) calls for a date after verification, and the [proposed adapter contract](ARCHITECTURE.md#proposed-dealer-adapter-contract) discusses per-method verification. The single directory date is unset even where scoped behavior is confirmed. Its scope needs a decision. |
| Warnings, limitations and deferred capabilities | Partially documented | [ComicConnect grade guidance](research/dealers/comicconnect.md#proposed-grade-translation), [Reece’s adapter guidance](research/dealers/reeces-rare-comics.md#adapter-implementation-guidance), and dealer reports document known caveats. Method-specific disclosure and fallback coverage remain incomplete across the directory. |
| Evidence supporting capability claims | Partially documented | [Matrix](research/DEALER_CAPABILITY_MATRIX.md) distinguishes markup, documented, observed, verified, sampled, provisional and unknown evidence. [Behavioral outcomes](research/BEHAVIORAL_TEST_PLAN.md#dealer-test-urls) are scoped to tested cases. Structured evidence references and remaining browser cases are open. |

## Future development

| Item | Coverage | Authoritative record and finding |
| --- | --- | --- |
| Consolidated inventory results | Deferred to a later phase | [Phase 2](ROADMAP.md#phase-2--consolidated-search-results) covers authorized retrieval and inventory verification. |
| Want lists, alerts and cross-device synchronization | Deferred to a later phase | [Phase 3](ROADMAP.md#phase-3--personal-want-lists). |
| Market research, pricing, CSV and spreadsheet exports | Deferred to a later phase | [Phase 4](ROADMAP.md#phase-4--market-research). |
| Certification-number deduplication | Deferred to a later phase | [Phase 4](ROADMAP.md#phase-4--market-research) lists CGC certification-number capture and duplicate detection. Use of certification numbers as a deduplication key is unspecified. |
| Potential ComicBase integration | Deferred to a later phase | [Phase 5](ROADMAP.md#phase-5--comicbase-integration) is investigative. |

## Development governance

| Item | Coverage | Authoritative record and finding |
| --- | --- | --- |
| Status and handoff maintenance | Complete | [Agent instructions](../AGENTS.md), [project status](PROJECT_STATUS.md) and [session handoff](SESSION_HANDOFF.md). |
| Numbered implementation prompts | Partially documented | [Session handoff](SESSION_HANDOFF_ARCHIVE_ffd0800.md#most-recent-working-session) records completed and next prompt numbers. A formal prompt registry or numbering policy is not specified. |
| Product owner approvals and repository/release restrictions | Complete | [Agent instructions](../AGENTS.md) and [division of responsibilities](SESSION_HANDOFF_ARCHIVE_ffd0800.md#division-of-responsibilities). |
| Testing and acceptance | Complete | [Testing and release acceptance](TESTING.md) and [dealer behavioral test plan](research/BEHAVIORAL_TEST_PLAN.md). Application acceptance remains pending implementation. |
| Security, credential handling and dealer access restrictions | Complete | [Security and privacy](REQUIREMENTS.md#security-and-privacy), [agent instructions](../AGENTS.md), [repository privacy](../README.md#repository-privacy-and-licensing), and [ignore rules](../.gitignore). |

The audit found approval and evidence gaps rather than a confirmed conflict among approved requirements. The ambiguous verification date is a metadata issue for review. At the time of Prompt #015, the next dealer and the foreign-edition default were open. The [subsequently approved default](DECISIONS.md#approved-foreign-edition-amendment) selects Include foreign editions. The next dealer remains open.

## Historical dealer metadata recommendations

This section captures the earlier proposal. The [approved schema](research/DEALER_METADATA_SCHEMA.md) supersedes these recommendations. The seed directory used one `lastVerifiedDate`, an integration status and a nullable capabilities field. Use distinct records for these purposes:

| Proposed field | Meaning |
| --- | --- |
| `initialDiscoveryDate` | ISO calendar date of the first recorded discovery pass, including access-blocked discovery. |
| `lastBehavioralValidationDate` | Latest date of a documented manual behavior check. Derive it from dated evidence, even when an individual check is inconclusive. Leave null with no behavior evidence. |
| Capability and method evidence | Per method and criterion, record evidence status, date, test ID or report anchor, exact scope and known limitations. Use statuses such as HTML-confirmed, observed, sample-validated, verified, provisional, inconclusive, blocked and unsupported. A dealer-level date cannot establish that every capability was tested. |
| `integrationStatus` and acceptance date | Track adapter implementation and acceptance independently of research. Keep integration unverified until implementation and acceptance evidence supports promotion. If retaining `lastVerifiedDate`, define it as the integration acceptance date or explicitly migrate it to a separately named field. |

For Reece’s, the proposed discovery date would be 2026-11-29 and the latest behavior date 2026-11-30. The replay evidence applies to the native GET method and the unrestricted-grader Action Comics #520 query. Grader-specific fresh replay remains unconfirmed, and the integration acceptance date would be null. Keep public evidence references free of session tokens and private data.

## #050 foundation reconciliation

[Approved contracts](DECISIONS.md#approved-phase-1-foundational-contracts) supersede #049 proposal text on overlap, grader OR and currency. The [v1 currency representation gap](IMPLEMENTATION_DECISIONS.md#currency-representation) has a roster-policy solution for Phase 1. Existing evidence and method acceptance remain unchanged.
