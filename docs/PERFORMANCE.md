# Performance baseline

## Scope and reproduction

Measured December 8, 2026 (US Central) from `main` at `84d236eabd905b3f7bc6083b25b7586c77f3a79a`, initially clean and matching the locally recorded `origin/main`. Four implemented and accepted dealers were committed. This run added uncommitted test tooling and documentation. Production files matched HEAD. The host was an Apple M3 Mac (Mac15,12, 8 cores, 8 GB RAM), macOS 15.6.1, with headless Chrome 158.0.8127.109. The command-line runtime was VS Code’s Node 24.22.3.

From the repository root, run the benchmark with an installed Chrome and a Node runtime with built-in fetch and WebSocket:

```sh
benchmark_report="$(mktemp)"
node tests/performance.mjs > "$benchmark_report"
printf '%s\n' "$benchmark_report"
```

On the development Mac:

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

## Runtime assessment

The HTML starts CSS, favicon and the static ES-module graph. The app builds grade and company controls, registers three form listeners, and disables submission until it fetches, parses and shape-validates the single dealer directory. The directory is held for the page lifetime. The app makes no inventory request when generating links. Tests and research files are outside the startup graph.

Each submit reads FormData, normalizes inputs, clears old results and dispatches registered enabled dealers. The coordinator performs a directory linear search per adapter. Each adapter locates its advanced method, rechecks endpoint, bindings and maps, and evaluates applicable evidence before constructing links. These repeatable safety checks are small now. The nested lookup has a theoretical quadratic component as both registry and directory grow. Reece’s reads capability evidence IDs, Dale and High Grade inspect scoped evidence, and QualityComix keeps current criteria incomplete without using unrelated historical results. These paths do not scan or display the complete historical evidence catalogue.

The coordinator validates result shape and safe destinations before rendering. The renderer replaces the prior result subtree, creates a copy listener per link, and resolves operational notes through the shared catalog. No result history is retained. The logger keeps at most 100 allowlisted records in memory at enabled levels and uses no storage or telemetry. Module state, directory objects and current DOM are retained until navigation. Per-search models, detached cards and their listeners are eligible for collection once references are dropped.

## Startup payload

| Runtime resources | Uncompressed bytes |
| --- | ---: |
| HTML | 3,196 |
| CSS | 3,071 |
| Ten JavaScript modules | 62,594 |
| Dealer metadata | 376,871 |
| Favicon | 258 |
| Total | 445,990 |

The module breakdown is app 4,944, criteria 4,975, search 6,483, view 4,087, disclosures 2,225, logger 3,482, Reece’s 8,909, Dale Roberts 9,913, High Grade 10,116 and QualityComix 7,460 bytes. No application feature resource is lazy-loaded. Dealer pages are external navigations initiated by the user. The roughly 1.0 MB of documentation before this record, including about 775 KB of research, and roughly 194 KB of local test and benchmark files are development resources and do not load at startup.

The directory is 84.5% of startup bytes. All 376,871 bytes are fetched cold and parsed. Startup validation reads structure for all 13 records and 46 method headers. At search time only four dealer objects drive the adapters. Compact serialization of the full directory is 236,171 bytes, including 146,237 bytes of evidence objects (about 62% of compact data). Nine unimplemented dealer objects total 153,642 compact bytes, overlapping the evidence total. A static accounting pass retaining all validation headers and the four advanced methods’ launch fields, with a conservative allowance for scoped Dale/High Grade evidence, was about 39,666 compact bytes. This is an approximate field-use count, not a tested payload or a proposed schema. Evidence, inactive route details, narratives and formatting materially increase startup bytes even though parse time is small locally. The existing single source remains authoritative.

## Startup results

| Profile | Cache | Init proxy | DCL | Ready / usable form | Metadata fetch | LCP | Long tasks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop | cold | 22.9 / 31.1 | 23.0 / 31.5 | 27.1 / 52.5 | 2.1 / 5.0 | 48.0 / 64.0 | 0 |
| Desktop | warm | 7.5 / 7.7 | 7.6 / 7.9 | 13.1 / 13.1 | 0.8 / 1.2 | 24.0 / 32.0 | 0 |
| Mobile viewport | cold | 23.1 / 30.6 | 23.2 / 30.8 | 27.3 / 35.3 | 2.9 / 3.8 | 32.0 / 36.0 | 0 |
| Mobile viewport | warm | 7.5 / 8.0 | 7.6 / 8.2 | 13.0 / 14.5 | 0.9 / 1.6 | 16.0 / 24.0 | 0 |
| Mobile viewport, 4× CPU | cold | 54.8 / 57.4 | 54.8 / 57.5 | 65.3 / 69.1 | 1.3 / 2.4 | 60.0 / 64.0 | 0 |
| Mobile viewport, 4× CPU | warm | 16.1 / 18.3 | 16.4 / 18.6 | 26.0 / 28.5 | 0.8 / 0.9 | 28.0 / 36.0 | 0 |

