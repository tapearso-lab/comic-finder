# Performance baseline

The [public beta decision](DECISIONS.md#accelerated-phase-1-public-beta) defers extended measurements and physical-device testing to Phase 2. Historical limits and incident evidence remain intact. Keep the bounded reliability round below for beta.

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

Acceptance metadata adds **537 bytes** over #064A. Startup is **464,584 bytes** uncompressed, including **379,331 bytes** of dealer data and **85,253 bytes** of other assets. The committed Batch 1 closeout tree at `796f838` totals **435,260 bytes** over the same startup asset set definition. Batch 2 growth is **29,324 bytes**. Current headroom is **35,416 bytes** against 500,000. Run the mandatory full comparison in #065A after the combined MyComicShop commit. Payload composition and repeated work remain potential evaluation topics. Runtime metadata separation, generated configuration, lookup indexing, lazy loading, caching and test-runner changes require their own authorization.

## #065A measured Batch 2 checkpoint

The committed six-dealer checkpoint at `d3b6647` is documented in the [Batch 2 performance and architecture review](PERFORMANCE_REVIEW_BATCH_2.md). The payload remains 464,584 bytes. Local desktop and simulated mobile timings support proceeding to ComicConnect under separate authorization. Keep the 500,000-byte investigation threshold and review payload growth during Batch 3. The #060A baseline and all prior checkpoint records remain unchanged.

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

## #069A interim performance and scalability assessment

### Baseline and recommendation

The December 9, 2026 assessment began with a clean `main` at `807abd079bf31da2d921dc9d2b02babfa2dad4ac`, matching local `origin/main`. The commit is “Implement and accept ComicLink Exchange and Auctions search.” Both methods are available, acceptance passed and production is notReady. The directory has 13 active dealers, eight implemented, accepted and committed, five pending and zero production-ready, with four archives. Batches 1 and 2 are complete. Batch 3 remains open, with Worldwide Comics next in dealer sequence.

Recommend the generated runtime projection under separate #069B authorization. Current payload exceeds the budget, whereas the eight-adapter search path remains comfortably inside the local timing thresholds. Do not move research data into search-time requests or begin optimizing the planner based on these timings. [Proposed generator, freshness and rollback design](RUNTIME_METADATA_PROJECTION_DESIGN.md)

| Checkpoint | Uncompressed startup bytes |
| --- | ---: |
| #060A | 445,990 |
| Batch 2 closeout and #065A | 464,584 |
| ComicConnect acceptance | 478,459 |
| #068 | 487,655 |
| #068A | 520,004 |
| #069 and #069A full baseline | 530,783 |

The 425,590-byte directory is 80.18% of startup. Since #065A the directory grew 46,259 bytes, other assets 19,940 bytes, and total startup 66,199 bytes. Overage is 30,783 bytes. For a sensitivity estimate, another 10–25 KB per remaining integration produces roughly 581–656 KB by Phase 1 completion. The remaining dealers are already represented in the full directory and actual increments depend on adapter size, scope and evidence. This is a range for planning, based on observed integration increments, not a forecast.

### Methodology

Mac15,12, Apple M3, eight cores, 8 GB RAM, macOS 15.6.1 (24G90), headless Chrome 158.0.8127.109 and VS Code Node 24.22.3. Both static paths used loopback, external hostname resolution blocked, no network throttling, DPR 1, desktop 1024×768 and mobile viewport 390×844 at 1× and 4× CPU slowdown. The benchmark reports five cold/warm pairs per profile and path. Each cold run starts a fresh browser profile; warm uses the same tab and origin. Startup clock excludes Chrome launch. The last pair in each profile runs five search warmups, 40 synchronous samples per scenario and ten two-frame measurements. Cells use median / nearest-rank p95 in milliseconds. Startup p95 is the maximum in each five-sample group.

Metadata Resource Timing measures the request. The separate parse and shape-validation samples use a test-only metadata fetch after startup. The metadata request start approximates initialization, and form enablement is readiness. Planner initialization is module evaluation and static registration embedded in this interval; it was not isolated. Search plan, note lookup, detached DOM and attached submit probes overlap. Detached timing excludes layout and paint. Two frames approximate a rendering opportunity. The scale experiment rotates eight real adapters, compared with four at #060A and six at #065A. Local simulation does not establish hosted or physical iPhone timing.

### Startup by browser profile

| Path | Profile | Cache | Init proxy | DCL | Ready | Metadata fetch | LCP | Long tasks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| / | Desktop | cold | 32.40 / 39.10 | 32.50 / 39.40 | 38.80 / 60.70 | 3.90 / 5.60 | 48.00 / 72.00 | 0 |
| / | Desktop | warm | 6.60 / 9.40 | 6.70 / 9.60 | 14.10 / 16.70 | 0.90 / 1.40 | 20.00 / 28.00 | 0 |
| / | Mobile 1× | cold | 25.70 / 32.10 | 25.70 / 32.10 | 29.30 / 37.60 | 3.10 / 4.20 | 36.00 / 36.00 | 0 |
| / | Mobile 1× | warm | 7.60 / 9.30 | 7.80 / 9.50 | 15.40 / 18.00 | 1.10 / 1.30 | 20.00 / 28.00 | 0 |
| / | Mobile 4× | cold | 57.60 / 62.50 | 57.70 / 62.80 | 69.10 / 74.20 | 1.70 / 3.30 | 64.00 / 76.00 | 0 |
| / | Mobile 4× | warm | 16.10 / 17.80 | 17.00 / 18.50 | 29.60 / 32.70 | 0.70 / 1.30 | 28.00 / 32.00 | 0 |
| /comic-finder/ | Desktop | cold | 24.30 / 31.20 | 24.40 / 31.30 | 28.60 / 38.50 | 2.60 / 5.80 | 36.00 / 44.00 | 0 |
| /comic-finder/ | Desktop | warm | 6.40 / 9.40 | 6.50 / 9.50 | 12.00 / 17.20 | 1.10 / 1.30 | 20.00 / 20.00 | 0 |
| /comic-finder/ | Mobile 1× | cold | 21.50 / 35.00 | 21.60 / 35.00 | 27.10 / 40.90 | 2.40 / 4.40 | 32.00 / 48.00 | 0 |
| /comic-finder/ | Mobile 1× | warm | 7.20 / 10.10 | 7.30 / 10.30 | 14.90 / 18.60 | 1.00 / 1.50 | 16.00 / 28.00 | 0 |
| /comic-finder/ | Mobile 4× | cold | 58.20 / 62.90 | 59.00 / 63.00 | 69.70 / 73.50 | 1.40 / 2.60 | 60.00 / 64.00 | 0 |
| /comic-finder/ | Mobile 4× | warm | 16.40 / 17.60 | 16.50 / 17.60 | 30.10 / 31.40 | 0.60 / 0.60 | 24.00 / 24.00 | 0 |

Exactly 18 requests including navigation across cold and warm samples, with one directory request per document. Cold directory transfer was 425,890 bytes in Resource Timing, warm transfer was zero. These figures describe loopback Chrome cache behavior.

### Eight-adapter search and stability

| Path | Profile | Parse | Shape validation | Partial plan | Notes lookup | Detached render | Attached submit | Frame proxy | Frame long tasks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| / | Desktop | 0.40 / 0.90 | 0.00 / 0.10 | 0.30 / 0.40 | 0.00 / 0.00 | 0.10 / 0.20 | 2.10 / 2.30 | 33.20 / 33.80 | 0 |
| / | Mobile 1× | 0.60 / 1.10 | 0.00 / 0.10 | 0.30 / 0.40 | 0.00 / 0.00 | 0.10 / 0.20 | 2.20 / 3.10 | 33.30 / 33.90 | 0 |
| / | Mobile 4× | 1.50 / 2.10 | 0.00 / 0.50 | 1.30 / 2.20 | 0.00 / 0.10 | 0.50 / 0.80 | 9.30 / 12.30 | 33.00 / 34.40 | 0 |
| /comic-finder/ | Desktop | 0.60 / 1.10 | 0.00 / 0.10 | 0.30 / 0.40 | 0.00 / 0.00 | 0.10 / 0.20 | 2.10 / 2.20 | 33.20 / 34.00 | 0 |
| /comic-finder/ | Mobile 1× | 0.70 / 1.10 | 0.00 / 0.10 | 0.30 / 0.50 | 0.00 / 0.00 | 0.10 / 0.20 | 2.20 / 2.50 | 33.20 / 34.10 | 0 |
| /comic-finder/ | Mobile 4× | 1.60 / 2.00 | 0.00 / 0.30 | 1.20 / 1.90 | 0.00 / 0.00 | 0.60 / 0.90 | 9.00 / 11.90 | 33.30 / 34.10 | 0 |

| 4× root workload | Cards / links | Dealer notes | Attached submit | Frame proxy |
| --- | --- | --- | --- | --- |
| title | 8 / 9 | 18 | 3.70 / 5.10 | 33.60 / 34.70 |
| issue | 8 / 9 | 17 | 3.70 / 4.40 | 33.30 / 34.00 |
| exact | 8 / 9 | 14 | 3.70 / 4.20 | 33.40 / 34.00 |
| raw | 8 / 9 | 20 | 4.70 / 5.30 | 33.60 / 34.40 |
| companies | 8 / 16 | 54 | 7.40 / 8.80 | 33.30 / 34.50 |
| combined | 8 / 9 | 27 | 5.50 / 6.20 | 33.40 / 34.30 |
| partial | 8 / 13 | 55 | 9.30 / 12.30 | 33.00 / 34.40 |
| unsupported | 8 / 0 | 0 | 1.20 / 1.70 | 33.50 / 34.50 |
| exact100 | 8 / 9 | 14 | 3.50 / 4.00 | 33.30 / 34.60 |
| pair | 8 / 13 | 39 | 5.70 / 6.20 | 33.50 / 34.20 |
| anyCertified | 8 / 5 | 11 | 2.90 / 3.30 | 33.10 / 34.20 |
| rawOnly | 8 / 5 | 6 | 2.10 / 2.60 | 33.40 / 33.70 |

| Path | Profile | Post-GC JS heap KiB at 0/100/1000 | DOM nodes / listeners, 0→1000 | First 100 submit | Next 900 submit | DEBUG retained |
| --- | --- | --- | --- | --- | --- | --- |
| / | Desktop | 2804.9 → 2820.5 → 2830.3 | 1964/19 → 1964/19 | 2.20 / 3.50 | 2.10 / 2.70 | 100 |
| / | Mobile 1× | 2805.2 → 2819.7 → 2829.5 | 1964/19 → 1964/19 | 2.40 / 3.30 | 2.10 / 2.90 | 100 |
| / | Mobile 4× | 2805.5 → 2820.1 → 2827.3 | 1964/19 → 1964/19 | 9.10 / 13.90 | 9.00 / 10.80 | 100 |
| /comic-finder/ | Desktop | 2805.0 → 2819.6 → 2829.5 | 1964/19 → 1964/19 | 2.10 / 3.30 | 2.00 / 2.70 | 100 |
| /comic-finder/ | Mobile 1× | 2805.1 → 2819.6 → 2829.6 | 1964/19 → 1964/19 | 2.30 / 3.20 | 2.10 / 2.80 | 100 |
| /comic-finder/ | Mobile 4× | 2805.2 → 2819.7 → 2825.6 | 1964/19 → 1964/19 | 9.20 / 13.00 | 9.00 / 11.30 | 100 |

Across the repetitions, metadata refetches were zero and current result element counts stayed steady at each checkpoint. Reset left zero result elements and 1,127 browser nodes / 6 listeners after forced GC. Default logging retained zero events for this successful workload. JS heap readings show bounded variation over this run; renderer-wide memory and longer mixed workloads remain unmeasured. Existing functional tests cover failure isolation.

### Synthetic scale

| Synthetic dealers | Links / notes / detached elements | Root plan | Root render | Root combined | Nested combined | Root title / multi-company combined p95 |
| --- | --- | --- | --- | --- | --- | --- |
| 13 | 21 / 88 / 605 | 1.60 / 2.10 | 0.80 / 1.30 | 2.50 / 3.10 | 2.50 / 3.70 | 1.90 / 3.20 |
| 25 | 40 / 168 / 1148 | 3.40 / 3.80 | 1.60 / 2.10 | 5.10 / 6.10 | 5.00 / 5.90 | 3.60 / 5.70 |
| 50 | 80 / 336 / 2295 | 6.70 / 7.40 | 3.00 / 3.40 | 9.60 / 12.00 | 9.70 / 11.70 | 6.70 / 15.80 |
| 100 | 162 / 685 / 4648 | 13.70 / 16.40 | 6.20 / 8.70 | 20.00 / 23.30 | 20.10 / 23.70 | 14.70 / 22.30 |

| Synthetic dealers | Formatted metadata bytes | Projected bytes | Formatted parse p50/p95 | Projected parse p50/p95 |
| --- | --- | --- | --- | --- |
| 8 | 292,122 | 65,948 | 0.38 / 0.95 | 0.13 / 0.29 |
| 13 | 443,123 | 101,586 | 0.55 / 0.72 | 0.18 / 0.19 |
| 25 | 907,998 | 205,023 | 1.09 / 1.27 | 0.38 / 0.40 |
| 50 | 1,832,808 | 414,997 | 2.26 / 2.55 | 0.75 / 1.02 |
| 100 | 3,637,052 | 822,342 | 4.41 / 4.86 | 1.47 / 1.57 |

The realistic eight-adapter application is measured separately. Synthetic search rotates eight actual adapters, including dual-method ComicLink, through new IDs (40 warmed samples). The serialized metadata experiment independently clones the same eight records and measures 120 warmed unthrottled Node parses. The larger payload and detached elements are memory pressure proxies; per-scale retained heap and attached long tasks were not measured. Synthetic combined operation timings bound the measured synchronous work only, and the batch itself runs many operations in one task. The coordinator scans dealer IDs per adapter, so lookup is O(adapters × directory entries) on top of approximately linear adapter and DOM work. At 100 synthetic dealers the comparison term did not dominate. This does not forecast behavior of the five remaining real adapters.

Root 4× cold ready p95 was 74.2 ms, versus 69.1 at #060A and 66.6 at #065A. Disclosure-heavy attached submit p95 was 12.3 ms versus 4.3 and 7.3, with 13 links versus six and nine. At synthetic 100, plan plus detached render p95 was 23.3 ms versus 20.2 and 18.3, with 162 links versus 150 in the earlier samples. Treat these as workload-growth comparisons. Largest measured startup LCP p95 was 76 ms. No startup or attached frame-probe long tasks were observed. The largest displayed 4× synthetic plan p95 was 16.4 ms. Existing budgets remain 50 ms planning, 100 ms rendering, 500,000 bytes, tasks under 50 ms, LCP under 2.5 seconds and no sustained memory growth. The payload budget is the only reported threshold crossing.

### Startup resource inventory

All resources below load at startup. For a future offline shell, cache the same coherent runtime assets. The favicon is visual and optional for search; styles are required for the intended UI. The other listed application assets participate in the shell, initialization or search experience. There is no service worker, web app manifest, remote image, font or lazy-loaded startup module. Research, archived records, captures, fixtures, benchmark files and validation scripts are engineering-only and are absent from the startup request graph.

| Resource | Purpose | Bytes | Needed for planning or launch |
| --- | --- | ---: | --- |
| `index.html` | Form and shell | 3,242 | Yes |
| `styles.css` | Layout and presentation | 3,071 | UI only |
| `favicon.svg` | Browser tab icon | 258 | UI only |
| `data/dealers.json` | Dealer directory, configuration and evidence | 425,590 | Yes |
| `js/app.mjs` | App initialization and form dispatch | 4,944 | Yes |
| `js/criteria.mjs` | Input normalization | 4,975 | Yes |
| `js/disclosures.mjs` | Disclosure catalog | 5,743 | UI only |
| `js/logger.mjs` | Runtime diagnostics | 3,547 | Required import; diagnostics only |
| `js/search.mjs` | Directory validation, registry and planning | 7,035 | Yes |
| `js/view.mjs` | Results and link actions | 4,087 | UI only |
| `js/reeces.mjs` | Dealer adapter | 8,909 | Yes |
| `js/dale-roberts.mjs` | Dealer adapter | 9,913 | Yes |
| `js/high-grade-comics.mjs` | Dealer adapter | 10,116 | Yes |
| `js/qualitycomix.mjs` | Dealer adapter | 7,460 | Yes |
| `js/superworld.mjs` | Dealer adapter | 6,792 | Yes |
| `js/mycomicshop.mjs` | Dealer adapter | 7,923 | Yes |
| `js/comicconnect.mjs` | Dealer adapter | 8,287 | Yes |
| `js/comiclink.mjs` | Dealer adapter | 8,891 | Yes |
| Total | 18 unique resources | 530,783 | |

### Field-level retention and dependency audit

| Source fields | Runtime consumers and compact representation | Engineering use and risk |
| --- | --- | --- |
| Schema, dealer ID/name/enabled/order/homepage | Directory shape validation and registry eligibility. Keep stable identifiers, names, order, enabled flags and safe homepage fields. Future settings need stable IDs. | Import/export and deployment compatibility. Changing IDs can break references and preferences. |
| Currency mode and code, optional currency parameter | Route-specific price eligibility. Keep reviewed currency and serialization data where used. | Research verifies price basis. Removing a currency guard could emit an incorrect filter. |
| Method IDs, kind, status, ordering and adapter IDs | Validation and selection. Both ComicLink native methods remain independently eligible. Keep headers and used adapter IDs. Keep dormant headers in the first projection. | Acceptance and traceability track method identities. Selection changes can silently drop links. |
| Endpoints, bindings, fixed values and purposes, value maps | Adapters validate and serialize exact fields, including intentional blanks and fixed purposes. Preserve for eligible native adapters. Separately keep the runtime registry's HTTPS and host policy. | Form captures, historical fixtures and safety review. Dropping a field can broaden queries or fail configuration guards. |
| Capability objects and evidence IDs | Shape validation requires objects. Reece’s and Dale Roberts read capability evidence-ID lists. Retain those lists and any future actual planner predicates. Other current support/validation labels are audited metadata. | Preserve complete capability classifications in source. Missing lists can alter evidence IDs or observed/applied status. |
| Evidence keys, kind, coverage, state and scope | Dale Roberts, High Grade, MyComicShop, ComicConnect and ComicLink use evidence predicates. ComicLink also reads route, company, title, issue and bounds. Preserve method, applicability, presence, state and consumed scope inputs. Superseded state can disqualify evidence. | Traceability, tests and acceptance use all original records. Removing all evidence or assuming historic records never drive scope would change behavior. |
| Evidence narratives, conditions, source URLs, dates, counts, exact replay URLs, test refs | No direct use by current planning. The six recently accepted ComicLink observations do not expand runtime dispositions. The experiment removes nested generated replay URLs. | Keep authoritative for research, historical regression and audit. Operationally audited text must not be derived from raw research prose. |
| Narrative limitations, labels, triggers and dealer notes | Operational messages use reviewed codes, catalog and adapter trigger logic. Current runtime does not execute metadata limitation records. | Keep source envelopes for audit and future integration. Recheck dependencies when moving a trigger or flag into metadata. |
| Lifecycle, method acceptance and hashes | Shape checker requires objects. Method status gates native launch. Nested dates/revisions do not drive planner. Experiment preserves full lifecycle and method acceptance for compatibility. | Acceptance and audit need complete history. A future projected lifecycle must preserve meaningful states and provenance. |
| Logging, settings and offline | No directory evidence narratives are logged. Current logger uses allowlisted structured facts, settings compatibility depends on stable identities, and offline has no independent metadata fetch path yet. | Engineering needs diagnostics privacy and deployment validation. An offline runtime must cache and validate the same coherent projected directory. |

### Options and payload experiment

| Option | Current uncompressed startup | Runtime / engineering complexity | Equivalence, deployment and offline | Maintenance and scale | Estimated effort |
| --- | ---: | --- | --- | --- | --- |
| A. Full formatted | 530,783 B | Low / low | Existing behavior; one file | Easiest to edit, carries all research growth | None |
| B. Minified complete | 373,667 B | Low / low–medium | Same semantic JSON; deterministic generation and stale checks; coherent cache required | Formatting savings only; narratives and dormant records grow | Half to one day |
| C. Generated projection | 177,934 B | Low / medium | Scoped fields require parity checks, release coupling and future coherent offline cache | Single source, startup growth tracks active runtime needs more closely | Two to four days |
| D. Split or lazy load | Unmeasured; can subtract deferred bytes from C | Medium–high / high | Adds requests, partial failure, first-search work and asynchronous offline dependencies | Reconsider only if an isolated remaining hotspot warrants it | Several days plus offline validation |

Minification saves 157,116 bytes (29.6% of total). Projection saves 352,849 bytes (66.5% of total). #065A measured 323,097 and 134,299 bytes for similar experiments on six adapters. The two-method launch model works with one projection. ComicConnect’s reviewed scoped replay and ComicLink’s advanced certification samples require retained evidence decisions, including structured ComicLink inputs, even though the six current acceptance URLs are research-only. The experiment deliberately keeps all implemented dealer evidence decision shapes and all method headers; it is a conservative first cut.

Temporary Node measurements (400 samples after 50 warmups) isolated projection and serialization at 0.20 / 0.28 ms and JSON parse at 0.52 / 0.66 ms full, 0.41 / 0.55 ms minified, and 0.13 / 0.21 ms projected. Estimate applies to already-loaded in-memory text. Local gzip metadata estimates are 44,659 / 38,123 / 7,301 bytes for full, minified and projected; Brotli estimates are 30,950 / 29,297 / 5,927 bytes. These are local compression estimates for metadata only. The experiment did not measure Pages transfer or deploy generated assets.

### Browser projection experiment

| Path | Profile | Cold ready full | Cold ready projected | Warm ready full | Warm ready projected | Projected cold LCP | Parse full → projected | Plan full → projected | Detached render full → projected | Submit full → projected |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| / | Desktop | 38.80 / 60.70 | 35.80 / 60.00 | 14.10 / 16.70 | 8.30 / 11.60 | 52.00 / 76.00 | 0.40 / 0.90 → 0.10 / 0.20 | 0.30 / 0.40 → 0.30 / 0.40 | 0.10 / 0.20 → 0.10 / 0.20 | 2.10 / 2.30 → 2.20 / 2.70 |
| / | Mobile 1× | 29.30 / 37.60 | 31.10 / 33.40 | 15.40 / 18.00 | 13.00 / 13.20 | 40.00 / 48.00 | 0.60 / 1.10 → 0.30 / 0.50 | 0.30 / 0.40 → 0.30 / 0.40 | 0.10 / 0.20 → 0.10 / 0.20 | 2.20 / 3.10 → 2.20 / 2.60 |
| / | Mobile 4× | 69.10 / 74.20 | 67.40 / 78.30 | 29.60 / 32.70 | 26.30 / 27.00 | 64.00 / 68.00 | 1.50 / 2.10 → 0.50 / 0.90 | 1.30 / 2.20 → 1.20 / 1.50 | 0.50 / 0.80 → 0.50 / 1.10 | 9.30 / 12.30 → 9.30 / 11.10 |
| /comic-finder/ | Desktop | 28.60 / 38.50 | 34.30 / 66.30 | 12.00 / 17.20 | 14.40 / 14.60 | 44.00 / 72.00 | 0.60 / 1.10 → 0.30 / 0.50 | 0.30 / 0.40 → 0.30 / 0.40 | 0.10 / 0.20 → 0.10 / 0.20 | 2.10 / 2.20 → 2.10 / 2.50 |
| /comic-finder/ | Mobile 1× | 27.10 / 40.90 | 24.80 / 32.40 | 14.90 / 18.60 | 14.30 / 15.50 | 32.00 / 36.00 | 0.70 / 1.10 → 0.30 / 0.40 | 0.30 / 0.50 → 0.30 / 0.40 | 0.10 / 0.20 → 0.10 / 0.20 | 2.20 / 2.50 → 2.20 / 2.40 |
| /comic-finder/ | Mobile 4× | 69.70 / 73.50 | 66.80 / 69.10 | 30.10 / 31.40 | 25.20 / 25.90 | 64.00 / 68.00 | 1.60 / 2.00 → 0.50 / 1.00 | 1.20 / 1.90 → 1.20 / 1.70 | 0.60 / 0.90 → 0.60 / 1.00 | 9.00 / 11.90 → 9.00 / 11.20 |

The temporary app measured 177,934 uncompressed startup bytes at both paths, with the same 18-resource startup graph. Its unchanged loader read the projected file at the normal path inside the isolated copy. The experiment used three cold/warm pairs per profile and path, with p95 again the maximum, and the same 40-sample workload probes. Compare timing direction cautiously at these sample sizes. The projection substantially reduces parsing and bytes; interactive search stages chiefly reflect the same adapters and DOM work. The reproducible benefit is lower startup payload, particularly for cold loads outside loopback.

### Equivalence and functional validation

The isolated comparison parsed both forms and deep-compared complete models, including exact URLs, dealer/link order, criterion dispositions, evidence IDs and resolved operational note text. The command-line suite compared **1,191** models across **525** distinct baseline requests plus repetitions and modified configurations. Chrome compared **1,202** models over **526** distinct baseline requests per path. These totals include the 92 historical and current fixture inputs and 600 permanent dealer-grade cases, with the 150 ComicLink method assertions counted separately from the 75 ComicLink grade cases. They also cover title-free and no-link inputs, unsupported and partial company sets, price and edition restrictions, ComicConnect’s ceiling policy and both ComicLink routes and fallback. Malformed method configuration cases were compared. Tests that inject custom registries still exercised shared failure and unsafe-link guards, outside the paired-model count. The full browser suite drove the app using the projected directory, including visible disclosures and Copy URL equality.

No model differences were observed in the paired corpus. Representation changes are limited to omitted non-runtime fields in this experiment. The test runner still loaded authoritative records separately for research and fixture checks. This comparison does not establish behavior of missing or stale generated artifacts, cross-version caches, partial deployment, or a future offline shell. Require release-level browser and physical iPhone testing for those conditions when applicable.

The committed baseline passed 291 command-line tests with 17 skips and 308 Chrome tests per path with zero failures. The isolated projected experiment passed the same suite counts. Baseline browser regressions took 1.008 s at root and 1.125 s nested, with 3.00 s wall time for the two-path workflow. Command-line suite, repository validation and traceability took 0.26, 0.63 and 0.29 s respectively in separate runs. All 294 prior evidence records, four archived dealers and eight dealer acceptances were preserved. The traceability results remained 348 scenarios, 207 referenced tests and 92 fixtures.

## #069B generated runtime directory

The repository began clean on `main` at `51b569cee8a5e7d28e80021f401d2c10853eccae`, matching local `origin/main`. It contains the committed #069A assessment and logging roadmap after ComicLink acceptance at `807abd0`. The eight accepted dealer records and all 294 authoritative evidence records remain unchanged.

### Measured payload

| Checkpoint | Directory bytes | Other startup assets | Total |
| --- | ---: | ---: | ---: |
| #069A authoritative startup | 425,590 | 105,193 | 530,783 |
| #069A temporary projection | 72,741 | 105,193 | 177,934 |
| #069B implemented projection | 72,944 | 106,096 | 179,040 |

The implemented startup saves 351,743 bytes (66.27%) against the full baseline. It is 20,960 bytes below the current-scope 200,000-byte target and 320,960 below the unchanged provisional budget. The 1,106-byte difference from the experiment is the version and fingerprint envelope, shell integrity pin, compatibility/integrity loader and recovery text. Startup no longer fetches the full authoritative directory. No startup asset is lazy-loaded. The app has no manifest, service worker or offline cache.

The same Mac15,12 / Apple M3, 8 GB, macOS 15.6.1 and Chrome 158.0.8127.109 environment as #069A ran both loopback paths with no network shaping, desktop 1024×768 and mobile 390×844 at 1× and 4× CPU. Five cold/warm pairs per path/profile, 40 warmed search samples and ten frame-proxy samples use the same prior methodology. The isolated metadata validation probe now includes the runtime contract; browser integrity runs in the measured fetch/startup path. Timings below are milliseconds. Physical iPhone, hosted startup and offline cache acceptance remain separate.
### Startup and workload measurements

| Path | Profile | Cache | Ready p50/p95 | Directory fetch p50/p95 | LCP p50/p95 |
| --- | --- | --- | --- | --- | --- |
| Root | Desktop | cold | 30.00 / 37.30 | 4.50 / 7.10 | 36.00 / 40.00 |
| Root | Desktop | warm | 13.40 / 14.50 | 0.80 / 1.00 | 20.00 / 28.00 |
| Root | Mobile 1× | cold | 28.40 / 34.10 | 3.40 / 3.50 | 36.00 / 36.00 |
| Root | Mobile 1× | warm | 13.20 / 15.30 | 0.70 / 0.90 | 16.00 / 24.00 |
| Root | Mobile 4× | cold | 70.30 / 110.50 | 0.90 / 2.30 | 64.00 / 92.00 |
| Root | Mobile 4× | warm | 26.10 / 27.60 | 0.50 / 0.50 | 24.00 / 32.00 |
| Nested | Desktop | cold | 28.10 / 38.30 | 1.40 / 4.00 | 36.00 / 48.00 |
| Nested | Desktop | warm | 13.20 / 18.60 | 0.80 / 1.00 | 24.00 / 32.00 |
| Nested | Mobile 1× | cold | 37.30 / 39.20 | 2.00 / 2.80 | 32.00 / 36.00 |
| Nested | Mobile 1× | warm | 12.90 / 14.90 | 0.80 / 0.90 | 16.00 / 20.00 |
| Nested | Mobile 4× | cold | 69.90 / 107.30 | 0.70 / 1.00 | 64.00 / 108.00 |
| Nested | Mobile 4× | warm | 26.90 / 29.40 | 0.50 / 1.50 | 28.00 / 32.00 |

| Path | Profile | Parse p50/p95 | Validate p50/p95 | Partial plan p50/p95 | Detached render p50/p95 | Partial submit p50/p95 | Frame p50/p95 | Partial links | Multi-company submit p50/p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Root | Desktop | 0.30 / 0.40 | 0.00 / 0.10 | 0.30 / 0.50 | 0.10 / 0.20 | 2.10 / 2.90 | 33.20 / 34.00 | 13 | 1.70 / 2.40 |
| Root | Mobile 1× | 0.30 / 0.50 | 0.00 / 0.10 | 0.30 / 0.40 | 0.10 / 0.20 | 2.20 / 2.40 | 33.40 / 34.20 | 13 | 1.70 / 2.30 |
| Root | Mobile 4× | 0.50 / 0.90 | 0.00 / 0.50 | 1.30 / 1.70 | 0.50 / 1.00 | 9.10 / 11.10 | 33.60 / 34.40 | 13 | 7.30 / 8.90 |
| Nested | Desktop | 0.20 / 0.30 | 0.00 / 0.10 | 0.30 / 0.40 | 0.10 / 0.20 | 2.10 / 2.40 | 33.30 / 50.00 | 13 | 1.70 / 2.10 |
| Nested | Mobile 1× | 0.20 / 0.30 | 0.00 / 0.10 | 0.30 / 0.40 | 0.10 / 0.20 | 2.20 / 2.80 | 33.30 / 34.00 | 13 | 1.80 / 2.30 |
| Nested | Mobile 4× | 0.50 / 1.10 | 0.00 / 0.40 | 1.20 / 1.70 | 0.60 / 1.00 | 9.00 / 11.60 | 33.30 / 33.90 | 13 | 7.40 / 8.90 |

| 4× path | #069A cold ready | #069B cold ready | #069A partial submit | #069B partial submit | #069A 100-dealer combined | #069B 100-dealer combined |
| --- | --- | --- | --- | --- | --- | --- |
| Root | 69.10 / 74.20 | 70.30 / 110.50 | 9.30 / 12.30 | 9.10 / 11.10 | 20.00 / 23.30 | 19.90 / 23.00 |
| Nested | 69.70 / 73.50 | 69.90 / 107.30 | 9.00 / 11.90 | 9.00 / 11.60 | 20.10 / 23.70 | 19.80 / 24.20 |

Resource Timing showed 19 cold requests and 18 warm requests including navigation. The warm resource inventory did not repeat the favicon entry. Directory transfer entries were 73,244 bytes cold and zero warm on loopback. No startup or attached frame-probe long tasks were observed. The 4× cold-ready median stayed near 70 ms, but the p95 rose at both paths. With five samples it reflects one high sample per path. The root outlier spent 94.3 ms before the metadata fetch started and 0.9 ms in the fetch. The nested outlier began its fetch at 56.4 ms and spent 1.0 ms fetching, leaving its later delay unisolated. These results support retaining the payload change and rechecking cold tails at the next checkpoint.

### Repeated-search stability

| Path | Profile | Post-GC heap KiB (0→100→1000) | Nodes/listeners (0→100→1000) | First 100 submit | Next 900 submit | DEBUG retained |
| --- | --- | --- | --- | --- | --- | --- |
| Root | Desktop | 1969.5 → 1984.7 → 1996.1 | 1968/19 → 1968/19 → 1968/19 | 2.20 / 3.40 | 2.00 / 2.50 | 100 |
| Root | Mobile 1× | 1970.8 → 1985.9 → 1996.9 | 1968/19 → 1968/19 → 1968/19 | 2.20 / 3.10 | 2.20 / 2.90 | 100 |
| Root | Mobile 4× | 1969.4 → 1984.5 → 1995.5 | 1968/19 → 1968/19 → 1968/19 | 9.10 / 13.60 | 8.90 / 10.90 | 100 |
| Nested | Desktop | 1969.3 → 1984.5 → 1995.9 | 1968/19 → 1968/19 → 1968/19 | 2.10 / 3.10 | 2.10 / 2.70 | 100 |
| Nested | Mobile 1× | 1969.4 → 1984.6 → 1995.7 | 1968/19 → 1968/19 → 1968/19 | 2.20 / 3.30 | 2.10 / 2.70 | 100 |
| Nested | Mobile 4× | 1969.7 → 1984.9 → 1992.1 | 1968/19 → 1968/19 → 1968/19 | 9.10 / 13.40 | 8.90 / 10.90 | 100 |

The 1,000-submission test performed no directory refetches. Result contents were replaced on each submit. The reset stress ended with no result elements. Post-GC heap changes are scoped to the repeated workload and can include warm state.

### Startup inventory

| Resource | Bytes |
| --- | --- |
| `index.html` | 3,345 |
| `styles.css` | 3,071 |
| `favicon.svg` | 258 |
| `data/dealers.runtime.json` | 72,944 |
| `js/app.mjs` | 5,046 |
| `js/runtime-directory.mjs` | 405 |
| `js/criteria.mjs` | 4,975 |
| `js/disclosures.mjs` | 5,743 |
| `js/logger.mjs` | 3,547 |
| `js/search.mjs` | 7,328 |
| `js/view.mjs` | 4,087 |
| `js/reeces.mjs` | 8,909 |
| `js/dale-roberts.mjs` | 9,913 |
| `js/high-grade-comics.mjs` | 10,116 |
| `js/qualitycomix.mjs` | 7,460 |
| `js/superworld.mjs` | 6,792 |
| `js/mycomicshop.mjs` | 7,923 |
| `js/comicconnect.mjs` | 8,287 |
| `js/comiclink.mjs` | 8,891 |
| Total | 179,040 |

### Validation and generator cost

In 100 warmed runs against a temporary checkout-shaped directory, generation including writes measured 2.16 / 2.66 ms and the read-only check measured 1.97 / 2.16 ms (p50/p95). Standalone check wall time including Node launch was 0.04 s. Full command-line regressions took 0.34 s, authoritative validation 0.63 s, and the two-path Chrome workflow 3.74 s including server overhead. Chrome root and nested path times were 1.428 and 1.308 s.

Command line passed 296 with 18 browser-only skips. Chrome passed 312 per path with zero failures. The suite compared 1,199 complete models on the command line and 1,210 per browser path, including 40 additional mixed filter inputs. These counts include repeat requests and are distinct from 600 dealer-grade planning cases and the 150 ComicLink method checks. Tests cover the exact artifact and shell pin, generator determinism, missing and corrupted files, source and generator version differences, malformed source and evidence, contract incompatibility, startup failure and recovery, both mounts and continued no-authoritative-fetch behavior. All 294 evidence records, four archives and eight prior acceptances were preserved.

## #070 Worldwide Comics payload checkpoint

The nine-adapter startup graph adds the Worldwide Comics module and loads only the generated dealer directory. Uncompressed sizes were calculated from the actual startup files in the #069B inventory plus the new module. The authoritative file is listed separately.

| Resource | #070 bytes |
| --- | ---: |
| Authoritative dealer metadata | 427,958 |
| Generated runtime directory | 79,561 |
| Other startup assets | 112,995 |
| Total startup | 192,556 |
| Change from #069B | +13,516 (+7.55%) |
| Headroom against 500,000 bytes | 307,444 |

The nine-adapter suite passed 306 command-line checks with 19 browser-only skips and 323 Chrome checks at each deployment path. It completed 1,307 exact model comparisons on the command line and 1,321 per browser path. Generation and the read-only freshness check passed, including the shell pin and both fingerprints. The existing eight implementations and their acceptance records were preserved. [Runtime checks](TESTING.md#069b-runtime-directory-validation)

At #075A, collect at least 30 startup samples per configuration. Time integrity verification separately, compare against #069A and #069B, and repeat the search stability, payload and scalability assessments. Physical iPhone verification stays with release validation.

## #071 Worldwide Comics acceptance payload

Authoritative metadata is 433,286 bytes (+5,328). The generated runtime directory is 80,864 bytes (+1,303) and other startup assets total 112,995 bytes. Startup totals **193,859 bytes**, an increase of **1,303 bytes (+0.68%)** over #070, leaving **306,141 bytes** under the provisional 500,000-byte budget. Acceptance metadata accounts for the startup growth. #075A still requires at least 30 startup samples per configuration, separate integrity verification timing, comparison with #069A and #069B, and repeat-search stability, payload and scalability measurements. [#070 checkpoint](#070-worldwide-comics-payload-checkpoint)

## #075A browser initialization investigation

Preserve three observed scopes while investigating the two pre-#072 timeouts and any recurrence during #072. #071E timed out initializing the nested-path High Grade Comics check. #071G timed out initializing the root-path ComicConnect Copy URL and research-isolation check. Both passed on unchanged sequential reruns. During #072 the nested-path Heritage Open/Copy check also timed out once. Subsequent sequential runs initialized it with unchanged timeout settings. The causes remain unconfirmed.

Collect at least 30 startup samples per configuration. Record test-server readiness, browser launch and teardown, temporary-profile isolation, runtime metadata request and load, integrity verification timed separately, startup timing variability and resource contention. Instrument the harness and application boundaries separately so a test server, browser lifecycle or iframe timeout can be distinguished from fetch, integrity, parsing and application failures. Compare with #069A and #069B and repeat the payload, search stability and scalability checks. Preserve physical iPhone verification for release.

## #072 Heritage Current Auctions payload checkpoint

The startup graph is the existing pinned projection, shell and modules plus the Heritage adapter. Authoritative metadata totals 433,735 bytes (+449). The runtime directory totals 85,820 bytes (+4,956). Other startup assets total 119,278 bytes (+6,283). Total uncompressed startup is **205,098 bytes** (+11,239, 5.80%), leaving **294,902 bytes** under the provisional 500,000-byte threshold. This is an asset byte count. Timing and the full Batch 3 performance checkpoint remain scheduled for #075A.

## #072B Heritage capability payload checkpoint

Authoritative metadata totals 442,462 bytes (+8,727 from #072), the pinned runtime directory 87,145 bytes (+1,325), and other startup assets 121,261 bytes (+1,983). Total startup is **208,406 bytes** (+3,308, 1.61%), leaving **291,594 bytes** under the provisional 500,000-byte threshold. The three previously recorded initialization observations remain scheduled for #075A. This run had no initialization timeout or new transient failure.

## #073 Heritage scoped acceptance payload checkpoint

Authoritative metadata totals 445,844 bytes (+3,382 from #072B). The pinned runtime directory totals 88,088 bytes (+943) and other startup assets 122,194 bytes (+933). Total uncompressed startup is **210,282 bytes** (+1,876, 0.90%), leaving **289,718 bytes** under the 500,000-byte provisional budget. Both sequential Chrome paths completed without new transient failures. Preserve the three earlier initialization observations for #075A.

## #074 HipComic candidate payload checkpoint

Authoritative metadata totals 448,192 bytes (+2,348 from #073). The generated runtime directory totals 93,327 bytes (+5,239) and other startup assets total 130,692 bytes (+8,498). Startup totals **224,019 bytes** (+13,737, 6.53%), with **275,981 bytes** remaining under the 500,000-byte provisional budget. This is a byte-count checkpoint. The full performance procedure remains #075A after Batch 3 acceptance.

The sequential Chrome test runs completed in 3.942 seconds at root and 1.911 seconds at the nested path, with unchanged timeouts. These are full suite durations. The iframe readiness timeout now reports load completion, document readiness, fieldset state, visible app status/error, and metadata resource status/duration when available. No timeout occurred in #074. Preserve the three previous observations for #075A.

## #075 HipComic scoped acceptance payload checkpoint

Authoritative metadata totals 452,746 bytes (+4,554 from #074). The generated runtime directory totals 94,434 bytes (+1,107), and other startup assets total 130,633 bytes (−59). Startup totals **225,067 bytes** (+1,048, 0.47%), leaving **274,933 bytes** under the provisional 500,000-byte budget. Both Chrome suites completed with unchanged timeout settings and no new initialization observations. This byte count closes acceptance accounting. The full Batch 3 performance assessment and the three earlier initialization observations remain scheduled for #075A.

## #075A Batch 3 performance and initialization review

### Environment and reproduction

Measured December 10, 2026 (US Central) from sanitized `main` at `1c2f394a542723bff248fb667270c6abb99d05d7`, initially clean and matching local `origin/main`. Production code, the shell, generated metadata and authoritative dealer records were held at that revision. The host was an arm64 Mac with macOS 15.6.1, eight logical CPUs and 8 GiB RAM. The runner used the VS Code bundled Node 24.22.3 and installed headless Chrome. All measurements used a local HTTP server with external host resolution blocked.

```sh
benchmark_root="$(mktemp)"
benchmark_nested="$(mktemp)"
node tests/performance.mjs 30 / > "$benchmark_root"
node tests/performance.mjs 30 /comic-finder/ > "$benchmark_nested"
python3 tests/run_browser.py --timings --diagnostics
python3 tests/run_browser.py --timings --diagnostics --pressure-workers 6
```

Use the bundled Node equivalent above if standalone Node with built-in WebSocket is unavailable. Run sequentially and avoid unrelated tasks during startup sampling. The startup matrix uses desktop 1024×768 at 1× CPU, mobile viewport 390×844 at 1×, and the same mobile viewport at 4× CPU slowdown. DPR is 1. Network is unthrottled loopback. Each path/profile has 30 new-browser, new-profile cold loads and 30 new-document warm loads in the same profiles and tabs. The warm query suffix separates the second navigation from the cold document. DevTools connection time is tracked outside document startup. Profiles are removed after each pair. The JSON records aggregate timings, response statuses and failure entries. Failed samples are recorded rather than replaced.

Readiness is measured from navigation until the app enables the form. Resource Timing captures metadata request duration, response finish and transfer size. A benchmark-only wrapper measures the actual asynchronous metadata JSON body and parse operation. A separate in-browser 40-sample probe measures synchronous parsing of held JSON text and runtime validation. A Web Crypto probe measures SHA-256 over the identical metadata bytes and compares the resulting pin against the shell. This last number isolates an integrity-work estimate, including Promise scheduling. Chrome's native fetch/SRI overhead is bundled into metadata loading and is unavailable as a separate measured browser stage. Do not subtract the Web Crypto probe from Resource Timing to estimate it. The observer records LCP and long tasks through at least 180 ms after readiness.

Each search scenario uses five warmups and 40 synchronous samples. The planner uses all 11 accepted adapter implementations against the real 13-record directory. Detached rendering isolates DOM creation. Attached submit includes production form normalization, planning, rendering and focus. Ten two-frame probes per scenario estimate a rendering opportunity. The disclosure-heavy upper workload selects all grading-company choices, wide grades, a price range and foreign-edition exclusion. Synthetic 13, 25, 50 and 100 dealer cases rotate the current real adapters under test-only identities and use 40 iterations per size. They isolate CPU and detached DOM work without estimating how the remaining two actual adapters will behave.

The repeated form probe uses post-GC counters at 0, 100, 1,000 and 2,000 submissions, plus 100 reset-and-submit cycles. This tests retained renderer JavaScript, nodes, listeners and directory requests. It cannot establish total browser RSS or device memory. All timing tables use milliseconds and nearest-rank percentiles.

### Startup results

Chrome was 158.0.8127.109. Metrics are **minimum / median / p95 / maximum**. Each row has 30 successful samples and zero failures. Across the 360 loads there were no observed startup long tasks. Cold and warm both loaded the pinned runtime artifact. Cold metadata transfer was 94,734 bytes including headers, and warm Resource Timing reported zero transferred bytes.

| Path | Profile | Cache | Ready | Metadata request | Actual metadata JSON | LCP |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Root | Desktop | cold | 27.50 / 32.70 / 131.70 / 153.10 | 0.80 / 1.50 / 7.70 / 14.90 | 0.40 / 0.50 / 0.80 / 1.00 | 24.00 / 36.00 / 120.00 / 120.00 |
| Root | Desktop | warm | 9.80 / 11.60 / 14.70 / 15.50 | 0.40 / 0.60 / 0.80 / 0.80 | 0.50 / 0.60 / 0.70 / 0.80 | 12.00 / 16.00 / 28.00 / 36.00 |
| Root | Mobile 1× | cold | 24.30 / 33.90 / 49.10 / 89.70 | 0.80 / 1.30 / 6.30 / 7.80 | 0.40 / 0.50 / 0.80 / 0.90 | 28.00 / 36.00 / 52.00 / 60.00 |
| Root | Mobile 1× | warm | 8.70 / 11.40 / 15.30 / 16.60 | 0.50 / 0.60 / 1.00 / 1.10 | 0.50 / 0.60 / 0.70 / 0.80 | 12.00 / 16.00 / 28.00 / 32.00 |
| Root | Mobile 4× | cold | 68.50 / 75.60 / 90.00 / 102.50 | 0.50 / 0.90 / 3.10 / 7.80 | 1.60 / 2.40 / 3.20 / 3.60 | 52.00 / 64.00 / 84.00 / 92.00 |
| Root | Mobile 4× | warm | 26.20 / 28.20 / 30.30 / 30.30 | 0.30 / 0.50 / 1.20 / 1.20 | 1.20 / 1.60 / 2.10 / 2.20 | 16.00 / 24.00 / 36.00 / 44.00 |
| Nested | Desktop | cold | 20.70 / 31.10 / 128.60 / 190.10 | 0.90 / 1.40 / 8.60 / 10.20 | 0.40 / 0.50 / 0.80 / 1.30 | 28.00 / 32.00 / 100.00 / 212.00 |
| Nested | Desktop | warm | 10.50 / 12.00 / 15.80 / 17.70 | 0.50 / 0.60 / 1.10 / 1.20 | 0.40 / 0.60 / 0.70 / 0.70 | 16.00 / 16.00 / 28.00 / 28.00 |
| Nested | Mobile 1× | cold | 24.60 / 33.90 / 96.40 / 134.30 | 0.90 / 1.40 / 6.40 / 10.20 | 0.40 / 0.50 / 0.80 / 1.80 | 28.00 / 32.00 / 64.00 / 80.00 |
| Nested | Mobile 1× | warm | 10.00 / 11.90 / 16.80 / 17.40 | 0.50 / 0.70 / 1.00 / 1.00 | 0.50 / 0.60 / 0.70 / 0.70 | 12.00 / 16.00 / 40.00 / 44.00 |
| Nested | Mobile 4× | cold | 66.20 / 74.90 / 190.10 / 783.60 | 0.60 / 1.20 / 4.00 / 5.00 | 1.70 / 2.30 / 4.60 / 9.50 | 56.00 / 64.00 / 112.00 / 756.00 |
| Nested | Mobile 4× | warm | 27.30 / 28.80 / 39.40 / 118.40 | 0.30 / 0.50 / 1.10 / 1.20 | 1.10 / 1.80 / 3.30 / 3.30 | 20.00 / 28.00 / 44.00 / 156.00 |

| Path | Profile | Launch through CDP connection | In-memory parse | Contract and record validation | Separate pin check estimate |
| --- | --- | ---: | ---: | ---: | ---: |
| Root | Desktop | 271.30 / 302.24 / 363.33 / 1640.95 | 0.20 / 0.30 / 0.50 / 2.30 | 0.00 / 0.00 / 0.10 / 0.20 | 0.00 / 0.00 / 0.10 / 0.10 |
| Root | Mobile 1× | 283.86 / 298.57 / 384.05 / 386.12 | 0.20 / 0.40 / 0.90 / 1.70 | 0.00 / 0.00 / 0.10 / 0.10 | 0.00 / 0.00 / 0.10 / 0.10 |
| Root | Mobile 4× | 267.72 / 289.28 / 329.06 / 333.96 | 0.10 / 0.70 / 1.20 / 2.30 | 0.00 / 0.00 / 0.10 / 0.70 | 0.00 / 0.10 / 0.60 / 0.80 |
| Nested | Desktop | 281.11 / 294.96 / 349.14 / 729.64 | 0.10 / 0.20 / 0.60 / 2.50 | 0.00 / 0.00 / 0.10 / 0.20 | 0.00 / 0.00 / 0.10 / 0.20 |
| Nested | Mobile 1× | 281.66 / 296.68 / 329.97 / 381.78 | 0.20 / 0.40 / 0.80 / 1.80 | 0.00 / 0.00 / 0.10 / 0.10 | 0.00 / 0.00 / 0.10 / 0.10 |
| Nested | Mobile 4× | 270.00 / 284.52 / 550.79 / 1094.72 | 0.10 / 0.70 / 1.30 / 1.60 | 0.00 / 0.00 / 0.10 / 0.50 | 0.00 / 0.10 / 0.60 / 0.80 |

At 4×, cold-ready medians were 75.6 ms root and 74.9 ms nested, compared with 69.1/69.7 ms at #069A and 70.3/69.9 ms at #069B. The 30-sample p95 was 90.0/190.1 ms, versus 74.2/73.5 ms at #069A and 110.5/107.3 ms at #069B. The earlier five-sample p95s effectively report maxima and are weak tail comparisons. The largest startup outlier was nested at 4×, with CDP connection at 1,094.7 ms, ready at 783.6 ms from navigation, metadata request start at 769.7 ms and transfer in 0.8 ms. The root desktop maximum also spent 149.7 of 153.1 ms before the metadata request. These observed tails localize predominantly to the interval before metadata loading. The measurements cannot apportion that interval among module startup, scheduling and other browser or host activity. Integrity does not show up as a measurable dominant cost in the isolated probe.

### Search work and scaling

The ordinary title case produced 11 cards and 12 links. The disclosure-heavy case produced 11 cards and 24 links. The attached submit includes production results rendering, and the separate planning and detached render timings overlap with it.

| Path | Profile | Title submit | Heavy plan | Heavy detached render | Heavy submit | Heavy two-frame opportunity |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Root | Desktop | 1.00 / 1.10 / 1.50 / 1.80 | 0.40 / 0.50 / 0.60 / 0.70 | 0.10 / 0.30 / 0.30 / 0.50 | 3.70 / 4.10 / 5.20 / 11.70 | 32.90 / 33.30 / 33.80 / 33.80 |
| Root | Mobile 1× | 1.10 / 1.20 / 1.60 / 1.80 | 0.40 / 0.50 / 0.70 / 0.80 | 0.10 / 0.20 / 0.30 / 0.40 | 3.80 / 4.10 / 4.80 / 8.50 | 32.90 / 33.30 / 34.30 / 34.30 |
| Root | Mobile 4× | 4.30 / 4.60 / 5.60 / 7.40 | 1.50 / 2.00 / 2.80 / 3.10 | 0.50 / 1.00 / 1.40 / 1.60 | 15.80 / 17.40 / 19.40 / 36.90 | 32.40 / 33.20 / 33.80 / 33.80 |
| Nested | Desktop | 0.90 / 1.20 / 1.70 / 1.90 | 0.40 / 0.50 / 0.60 / 0.80 | 0.10 / 0.20 / 0.40 / 0.60 | 3.70 / 4.10 / 5.10 / 9.90 | 33.20 / 33.30 / 33.50 / 33.50 |
| Nested | Mobile 1× | 1.00 / 1.20 / 1.60 / 1.80 | 0.40 / 0.50 / 0.70 / 0.80 | 0.10 / 0.20 / 0.30 / 6.80 | 3.90 / 4.20 / 4.80 / 7.10 | 32.80 / 33.00 / 34.20 / 34.20 |
| Nested | Mobile 4× | 4.10 / 5.50 / 9.00 / 10.70 | 1.50 / 2.20 / 3.50 / 5.90 | 0.20 / 0.90 / 1.60 / 2.60 | 15.70 / 17.20 / 20.20 / 32.40 | 32.20 / 33.30 / 34.10 / 34.10 |

The comparably defined partial case grew from 13 links in #069B to 16 in #075A. At 4× its attached p95 was 13.1 ms root and 11.8 ms nested, versus 12.3/11.9 ms in #069A and 11.1/11.6 ms in #069B. Across all six profiles and workloads, the largest observed planning p95 was 3.5 ms, attached submit p95 was 20.2 ms, and two-frame p95 was 39.8 ms. No long tasks appeared in the separate frame probes.

Synthetic figures below use the historical disclosure-heavy partial input. Each cell reports **p95 planning / p95 detached rendering / p95 combined**. Desktop and 4× columns show both mounts individually.

| Synthetic dealers | Links | Root desktop | Nested desktop | Root 4× | Nested 4× |
| --- | ---: | ---: | ---: | ---: | ---: |
| 13 | 18 | 0.60 / 0.30 / 0.80 | 0.50 / 0.30 / 0.80 | 2.20 / 1.30 / 3.40 | 2.40 / 1.40 / 4.20 |
| 25 | 36 | 1.00 / 0.50 / 1.40 | 1.00 / 0.50 / 1.40 | 3.60 / 2.30 / 5.20 | 4.40 / 1.80 / 5.90 |
| 50 | 73 | 1.60 / 0.70 / 2.30 | 2.20 / 0.80 / 3.00 | 8.50 / 3.80 / 11.50 | 7.30 / 3.10 / 10.40 |
| 100 | 145 | 3.80 / 2.00 / 6.20 | 4.00 / 2.30 / 6.20 | 15.50 / 6.10 / 21.60 | 15.50 / 7.10 / 21.40 |

The 100-dealer combined p95 at 4× was 21.6/21.4 ms, versus 23.3/23.7 in #069A and 23.0/24.2 in #069B. The #075A synthetic workload yields 145 links instead of the earlier 162, so this does not establish a planner improvement. Growth through 100 remained modest in this test. The planner still looks up each adapter's dealer in a linear scan and will need remeasurement if scale changes materially. The attached app currently has 11 adapters. The two pending Batch 4 adapters and physical iPhone behavior are outside the attached measurement.

### Repeated search retention

| Path | Profile | Post-GC JS heap at 0 → 100 → 1,000 → 2,000 submissions (KiB) | Highest single submit elapsed in burst (ms) |
| --- | --- | ---: | ---: |
| Root | Desktop | 2226.4 → 2250.6 → 2256.8 → 2262.8 | 8.90 |
| Root | Mobile 1× | 2225.3 → 2249.1 → 2255.8 → 2261.3 | 9.00 |
| Root | Mobile 4× | 2225.2 → 2249.0 → 2254.9 → 2260.2 | 72.40 |
| Nested | Desktop | 2226.5 → 2250.7 → 2256.8 → 2262.8 | 8.50 |
| Nested | Mobile 1× | 2225.2 → 2249.0 → 2255.7 → 2261.2 | 11.20 |
| Nested | Mobile 4× | 2225.4 → 2249.3 → 2255.8 → 2261.2 | 120.20 |

Each checkpoint retained 2,175 DOM nodes, 22 listeners and 470 result descendants in the measured renderer. The burst caused zero metadata refetches. After 100 reset-and-submit cycles the last reset left zero result elements and six listeners. The diagnostic ring retained exactly 100 events across 1,000 DEBUG searches. Post-GC JavaScript rose about 35–36 KiB over 2,000 submissions, with most growth in the first 100 and about 5–6 KiB in the last 1,000. The shrinking slope and stable DOM counts provide no evidence of unbounded result retention within this run. A small continued heap rise remains measurable. Under 4×, the largest individual elapsed calls embedded in a tight burst reached 72.4 ms root and 120.2 ms nested. Elapsed calls can include scheduling or collection delays. The burst intentionally groups calls in a synchronous task and its elapsed peaks are separate from isolated interaction Long Task measurements.

### Initialization stability and controls

The routine and pressure passes each ran both complete Chrome suites sequentially, using fresh temporary profiles and the unchanged iframe readiness, virtual-time and process limits. The server was bound before launch and served the test entry page over HTTP. The first metadata response in the table is the first pinned artifact response seen by the local suite server, including test setup, rather than the start of a specific dealer iframe. The suite also exercises controlled missing, rejected, invalid, incompatible and mixed-integrity metadata, checking that the app shows its reload error and stays disabled, then recovers on a fresh normal load.

| Pass | Mount | Readiness HTTP probe (s) | First Chrome test document (s) | First metadata response (s) | Suite wall time (s) | Tests passed |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Routine | Root | 0.003 | 2.101 | 2.154 | 4.320 | 352 |
| Routine | Nested | 0.001 | 0.558 | 0.611 | 2.104 | 352 |
| Six independent CPU workers | Root | 0.003 | 0.560 | 0.674 | 2.355 | 352 |
| Six independent CPU workers | Nested | 0.002 | 0.586 | 0.618 | 2.227 | 352 |

Each readiness probe returned HTTP 200 and each suite observed one HTTP 200 metadata response. No #074 iframe readiness diagnostic fired. The three historical failures did not reproduce, including in the full targeted code paths. The CPU pressure check is one controlled contrast, with six busy processes on an eight-logical-CPU host. It does not reproduce all load, I/O, contention or browser scheduling conditions. The routine root pass shows a slower pre-document interval even without the workers. The contrast does not identify a causal resource or failure threshold.

There is high confidence the captured slow startup outliers were predominantly pre-fetch. There is low confidence in a specific origin for #071E, #071G or #072 because their evidence did not capture equivalent per-stage diagnostics and none recurred. The controlled invalid-metadata cases show how a runtime rejection differs from a readiness wait. A future timeout should preserve the iframe load/ready state, metadata resource timing/status, visible startup error, server readiness and browser lifecycle data before a diagnosis is made. Do not extend the timeout to make the suite pass.

### Targets and ordered actions

| Provisional target | #075A outcome |
| --- | --- |
| Plan 13 dealers under 50 ms | Synthetic 13 p95 at most 2.4 ms at 4×. Actual 13-record directory with 11 adapters had at most 3.5 ms p95. |
| Submit/render under 100 ms | Actual attached p95 at most 20.2 ms, two-frame p95 at most 39.8 ms. Synthetic 13 plan and detached render p95 at most 4.2 ms. The 13-adapter attached target will be measured after Batch 4. |
| Startup below 500,000 bytes | 225,067 bytes uncompressed, 274,933 bytes available. The runtime asset is 94,434 bytes. The earlier 200,000-byte design comparison applied to eight adapters, and the current 11-adapter payload remains within its governing budget. |
| Individual main-thread tasks below 50 ms | No Long Task entries during startup or isolated two-frame probes. The 4× repeated synchronous stress burst had elapsed outliers above 50 ms. Track those separately from isolated interactions. |
| Mobile LCP below 2,500 ms | Throttled cold p95 up to 112 ms and maximum 756 ms on loopback. Hosted mobile and physical iPhone remain release gates. |
| Diagnostic ring at most 100 | Exactly 100 retained after 1,000 diagnostic searches. |
| No sustained unbounded retention | Stable DOM, listeners and metadata request counts over 2,000 submissions. The modest decreasing-slope heap trend is a follow-up measurement. |

| Priority and severity | Recommendation | Benefit | Effort |
| --- | --- | --- | --- |
| 1 · Moderate diagnostic uncertainty | Keep unchanged timeout settings and preserve the new diagnostics on the first recurrence. Inspect pre-fetch/browser startup first when metadata has not yet started. | High for distinguishing harness delay from application failure | Low |
| 2 · Moderate release verification | Remeasure the real 13-adapter app after Batch 4. Recheck throttled cold tails, burst GC/elapsed spikes and retention with a varied workload, then verify hosted startup and interactions on a physical iPhone at release. | High for target coverage | Medium |
| 3 · Low optimization priority | Leave the planner and integrity path intact. Revisit the adapter-to-dealer lookup only if larger supported workloads approach the planning budget or profiling shows it dominates. | Low at current scale | Low to investigate |

Batch 4 can proceed under separate authorization. The measured application and synthetic proxies have capacity, no regression was observed, and the prior timeout causes remain open diagnostic issues. This review did not begin #076 and does not change release readiness.

## #076 WTC Comics candidate payload checkpoint

Authoritative dealer metadata totals 453,239 bytes (+493 from #075A), the pinned runtime asset 99,158 bytes (+4,724), and other startup assets 137,727 bytes (+7,094). Total uncompressed startup is **236,885 bytes** (+11,818, 5.25%), leaving **263,115 bytes** under the provisional 500,000-byte budget. The benchmark asset allowlist and adapter workloads include WTC for the Batch 4 checkpoint. No full timing benchmark was initiated.

Sequential Chrome with #075A diagnostics passed both paths under unchanged timeouts. Readiness returned HTTP 200 in 0.002 s at root and 0.003 s nested. Each path observed one HTTP 200 metadata response and no initialization failure. Suite wall times were 3.567 s and 2.124 s respectively. These are diagnostic suite timings rather than application startup measurements.

## #076A WTC availability payload checkpoint

Authoritative metadata is 453,506 bytes (+267) and generated runtime metadata is 99,164 bytes (+6 from #076). Total startup is **237,208 bytes** (+323), leaving **262,792 bytes** under the provisional 500,000-byte budget. Both diagnostic Chrome passes completed with unchanged timeouts and no initialization failures.

## #076B WTC grade vocabulary payload checkpoint

Authoritative metadata totals 458,811 bytes (+5,305 from #076A) and runtime metadata totals 100,269 bytes (+1,105). Total startup is **238,738 bytes** (+1,530), leaving **261,262 bytes** under the provisional 500,000-byte budget. Both sequential Chrome suites passed with unchanged timeouts and no initialization failure.

## #077 WTC scoped acceptance payload checkpoint

Authoritative metadata is 462,924 bytes (+4,113 from #076B) and runtime metadata is 101,607 bytes (+1,338). Total startup is **240,076 bytes** (+1,338), leaving **259,924 bytes** under the provisional 500,000-byte budget. Application modules are unchanged in #077.

The first root-path Chrome suite reported one initialization timeout in WTC Open and Copy. The readiness probe and served metadata returned HTTP 200. At timeout the iframe load event had fired, the document was complete, the fieldset remained disabled, and the visible status was still “Loading dealer configuration…”. The diagnostic duration was negative (approximately −9.9 ms), so it cannot serve as an elapsed-time measurement. No application reload error was visible. Nested passed on that run. These observations narrow the failure state but do not establish whether the pending work was in fetch completion, integrity checking, parsing or browser scheduling. Preserve the event with the earlier initialization observations for the Batch 4 checkpoint.

One unchanged sequential confirmation run passed 364 tests on each path, with no repeat of the timeout. Root completed in 2.771 seconds and nested in 2.139 seconds. This is an intermittent observation with its cause still open.

## #078 Batch 4 closeout payload and pending recheck

The twelve-dealer directory is 453,936 bytes of authoritative metadata (−8,988 from #077). The runtime artifact is 100,972 bytes (−635), and startup is **239,441 bytes** (−635), leaving **260,559 bytes** under the provisional 500,000-byte budget. No full performance run or remediation was started.

Preserve the four unresolved observations from #071E (nested High Grade), #071G (root ComicConnect), #072 (nested Heritage) and #077 (root WTC). During #078 the root WTC Open/Copy iframe again completed document loading with the controls disabled and “Loading dealer configuration…” still shown. The timeout diagnostic contained no iframe metadata resource entry. The suite server returned HTTP 200 and 304 for metadata elsewhere in that run. Nested passed, and one unchanged sequential confirmation passed both paths. The recurrence adds evidence without establishing a cause.

The separately authorized post-Batch 4 checkpoint should measure the attached twelve-adapter workload and keep the synthetic 13-dealer comparison. Follow the established cold and warm, root and nested, throttled startup, rendering, payload, memory and stability procedure. Preserve the #075A environment and benchmark comparability where practical, retain unchanged diagnostic timeout settings, and separate iframe, resource and browser lifecycle observations. Physical iPhone verification remains a release gate. [Checkpoint procedure](#checkpoints) · [Prior measured review](#075a-batch-3-performance-and-initialization-review)

## #079A Batch 4 performance and initialization investigation

### Baseline and reproducibility

Started December 10, 2026 (US Central) from clean sanitized `main` at `eb0ab5ede6810e8dc2e51fcd8cfad23ffa6e2b34`, matching local `origin/main`. There are 12 accepted adapters. Production source, metadata, and the pinned shell match HEAD. Comparative results below use the #075A 11-adapter benchmark and its raw local measurements. Both use the same loopback server, 1024×768 desktop and 390×844 mobile viewports, 1× and 4× CPU profiles as applicable, DPR 1, and the bundled Node runtime. Mobile profiles are desktop Chromium emulation. No hosted network or physical-device measurements are included.

Run the six diagnostic groups four times each in the listed order. Each invocation tests root then nested in a new Chrome process and profile. The group sizes are fixed in advance. Capture each invocation’s output and exit status before the next one. Keep the 4,000 ms iframe wait, 10,000 ms Chrome virtual-time budget and existing process timeouts.

```sh
python3 tests/run_browser.py --timings --diagnostics
python3 tests/run_browser.py --timings --diagnostics --instrument-startup
python3 tests/run_browser.py --timings --diagnostics --instrument-startup --pressure-workers 6
python3 tests/run_browser.py --timings --diagnostics --instrument-startup --only-wtc --cold-cache
python3 tests/run_browser.py --timings --diagnostics --instrument-startup --only-wtc --warm-wtc
python3 tests/run_browser.py --timings --diagnostics --instrument-startup --only-wtc --warm-wtc --pressure-workers 6
```

The reference pass serves unchanged application assets. The instrumented server adds stage marks to diagnostic copies of the shell, planner and app modules. It keeps native pinned fetch, `response.json()`, validation and activation order. The shell records navigation and errors, the search module records registry construction and fetch phases, and the app records control defaults, event registration, activation and submitted plan/render milestones. There is no settings-store initialization or search model at startup. The runtime directory is the model assembled at initialization; search planning starts on form submission. Browser exception, unhandled rejection and resource-error markers contain fixed categories, with no error strings or criteria logged.

Each iframe report records load completion, polling count, form activation, and metadata Resource Timing where available. The isolated cold group uses HTTP `no-store` so the suite's initial parity read cannot warm the runtime artifact for the WTC iframe. The warm group first opens a diagnostic app iframe, then the actual WTC test opens a second iframe in the same browser profile. Full-suite groups use normal HTTP cache semantics and naturally precede WTC with earlier app frames. Serve-time marks and forced cache policy change diagnostic conditions, so compare them with the uninstrumented group and do not treat contrasts as reproduction of the exact historical conditions.

After the diagnostic matrix, run the independent real-clock performance passes sequentially with the host idle:

```sh
root_report="$(mktemp)"
nested_report="$(mktemp)"
node tests/performance.mjs 30 / > "$root_report"
node tests/performance.mjs 30 /comic-finder/ > "$nested_report"
```

Use the bundled VS Code Node equivalent in the original reproduction section if needed. Observe 30 cold and 30 warm starts per path/profile. Compare the actual asynchronous JSON operation with in-memory parsing and validation probes. Native SRI is part of the fetch implementation and cannot be directly isolated from the fetch promise. The separate SHA-256 pin check runs on the identical bytes and provides an integrity-cost estimate. Burst instrumentation counts observed Long Tasks overlapping the repeat windows and keeps their durations separate from per-submit elapsed time.

### Initialization matrix results and incident disposition

| Suite and cache mode | Root pass / attempt | Nested pass / attempt | Observed failure |
| --- | ---: | ---: | --- |
| Full reference, normal cache | 3 / 4 | 4 / 4 | Root QualityComix Open/Copy iframe initialization deadline |
| Full instrumented, normal cache | 4 / 4 | 4 / 4 | None |
| Full instrumented, normal cache, six busy CPU workers | 4 / 4 | 3 / 4 | Nested Chrome process deadline before its first test document request |
| Isolated instrumented WTC, HTTP no-store | 4 / 4 | 4 / 4 | None |
| Isolated instrumented WTC, primed app | 4 / 4 | 4 / 4 | None |
| Isolated instrumented WTC, primed app, six busy CPU workers | 4 / 4 | 4 / 4 | None |

Across **48 path launches**, 46 passed, one reached an iframe deadline and one reached the process deadline before loading the suite. The full-suite denominator is 24 launches and 23 completed summaries. WTC ran successfully on all **47 launches that reached its case**, including 23 full and 24 isolated runs. It was not reached in the pressure process timeout. The #077 and #078 WTC root failures were not reproduced in this matrix. The isolated cold group served two HTTP 200 runtime responses per run (suite parity and app). The WTC iframe's transferred metadata was 101,272 bytes including headers. Its virtual activation marks were 39.9–40.1 ms. Warm isolated runs transferred zero bytes in the WTC iframe and activated at 29.9–30.0 ms. These are virtual-clock observations, with real startup timing reported separately.

**First captured iframe failure:** reference repetition 1, root QualityComix Open/Copy. The iframe load event fired and its document was complete. The parent polled 159 times over the existing 4,000 ms virtual deadline. The fieldset stayed disabled, the app still displayed “Loading dealer configuration…”, and the iframe had no metadata Resource Timing entry or visible initialization error. The suite's own metadata response was HTTP 200. This confirms the harness observed a real disabled form state. It does not show whether that iframe had initiated fetch or whether browser scheduling delayed its continuation. The failure on a different dealer's case weakens a WTC-specific explanation.

**First captured process failure:** pressure repetition 2, nested mount. The standalone server readiness probe returned HTTP 200 in 0.001 s. The process hit the unchanged 30-second wall limit with no Chrome test-document or metadata request. This attempt failed before the app was reached, so it does not count as an iframe or application initialization failure. The exact browser launch stall remains unknown.

Successful instrumented WTC traces show the shell, adapter registry, default controls, listener registration and settings synchronization before fetch. The pinned fetch then resolved, native body/JSON completed, runtime contract and directory validation passed, the directory was assigned, and the fieldset enabled before the first planning and render marks. No exception or rejection markers appeared in those successful WTC traces. Negative metadata durations appeared in healthy virtual-clock traces too. Treat them as invalid timing measurements, not failure signatures. The fetch marks bracket pinned fetch, which includes Chromium's native SRI check. Body consumption and parsing are combined in the unchanged `response.json()` path. The separate real-clock cost probes below do not identify a stage in a failed historical frame.

The five historical records remain open: #071E nested High Grade, #071G root ComicConnect Copy URL, #072 nested Heritage Open/Copy, #077 root WTC Open/Copy and #078 root WTC Open/Copy. The first three lack same-frame stage instrumentation. #077 showed a metadata Resource Timing entry with HTTP 200 and a negative duration, while #078 had no metadata entry. Neither established a completed fetch promise or active controls. The #079A iframe failure shares the loading symptom, and the process failure has a separate pre-navigation scope. No diagnostic condition established a specific cause for any of the five.

### Real-clock startup measurements

The test uses Chrome 158.0.8127.109 on the same arm64, eight-logical-CPU, 8 GiB macOS 15.6.1 host as #075A. Startup is the time from navigation until the form enables, excluding process launch. All times are milliseconds. The #075A ready column shows **p50 / p95 / max**. Current measurements show **min / p50 / p95 / max**.

| Path | Profile | Cache | Successful / attempted | #075A ready | #079A ready | #079A metadata fetch | #079A actual JSON | #079A LCP |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Root | Desktop | cold | 30 / 30 | 32.70 / 131.70 / 153.10 | 23.40 / 30.60 / 40.20 / 46.30 | 0.80 / 1.20 / 4.60 / 5.80 | 0.40 / 0.50 / 0.60 / 0.60 | 28.00 / 36.00 / 48.00 / 52.00 |
| Root | Desktop | warm | 30 / 30 | 11.60 / 14.70 / 15.50 | 8.60 / 11.40 / 13.20 / 13.80 | 0.50 / 0.60 / 0.70 / 0.90 | 0.40 / 0.60 / 0.70 / 0.70 | 12.00 / 16.00 / 28.00 / 32.00 |
| Root | Mobile 1× | cold | 30 / 30 | 33.90 / 49.10 / 89.70 | 25.90 / 29.40 / 40.00 / 45.00 | 0.80 / 1.40 / 6.40 / 9.00 | 0.40 / 0.50 / 0.80 / 1.50 | 24.00 / 32.00 / 52.00 / 52.00 |
| Root | Mobile 1× | warm | 30 / 30 | 11.40 / 15.30 / 16.60 | 10.20 / 11.70 / 18.00 / 20.80 | 0.50 / 0.60 / 0.90 / 1.00 | 0.50 / 0.60 / 0.70 / 0.70 | 12.00 / 16.00 / 28.00 / 32.00 |
| Root | Mobile 4× | cold | 30 / 30 | 75.60 / 90.00 / 102.50 | 69.60 / 75.00 / 93.00 / 126.40 | 0.50 / 0.70 / 1.90 / 6.50 | 1.40 / 2.40 / 3.20 / 3.50 | 60.00 / 64.00 / 76.00 / 100.00 |
| Root | Mobile 4× | warm | 30 / 30 | 28.20 / 30.30 / 30.30 | 27.50 / 29.10 / 32.70 / 33.00 | 0.40 / 0.50 / 1.00 / 1.20 | 1.10 / 1.90 / 2.50 / 2.50 | 16.00 / 28.00 / 32.00 / 36.00 |
| Nested | Desktop | cold | 30 / 30 | 31.10 / 128.60 / 190.10 | 23.60 / 30.00 / 47.10 / 60.40 | 0.80 / 1.50 / 5.30 / 5.40 | 0.40 / 0.50 / 1.20 / 1.30 | 28.00 / 36.00 / 52.00 / 56.00 |
| Nested | Desktop | warm | 30 / 30 | 12.00 / 15.80 / 17.70 | 9.50 / 11.80 / 15.20 / 19.90 | 0.50 / 0.70 / 0.90 / 1.10 | 0.50 / 0.60 / 0.80 / 0.80 | 12.00 / 20.00 / 28.00 / 44.00 |
| Nested | Mobile 1× | cold | 30 / 30 | 33.90 / 96.40 / 134.30 | 25.20 / 29.50 / 37.20 / 37.40 | 0.70 / 1.10 / 3.10 / 4.30 | 0.40 / 0.50 / 0.60 / 0.90 | 28.00 / 36.00 / 48.00 / 52.00 |
| Nested | Mobile 1× | warm | 30 / 30 | 11.90 / 16.80 / 17.40 | 10.90 / 12.30 / 15.30 / 15.70 | 0.50 / 0.70 / 0.90 / 1.00 | 0.40 / 0.60 / 0.70 / 0.80 | 12.00 / 16.00 / 24.00 / 24.00 |
| Nested | Mobile 4× | cold | 30 / 30 | 74.90 / 190.10 / 783.60 | 66.20 / 72.30 / 80.10 / 121.80 | 0.60 / 0.80 / 2.40 / 8.40 | 1.60 / 2.20 / 2.80 / 3.60 | 56.00 / 60.00 / 80.00 / 92.00 |
| Nested | Mobile 4× | warm | 30 / 30 | 28.80 / 39.40 / 118.40 | 27.00 / 28.90 / 30.60 / 31.10 | 0.40 / 0.50 / 1.20 / 1.40 | 0.90 / 1.80 / 2.50 / 3.80 | 16.00 / 20.00 / 36.00 / 48.00 |

The next table compares **p50 / p95 / max** for isolated CPU probes, with 40 samples per stage. The native fetch still includes Chromium's integrity path. The pin estimate isolates the SHA-256 calculation and Promise scheduling on the same bytes.

| Path | Profile | #075A parse | #079A parse | #075A pin estimate | #079A pin estimate | #079A validation |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Root | Desktop | 0.30 / 0.50 / 2.30 | 0.30 / 0.70 / 1.40 | 0.00 / 0.10 / 0.10 | 0.00 / 0.10 / 0.10 | 0.00 / 0.10 / 0.10 |
| Root | Mobile 1× | 0.40 / 0.90 / 1.70 | 0.30 / 0.50 / 1.80 | 0.00 / 0.10 / 0.10 | 0.00 / 0.10 / 0.10 | 0.00 / 0.10 / 0.60 |
| Root | Mobile 4× | 0.70 / 1.20 / 2.30 | 0.70 / 1.50 / 1.70 | 0.10 / 0.60 / 0.80 | 0.10 / 0.90 / 1.00 | 0.00 / 0.60 / 0.80 |
| Nested | Desktop | 0.20 / 0.60 / 2.50 | 0.30 / 0.50 / 1.10 | 0.00 / 0.10 / 0.20 | 0.00 / 0.10 / 0.20 | 0.00 / 0.10 / 0.50 |
| Nested | Mobile 1× | 0.40 / 0.80 / 1.80 | 0.40 / 0.70 / 1.40 | 0.00 / 0.10 / 0.10 | 0.00 / 0.10 / 0.10 | 0.00 / 0.10 / 0.10 |
| Nested | Mobile 4× | 0.70 / 1.30 / 1.60 | 0.80 / 1.30 / 1.50 | 0.10 / 0.60 / 0.80 | 0.10 / 0.80 / 0.90 | 0.00 / 0.30 / 0.70 |

### Planning, attached rendering and scale

The three profiles below are shown separately for each mount. The desktop and 4× measurements use the full active directory. Statistics are **p50 / p95 / max**. Heavy refers to the broad supported multi-company, all-grade, priced request with edition exclusion. The attached submit includes form parsing, planning, result rendering and focus. The two-frame probe is a rendering opportunity rather than a measured paint.

| Path | Profile | #075A heavy plan | #079A heavy plan | #079A heavy detached render | #075A heavy attached submit | #079A heavy attached submit | #079A heavy two-frame |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Root | Desktop | 0.50 / 0.60 / 0.70 | 0.70 / 0.80 / 1.10 | 0.20 / 0.30 / 0.30 | 4.10 / 5.20 / 11.70 | 4.30 / 5.50 / 8.80 | 33.30 / 33.70 / 33.70 |
| Root | Mobile 1× | 0.50 / 0.70 / 0.80 | 0.70 / 0.80 / 1.10 | 0.30 / 0.30 / 1.70 | 4.10 / 4.80 / 8.50 | 4.40 / 6.10 / 9.30 | 33.40 / 34.30 / 34.30 |
| Root | Mobile 4× | 2.00 / 2.80 / 3.10 | 2.80 / 3.60 / 7.70 | 1.10 / 1.50 / 1.90 | 17.40 / 19.40 / 36.90 | 18.70 / 22.40 / 40.00 | 33.20 / 34.90 / 34.90 |
| Nested | Desktop | 0.50 / 0.60 / 0.80 | 0.70 / 1.50 / 3.40 | 0.20 / 0.30 / 1.50 | 4.10 / 5.10 / 9.90 | 4.30 / 5.00 / 7.00 | 33.30 / 34.80 / 34.80 |
| Nested | Mobile 1× | 0.50 / 0.70 / 0.80 | 0.60 / 0.90 / 1.60 | 0.20 / 0.40 / 0.60 | 4.20 / 4.80 / 7.10 | 4.40 / 5.20 / 8.60 | 33.30 / 34.80 / 34.80 |
| Nested | Mobile 4× | 2.20 / 3.50 / 5.90 | 2.70 / 4.20 / 5.60 | 1.00 / 1.70 / 1.90 | 17.20 / 20.20 / 32.40 | 18.80 / 21.10 / 32.60 | 33.80 / 34.70 / 34.70 |

Synthetic entries rotate the current adapter mix, so link counts differ from #075A. Planning and detached rendering exclude presentation and do not fetch dealer data. Below are **p50 / p95 / max** combined costs at 4× for the partial search workload.

| Synthetic dealers | #075A root | #079A root | #075A nested | #079A nested | Current links |
| --- | ---: | ---: | ---: | ---: | ---: |
| 13 | 2.40 / 3.40 / 7.70 | 3.00 / 4.20 / 8.30 | 2.40 / 4.20 / 5.80 | 3.00 / 5.60 / 8.00 | 18 |
| 25 | 4.60 / 5.20 / 8.20 | 5.50 / 6.20 / 8.50 | 4.60 / 5.90 / 6.60 | 5.40 / 6.70 / 8.30 | 35 |
| 50 | 9.20 / 11.50 / 19.80 | 10.70 / 12.10 / 15.90 | 9.10 / 10.40 / 11.70 | 10.70 / 13.10 / 17.20 | 70 |
| 100 | 18.40 / 21.60 / 22.70 | 21.80 / 23.30 / 26.70 | 18.60 / 21.40 / 22.10 | 22.00 / 25.50 / 25.70 | 142 |

### Repeated submissions and retained resources

After warmup, the app ran 2,000 repeated submissions at checkpoints 0, 100, 1,000 and 2,000. The heap is DevTools post-GC JavaScript in KiB. Burst submit p95/max below come from the last 1,000-submit interval. Long tasks report the largest observed browser task overlapping the measured burst windows, which intentionally batch multiple submissions without yielding.

| Path | Profile | #075A post-GC heap | #079A post-GC heap | #079A last burst submit p95 / max (ms) | #079A largest burst task (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
| Root | Desktop | 2226.4 → 2250.6 → 2256.8 → 2262.8 | 2294.8 → 2311.5 → 2325.3 → 2334.7 | 3.70 / 13.20 | 3054 |
| Root | Mobile 1× | 2225.3 → 2249.1 → 2255.8 → 2261.3 | 2288.7 → 2319.2 → 2333.5 → 2342.7 | 3.70 / 22.90 | 3137 |
| Root | Mobile 4× | 2225.2 → 2249.0 → 2254.9 → 2260.2 | 2290.5 → 2321.0 → 2335.2 → 2344.3 | 15.60 / 60.80 | 13182 |
| Nested | Desktop | 2226.5 → 2250.7 → 2256.8 → 2262.8 | 2294.6 → 2311.2 → 2325.0 → 2334.5 | 3.60 / 20.70 | 3023 |
| Nested | Mobile 1× | 2225.2 → 2249.0 → 2255.7 → 2261.2 | 2287.7 → 2319.1 → 2333.4 → 2342.8 | 3.80 / 15.90 | 3094 |
| Nested | Mobile 4× | 2225.4 → 2249.3 → 2255.8 → 2261.2 | 2290.3 → 2320.8 → 2334.9 → 2343.4 | 15.80 / 70.90 | 13315 |

All 360 real-clock startup loads completed. Cold metadata transferred 101,272 bytes including headers, and the warm resource entries recorded zero transfers. The slowest current cold load was 126.4 ms, with the request starting 110.1 ms into navigation. At the nested 4× maximum, the metadata request started at 110.7 ms of the 121.8 ms ready time. The earlier #075A 783.6 ms nested outlier did not recur. Current 4× cold-ready medians stayed close to #075A (75.0/72.3 ms versus 75.6/74.9 ms root/nested). Upper tails varied by profile. No startup Long Task entries were observed.

The real directory has 12 records and all 12 adapters participated. The broad supported case now produces 25 links instead of 24. At 4× CPU the partial request grew from 16 to 17 links and attached p95 changed from 13.1/11.8 ms to 14.3/13.9 ms root/nested. At the synthetic 100-dealer scale, the p95 increase tracks increased measured planning time on both mounts. That workload has a different adapter mix and 142 links instead of 145. This identifies a scale cost to track without establishing a production bottleneck.

The repeated-search renderer held 2,252 nodes and 23 listeners at every checkpoint in all profiles. There were zero metadata refetches, and 100 reset/submit cycles left no result elements and six listeners. The isolated DEBUG ring retained 100 records. The warmed heap starts about 62–69 KiB above #075A with one additional supported dealer. Measured growth over 2,000 calls was about 40–55 KiB, versus 35–36 KiB at #075A. The current final 1,000 added about 8–9 KiB and showed a lower per-submit growth rate than the early interval. Stable DOM and metadata resource counts argue against accumulated result nodes, listeners or repeated directory loads. The modest JS heap rise remains unexplained. Reset removes DOM and listeners but does not restore the initial heap, so a longer mixed workload with heap snapshots is the next discriminating check. The large overlapping burst tasks represent synchronous benchmark batches, not normal single submissions.

### Budgets, disposition, and release gates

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

## #079B targeted browser reliability and mixed retention

Started from clean sanitized `main` at `aeaeb9c92568f21e1917fc25857afabd3fa70ebf`, matching local `origin/main`. All 12 accepted dealer records, the pinned shell and production files were held at this revision. This review does not repeat the #079A performance matrix.

### Browser experiment

Run the unchanged full suite through both clocks with the same diagnostic server, application overlays, lifecycle capture, and frame identifiers. Use three fixed repetitions in each of the eight cells (real/virtual × root/nested × zero/six pressure workers), for 24 path launches. Run root then nested sequentially with fresh profiles. In odd repetitions use real/normal, virtual/normal, virtual/pressure, real/pressure. In even repetitions use virtual/pressure, real/pressure, real/normal, virtual/normal. Six single-thread workers on the eight-logical-CPU host supply the pressure condition. Save each run's stdout and exit status before starting the next cell.

```sh
python3 tests/run_browser.py --cdp-clock real --node "$(command -v node)" --instrument-startup --diagnostics --timings
python3 tests/run_browser.py --cdp-clock virtual --node "$(command -v node)" --instrument-startup --diagnostics --timings
```

Repeat with `--pressure-workers 6` for the pressure cells. Use Node with built-in fetch and WebSocket, or the bundled VS Code executable with `ELECTRON_RUN_AS_NODE=1`. The standard regression runner remains the original `--dump-dom` path when no CDP clock is selected. Both CDP modes share the same harness and 4,000 ms iframe deadline, the existing document/process ceilings, and the existing 10,000 ms budget in virtual mode. The CDP virtual clock is paused before navigation and starts its budget on the suite document. Commissioning caught an early budget-consumption defect on the blank tab, which was corrected before the fixed matrix. The commissioning observations are separate from the matrix and from the historical incidents.

The probe connects before navigation and records frame-scoped local document, app module, search module and runtime metadata requests, headers, cache events and completion/failure events. It correlates parent frame keys from the ordinary iframe harness to anonymized CDP frame numbers and records the active test and normalized exception categories. The existing serve-time stage marks show where each instrumented iframe reached fetch, native body/JSON, validation and activation. Network completion alone does not establish that the pinned fetch promise resolved or that controls enabled. Host timestamps are elapsed wall time from Chrome spawn. In-page timestamps from virtual runs are virtual coordinates and are not used as real-clock latency measurements.

### Retention experiment

Run `node tests/performance.mjs --retention /` separately after browser pressure testing. This mode uses one independent fresh Chrome profile per arm with the same loopback server, 1024×768 desktop viewport and unthrottled CPU. It exercises 10,000 mixed submissions per arm using a fixed five-case rotation of title, title-free exact grade, raw, heavy multi-company priced, and partial-coverage searches. The setup warms the same mix. Both arms submit through the attached production form, resetting and entering the next criteria before each search.

The paced arm waits on a 16 ms browser timer before each submission, allowing rendering opportunities between searches. This is synthetic pacing, faster than human use, and does not guarantee presentation. The burst arm runs each 250-submit batch synchronously as one browser call. Both completed arms use identical 250-submit measurement batches. After every 1,000 submissions, force GC and sample retained heap and backing storage, DOM counters, listeners, final result descendants, and directory request counts. Every checkpoint ends on the same partial-coverage case. Per-submit timing measures only `requestSubmit()`. Long Tasks describe the whole browser task including preparation or adjacent work. Timing arrays are accumulated outside the renderer between batches. The shorter #079A run used a single repeated query, so slope comparisons have different workloads.

### Browser results and incident reconciliation

The matched matrix ran on December 10, 2026 (US Central). All 24 launches completed the full suite. Each successful cell ran 364 checks and 1,847 exact model comparisons.

| Clock | CPU pressure | Root passed / attempted | Nested passed / attempted |
| --- | --- | ---: | ---: |
| Real | None | 3 / 3 | 3 / 3 |
| Real | Six workers | 3 / 3 | 3 / 3 |
| Virtual | None | 3 / 3 | 3 / 3 |
| Virtual | Six workers | 3 / 3 | 3 / 3 |

There were zero pre-navigation, initialization or harness failures in the measured matrix. Each WTC case had its own correlated metadata request, response and completion events, followed by fetch resolution, JSON/validation and form activation marks. No uncaught exception was captured. Successful WTC activation marks ranged 8.4–57.8 ms on the real clock and 29.9–30.1 virtual ms on the virtual clock. These are warm suite iframe measurements, with the virtual marks used for ordering only. WTC passed 12/12 per clock. The design establishes comparability of the tested paths. Three repetitions per cell have limited power for rare failures.

During commissioning, the first virtual CDP policy spent its budget on the blank tab before test navigation on both paths. Frame events confirmed the ordering. Pausing the blank tab and applying the unchanged 10,000 ms budget after navigation corrected this confirmed harness defect. It is separate from the seven earlier incidents and excluded from the matrix counts. The standard uninstrumented sequential command also passed both paths. Its first test-document request arrived 16.426 s after root launch and 4.439 s after nested launch. This is a browser-to-document interval. The suites completed in 20.194 and 8.318 s, within the existing process limit.

| Incident | Evidence-based classification | Disposition |
| --- | --- | --- |
| #071E nested High Grade | Iframe readiness deadline. Startup stage unknown. | Unresolved. Case passed in both clocks. |
| #071G root ComicConnect Copy URL | Iframe readiness deadline. Startup stage unknown. | Unresolved. Case passed in both clocks. |
| #072 nested Heritage Open/Copy | Iframe readiness deadline. Startup stage unknown. | Unresolved. Case passed in both clocks. |
| #077 root WTC Open/Copy | Loaded iframe, HTTP 200 resource entry, negative resource duration and disabled controls. Native fetch settlement unknown. | Unresolved. WTC request completion and activation both recorded in all #079B runs. |
| #078 root WTC Open/Copy | Loaded iframe, no frame-local metadata timing entry, disabled controls. Server responses elsewhere in the suite do not identify this iframe. | Unresolved. The same WTC case passed in both clocks. |
| #079A root QualityComix Open/Copy | Document loaded, 159 readiness polls, controls disabled and no frame metadata entry. An iframe load-listener miss does not explain this attempt. | Unresolved. QualityComix passed in all #079B runs. |
| #079A nested under pressure | Process wall deadline before any Chrome request to the test server, despite a successful server readiness probe. | Pre-navigation browser or harness failure. Exact launch mechanism unresolved. No recurrence in the 12 pressured #079B launches. |
| #081A-1 nested ComicLink Open/Copy | Standard Chrome first run at 1,024 px. Iframe loaded, document state complete, 159 polls / 4,000 ms parent time, controls disabled, status “Loading dealer configuration…”. Root passed 364 and nested passed 363 with one failure. | Startup stage and cause unresolved. One unchanged-timeout diagnostic confirmation passed 364 checks at both paths. This later incident is outside the #079B matrix. [First failure and confirmation](TESTING.md#081a-1-batch-crypto-verification) |
| #083B root HipComic Open/Copy | Standard Chrome, 390 px. Frame loaded and document complete, controls disabled at 159 polls and 4,000 ms parent time. Nested passed in the same pair. | Activation stage and cause unresolved. [First failure](TESTING.md#083b-desktop-acceptance) blocked release before CDP. [#083C comparison](TESTING.md#083c-bounded-initialization-comparison) had zero failures in four instrumented launches. Original cause unresolved. The [#083D authorized round](TESTING.md#083d-desktop-beta-acceptance) passed all ten launches. |
| #084C root smoke-ui | Standard development browser process exceeded 30 seconds without stage detail. | Unresolved. A separate successful diagnostic run cannot locate the first failure. |
| #084D QualityComix in two experimental launches | Virtual normal root focused and virtual pressured nested full. Metadata response followed by cancellation, no observed activation. | [Frame evidence](#two-unforced-qualitycomix-failures). Cause and ordering relative to frame removal unresolved. |
| #084H hosted root and nested | Successful Chrome dumps captured a pending suite after document and module responses. No frame-specific timing. | [Hosted lifecycle investigation](TESTING.md#084h-hosted-browser-lifecycle). The capture boundary is understood. Do not assign a cause to the underlying delay or replace the standard release pair. |

### Retention commissioning observation

The original frame-paced trial reported the 8,000-submission checkpoint and then hit the existing 30-second DevTools evaluation deadline before the next checkpoint. The benchmark did not produce a completed results document. That interruption is a tooling observation with no captured evidence of a production hang. On December 11 the retention-only run used smaller batches, timer pacing and durable checkpoint output. Timeout settings were unchanged. The browser comparison matrix was not repeated.

### Mixed workload retention findings

Both completed arms used Chrome 158.0.8127.109 and ran all 10,000 submissions. The individual submit timings below measure the synchronous production submit handler, excluding timer wait and input preparation. Total timed batches took 191.1 s paced and 7.76 s in bursts.

| Arm | Individual submit p50 / p95 / max (ms) | Post-GC JS heap at 0 / 1k / 2k / 5k / 10k (KiB) | Heap slope 0–2k (KiB/1k) | Heap slope 5k–10k (KiB/1k) |
| --- | ---: | ---: | ---: | ---: |
| 16 ms timer-paced | 1.5 / 2.4 / 4.5 | 2,030.5 / 2,282.5 / 2,247.7 / 2,235.7 / 2,225.7 | +108.6 | −2.0 |
| Synchronous bursts of 250 | 0.7 / 1.2 / 10.1 | 2,009.4 / 2,255.1 / 2,275.2 / 2,281.6 / 2,276.8 | +132.9 | −1.0 |

The #079A root desktop single-query run grew about 40.0 KiB over 2,000 calls and about 9.4 KiB in its last 1,000. #079B used a different warmup and workload. Its larger early increase tapered instead of continuing. In paced runs, the 1k and 3k checkpoints had 3,977 DOM nodes, 48 listeners and elevated embedder heap. Counts returned to 2,252 nodes and 23 listeners at the intervening and later checkpoints. Burst counts stayed at 2,252 and 23 throughout. All checkpoints retained 505 result descendants and 17 Copy buttons for the common final query, with two total metadata resource entries (startup and benchmark setup) and no submission refetch. The temporary DOM/listener elevations and late heap slopes do not show cumulative retention over this window. They do not identify which browser objects survived the earlier forced collections.

The first full-length observer collection ran too close to the measured callback. It returned zero entries even for synchronous stress windows above 50 ms. This is an observer-delivery limitation. A separate bounded `node tests/performance.mjs --retention-task-check /` run collects the buffered observer entries after a delay and intersects them with known batch windows. It exercises 1,000 submissions per arm without repeating the longer memory workload. Use the delayed collection for future full runs.

The delayed-observer control recorded zero Long Tasks during 1,000 paced submits. It recorded one per synchronous batch, **4/4 burst batches**, with durations of 193–207 ms. The control's individual submit p50/p95/max were 1.5/2.4/3.0 ms paced and 0.7/1.2/3.1 ms in bursts. The long task belongs to the entire synchronous batch, rather than any one submit. The original 10,000-per-arm timings and retention counters remain usable. Its immediate observer counts are inconclusive.

### Disposition and bounded release gate

Continue monitoring application initialization and retained resources. These experiments do not justify production remediation. The tooling changes address two confirmed diagnostic defects: virtual-budget alignment during commissioning and delayed Long Task delivery. Neither explains the historical incidents.

At release review, run one unchanged standard root/nested pair and one fixed CDP round of eight path/clock/pressure cells on the intended release revision. Record the outcome of every scheduled launch. Preserve the first frame-scoped trace and stop release sign-off if a failure occurs. Do not widen the matrix or tune timeouts to obtain a pass. Use the earliest proven stage to assign follow-up. A pre-document failure belongs to browser launch or harness investigation. A captured real-clock initialization failure with fetch, validation or activation evidence belongs to the corresponding application or browser integration stage. A virtual-only failure with real-time activation under the same conditions merits targeted harness review.

In Phase 2 verify three hosted cold/warm pairs and representative searches on a physical iPhone. Repeat a single paired retention run after material changes to rendering or state lifetimes. If fixed-input DOM/listener counts fail to return or late post-GC heap trends upward over successive checkpoints, collect targeted heap snapshots before approving remediation. No historical cause was closed by #079B.

## #084D focused initialization evaluation

December 13, 2026 · Local engineering experiment at `a469744`. **Keep the [existing release gate](#disposition-and-bounded-release-gate).** The focused workload reproduced a historical symptom and detected controlled faults, but a full control failed in a cell where the focused workload passed. Neither a failure-rate comparison nor equivalent sensitivity is established. No release sign-off, production remedy or deadline change follows from this experiment.

### Incident review and workload choice

The [incident register](#browser-results-and-incident-reconciliation) separates pre-document failure from loaded frames. #071E High Grade, #071G ComicConnect and #072 Heritage lack stage detail. #077 WTC recorded a response without proof of fetch settlement. #078 WTC, #079A QualityComix, #081A-1 ComicLink and #083B HipComic had disabled controls with incomplete or missing frame-local metadata evidence. #079A also had a separate nested pressure deadline before any browser request. [#084C](TESTING.md#084c-bounded-validation) hit the root 30 s process ceiling without stage evidence. Its successful diagnostic launch leaves the first failure unclassified. Retain independent launch and readiness measurements. The corrected blank-tab virtual clock and Long Task delivery issues do not explain these failures.

Two designs were considered.

- **Repeated readiness only.** Recreate the same frames in sequence, wait for enabled controls and remove each frame. This loses prior search work, event handling, focus, copy and rendering lifetimes. A single cold navigation or two-case startup group removes even more repeated exposure. Reject as a matrix replacement without spending launches on it.
- **Focused UI sequence, evaluated below.** Keep the 24 browser-only tests and four [shared checks](TESTING.md#development-and-qualification-tiers). Preserve actual form submissions, multiple destinations, Open/Copy checks, teardown and failure recovery. This removes 338 shared test bodies per launch, including substantial planner and serialization work. The complete standard pair would remain mandatory under any future proposal.

### Preselected experiment

Used installed Chrome on an eight-logical-CPU Mac with Node 24.24.0, fresh profiles, loopback fixtures and blocked dealer destinations. No new standard pair. In a disposable test tree linked to the same assets, ran the [existing runner](../tests/run_browser.py) one scheduled mount at a time with diagnostics, timings, startup instrumentation, [CDP](../tests/browser-cdp.mjs), the indicated clock and zero or six existing pressure workers. No retries. Workers restarted for each pressure launch, unlike a continuous two-mount runner invocation. Each mount had its own server and profile. The original 4 s frame, 10 s virtual budget, 16 s suite, 25 s CDP overall bound and 30 s outer process limit were unchanged.

For both arms the scratch suite gave unlabeled withLocalApp snapshots the current active test name, retaining WTC's existing label. In the focused copy only, set the suite's development array to the existing UI group. Full controls executed every browser case. Both arms used the same serve-time [stage marks](../tests/startup_probe.py). Extra trace writes can change scheduling. The repository's development/CDP exclusion remains intact. This was a diagnostic experiment outside the release procedure.

One focused launch per cell, with two unforced full controls to sample opposite conditions and reverse arm order. The table gives execution order and the runner's elapsed seconds, including browser launch, excluding server setup and shutdown. Each row reports passed / attempted. All failures returned 1 and all successes returned 0. No cases skipped within either selected workload.

| Run | Arm | Clock | Workers | Mount | Passed | Seconds | Raw bytes |
| --- | --- | --- | ---: | --- | ---: | ---: | ---: |
| controlR | Full | Real | 0 | Root | 366/366 | 4.950 | 61,648 |
| real0R | Focused | Real | 0 | Root | 28/28 | 1.941 | 61,588 |
| real0N | Focused | Real | 0 | Nested | 28/28 | 1.800 | 61,598 |
| virtual0R | Focused | Virtual | 0 | Root | **27/28** | 1.285 | 60,704 |
| virtual0N | Focused | Virtual | 0 | Nested | 28/28 | 1.130 | 60,525 |
| virtual6R | Focused | Virtual | 6 | Root | 28/28 | 1.342 | 60,692 |
| virtual6N | Focused | Virtual | 6 | Nested | 28/28 | 1.569 | 60,407 |
| controlV | Full | Virtual | 6 | Nested | **365/366** | 3.174 | 60,843 |
| real6R | Focused | Real | 6 | Root | 28/28 | 2.177 | 61,894 |
| real6N | Focused | Real | 6 | Nested | 28/28 | 2.137 | 61,806 |

**Exposure check.** All ten unforced launches had the same ordered 22 ordinary iframe keys, widths and case labels. Keys 1–21 and 28 included eighteen 390 px, three 1024 px and one 1366 px frame. Keys 22–27 exercised missing metadata, rejected fetch, malformed JSON, incompatible contract, invalid shape and a bad integrity pin via srcdoc before a clean reload. Each launch had 28 frame keys, 24 CDP metadata requests including suite and integrity cases, and one server-side metadata 200. Browser caching matters. Counting server responses alone misses frame activity.

For each ordinary frame, correlated parent key with CDP frame, metadata request, response and completion, fetch settlement, parsed body, contract and directory validation, activation mark and enabled controls. Focused had 175/176 complete chains and controls had 43/44. Successful launches recorded 33 render completions, the two failed launches 32 each. No tracked uncaught exception. These counts preserve repeated attempts but reveal a scheduling difference. First-to-last ordinary app document request spans fell from 2,469 to 1,182 host ms on real root and 2,174 to 753 on pressured virtual nested. Equal frame counts cannot establish equal CPU, allocation, cache or event-loop history.

### Two unforced QualityComix failures

[Frame snapshots and CDP events](084D_INITIALIZATION_EVIDENCE.json) preserve the first focused and full failures with SHA-256 hashes of the raw logs. Per-launch stdout and exit codes were retained locally under ignored build/084d. In both launches the accepted Batman URL Open/Copy case reached frame key 12, 390 px, CDP frame 13. The document loaded, the parent polled 159 times over 4,000 virtual ms, controls stayed disabled and the frame had no metadata resource timing entry. The app reached metadata-fetch-start, DOM ready and window load. It recorded neither fetch resolution nor initialization rejection before the snapshot.

Request 51 for runtime metadata received HTTP 200 followed by loadingFailed with canceled true, without loadingFinished. CDP observed these events at rounded host offsets of 814 ms in virtual0R and 1,767 ms in controlV. Virtual budget expiry was recorded later, at 1,200 and 3,060 host ms respectively. The parent deadline is measured on a different clock. Cancellation may follow removal of a timed-out iframe. The relative cause is unknown. This is stronger evidence than the missing timing entry in #079A, without establishing a common cause, integrity failure, dealer defect or production impact.

The nested virtual pressure comparison is discordant. The focused arm passed before the full failure. There is no corresponding full root virtual normal control. Neither a false-negative rate nor a virtual-only cause can be inferred from these small, unmatched observations.

### Controlled faults

Separate fresh root launches without pressure. Six focused faults and one matched full fault. The launch fault suppressed observation of the DevTools port in the disposable CDP driver. Other faults targeted only HipComic frame key 20 at 390 px. Every injection produced exit 1. Each frame fault identified the intended case and preserved the timeout snapshot. No changes to the served production files on disk.

| Fault and clock | Injection and observed diagnostic | Wall s |
| --- | --- | ---: |
| Launch, real | Port lookup always returned null. Server readiness 200, devtools-launch failure, no browser document or metadata. Exercises the 9 s attachment prerequisite, not the unexplained #084C outer timeout. | 9.172 |
| Parent polling, virtual | Return after marking the load callback, before starting the interval. Zero polls, form active and enabled, parent expired. Distinguishes harness observation loss. | 1.874 |
| Pending fetch, virtual | Substitute an unresolved promise. Fetch start, no metadata request for this frame, 159 polls, disabled. | 1.155 |
| Rejected fetch, virtual | Reject with a synthetic TypeError. Initialization rejected, reload message and disabled controls. | 1.133 |
| Integrity, virtual | Supply a valid-format incorrect SHA-256 pin in the frame. Native request completed with HTTP 200, initialization rejected, no activation. | 0.979 |
| Activation, real | Suspend immediately before controls enable. Directory assigned, HTTP 200 and transfer complete, controls disabled, no form-active mark. Focused 159 polls, full 160. | 5.725 focused / 7.302 full |

The matched activation fault establishes agreement for that fault only. A stubbed pending fetch omits native request scheduling. The known pin and rejection faults both surface a generic user error. Network events and the controlled inputs distinguish them here. There was no injected recreation of the observed cancellation race, an OS launch hang or physical device pressure.

### Savings and adoption decision

| Measure | Existing eight CDP cells | Focused projection |
| --- | ---: | ---: |
| Case attempts | 2,928 | 224 (92.3% fewer) |
| Exact model comparisons | 14,784 | 488 |
| Ordinary iframe attempts | 176 | 176 |
| Total case attempts including two unchanged standard launches | 3,660 | 956 (73.9% fewer) |

The eight focused cells took 13.381 s summed runner time, including the failed cell. For the two comparable cells only, 8.124 s full versus 3.510 s focused saved 4.614 s (56.8%). Different launch costs and the discordant failure confound this estimate. Holding the remaining six cells equal would give an illustrative 17.995 s versus 13.381 s for CDP alone. There is no measured full-round median, tail or demonstrated 20% round saving.

Raw output for the two comparable launches was 122,491 bytes full versus 121,995 focused, only 496 bytes saved. Trace volume largely follows frames. A separate offline formatting trial retained the entire failed output and summarized seven successful cells with run ID, seconds, result, frame count, exception and network failure counts. Visible output fell from 489,214 to 61,847 UTF-8 bytes (87.4%). This estimate uses expanded diagnostic labels. Keep every raw log, first failure and exit status even when summarizing.

**Recommendation.** Retain full reliability runs. Keep focused UI for development. Consider a separate reporting-only improvement first. Before reconsidering substitution, correlate parent deadline, frame removal, request cancellation and last app mark on one timeline. Preserve unknown stages. Resolve or bound discordance, then seek approval for the [matched pilot](REGRESSION_RATIONALIZATION.md) with unchanged pressure lifetime, alternating order, at least five paired rounds, comparable frame and scheduling exposure, controlled fault checks, preserved first traces and at least 20% median round improvement. Five rounds alone cannot validate rare-event sensitivity. No speculative runtime or timeout change is justified.

## #084E reliability reporting

December 14, 2026. The [local wrapper](../tests/run_reliability.py) calls the original browser runner sequentially. The release plan includes the unfiltered standard pair once, then real normal, virtual normal, virtual six workers and real six workers, each root then nested. No focused selection, retries, timeout changes or altered pressure lifetimes. Retain the [bounded release gate](#disposition-and-bounded-release-gate). A summary is not release authorization.

For an authorized combined local run use `python3 tests/run_regression.py full --reliability --verbose`. Where other functional checks have already been coordinated and the entire browser round is outstanding, use `python3 tests/run_reliability.py --run` once instead. Both live entry points reject CI. Do not start either command to regenerate a report.

Each live round uses a new ignored build directory. It records the revision and status, then writes each pair's full merged output and exit code before summarizing. Preserve the original directory locally. A failed pair stops subsequent pairs, returns the child status and prints the raw evidence. Missing, incomplete or inconsistent summaries, mismatched clocks or pressure, absent activation evidence and nonzero skips require review. Review any reported exceptions or network failures in the original logs. No historical log is rewritten.

Use `python3 tests/run_reliability.py --replay build/083d` with an existing local archive, substituting the actual directory. Replay launches no browsers. The original successful #083D archive contained 279,187 bytes across five pair logs. Replay emitted 539 UTF-8 bytes in five lines, a 99.8% reduction in displayed output. The failed #083B archive returned 1 with the original standard log intact. These figures measure presentation only. The same ten scheduled launches and all assertions remain. The [#084D discordance](#two-unforced-qualitycomix-failures) remains open.

## #085B paired comparison

December 14, 2026. **Hold publication.** These independent real-clock performance measurements do not replace the [failed release gate](TESTING.md#085b-owner-acceptance-and-release-qualification). No exception was granted for this candidate. Use the [Activity budgets](PERSISTENT_LOGGING_DESIGN.md) and [search targets](#budgets-disposition-and-release-gates) unchanged.

### Comparison design

Measured the uncommitted candidate over `7887407` on macOS 15.6.1 arm64, Node 24.24.0, headless Chrome 159.0.8154.59, disposable profiles and loopback. No external navigation. The [first failure record](085B_FIRST_FAILURE.json) identifies the measured runtime manifest. Local raw measurements, status files and disposable benchmark copies are under ignored `build/085b/`.

Used the [#081C-1 procedure](TESTING.md#081c-1-logging-integration-review) with a third arm for the published beta. **Pre** uses `cd5ea5e` pre-capture scripts with the common candidate shell and CSS for readiness, as in the existing [startup runner](../tests/performance.mjs). **Beta** uses the actual `a625aca` published runtime files, including its original shell. **Candidate** uses the working runtime files. Both integrated arms include Activity. The pre comparison retains the historical budget reference. The beta comparison measures the whole release change. Neither isolates encryption or one implementation change.

For each mount and viewport, share a browser process and serve all arms from memory with the same modification-time handling. Alternate pre and candidate order. Insert beta into positions one, two and three in rotating three-block groups. Each arm gets an HTTP-cache cold navigation followed immediately by warm in the same tab. Cycle working, pending and denied database opens equally for the integrated arms with a synthetic vault. Measure form enablement with the existing observer. Desktop is 1024 × 768, narrow is 390 × 844 with 4× CPU throttling. Initial setup excluded. No dropped or replacement samples.

Each row reports 30 matched observations in ms. Δ columns show **median / p95 / count over limit** of individual candidate-minus-reference differences. The nearest-rank p95 is observation 29. A high paired tail can coexist with a lower standalone p95. Position, scheduling and JIT variability remain possible. Negative differences indicate shorter candidate times.

### Form readiness

Limit of 10 ms added p95 relative to pre. Fetch is the runtime JSON resource duration.

| Mount · profile · cache | Pre p95 | Beta p95 | Candidate p95 | Δ pre | Δ beta | Fetch p95 beta / candidate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Root · desktop · cold | 28.1 | 24.8 | 28.6 | -0.2 / 9.7 / 1 | 1.8 / 9.7 / 1 | 2.1 / 1.6 |
| Root · desktop · warm | 22.3 | 22.0 | 21.7 | -0.5 / 4.2 / 0 | -1.1 / 6.7 / 1 | 1.2 / 1.9 |
| Root · 390 px 4× · cold | 46.9 | 59.1 | 46.3 | 0.2 / 12.7 / 4 | -0.4 / 14.0 / 3 | 1.5 / 0.9 |
| Root · 390 px 4× · warm | 39.9 | 37.3 | 37.5 | 1.4 / 8.7 / 1 | 1.5 / 8.8 / 1 | 1.0 / 1.3 |
| Nested · desktop · cold | 28.8 | 25.8 | 22.5 | 0.2 / 5.4 / 0 | -1.4 / 3.9 / 0 | 2.3 / 1.1 |
| Nested · desktop · warm | 25.2 | 22.5 | 23.3 | 0.3 / 9.1 / 1 | -0.2 / 10.9 / 2 | 1.2 / 1.9 |
| Nested · 390 px 4× · cold | 36.3 | 50.3 | 38.4 | -0.3 / 5.3 / 1 | 0.0 / 4.3 / 1 | 1.5 / 0.5 |
| Nested · 390 px 4× · warm | 31.3 | 31.2 | 36.0 | 0.8 / 7.3 / 0 | 0.6 / 6.3 / 0 | 1.3 / 1.4 |

All 240 matched blocks across the eight conditions completed (720 timed navigations). [Individual samples](085B_PAIRED.csv) include zero-based block, execution order and handler timings. The readiness blocks cycle working, pending and denied opens by block modulo three. Seven of eight comparisons against pre met 10 ms. Root 4× cold missed at **12.7 ms** with four exceedances. Against the published beta the largest paired differences were 14.0 ms root 4× cold and 10.9 ms nested desktop warm. In both cases the paired median was slightly negative. The release difference is variable and cannot be assigned to metadata or versioning alone.

No measured candidate Activity request preceded readiness at timer resolution. No startup Long Tasks were reported in the short observation window. Maximum observed narrow candidate LCP was 52 ms against 2,500 ms. Loopback and CPU throttling cannot establish hosted or physical-device performance.

### Activity handlers

Used the timed part of the [capture fixture](../tests/activity-capture.mjs) with each revision's own shell and scripts, separate synthetic vaults for beta and candidate, recording enabled, 1024 × 768 frames and the same Batman input. Alternate pre and candidate and rotate beta's position each iteration. Keep five warmups, 30 measured comparisons and 40 ms pacing between actions on successive frames. Flush layout before timing submit. Locate Reece's by name after submit. Intercept Open and mock clipboard completion for Copy. Limit of 2 ms added p95 relative to pre.

| Handler | Pre p95 | Beta p95 | Candidate p95 | Δ pre | Δ beta |
| --- | ---: | ---: | ---: | ---: | ---: |
| Submit | 4.6 | 4.9 | 4.8 | 1.0 / 1.6 / 1 | 0.1 / 0.8 / 0 |
| Open | 0.1 | 0.1 | 0.1 | 0.0 / 0.1 / 0 | 0.0 / 0.1 / 0 |
| Copy | 0.1 | 0.2 | 0.2 | 0.1 / 0.2 / 0 | 0.0 / 0.1 / 0 |

Both integrated arms saved 35 submissions. All three candidate paired p95s met the 2 ms limit in this probe. One submit pair exceeded 2 ms. No paced Long Tasks were reported. The published beta measured 1.5 ms added submit p95 against pre in this same sample. The earlier 2.4 ms published exception and 3.4 ms #085 warning remain separate observations. This timed subset does not complete the stopped capture job or authorize an exception.

### Asset and transfer costs

| Uncompressed bytes | Published | Candidate | Change |
| --- | ---: | ---: | ---: |
| HTML including generated URLs | 4,186 | 6,787 | +2,601 |
| Critical set including HTML and runtime JSON | 257,026 | 259,959 | +2,933 |
| Deferred writer | 52,118 | 52,125 | +7 |
| Additional workspace modules | 34,778 | 41,597 | +6,819 |

The critical set has 240,041 bytes of headroom below 500,000. Against the historical 239,441-byte pre-integration release, the cumulative increase is 20,518 bytes, above the 10,000-byte added startup allowance. The published release was already 17,585 bytes larger. This cumulative comparison includes unrelated changes and cannot attribute all growth to logging. The release increment alone cannot establish compliance with the original allowance.

In the uncompressed comparison, all 120 warm beta navigations reused cached metadata. All 120 warm candidate navigations transferred the 100,972-byte body (101,272 Resource Timing transfer bytes). Both reused cached JavaScript on every warm navigation. Paired p95 warm metadata duration increases ranged from 0.8 to 1.3 ms locally.

A separate gzip level 6 probe used each mount and CPU profile with a fresh profile, revalidated HTML and one-hour static freshness. Navigate to beta twice, switch files in place and navigate to candidate twice with distinct shell queries and no intervening cache clearing. Excluding the benchmark module, the initial beta and first candidate startup transferred 79,028 and 79,581 compressed body bytes including deferred writer loads. The version change fetched all 26 startup modules once. The next candidate startup reused those modules. Its 12,439 compressed body bytes comprised 1,729 HTML and **10,710 metadata**, versus 1,337 HTML alone on warm beta. Metadata Resource Timing transfer was 11,010 bytes versus zero. These four observations describe local HTTP behavior. Actual hosting compression, network latency and CDN behavior remain unverified.

### Attached search work

| Mount · profile | Plan | Render | Submit | Two frames |
| --- | ---: | ---: | ---: | ---: |
| nested · desktop | 0.8 | 0.5 | 4.2 | 34.8 |
| nested · 390 px 4× | 3.7 | 2.4 | 24.1 | 44.9 |
| root · desktop | 0.7 | 0.5 | 4.0 | 37.9 |
| root · 390 px 4× | 4.9 | 3.7 | 30.9 | 58.3 |

Each of the four profiles completed the 13 existing scenarios with 40 samples per scenario for planning, detached rendering and attached submit, and ten for two animation frames. Values are the highest scenario p95s in ms. Planning peaked at 4.9 ms against 50 ms and attached submit at 30.9 ms against 100 ms. Two frames measure an opportunity to paint. No Long Tasks were recorded in the visible-frame windows. The targeted probe excluded unrelated scaling and sustained retention.

**Disposition.** Investigate the nested virtual-clock failure first. Assess the cold-start tail and cumulative startup byte allowance separately. Keep integrity enforcement and existing thresholds. No evidence here clears earlier incidents, the broader retention and physical-device obligations, hosted transfer performance or the stopped release jobs.

## #085B-1 exception assessment

December 15, 2026. **Historical proposals, subsequently approved for this beta only under [#085C](DECISIONS.md#085c-desktop-beta-authorization).** No threshold, production requirement, prior exception or gate changed. Restrict any owner decision to the [manifested desktop beta](PUBLIC_BETA.md#085c-owner-publication-steps) and expire it on a runtime change or the next release review. Keep every original failure and remeasure at the next applicable checkpoint.

| Decision | Evidence and recommendation |
| --- | --- |
| Root 390 px 4× cold startup | Consider a beta-only exception for the measured 12.7 ms paired p95 against 10 ms. Four of 30 pairs exceeded 10 ms. Median added time was 0.2 ms. Seven other pre-control series passed. Candidate absolute p95 was 46.3 ms. The separate beta comparisons reached 14.0 ms here and 10.9 ms on warm nested desktop. Require hosted cold/warm observation and retain the physical-device gate. |
| Cumulative critical assets | Consider a beta-only exception for 20,518 bytes above pre-integration against the 10,000-byte allowance. This spans unrelated changes. The last release already added 17,585 bytes. This update adds 2,933 and totals 259,959 of 500,000 bytes. Retain the aggregate limit, versioning and integrity checks. Monitor the 10,710-byte extra warm metadata body measured with local gzip. |
| Submit capture | The outstanding standard fixture saved 35 submissions and measured 30 pairs after five warmups. Pre and candidate submit p95 were 3.3 and 5.2 ms. Paired p95 was **2.1 ms against 2 ms**, maximum 2.2 ms, four pairs over. Open and Copy added 0.1 and 0.2 ms. The earlier independent #085B three-arm result was 1.6 ms and #085 recorded 3.4 ms. Keep all observations. Require a fresh explicit beta decision for this miss or remediation. The published 2.4 ms exception does not transfer. |

The [paired evidence](#085b-paired-comparison) remains the controlled release comparison. The [follow-up](TESTING.md#085b-1-bounded-follow-up) adds one outstanding functional fixture with its embedded timing. It does not replace the series or establish performance acceptance. Any actual user-visible initialization failure, integrity failure, privacy breach, or loss of stored data blocks approval independently.

## #087A local Activity sample

December 17, 2026. The runtime directory grew from 100,972 to 101,031 bytes. Changed JavaScript added 613 bytes in total. Shell size was unchanged, for 672 additional uncompressed bytes across the runtime files. Each eligible URL adds 15 ASCII bytes. No added requests.

The [targeted capture fixture](../tests/activity-capture.mjs) saved 35 submissions. After five warmups the 30 paired samples showed submit p95 of 3.1 ms at the fixture baseline and 5.4 ms with capture. Paired p95 was **2.8 ms** against 2 ms, with four pairs over budget. Open and Copy paired p95 were 0.1 and 0.3 ms. This warning compares against the fixture’s historical baseline and cannot measure attribution alone. Preserve the miss for production qualification under the [#087A-P beta-only exception](DECISIONS.md#087a-p-beta-exception). The #085C exception applies only to that earlier release. No release or pressure round ran.
