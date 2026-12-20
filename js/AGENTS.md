# Browser and shared JavaScript

- For app, view and search, follow [browser boundaries](../docs/ARCHITECTURE.md#proposed-module-boundaries) and [update consistency](../docs/ARCHITECTURE.md#online-update-consistency). Keep keyboard, focus and mobile behavior covered at both mounts.
- Trace criteria and planner-core through [shared planning](../docs/ARCHITECTURE.md#shared-planning-and-api) and [parity](../docs/TESTING.md#087b-1-planner-parity). Keep DOM, logger and Activity dependencies outside the portable planner. Check [gateway](../gateway/AGENTS.md) callers for shared changes.
- For adapters use the [adapter contract](../docs/ARCHITECTURE.md#proposed-dealer-adapter-contract), [disclosure boundary](../docs/ARCHITECTURE.md#operational-disclosures-and-research-evidence) and [metadata route](../data/AGENTS.md). Trace runtime-directory changes through generation and validation.
- For logger or capture changes follow [runtime diagnostics](../docs/ARCHITECTURE.md#runtime-diagnostics) into [Activity](activity/AGENTS.md).