Timing cells use p50 / p95. Isolated directory parse and validation p50 / p95 respectively: Desktop 0.60 / 0.90 and 0.00 / 0.10; Mobile viewport 0.60 / 0.90 and 0.00 / 0.10; Mobile viewport, 4× CPU 1.40 / 1.80 and 0.00 / 0.40. Each startup recorded one app metadata request. The probe reads a second copy after startup for isolated stage samples.

## Four-dealer search results

| Scenario | Links | Desktop submit | Mobile submit | 4× mobile submit | 4× mobile frame proxy |
| --- | --- | --- | --- | --- | --- |
| Title | 4 | 0.40 / 0.60 | 0.40 / 0.60 | 1.60 / 2.20 | 33.20 / 33.60 |
| Title and issue | 4 | 0.40 / 0.50 | 0.40 / 0.50 | 1.50 / 1.90 | 33.40 / 33.80 |
| Exact CGC 9.9 | 4 | 0.40 / 0.50 | 0.40 / 0.50 | 1.70 / 2.10 | 33.30 / 34.10 |
| Raw range | 4 | 0.50 / 0.60 | 0.50 / 0.60 | 2.00 / 2.70 | 33.30 / 34.40 |
| Multiple graders | 7 | 0.80 / 0.90 | 0.80 / 0.90 | 3.10 / 3.60 | 33.70 / 34.30 |
| Title, issue, grade and price | 4 | 0.60 / 0.70 | 0.60 / 0.90 | 2.30 / 3.90 | 33.50 / 34.40 |
| Partial support and disclosures | 6 | 1.00 / 1.00 | 1.00 / 1.10 | 3.90 / 4.30 | 33.20 / 33.80 |
| Unsupported foreign-exclusion only | 0 | 0.20 / 0.30 | 0.20 / 0.20 | 0.70 / 1.10 | 33.10 / 33.70 |

## Search stages for the disclosure-heavy case

| Profile | FormData and normalization | Planner | Disclosure lookup | Detached render | Reece’s adapter | Dale adapter | High Grade adapter | QualityComix adapter |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop | 0.00 / 0.00 | 0.10 / 0.20 | 0.00 / 0.00 | 0.10 / 0.10 | 0.00 / 0.10 | 0.00 / 0.10 | 0.00 / 0.10 | 0.00 / 0.10 |
| Mobile viewport | 0.00 / 0.00 | 0.10 / 0.20 | 0.00 / 0.00 | 0.00 / 0.10 | 0.00 / 0.10 | 0.00 / 0.10 | 0.00 / 0.10 | 0.00 / 0.10 |
| Mobile viewport, 4× CPU | 0.00 / 0.10 | 0.40 / 0.80 | 0.00 / 0.00 | 0.20 / 0.80 | 0.00 / 0.50 | 0.00 / 0.10 | 0.10 / 0.70 | 0.00 / 0.20 |

Adapter timings include criterion dispositions and URL work. Zero at this timer resolution means below a measurable interval. The complete per-scenario stage and frame timings are also in the benchmark JSON.

## Repeated searches and memory

| Profile | Post-GC JS heap KiB (0 → 100 → 1,000) | DOM nodes | JS listeners | First 100 submit | Next 900 submit | DEBUG events retained |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop | 2399.6 → 2410.8 → 2416.1 | 1509 / 1509 / 1509 | 12 / 12 / 12 | 1.10 / 1.60 | 0.90 / 1.30 | 100 |
| Mobile viewport | 2400.5 → 2411.2 → 2416.1 | 1509 / 1509 / 1509 | 12 / 12 / 12 | 1.10 / 1.60 | 1.00 / 1.30 | 100 |
| Mobile viewport, 4× CPU | 2399.6 → 2412.3 → 2416.1 | 1509 / 1509 / 1509 | 12 / 12 / 12 | 4.00 / 5.70 | 3.90 / 4.90 | 100 |

All checkpoints retained 172 result elements, four cards and six Copy buttons. Repeated submissions triggered zero directory requests. The default application logger emitted zero retained events for these successful searches, and the DEBUG workload reached the 100-event ceiling. The small post-GC heap increase across checkpoints is compatible with warm state and allocations becoming retained, with no continuing DOM or listener growth demonstrated. This run does not establish an absence of leaks over longer sessions or on other browsers.

## Synthetic scale

