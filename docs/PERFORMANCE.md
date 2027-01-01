# Performance baseline

The [public beta decision](DECISIONS.md#accelerated-phase-1-public-beta) defers extended measurements and physical-device testing to Phase 2. Historical limits and incident evidence remain intact. Keep the bounded reliability round below for beta.

Routine work needs only this document. It keeps the method, targets, release gate, reporting procedure and current exceptions. Open [Performance history](PERFORMANCE_HISTORY.md) only to investigate a named past measurement, checkpoint or incident, and read just the matching section.

## Scope and reproduction

Measured December 8, 2026 (US Central) from `main` at `587edd667096c2fcd457090d198270c2b49fe9b1`, initially clean and matching the locally recorded `origin/main`. Four implemented and accepted dealers were committed. This run added uncommitted test tooling and documentation. Production files matched HEAD. The host was an Apple M3 Mac (Mac15,12, 8 cores, 8 GB RAM), macOS 15.6.1, with headless Chrome 158.0.8127.109. The command-line runtime was VS Code’s Node 24.22.3.

From the repository root, run the benchmark with an installed Chrome and a Node runtime with built-in fetch and WebSocket:

```sh
benchmark_report="$(mktemp)"
node tests/performance.mjs > "$benchmark_report"
printf '%s\n' "$benchmark_report"
```

On macOS with VS Code installed in the standard Applications folder:

```sh
benchmark_report="$(mktemp)"
ELECTRON_RUN_AS_NODE=1 '/Applications/Visual Studio Code.app/Contents/MacOS/Code' tests/performance.mjs > "$benchmark_report"
printf '%s\n' "$benchmark_report"
```

Set `CHROME_BINARY` for a nonstandard Chromium path. An optional integer argument sets startup pairs per profile (default five). The runner serves only known local resources on loopback, starts isolated browser profiles with external host resolution blocked, and emits JSON to stdout and progress to stderr. The fixture scripts never open a dealer destination. The report contains timings, aggregate counts and browser/environment information, without search text, histories or diagnostic event bodies. Run on an otherwise idle machine and retain outputs locally for comparisons. The benchmark uses real browser time. The functional runner uses its existing virtual-time budget and can print wall times with `python3 tests/run_browser.py --timings`.

- **Startup:** Five cold fresh-profile navigations and five warm same-profile repeat navigations per environment. Warm runs get a new document, keep the browser cache and use a query suffix to distinguish navigation. Chrome reported zero metadata transfer bytes for warm samples. DCL and metadata response timing come from Navigation and Resource Timing. Starting the directory request is a proxy for reaching the async module startup step. A test-only mutation observer records readiness and first usable form when the fieldset becomes enabled. LCP and long tasks come from buffered Performance Observers, with a short post-readiness observation period before interaction. Clock starts at navigation and excludes browser launch. Parsing and validation are separately sampled 40 times against a loaded directory text. This isolates CPU cost without instrumenting production `response.json()`.
- **Search:** At 1024×768 and 390×844, plus 390×844 with Chrome’s 4× CPU throttle. Network is unthrottled loopback and DPR is 1. These are responsive Chrome viewports, not physical mobile devices or mobile Safari. Each workload gets five warmup searches and 40 measured synchronous samples. The stage probe uses real normalization with FormData, the production planner and instrumented calls to the four real adapters, standalone disclosure lookups, and the real renderer on a detached container. The actual form submission measures from `requestSubmit()` through synchronous rendering and focus, with the live result container. A separate 10-sample probe waits two animation-frame callbacks, indicating a rendering opportunity without measuring presentation or input-device latency. Dispositions run inside adapter timings, and disclosure resolution runs inside render timings, so the stage results overlap and should not be added.
- **Repeated searches:** After warmup, measure the same attached-form query at 0, 100 and 1,000 cumulative submissions. Compare result elements, links, listeners, metadata requests and DevTools heap/DOM counters after an explicit GC for each checkpoint. This distinguishes retained state from temporary allocations under this workload. It does not measure all renderer or device memory. The diagnostic-ceiling probe uses a separate DEBUG logger with an in-memory no-op sink for 1,000 searches.
- **Scaling:** Synthetic directory records reuse the four implemented adapter workloads in rotation, with test-only identities. Each count gets 40 planning/rendering runs after five warmups, using the same disclosure-heavy input. The synthetic renderer is detached and excludes layout, paint, downloads and real future dealer differences. It measures generated data and DOM work, with no dealer networking. The 13-dealer combined number is a CPU/DOM proxy for the submission target, not an observed 13-dealer form submission.
- **Reporting:** Milliseconds unless otherwise stated. Percentiles use nearest rank, so the startup p95 with five samples is the observed maximum. Sub-millisecond readings near the timer’s resolution cannot rank tiny stages reliably. Timing outliers or target crossings are warnings to investigate, not functional failures.

## Targets and follow-up

| Provisional target | Result and scope |
| --- | --- |
| Plan a 13-dealer search under 50 ms | Synthetic p95 0.40 ms desktop and 1.80 ms at 4× CPU. Recheck with all 13 real adapters. |
| Submit and render a 13-dealer search under 100 ms | Synthetic planning plus detached rendering p95 0.60 ms desktop and 2.90 ms at 4× CPU. The four-dealer form’s highest throttled frame-opportunity p95 was 34.40 ms. A real attached 13-dealer interaction remains unmeasured. |
| Startup payload under 500 KB uncompressed | 445,990 bytes, leaving 54,010 bytes against 500,000. Watch this budget as evidence grows. |
| Individual main-thread tasks under 50 ms | Startup observer reported zero long tasks in all 30 navigations. The synchronous search timings were below 50 ms individually. Batched stress and benchmark overhead are outside the individual interaction measure. |
| Mobile LCP under 2.5 s | Local simulated mobile cold p95 36 ms unthrottled and 64 ms at 4× CPU. Hosting latency and physical iPhone remain unmeasured. |
| Diagnostic buffer at most 100 events | The DEBUG stress retained exactly 100. |
| No demonstrated sustained unbounded repeated-search growth | Same node and listener counts at 0, 100 and 1,000. Post-GC heap rose approximately 16 KiB, with less growth in the last 900 searches than the first 100. Repeat with longer and varied workloads if the trend changes. |

Keep the targets as written. Apply p95 to routine comparisons, and investigate individual outliers separately. Treat target crossings as warnings during growth and keep timing assertions out of ordinary functional tests. A release-level physical iPhone benchmark should include real hosted cold and warm loads, a representative network and complete submissions. The current local benchmark measures none of those release conditions.

| Opportunity | Evidence and likely benefit | Complexity, architecture and regression risk | Timing |
| --- | --- | --- | --- |
| Separate runtime launch data from research and evaluate generated compact configuration | Metadata is 84.5% of startup and has substantial evidence and inactive-route content. A smaller response could reduce network transfer and parse work. | Medium to high. A generated projection must preserve one authoritative directory, evidence scope, schema validation and repeatable deployment. Risk is omitting required inputs or changing criteria confidence. | Review at Batch 2 or if nearing 500 KB. Require owner approval before changing metadata or build architecture. |
| Keep metadata load and validation once per page | One startup metadata request and zero during repeated submits. Isolated validation p95 at most 0.40 ms. | Already implemented. Moving validation or adding cache state would create stale-data risks. | Preserve current behavior. Recheck when settings or offline support changes the lifecycle. |
| Index dealer IDs or cache reviewed configuration | Synthetic planning p95 1.80 ms at 13, 12.30 ms at 100 under 4× CPU. Repeated directory lookup and method guards are known costs. | Low to medium. Maps or immutable prechecked method records would need invalidation with future editable dealers. Incorrect reuse could weaken fail-closed behavior. | Defer until measured planning or expanded scale justifies it. |
| Index evidence lookups | Existing direct scoped lookups and reviewed comparisons are inexpensive within the adapter timings. A broader index could help if future types require scans. | Medium. Must preserve evidence scope and classifications. | Reassess if profiling shows evidence costs after new dealers land. |
| Reuse result DOM or compact result cards | Four-dealer throttled synchronous submit p95 tops out at 4.30 ms. Node/listener counts were steady, but synthetic 100-dealer results create 150 links. | Medium. Incremental updates risk stale links, focus, clipboard and disclosure state. Compact UI changes need accessibility review. | Defer. Revisit if attached rendering or physical-device review shows a cost. |
| Lazy-load modules or route data | Runtime JS totals 62,594 bytes. Cold readiness p95 tops out at 69.1 ms locally. | Medium. Splitting the module graph may shift delay to first search and complicate offline caching. | Defer until hosted cold-start data isolates an advantage. |
| Targeted regressions for development feedback | Complete measured validation takes just a few seconds. | Low if using existing IDs and fixtures. Filtering can miss shared cross-dealer effects. | Recommend documenting levels now. Defer a test-runner filtering redesign pending evidence and approval. |

## Checkpoints

Record a performance run at the four-dealer baseline, at completion of Batches 2, 3 and 4, at Phase 1 release readiness, and after material architecture changes. Use comparable hardware, browser version, viewport, throttle, workloads and sample counts where practical. Record any changes in conditions and inspect both median and upper tail before attributing changes to code. Include payload sizes, cold and warm startup, synthetic and current-dealer search coverage, repeated-search retention and suite wall times. Log suspected regressions and scope a follow-up before implementing an optimization. Keep physical iPhone performance as a release-level verification requirement. [Release checks](TESTING.md#browser-and-deployment-acceptance-after-implementation)

## Budgets, disposition, and release gates

| Provisional target | #079A outcome |
| --- | --- |
| Startup below 500,000 bytes uncompressed | 239,441 bytes, including 100,972 bytes of runtime metadata. Relative to #075A, startup grew 14,374 bytes and runtime metadata grew 6,538 bytes. Headroom is 260,559 bytes. |
| Planning under 50 ms | Worst current attached-workload planning p95 was 4.2 ms and observed maximum 7.7 ms. Synthetic 13-dealer planning p95 was at most 2.7 ms under 4×. |
| Submit/render under 100 ms | Worst attached submit p95 22.4 ms and max 40.0 ms. Worst two-frame p95 and max 50.2 ms. Synthetic 13-dealer combined p95 was at most 5.6 ms under 4×. |
| Individual main-thread tasks below 50 ms | Zero Long Task entries during startup and isolated interaction probes. The tight 4× batch generated multi-second tasks and per-submit elapsed maxima of 60.8 ms root and 70.9 ms nested. These remain stress outliers outside the normal single-submit measurement. |
| Mobile LCP below 2,500 ms | 4× cold p95 at most 80 ms and max 100 ms on loopback. Hosted and physical iPhone LCP remain unmeasured. |
| Diagnostic ring at most 100 | Exactly 100 after 1,000 DEBUG searches. |
| No sustained unbounded retention | Stable DOM, listener and metadata consumption across 2,000 calls. Modest post-GC heap growth persists with a tapering slope. No proof of unbounded retention in the observed window. |

1. **Retain the browser instability as an open release-check issue.** Compare the exact same full suite under CDP real time and virtual time, with frame-scoped network and lifecycle events collected before the first navigation. This would separate a virtual-time scheduling issue from an app-side pinned-fetch stall. Preserve the current timeout and the original failing output.
2. **Track process readiness separately.** If the pre-document Chrome deadline recurs under pressure, collect process start, DevTools readiness, first loopback request and sanitized browser diagnostics before investigating metadata or adapter code.
3. **Repeat the mixed-query retention and device checks before release.** Use heap snapshots around longer varied searches and resets if the post-GC slope increases. Verify hosted cold/warm startup and representative searches on a physical iPhone. No planner, integrity-path or rendering optimization is justified by the sampled operating budgets.

The improvement in sampled cold tails is not evidence that the historical initialization issue is fixed. This review made no production behavior change and does not grant production readiness.

## Disposition and bounded release gate

Continue monitoring application initialization and retained resources. These experiments do not justify production remediation. The tooling changes address two confirmed diagnostic defects: virtual-budget alignment during commissioning and delayed Long Task delivery. Neither explains the historical incidents.

At release review, run one unchanged standard root/nested pair and one fixed CDP round of eight path/clock/pressure cells on the intended release revision. Record the outcome of every scheduled launch. Preserve the first frame-scoped trace and stop release sign-off if a failure occurs. Do not widen the matrix or tune timeouts to obtain a pass. Use the earliest proven stage to assign follow-up. A pre-document failure belongs to browser launch or harness investigation. A captured real-clock initialization failure with fetch, validation or activation evidence belongs to the corresponding application or browser integration stage. A virtual-only failure with real-time activation under the same conditions merits targeted harness review.

In Phase 2 verify three hosted cold/warm pairs and representative searches on a physical iPhone. Repeat a single paired retention run after material changes to rendering or state lifetimes. If fixed-input DOM/listener counts fail to return or late post-GC heap trends upward over successive checkpoints, collect targeted heap snapshots before approving remediation. No historical cause was closed by #079B.

## #084E reliability reporting

December 14, 2026. The [local wrapper](../tests/run_reliability.py) calls the original browser runner sequentially. The release plan includes the unfiltered standard pair once, then real normal, virtual normal, virtual six workers and real six workers, each root then nested. No focused selection, retries, timeout changes or altered pressure lifetimes. Retain the [bounded release gate](#disposition-and-bounded-release-gate). A summary is not release authorization.

For an authorized combined local run use `python3 tests/run_regression.py full --reliability --verbose`. Where other functional checks have already been coordinated and the entire browser round is outstanding, use `python3 tests/run_reliability.py --run` once instead. Both live entry points reject CI. Do not start either command to regenerate a report.

Each live round uses a new ignored build directory. It records the revision and status, then writes each pair's full merged output and exit code before summarizing. Preserve the original directory locally. A failed pair stops subsequent pairs, returns the child status and prints the raw evidence. Missing, incomplete or inconsistent summaries, mismatched clocks or pressure, absent activation evidence and nonzero skips require review. Review any reported exceptions or network failures in the original logs. No historical log is rewritten.

Use `python3 tests/run_reliability.py --replay build/083d` with an existing local archive, substituting the actual directory. Replay launches no browsers. The original successful #083D archive contained 279,187 bytes across five pair logs. Replay emitted 539 UTF-8 bytes in five lines, a 99.8% reduction in displayed output. The failed #083B archive returned 1 with the original standard log intact. These figures measure presentation only. The same ten scheduled launches and all assertions remain. The [#084D discordance](PERFORMANCE_HISTORY.md#two-unforced-qualitycomix-failures) remains open.

## #085B-1 exception assessment

December 15, 2026. **Historical proposals, subsequently approved for this beta only under [#085C](DECISIONS.md#085c-desktop-beta-authorization).** No threshold, production requirement, prior exception or gate changed. Restrict any owner decision to the [manifested desktop beta](PUBLIC_BETA.md#085c-owner-publication-steps) and expire it on a runtime change or the next release review. Keep every original failure and remeasure at the next applicable checkpoint.

| Decision | Evidence and recommendation |
| --- | --- |
| Root 390 px 4× cold startup | Consider a beta-only exception for the measured 12.7 ms paired p95 against 10 ms. Four of 30 pairs exceeded 10 ms. Median added time was 0.2 ms. Seven other pre-control series passed. Candidate absolute p95 was 46.3 ms. The separate beta comparisons reached 14.0 ms here and 10.9 ms on warm nested desktop. Require hosted cold/warm observation and retain the physical-device gate. |
| Cumulative critical assets | Consider a beta-only exception for 20,518 bytes above pre-integration against the 10,000-byte allowance. This spans unrelated changes. The last release already added 17,585 bytes. This update adds 2,933 and totals 259,959 of 500,000 bytes. Retain the aggregate limit, versioning and integrity checks. Monitor the 10,710-byte extra warm metadata body measured with local gzip. |
| Submit capture | The outstanding standard fixture saved 35 submissions and measured 30 pairs after five warmups. Pre and candidate submit p95 were 3.3 and 5.2 ms. Paired p95 was **2.1 ms against 2 ms**, maximum 2.2 ms, four pairs over. Open and Copy added 0.1 and 0.2 ms. The earlier independent #085B three-arm result was 1.6 ms and #085 recorded 3.4 ms. Keep all observations. Require a fresh explicit beta decision for this miss or remediation. The published 2.4 ms exception does not transfer. |

The [paired evidence](PERFORMANCE_HISTORY.md#085b-paired-comparison) remains the controlled release comparison. The [follow-up](TESTING.md#085b-1-bounded-follow-up) adds one outstanding functional fixture with its embedded timing. It does not replace the series or establish performance acceptance. Any actual user-visible initialization failure, integrity failure, privacy breach, or loss of stored data blocks approval independently.

## #087A local Activity sample

December 17, 2026. The runtime directory grew from 100,972 to 101,031 bytes. Changed JavaScript added 613 bytes in total. Shell size was unchanged, for 672 additional uncompressed bytes across the runtime files. Each eligible URL adds 15 ASCII bytes. No added requests.

The [targeted capture fixture](../tests/activity-capture.mjs) saved 35 submissions. After five warmups the 30 paired samples showed submit p95 of 3.1 ms at the fixture baseline and 5.4 ms with capture. Paired p95 was **2.8 ms** against 2 ms, with four pairs over budget. Open and Copy paired p95 were 0.1 and 0.3 ms. This warning compares against the fixture’s historical baseline and cannot measure attribution alone. Preserve the miss for production qualification under the [#087A-P beta-only exception](DECISIONS.md#087a-p-beta-exception). The #085C exception applies only to that earlier release. No release or pressure round ran.

## Activity submit overhead gate

Use [#095-A applicability and disposition](DECISIONS.md#095-a-frontend-performance-policy) and the [original qualification and review](TEST_EVIDENCE.md#095-a-release-review). Keep qualification separate from functional checks. On unchanged inputs and the same idle host, take the median of five consecutive paired p95s per action and inspect every run. Use unthrottled desktop Chrome only. Physical iPhone and Safari measurements remain required before production. No phone or throttled threshold is set pending measurement.

### 095 incremental recording procedure

The [handler fixture](../tests/activity-capture.mjs) uses two 1024 × 768 frames in one disposable Chrome profile. The runner strips both mount prefixes before reading the same shell, versioned modules, styles and runtime directory. Each mount has its own Activity database and notification channel. Setup finishes before navigation. Both vaults have URL retention on and INFO configured. History and persistent diagnostics are both off at `/comic-finder/` and both on at `/recording/`. Check the app's own writer, drain startup work and dismiss the reader before timing locked writes. Common correlation and disabled-policy handling remain in the control.

Alternate order across five warmup pairs and 30 retained pairs, with 40 ms after each arm. Focus the title and flush layout before Submit. Time `requestSubmit()` through synchronous validation, planning, logging, projection where enabled, queue admission, result rendering, heading focus and scroll request. Time Open through the Reece’s link click including its recording listener and navigation cancellation. Time Copy through the button click and two microtask checkpoints including mocked clipboard success, action recording and status update. Other queued microtasks can run during Copy. Synchronous cloning, serialization and scheduling count where incurred. No wait for encryption, database commits, paint, actual clipboard or dealer navigation. Background work can still affect scheduling. Initialization, equivalence and durable record checks and the separate instrumented profile are outside the intervals.

For each action sort the 30 signed enabled-minus-disabled differences and use rank 29. Keep absolute arm p95s separately. Preserve all samples, raw reports and exit codes. Run once per authorized qualification on an otherwise idle host with unchanged inputs, an empty output directory and `CHROME_BINARY` set:

```sh
mkdir -p build
mkdir build/activity-gate || exit 1
for run in 1 2 3 4 5; do
  node tests/run-activity-storage.mjs "$CHROME_BINARY" --capture >"build/activity-gate/$run.log" 2>&1
  code=$?
  echo "$code" >"build/activity-gate/$run.exit"
  [ "$code" = 0 ] || exit "$code"
done
```

For each action read `handlers.timings` → `pairedDelta` from all five reports, round to 0.1 ms and check both median and maximum. Incomplete evidence cannot qualify. Record all five values and the revision. Do not drop or replace a run.

**Historical December 24 evidence using the earlier comparison.** Revision `e5d0cec`, whose runtime code matches FE-3 at `2891c7c`. Apple M3, headless Chrome, 13 consecutive runs. Paired submit p95 in order: 2.0, 2.0, 1.8, 2.0, 1.8, 2.0, 2.7, 1.7, 1.7, 1.6, 1.6, 1.5, 1.6 ms. The median was 1.8 ms and the maximum 2.7 ms. Every window of five consecutive runs had a median of at most 2.0 ms, and the first four windows sat at exactly 2.0. Open and Copy stayed at 0.1 to 0.2 ms. Baseline submit p95 was 2.6 to 2.9 ms. Four runs reported 2.0 ms, one of them as 2.0000000298 from timer quantization. The gate passes on this evidence with little margin early in the sequence. Later runs were lower on the same code, so system noise exceeds the margin to the budget. One host, one revision, no throttling or physical device.
