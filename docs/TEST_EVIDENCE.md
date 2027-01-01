# Acceptance and operational evidence

For new test, owner acceptance and operational results, add a dated assignment heading here. Identify scope, revision, checks, outcomes, limitations and open gates. Link first failures, recovery and supporting records. Distinguish local, hosted and live evidence. Link the specific heading from affected records.

Keep procedures in [Testing](TESTING.md#engineering-policy). Leave existing evidence and [executable cases](AGENTS.md) at their original anchors. Link specialist records for [dealer observations](research/README.md), [publication and rollback](PUBLIC_BETA.md), [performance](PERFORMANCE.md) and [defects](ACCEPTANCE_REGISTER.md) without copying their narratives.

## 093-B documentation routing

December 31, 2026. Local documentation review against main `549feb8`. [Testing routes](CONTEXT.md#testing-routes) retain existing headings and suite inputs. Editing TESTING.md selects full regression even for prose. Historical migration and selector changes remain deferred. Owner review pending.

[Prescribed reading](DECISIONS.md#reading-footprint) fell from 2,536 to 2,184 common words. The three standard routes add 10,580 Activity, 19,684 gateway or 28,834 combined words unchanged, including mandatory policies. A release checklist review adds 4,674 words for those policies, the full acceptance register, Performance “Disposition and bounded release gate”, Public Beta “Reusable hosted smoke checklist” and Testing #084E orchestration and #084F verification. These samples exclude additional task-specific expansion and do not measure token usage.

Local CLI passed 344 with 26 skips and all 288 local trace cases complete. Repository, whitespace and asset checks passed. Sandbox denied loopback binding before browser execution (exit 1). With loopback permission the Worldwide Comics group passed 16 tests at each mount. No hosted or live qualification.

## 094-B1 High Grade prices

December 31, 2026. Offline changes against `cd588c6`. [HGC-outward-prices](HTTP_BETA_READINESS.md#094-b1-high-grade-price-bounds) reuses unchanged #090-B/C captures and HGC-15–19 observations. The new [grant regression](../tests/grants.test.mjs) first failed decimal eligibility, then passed. Modified reflections and synthetic prices test inclusive boundaries, complete exclusion, partial scope, missing and conflicting evidence. Distinct original prices with identical URLs have distinct bindings. Offline Worker dispatch charged one request and excluded the captured $1,350 listing at $1,349.99.

CLI 345 passed, 26 browser skips, 1,843 parity comparisons. [Trace index](../tests/traceability.json) 289/289 locally complete. Gateway integration 317 passed in 13.51 s including Worker and SQLite. Final binding assertion passed separately. High Grade and verification groups passed 19 per mount. Selection first rejected the new inventory total. Pinned the new case and 371 registrations. Selection and automation passed. Activity capture passed 936 checks. Submit paired p95 was 2.2 ms, a warning against 2 ms in one run. The [release gate](PERFORMANCE.md#activity-submit-overhead-gate) remains separate.

The shared planner and suite select full automatically. Focused checks covered the affected paths without repeating unrelated vault, cryptography or dealer suites. Hosted Regression after owner push remains required. No live qualification or publication. Coordinate planner compatibility and rollback before release.

### Minimum entered price amendment

December 31, 2026. The [USD minimum](REQUIREMENTS.md#price-criteria) supersedes earlier zero and sub-dollar input cases. Both fields cover blank, 0, 0.01, 0.99, 1.00, 1.01 and 99.99. The new test first reproduced acceptance below $1.00. Updated obsolete valid-input fixtures including a MyComicShop zero found on the first CLI rerun. CLI passed 345 with 26 browser skips and 289/289 local traces complete. Both mounts passed 17 each including no fetch or generated links on rejection. Focused #094-B1 gateway checks passed including authorization and outward filtering. Activity workspace passed 87 including historical zero display. Capture fixture input updated for future runs. No additional performance or full run.

## 094-B2 Reece’s price checks

December 31, 2026. Clean main `292a80b` includes #094-B1. GitHub push Regression #40 succeeded. [Qualification limits](HTTP_BETA_READINESS.md#094-b2-reeces-price-evidence) apply. The changed FE-3 test first failed on priced authorization. [Offline grants](../tests/grants.test.mjs) cover one-sided, equal and range bounds, unchanged grants, independently validated blank-price retrieval, contradictory or truncated empties and unavailable priced positives even with synthetic currency text. These are rejection tests, with no evidence of successful per-row price filtering. The Batman #130 raw 4.5 maximum $99.99 fixture is synthetic. A complete explicit empty produced partial coverage and dealer zero with one Worker charge. No observation of current stock.

25 focused Node tests passed including SQLite, High Grade #094-B1, independent outcomes and OP11–17 Miniflare. Sandbox denied loopback before Worker and Chrome execution. With loopback enabled both passed, verification 17 per mount. CLI 345 passed, 26 browser skips, 1,843 parity comparisons and 289/289 local traces complete. Asset, repository and whitespace checks passed. Reused unchanged #087C observations, #088 presentation policy and #40 coverage of unrelated components under T21. Full automatic plan inspected, no comprehensive local run or live activity. Hosted acceptance after owner push and coordinated release gates remain open.

### 094-B2 direct captures and filtering

December 31, 2026 Central, continuing on `292a80b`. Both owner-authorized [direct GETs](research/dealers/reeces-rare-comics.md#094-b2-direct-asking-prices) consumed. Compared all eight normalized articles with saved fixtures. No repeated access. Reconstructed the reflected shell offline. The first new test failed on null price facts. The [grant tests](../tests/grants.test.mjs) now exercise inclusive minimum, maximum, equal and cent-adjacent bounds around each distinct observed price, complete and partial exclusions, competing amounts, wrong provenance, malformed identity, pagination, mixed holders, variants, explicit empties and synthetic Batman #130.

Eight focused Node tests passed plus OP11–17 offline Worker. The Worker retained the Batman explicit zero and counted two Thor potential listings at $50.00–$84.99 with one additional charge and challenge. No live gateway. T21 reuses the prior CLI, traceability and unaffected integration evidence. No comprehensive local run.

**Original failure.** Chrome verification root 16/17 (64 model comparisons, 53 inputs, 0.878 s), nested 17/17 (78 comparisons, 53 inputs, 0.874 s). Runner exited 1. Root Chrome exited 0 with document and module 200, metadata 12, DOM failed, signature unknown. The captured command output truncated the assertion text. Cause and affected assertion unresolved. No application replay in that round. Earlier browser passes do not supersede this failure.

### 094-B2 root verification diagnostic

December 31, 2026 Central. The owner authorized a focused diagnostic under T2, T26 and T27. No full original dump survived in the available logs. The [runner](../tests/run_browser.py) prints the failed DOM to stdout and disposes of the Chrome profile. The original record retains 751 stdout bytes, 1,055 stderr bytes and the summary above. A single deliberate root run on unchanged application and test bytes saved combined output and exit status separately from the original record. `python3 tests/run_browser.py --development verification --mount root --timings` exited 0 in 0.937 s of browser time, 352 filtered, 17 passed, 0 failed, 0 skipped, 78 comparisons and 53 distinct inputs. No failing assertion reproduced. Reused the nested 17/17 above under T21.

**Most consistent explanation, unconfirmed.** In the [selected suite](../tests/suite.mjs), each 087C-FE-1 immediate native links and verification viewport runs 14 model comparisons (initial plan, 11 card cases, priced and PSA plans). Both widths repeat the same inputs. Losing a whole viewport before the initial plan fits the original deficit of 14 with no change in distinct inputs. The 40 mixed-filter parity cases use distinct combinations. The local app helper expects enabled controls within 4,000 virtual ms before entering the viewport callback. [Startup](../js/app.mjs) enables them after [directory loading and validation](../js/search.mjs).

Two isolated loopback controls used the unchanged test shell, helper, original summary text and Chrome dump flags with a deliberately disabled dummy fieldset and loading status. No application or dealer was run. Both Chrome processes exited 0 and emitted the intended failed DOM. The 1024 px test produced 751 bytes, the 390 px test 749. Both showed a loaded, complete document, 160 polls, controls still disabled and “Loading dealer configuration…” at 4,005 and 4,006 virtual ms respectively. These are synthetic snapshots. The size match supports a 1024 px initialization timeout before inventory assertions. It cannot recover the original message, prove the width or establish why startup had not finished. See the [earlier cancellation investigation](TESTING.md#nested-cancellation-investigation) for a possible mechanism only.

Disposition pending owner review. No confirmed defect to correct. No changed assertions, delays or retries. Keep the original failure and the independent diagnostic result. Capture the complete failed DOM and stderr if this recurs at the next authorized gate. Other #094-B2 evidence remains applicable.