| Synthetic dealers | Links | Desktop plan | Desktop plan + render | Mobile plan + render | 4× mobile plan | 4× mobile plan + render |
| --- | --- | --- | --- | --- | --- | --- |
| 4 | 6 | 0.10 / 0.20 | 0.20 / 0.20 | 0.20 / 0.30 | 0.40 / 0.80 | 0.70 / 1.30 |
| 6 | 8 | 0.10 / 0.20 | 0.20 / 0.40 | 0.20 / 0.40 | 0.60 / 1.10 | 0.80 / 1.40 |
| 11 | 16 | 0.30 / 0.40 | 0.40 / 0.60 | 0.40 / 0.60 | 1.20 / 1.80 | 1.90 / 2.60 |
| 13 | 19 | 0.30 / 0.40 | 0.50 / 0.60 | 0.50 / 0.60 | 1.30 / 1.80 | 2.00 / 2.90 |
| 25 | 37 | 0.60 / 1.00 | 1.00 / 1.70 | 1.00 / 1.70 | 2.60 / 3.20 | 3.80 / 5.30 |
| 50 | 74 | 1.20 / 1.40 | 1.90 / 2.40 | 1.90 / 2.30 | 5.10 / 6.30 | 7.90 / 9.70 |
| 100 | 150 | 2.50 / 3.20 | 3.80 / 5.60 | 3.80 / 5.60 | 9.90 / 12.30 | 15.60 / 20.20 |

Planning and DOM construction increased approximately linearly across this mix, with noisy short samples and some longer tails. The repeated directory scan still has a theoretical quadratic term. No substantial nonlinear cost dominated the measured range. The synthetic results do not predict real-world dealer integrations, network or phone timing.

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

## Functional validation timing

One sequential local pass on the same host with `tests/run_browser.py --timings`. Browser path timings include fresh Chrome profile and process work. Full wall time includes server startup/shutdown, suite registration for traceability and the whitespace check. Timing is a baseline sample, not a budget.

| Step | Wall time |
| --- | ---: |
| Command-line suite | 0.190 s |
| Chrome root | 0.817 s |
| Chrome nested | 0.616 s |
| Both browser paths including server overhead | 2.381 s |
| Metadata, links and historical preservation | 0.512 s |
| Traceability suite registration | 0.096 s |
| Traceability validator | 0.105 s |
| Whitespace | 0.012 s |
| Complete local workflow | 3.295 s |

Use three levels as workload grows. Smoke checks cover local shell/readiness, favicon and one generated result with its Copy action during iterative edits. Targeted checks use named dealer fixtures and shared validation, logging, disclosure and failure-isolation checks related to the change as intermediate feedback. Run the full applicable command-line, root and nested browser, metadata, preservation and traceability workflow before dealer acceptance. The current suite is fast enough to run in full during development as well. No suite filtering or functional test removal was introduced.

## Checkpoints

