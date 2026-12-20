# Comic Finder documentation

Start with [agent instructions](../AGENTS.md), the [current milestone](PROJECT_STATUS.md#current-engineering-milestone) and [active handoff](SESSION_HANDOFF.md). Identify the assignment’s initial domains and intended behavior. Use the matrix to select sections within existing documents while migration proceeds. [Documentation governance](DECISIONS.md#documentation-governance) defines the approved policy and efficiency objectives. Use the [reading footprint](DECISIONS.md#reading-footprint) for comparisons.

## Responsibilities and authority

Project governance covers scope, engineering policy and release decisions. [Requirements](REQUIREMENTS.md) owns approved behavior, [architecture](ARCHITECTURE.md) owns technical boundaries and dependency rules, [decisions](DECISIONS.md) records owner choices and [testing](TESTING.md#engineering-policy) owns validation procedures and acceptance evidence. Check the relevant sections of these sources for each assignment. Only the [current milestone](PROJECT_STATUS.md#current-engineering-milestone) tracks active progress and blockers. Replace the handoff each session with checkout, stopping point and next action. Preserve unique evidence in its authority first.

[Roadmap](ROADMAP.md) owns phase order and scope. [Implementation plan](IMPLEMENTATION_PLAN.md) owns delivery and recovery procedures. [Readiness](IMPLEMENTATION_READINESS.md) owns prerequisites and qualification gaps. Update these only when their subject changes. Link to progress and evidence instead of refreshing milestone histories or acceptance summaries.

The frontend owns browser interaction and local data. The portable gateway handles verification and authorization independently of the public beta. Shared components define reusable criteria, planning and metadata contracts. Dealer adapters translate criteria into site-specific searches. The [ownership table](../AGENTS.md#documentation-ownership) distinguishes machine configuration, research evidence and implementation.

## Reading and updating matrix

Combine applicable rows and name [testing targets](TESTING.md#execution-matrix). Update the affected authorities above and the records below when their facts change. Refresh required generated outputs and dependent links. Update status for meaningful changes and the handoff every session.

| Assignment | Read relevant sections | Update where affected |
| --- | --- | --- |
| Project-wide | [Roadmap](ROADMAP.md), governance and approved scope | Decisions, agent instructions, index and affected planning authorities |
| Frontend | [User workflow](../README.md), accessibility, privacy and [Activity design](PERSISTENT_LOGGING_DESIGN.md) for local history | User guidance, storage contracts and browser acceptance |
| Gateway | [Portable boundary](ARCHITECTURE.md#portable-verification-gateway), [coordination](GATEWAY_COORDINATION.md), applicable D decisions and offline fixtures | Wire and state contracts, failure handling and qualification evidence |
| Shared component | Architecture module boundaries, callers and [runtime projection](RUNTIME_METADATA_PROJECTION_DESIGN.md) for metadata | Shared contracts, compatibility evidence and consumer references |
| Dealer integration | [Research](research/README.md), individual report, [directory](../data/dealers.json), [traceability](REGRESSION_TRACEABILITY.md) | Report, capability matrix, metadata, mapping coverage and owner checks |
| Cross-component | Each affected row plus producer and consumer contracts | Canonical interface, affected callers’ guidance and integration evidence |
| Release | [Acceptance register](ACCEPTANCE_REGISTER.md), [performance](PERFORMANCE.md), [publication procedure](PUBLIC_BETA.md) and applicable platform gates | Acceptance results, exceptions, release records and [changelog](../CHANGELOG.md) |

## When to expand

Follow dependencies in both directions whenever data, behavior or failures cross a boundary. Include security and privacy rules for trust or data changes. For compatibility and migration, check previous formats, deployed versions and upgrade tests. Trace related defects to original failures, fixes and retained regressions. Resolve conflicting guidance or ambiguity through decisions and evidence. Escalate unresolved scope or approval questions to the owner before dependent work.

Use the [historical handoff](SESSION_HANDOFF_ARCHIVE_ffd0800.md) to locate earlier observations and exceptions. Its reading lists and stopping points describe prior sessions. Preserve evidence when correcting current guidance.
