# Activity and local history

Apply [parent guidance](../AGENTS.md). Follow the affected path through the Activity design.

- Trace capture and destinations from [logger integration](../../docs/ARCHITECTURE.md#activity-capture-integration) to [record schemas](../../docs/PERSISTENT_LOGGING_DESIGN.md#canonical-record-schemas) and [diagnostic limits](../../docs/PERSISTENT_LOGGING_DESIGN.md#project-wide-diagnostic-standard).
- For database, storage or recipient changes check [transaction ownership](../../docs/PERSISTENT_LOGGING_DESIGN.md#transactions-and-background-maintenance), [key lifecycle](../../docs/PERSISTENT_LOGGING_DESIGN.md#native-web-crypto-envelope-and-key-lifecycle), [rotation](../../docs/PERSISTENT_LOGGING_DESIGN.md#rotation-and-capacity) and [integrity regressions](../../docs/TESTING.md#081b-1-storage-integrity-and-security-review). Include locked writes and existing vaults.
- For query, panels and workspace follow [history browsing](../../docs/PERSISTENT_LOGGING_DESIGN.md#mobile-first-workspace) and [exports](../../docs/PERSISTENT_LOGGING_DESIGN.md#export-and-clipboard). Check redaction, lock transitions and [workspace acceptance](../../docs/TESTING.md#081d-activity-workspace-and-exports).