Record a performance run at the four-dealer baseline, at completion of Batches 2, 3 and 4, at Phase 1 release readiness, and after material architecture changes. Use comparable hardware, browser version, viewport, throttle, workloads and sample counts where practical. Record any changes in conditions and inspect both median and upper tail before attributing changes to code. Include payload sizes, cold and warm startup, synthetic and current-dealer search coverage, repeated-search retention and suite wall times. Log suspected regressions and scope a follow-up before implementing an optimization. Keep physical iPhone performance as a release-level verification requirement. [Release checks](TESTING.md#browser-and-deployment-acceptance-after-implementation)

## #062 Superworld payload checkpoint

The five-dealer startup payload is **453,204 bytes** uncompressed, including a **376,905-byte** dealer directory. This is **7,214 bytes** above the #060A four-dealer baseline, leaving **46,796 bytes** against the provisional 500,000-byte target. The added adapter and registry entry use the existing graph. The benchmark recognizes the fifth adapter for the next checkpoint. No full timing benchmark was required at this individual integration. The next mandatory run is Batch 2 closeout. [Checkpoint methodology](#checkpoints)

At #063 acceptance, the method and dealer acceptance records added **465 bytes** to the directory. It now totals **377,370 bytes**, with **453,669 bytes** in total uncompressed startup assets. That is **7,679 bytes** above the four-dealer baseline and leaves **46,331 bytes** against the 500,000-byte target. The owner approved retaining the architecture. The next full run remains Batch 2 closeout.

## #064 MyComicShop payload checkpoint

The six-adapter startup payload is **463,195 bytes** uncompressed. Dealer data contributes **377,563 bytes** and other required assets contribute **85,632 bytes**. This is **17,205 bytes** above the four-dealer baseline and **9,526 bytes** above the accepted five-dealer checkpoint, leaving **36,805 bytes** against the 500,000-byte provisional budget. The benchmark includes the sixth adapter. The full Batch 2 performance checkpoint remains due at closeout.

At #064A vocabulary completion, uncompressed startup is **464,047 bytes**. Dealer data is **378,794 bytes** and other startup assets total **85,253 bytes**. This adds **852 bytes** since #064 and **18,057 bytes** since the four-dealer baseline, leaving **35,953 bytes** under the provisional target. The saved discovery capture is outside startup. The next full benchmark remains due after Batch 2 acceptance.

## #065 Batch 2 acceptance payload

Acceptance metadata adds **537 bytes** over #064A. Startup is **464,584 bytes** uncompressed, including **379,331 bytes** of dealer data and **85,253 bytes** of other assets. The committed Batch 1 closeout tree at `568e106` totals **435,260 bytes** over the same startup asset set definition. Batch 2 growth is **29,324 bytes**. Current headroom is **35,416 bytes** against 500,000. Run the mandatory full comparison in #065A after the combined MyComicShop commit. Payload composition and repeated work remain potential evaluation topics. Runtime metadata separation, generated configuration, lookup indexing, lazy loading, caching and test-runner changes require their own authorization.

## #065A measured Batch 2 checkpoint

The committed six-dealer checkpoint at `e157b36` is documented in the [Batch 2 performance and architecture review](PERFORMANCE_REVIEW_BATCH_2.md). The payload remains 464,584 bytes. Local desktop and simulated mobile timings support proceeding to ComicConnect under separate authorization. Keep the 500,000-byte investigation threshold and review payload growth during Batch 3. The #060A baseline and all prior checkpoint records remain unchanged.

## #066 ComicConnect payload checkpoint

Seven local adapters total **473,843 bytes** uncompressed. The dealer directory is **380,476 bytes** (80.3%) and other assets total **93,367 bytes**. Startup grew **9,259 bytes** from Batch 2 and **27,853 bytes** from the four-dealer baseline. Headroom is **26,157 bytes**. No production optimization was performed. The proposed #069A interim checkpoint follows ComicLink acceptance, with full review still due at Batch 3 closeout.

#066A startup totals **474,153 bytes** uncompressed, with **380,477 bytes** of dealer metadata and **93,676 bytes** of other assets. This is **310 bytes** above #066 and **9,569 bytes** above Batch 2 closeout, leaving **25,847 bytes** of headroom. The proposed #069A checkpoint, full Batch 3 review and optimization deferral remain unchanged.

## #067A ComicConnect acceptance payload

Startup totals **478,459 bytes** uncompressed, including **383,637 bytes** of dealer metadata and **94,822 bytes** of other startup assets. This adds **4,306 bytes** since #066A (3,160 metadata and 1,146 other) and **13,875 bytes** since Batch 2 closeout. Headroom against 500,000 bytes is **21,541 bytes**. The #069A interim checkpoint after ComicLink acceptance and the full Batch 3 checkpoint remain scheduled. The metadata optimization stays deferred.

## #068 ComicLink local payload checkpoint

Startup totals **487,655 bytes** uncompressed. Dealer metadata is **383,637 bytes** (78.67%), and other startup assets are **104,018 bytes**. Growth is **9,196 bytes** from ComicConnect acceptance, **23,071 bytes** from Batch 2 closeout and **41,665 bytes** from the four-dealer baseline. Headroom is **12,345 bytes** against the provisional 500,000-byte threshold. The change is in startup code. The #069A interim review remains due after ComicLink acceptance. No timing benchmark or optimization was performed.

## #068A ComicLink implementation closeout payload

Uncompressed startup totals **520,004 bytes**, including **414,811 bytes** of dealer metadata (79.77%) and **105,193 bytes** of other assets. Growth is **32,349 bytes** from #068, **41,545 bytes** from ComicConnect acceptance, **55,420 bytes** from Batch 2 closeout and **74,014 bytes** from #060A. The provisional 500,000-byte threshold is exceeded by **20,004 bytes**. Dealer metadata grew 31,174 bytes from #068, primarily from the new owner evidence and the complete native method configuration. Other startup assets grew 1,175 bytes.

The overage is recorded for the scheduled #069A assessment immediately after ComicLink acceptance. Recheck against the same budget before advancing beyond that checkpoint. No timing benchmark or optimization was performed.

## #069 ComicLink owner acceptance payload

Uncompressed startup totals **530,783 bytes**, including **425,590 bytes** of dealer metadata and **105,193 bytes** of other assets. The six scoped replay records and acceptance metadata add **10,779 bytes** from #068A. Startup is **30,783 bytes** above the provisional 500,000-byte budget. #069A remains the immediate engineering checkpoint following the owner's combined ComicLink commit.
