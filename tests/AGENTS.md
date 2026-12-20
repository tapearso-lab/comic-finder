# Regression and repository checks

Map [execution levels](../docs/TESTING.md#execution-matrix) to [local and CI orchestration](../docs/TESTING.md#084e-local-and-ci-orchestration). Trace runner changes through selection, offline automation and the [hosted workflow](../.github/workflows/regression.yml). Check both mount paths for browser changes.

For fixtures follow [trace registration](../docs/REGRESSION_TRACEABILITY.md#adding-a-trace) and the affected component contracts. For documentation inputs check suite.mjs, traceability.json and validate_repository.py against [evidence guidance](../docs/AGENTS.md). Keep [release pressure testing](../docs/PERFORMANCE.md#disposition-and-bounded-release-gate) separate.
