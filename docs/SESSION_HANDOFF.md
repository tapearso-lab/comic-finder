# Session handoff

December 19, 2026 (US Central)

## Most recent working session

**Stop for owner review of #087B-3DOC-B3.** Work began on clean main at accepted B2 `d17bb06c18fe5f18fea9bc98d697ffa87f72e347`. Review the Markdown changes and six new instruction files against that baseline. Include untracked files in the review. No commit, publication or deployment was authorized.

Start with the [current milestone](PROJECT_STATUS.md#current-engineering-milestone) for progress and the [routing matrix](CONTEXT.md#reading-and-updating-matrix) for affected contracts. Read instructions along each target path even if the session started at the repository root. For example, an Activity test change can involve [test infrastructure](../tests/AGENTS.md), [JavaScript](../js/AGENTS.md) and [Activity storage](../js/activity/AGENTS.md). Follow [documentation guidance](AGENTS.md) for evidence changes.

## Next assignment

After acceptance, **#087B-3T** is next. Confirm the owner’s assignment before implementing independent component targets. Read the [execution matrix](TESTING.md#execution-matrix), [testing decisions](DECISIONS.md#project-wide-engineering-and-regression-policy) and [orchestration procedure](TESTING.md#084e-local-and-ci-orchestration). Trace [runner selection](../tests/run_regression.py) into [selection checks](../tests/test_selection.py), [offline automation](../tests/test_automation.py) and [hosted Regression](../.github/workflows/regression.yml).

Check planning from a clean tree and with representative changed paths. The existing fallback widens unknown paths, including scoped instruction files outside docs, to full. TESTING.md is an executable suite input. Preserve first failures, automatic discovery, both browser mounts, comprehensive hosted acceptance and separate operational authorization. Keep pressure testing out of CI.

## Continuity

Testing history extraction and wholesale migration remain deferred. Keep exact evidence blocks and traceability anchors intact. For [reading comparisons](DECISIONS.md#reading-footprint), count applicable scoped files once per sample alongside assignment additions. B3 assumes implementation, tests and documentation for each sample. The combined sample shares those instructions and includes both runtime routes.

For reproducibility, B2 at the baseline above measured 2,753 common words. Its Activity, grants and combined totals were 12,971, 15,191 and 24,321 words respectively. Retain the same named sections when comparing the cost of routing changes across revisions.

The [historical handoff](SESSION_HANDOFF_ARCHIVE_ffd0800.md) preserves earlier evidence and exceptions. Retrieve B2 continuity with `git show d17bb06:docs/SESSION_HANDOFF.md`. Existing release, device and dealer gates still apply.
