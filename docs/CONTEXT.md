# Comic Finder documentation

Start with [agent instructions](../AGENTS.md), the [current milestone](PROJECT_STATUS.md#current-engineering-milestone) and [active handoff](SESSION_HANDOFF.md). Identify the assignment’s initial domains and intended behavior. Use the matrix to select sections within existing documents while migration proceeds. [Documentation governance](DECISIONS.md#documentation-governance) defines the approved policy and efficiency objectives. Use the [reading footprint](DECISIONS.md#reading-footprint) for comparisons.

## Responsibilities and authority

Check applicable [requirements](REQUIREMENTS.md), [architecture](ARCHITECTURE.md), [decisions](DECISIONS.md) and [testing procedures](TESTING.md#engineering-policy) under the [ownership table](../AGENTS.md#documentation-ownership). Keep progress and blockers in the current milestone. Replace the handoff each session after preserving unique evidence. Read only relevant checkpoints in [status history](PROJECT_STATUS_HISTORY.md#checkpoints) or [performance history](PERFORMANCE_HISTORY.md).

[Roadmap](ROADMAP.md) owns phase order and scope. [Implementation plan](IMPLEMENTATION_PLAN.md) owns delivery and recovery procedures. [Readiness](IMPLEMENTATION_READINESS.md) owns prerequisites and qualification gaps. Update these only when their subject changes. Link to progress and evidence instead of refreshing milestone histories or acceptance summaries.

Read scoped instructions along each affected path, including both JavaScript levels for Activity. Follow contract links for affected dependencies across directories.

## Reading and updating matrix

Combine applicable rows and name [testing targets](TESTING.md#execution-matrix). Update the affected authorities above and the records below when their facts change. Refresh required generated outputs and dependent links. Update status for meaningful changes and the handoff every session.

| Assignment | Read relevant sections | Update where affected |
| --- | --- | --- |
| Project-wide | [Roadmap](ROADMAP.md), governance and approved scope | Decisions, agent instructions, index and affected planning authorities |
| Documentation | [Evidence consumers](AGENTS.md), [governance](DECISIONS.md#documentation-governance) | Canonical sections and incoming references |
| Browser runtime | [JavaScript](../js/AGENTS.md), [Phase 1 behavior](REQUIREMENTS.md#approved-phase-1-requirements), [updates](ARCHITECTURE.md#online-update-consistency) | Accessible interaction, [user guidance](../README.md), browser acceptance |
| Activity and diagnostics | [Activity](../js/activity/AGENTS.md), [history requirements](REQUIREMENTS.md#persistent-local-logging-and-search-activity), [runtime diagnostics](ARCHITECTURE.md#runtime-diagnostics) | [Storage and lifecycle](PERSISTENT_LOGGING_DESIGN.md#storage-and-lifecycle), capture, history and export evidence |
| Gateway | [Gateway modules](../gateway/AGENTS.md), [portable boundary](ARCHITECTURE.md#portable-verification-gateway), [coordination](GATEWAY_COORDINATION.md), applicable D decisions and offline fixtures | Wire and state contracts, failure handling and qualification evidence |
| Shared planner | [JavaScript](../js/AGENTS.md), [interface](ARCHITECTURE.md#shared-planning-and-api), browser and gateway callers | Shared contracts, compatibility evidence and consumer references |
| Metadata and dealer integration | [Data](../data/AGENTS.md), [adapters](../js/AGENTS.md), [research](research/README.md), individual report, [directory](../data/dealers.json), [traceability](REGRESSION_TRACEABILITY.md) | Report, capability matrix, metadata, mapping coverage and owner checks |
| Regression and integrity | [Tests](../tests/AGENTS.md), [orchestration](TESTING.md#084e-local-and-ci-orchestration) | Selection, fixture coverage, privacy and preservation checks |
| Cross-component | Each affected row plus producer and consumer contracts | Canonical interface, affected callers’ guidance and integration evidence |
| Release | [Acceptance register](ACCEPTANCE_REGISTER.md), [performance](PERFORMANCE.md), [publication procedure](PUBLIC_BETA.md) and applicable platform gates | Acceptance results, exceptions, release records and [changelog](../CHANGELOG.md) |

## Testing routes

Start with [engineering policy and levels](TESTING.md#engineering-policy). Select [commands](TESTING.md#084e-local-and-ci-orchestration) by [component](TESTING.md#087b-3t-component-targets). For specific work follow [repository checks](TESTING.md#browser-and-repository-checks), [dealer validation](TESTING.md#manual-dealer-validation), [hosted startup](TESTING.md#087c-test-1-hosted-browser-startup), [push verification](TESTING.md#084f-github-desktop-verification) or [release gates](PERFORMANCE.md#disposition-and-bounded-release-gate).

Record new [test and operational outcomes](TEST_EVIDENCE.md) separately. Look up earlier cases by assignment or dealer heading in [Testing](TESTING.md) or via [traceability](REGRESSION_TRACEABILITY.md). Expand for relevant failures and exceptions.

## When to expand

Follow dependencies in both directions whenever data, behavior or failures cross a boundary. Include [security and privacy](REQUIREMENTS.md#security-and-privacy) for trust, persistent data or disclosure changes. For persistence, compatibility and migration, check previous formats, deployed versions and [upgrade tests](TESTING.md#085a-cache-and-persistence). Before operational activation follow [readiness](IMPLEMENTATION_READINESS.md#gateway-readiness), [qualification](TESTING.md#gateway-qualification) and release gates. Obtain separate owner authorization. Trace related defects to original failures, fixes and retained regressions. Resolve conflicting guidance or ambiguity through decisions and evidence. Escalate unresolved scope or approval questions to the owner before dependent work.

Use the [historical handoff](SESSION_HANDOFF_ARCHIVE_ffd0800.md) to locate earlier observations and exceptions. Its reading lists and stopping points describe prior sessions. Preserve evidence when correcting current guidance.
