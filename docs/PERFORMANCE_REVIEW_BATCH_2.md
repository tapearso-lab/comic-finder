# Batch 2 performance and architecture review

## Recommendation

**A. Proceed to ComicConnect under #066 after separate owner authorization.** Six accepted dealers remain comfortably within the measured local search targets. Startup payload is the priority to watch. It is 464,584 bytes uncompressed, with 35,416 bytes of headroom. The midpoint of plausible Batch 3 growth would cross the provisional budget, which is an investigation trigger. Recheck payload after the first two Batch 3 additions and assess a generated projection by Batch 3 closeout. Current measurements do not justify a #065B optimization before ComicConnect.

## Baseline and measurement conditions

The review ran December 8, 2026 (US Central), from a clean `main` at `e157b3662a4ac07be517d54e70845522e087c14b`, matching local `origin/main`. That commit contains #064–#065. The baseline has 13 active dealers, four archives, six implemented, accepted and committed dealers, seven remaining implementations and zero production-ready dealers. Batch 1 and Batch 2 are complete. Batch 3 has not started.

The local machine was the same Mac15,12, Apple M3 (8 cores, 8 GB RAM) and macOS 15.6.1 environment as #060A, using headless Chrome 158.0.8127.109 and VS Code’s bundled Node 24.22.3. The #060A JSON was available and matched the committed [baseline](PERFORMANCE.md). Comparisons use the same real-time metrics, DPR 1, local loopback with no network throttling, desktop 1024×768, and 390×844 at 1× and 4× Chrome CPU slowdown. Neither hosted nor physical iPhone performance was measured.

Run from the repository root with Node 22+ or its documented VS Code equivalent:

```sh
root_report="$(mktemp)"
nested_report="$(mktemp)"
node tests/performance.mjs 5 / > "$root_report"
node tests/performance.mjs 5 /comic-finder/ > "$nested_report"
printf 'Root report: %s\nNested report: %s\n' "$root_report" "$nested_report"
```

The development harness serves both mount paths from loopback with fresh Chrome profiles and blocked external host resolution. Each path has five cold/warm pairs per profile. Cold uses a fresh profile, and warm uses the same tab, origin and profile. Startup clock excludes launching Chrome. Search uses five warmups and 40 synchronous samples per scenario/profile/path, plus ten two-animation-frame samples to bracket a rendering opportunity. With five startup or ten frame samples, p95 is the maximum. The eight existing workloads and definitions were preserved; four additional workloads, disclosure counts, frame-probe long tasks and a reset stress were added. The baseline ran at root only. Its synthetic workload rotated four real adapter implementations through synthetic identities, versus six in this review. This changes the mix and precludes a pure optimization comparison. Supported title and partial-company synthetic checks ran as a separate root supplement with 40 samples per count and profile. No generated dealer links were opened.

Metadata fetch time is a Resource Timing measure. Parsing and shape validation are separately sampled CPU phases using the loaded text, not intercepts of the production response. Starting the metadata fetch is an initialization proxy; form enablement is the readiness proxy. LCP measures initial content paint; JavaScript initialization, first layout and compositor presentation are not separately instrumented. The attached form submission includes synchronous work to build results and focus the heading. Detached rendering excludes layout and paint. Method/configuration review, company planning, URL construction and criterion scopes are measured together inside each adapter, and disclosure catalog time is sampled separately. These overlapping phases should not be summed.

## Payload reconciliation

| Checkpoint | Implemented | Dealer data | Other startup assets | Total | Headroom |
| --- | ---: | ---: | ---: | ---: | ---: |
| Batch 1 closeout at `568e106` | 3 | 374,269 | 60,991 | 435,260 | 64,740 |
| #060A at `84d236e` | 4 | 376,871 | 69,119 | 445,990 | 54,010 |
| #063 at `af4836a` | 5 | 377,370 | 76,299 | 453,669 | 46,331 |
| #064 recorded | 6, incomplete | 377,563 | 85,632 | 463,195 | 36,805 |
| #064A recorded | 6 | 378,794 | 85,253 | 464,047 | 35,953 |
| #065 at `e157b36` and #065A | 6 | 379,331 | 85,253 | 464,584 | 35,416 |

The committed checkpoints were recomputed from Git blobs. Intermediate uncommitted states use the measurements recorded in PERFORMANCE.md. Relative to #060A, total growth is 18,594 bytes (4.17%). JavaScript accounts for 16,102 bytes (86.6% of growth), with 6,792 bytes for the Superworld adapter, 7,923 bytes for MyComicShop and 1,387 bytes of shared JavaScript growth. Directory growth is 2,460 bytes (13.2% of growth) and HTML/CSS/icon growth is 32 bytes (0.2%). The directory is 81.65% of the current total. The startup response graph is HTML, CSS, favicon, 12 static modules and the directory (16 requests including navigation). The modules and form data load unconditionally. No runtime dependency, fonts, remote images, bundler, service worker, auxiliary data or duplicate directory request was observed at startup. Fixtures, development utilities, dealer reports and archived data files remain outside the graph. A test-only second directory fetch supports the parse probe. Browser cache reuse in this loopback configuration does not establish GitHub Pages cache or compression behavior.

## Startup results

| Profile | Cache | Path | #060A ready p95 | Ready p50/p95/max | LCP p50/p95/max | Metadata fetch p50/p95/max | DCL p50/p95/max | Init proxy p50/p95/max | Long tasks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop | cold | / | 52.5 | 32.4 / 63.7 / 63.7 | 36.0 / 72.0 / 72.0 | 1.8 / 2.7 / 2.7 | 28.6 / 57.4 / 57.4 | 28.5 / 57.2 / 57.2 | 0 |
| Desktop | cold | /comic-finder/ | 52.5 | 32.6 / 35.4 / 35.4 | 36.0 / 44.0 / 44.0 | 2.2 / 3.0 / 3.0 | 29.0 / 31.1 / 31.1 | 28.8 / 31.1 / 31.1 | 0 |
| Desktop | warm | / | 13.1 | 12.6 / 15.8 / 15.8 | 20.0 / 36.0 / 36.0 | 1.0 / 1.3 / 1.3 | 6.6 / 8.7 / 8.7 | 6.4 / 8.6 / 8.6 | 0 |
| Desktop | warm | /comic-finder/ | 13.1 | 13.2 / 15.8 / 15.8 | 20.0 / 32.0 / 32.0 | 0.8 / 1.0 / 1.0 | 7.6 / 10.0 / 10.0 | 7.5 / 9.9 / 9.9 | 0 |
| Mobile viewport | cold | / | 35.3 | 26.3 / 28.8 / 28.8 | 32.0 / 36.0 / 36.0 | 1.8 / 2.1 / 2.1 | 23.3 / 24.5 / 24.5 | 23.2 / 24.5 / 24.5 | 0 |
| Mobile viewport | cold | /comic-finder/ | 35.3 | 31.0 / 37.6 / 37.6 | 32.0 / 36.0 / 36.0 | 2.2 / 5.9 / 5.9 | 23.0 / 34.2 / 34.2 | 22.8 / 34.2 / 34.2 | 0 |
| Mobile viewport | warm | / | 14.5 | 13.1 / 17.8 / 17.8 | 16.0 / 20.0 / 20.0 | 0.9 / 1.2 / 1.2 | 7.6 / 10.0 / 10.0 | 7.5 / 9.9 / 9.9 | 0 |
| Mobile viewport | warm | /comic-finder/ | 14.5 | 12.5 / 14.2 / 14.2 | 20.0 / 28.0 / 28.0 | 0.8 / 0.9 / 0.9 | 7.0 / 8.4 / 8.4 | 6.9 / 8.3 / 8.3 | 0 |
| Mobile 4× CPU | cold | / | 69.1 | 66.2 / 66.6 / 66.6 | 64.0 / 68.0 / 68.0 | 1.2 / 2.6 / 2.6 | 55.8 / 56.9 / 56.9 | 55.7 / 56.5 / 56.5 | 0 |
| Mobile 4× CPU | cold | /comic-finder/ | 69.1 | 68.6 / 72.7 / 72.7 | 60.0 / 68.0 / 68.0 | 1.1 / 1.5 / 1.5 | 57.6 / 63.6 / 63.6 | 57.6 / 62.9 / 62.9 | 0 |
| Mobile 4× CPU | warm | / | 28.5 | 26.3 / 27.0 / 27.0 | 28.0 / 44.0 / 44.0 | 0.6 / 0.7 / 0.7 | 15.8 / 16.3 / 16.3 | 15.7 / 16.3 / 16.3 | 0 |
| Mobile 4× CPU | warm | /comic-finder/ | 28.5 | 26.4 / 29.0 / 29.0 | 24.0 / 28.0 / 28.0 | 0.7 / 1.1 / 1.1 | 16.4 / 18.1 / 18.1 | 15.8 / 18.1 / 18.1 | 0 |

Cold metadata transfer entries reported 379,631 bytes (body plus a browser-estimated protocol overhead). Warm metadata transfer entries reported zero bytes in all samples. All samples had one startup resource entry for metadata. These are local Chrome figures.

## Isolated parse and configuration validation

| Profile | Path | Parse p50/p95 | Shape validation p50/p95 |
| --- | --- | --- | --- |
| Desktop | / | 0.50 / 0.80 | 0.00 / 0.20 |
| Desktop | /comic-finder/ | 0.60 / 1.00 | 0.00 / 0.10 |
| Mobile viewport | / | 0.60 / 1.00 | 0.00 / 0.10 |
| Mobile viewport | /comic-finder/ | 0.60 / 1.10 | 0.00 / 0.10 |
| Mobile 4× CPU | / | 1.30 / 1.80 | 0.00 / 0.50 |
| Mobile 4× CPU | /comic-finder/ | 1.30 / 1.90 | 0.00 / 0.50 |

## Six-dealer search workloads

| Scenario | Cards / links / dealer notes / all list items | Desktop root submit p50/p95/max | 4× root submit p50/p95/max | 4× nested submit p50/p95/max | 4× root frame p50/p95 |
| --- | --- | --- | --- | --- | --- |
| Title | 6 / 6 / 12 / 18 | 0.60 / 0.80 / 1.10 | 2.30 / 2.90 / 3.90 | 2.30 / 3.00 / 3.70 | 33.30 / 34.30 |
| Title and issue | 6 / 6 / 11 / 22 | 0.60 / 0.70 / 1.00 | 2.30 / 2.60 / 4.00 | 2.40 / 2.80 / 4.50 | 33.40 / 33.80 |
| Title-free CGC 9.9 | 6 / 6 / 10 / 22 | 0.60 / 0.70 / 2.00 | 2.30 / 2.70 / 3.90 | 2.50 / 3.00 / 3.10 | 33.20 / 34.40 |
| Raw grade range | 6 / 6 / 13 / 38 | 0.80 / 0.90 / 1.00 | 3.00 / 3.50 / 4.10 | 3.20 / 3.60 / 4.30 | 33.60 / 34.00 |
| Multiple companies with partial support | 6 / 11 / 39 / 66 | 1.20 / 1.40 / 5.30 | 4.80 / 6.30 / 12.80 | 4.90 / 6.30 / 21.20 | 33.20 / 34.10 |
| Title, issue, bounded grade and price | 6 / 6 / 18 / 53 | 0.80 / 1.00 / 1.40 | 3.40 / 4.10 / 5.10 | 3.70 / 4.20 / 5.30 | 33.10 / 33.80 |
| Disclosure-heavy | 6 / 9 / 37 / 102 | 1.40 / 2.00 / 4.30 | 5.80 / 7.30 / 13.80 | 6.00 / 6.60 / 8.70 | 33.20 / 34.20 |
| Unsupported foreign exclusion only | 6 / 0 / 0 / 4 | 0.20 / 0.30 / 0.90 | 0.80 / 1.30 / 2.70 | 0.90 / 1.40 / 1.60 | 33.40 / 34.20 |
| Title-free CGC 10.0 | 6 / 6 / 10 / 22 | 0.50 / 0.60 / 0.70 | 2.10 / 2.70 / 3.20 | 2.20 / 2.70 / 3.00 | 33.10 / 33.60 |
| CGC/CBCS | 6 / 9 / 27 / 45 | 0.90 / 1.10 / 1.60 | 3.70 / 4.30 / 5.40 | 3.60 / 4.20 / 4.30 | 33.20 / 33.70 |
| Any-certified | 6 / 3 / 7 / 13 | 0.40 / 0.50 / 0.60 | 1.70 / 2.10 / 4.20 | 1.80 / 3.30 / 9.00 | 33.00 / 33.80 |
| Raw only | 6 / 4 / 5 / 11 | 0.40 / 0.50 / 0.50 | 1.70 / 3.10 / 9.60 | 1.50 / 2.10 / 2.30 | 33.00 / 33.80 |

## Partial-search stage comparison

| Profile | Path | Normalize p50/p95 | Plan p50/p95 | Notes lookup p50/p95 | Detached render p50/p95 | Attached submit incl. render p50/p95 |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop | / | 0.00 / 0.10 | 0.20 / 0.30 | 0.00 / 0.00 | 0.10 / 0.20 | 1.40 / 2.00 |
| Desktop | /comic-finder/ | 0.00 / 0.10 | 0.20 / 0.30 | 0.00 / 0.00 | 0.10 / 0.20 | 1.40 / 1.90 |
| Mobile viewport | / | 0.00 / 0.10 | 0.20 / 0.20 | 0.00 / 0.00 | 0.10 / 0.20 | 1.40 / 1.60 |
| Mobile viewport | /comic-finder/ | 0.00 / 0.10 | 0.20 / 0.20 | 0.00 / 0.00 | 0.10 / 0.20 | 1.50 / 1.70 |
| Mobile 4× CPU | / | 0.00 / 0.10 | 0.80 / 1.20 | 0.00 / 0.00 | 0.20 / 0.80 | 5.80 / 7.30 |
| Mobile 4× CPU | /comic-finder/ | 0.00 / 0.00 | 0.70 / 1.10 | 0.00 / 0.00 | 0.30 / 0.90 | 6.00 / 6.60 |

4× root partial adapter p50/p95 (ms): reeces-rare-comics 0.00 / 0.50; dale-roberts-comics 0.00 / 0.70; high-grade-comics 0.10 / 0.80; qualitycomix 0.00 / 0.60; superworld-comics 0.00 / 0.50; mycomicshop 0.00 / 0.60. Separate stage measures overlap; sub-resolution timings cannot meaningfully rank adapters.

## Repeated search and reset

| Profile | Path | Post-GC heap KiB 0 → 100 → 1,000 | Delta KiB | Nodes/listeners stable to 1,000 | Nodes/listeners after reset+GC | First 100 submit p50/p95 | Next 900 submit p50/p95 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop | / | 2524.6 → 2528.6 → 2523.8 | -0.8 | 1710 / 15 | 1127 / 6 | 1.50 / 2.10 | 1.40 / 1.90 |
| Desktop | /comic-finder/ | 2523.6 → 2529.2 → 2526.5 | +2.9 | 1710 / 15 | 1127 / 6 | 1.50 / 2.10 | 1.40 / 1.80 |
| Mobile viewport | / | 2519.6 → 2528.5 → 2537.7 | +18.1 | 1710 / 15 | 1127 / 6 | 1.40 / 2.50 | 1.40 / 1.90 |
| Mobile viewport | /comic-finder/ | 2520.4 → 2527.1 → 2538.0 | +17.6 | 1710 / 15 | 1127 / 6 | 1.50 / 2.30 | 1.40 / 1.80 |
| Mobile 4× CPU | / | 2519.1 → 2527.1 → 2536.9 | +17.8 | 1710 / 15 | 1127 / 6 | 5.90 / 11.20 | 5.90 / 7.70 |
| Mobile 4× CPU | /comic-finder/ | 2519.1 → 2527.8 → 2537.0 | +17.9 | 1710 / 15 | 1127 / 6 | 5.90 / 10.00 | 5.90 / 7.50 |

Each repeated batch retained the same current cards and Copy controls, with zero additional metadata requests. The separate 100 reset-and-resubmit probe cleared all result elements at its final reset, and browser counters fell after GC. The default logger recorded no retained events on these successful queries and the DEBUG ring retained 100. Forced-GC JS heap samples reflect the inspected workload, with no demonstrated sustained retained growth. Renderer-wide memory, proof of reachability for individual detached trees, and longer mixed sessions remain outside this check.

## Synthetic disclosure-heavy scale at 4× CPU

| Dealers | Links | Disclosure items | Detached elements | Root plan p50/p95 | Root render p50/p95 | Root combined p50/p95/max | Nested combined p50/p95 | #060A combined p50/p95 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | 19 | 214 | 551 | 1.30 / 1.90 | 0.70 / 1.10 | 2.00 / 2.50 / 3.50 | 2.10 / 2.70 | 2.00 / 2.90 |
| 25 | 37 | 418 | 1073 | 2.60 / 4.20 | 1.40 / 1.90 | 3.90 / 6.00 / 8.90 | 4.10 / 6.90 | 3.80 / 5.30 |
| 50 | 74 | 835 | 2145 | 4.80 / 6.80 | 2.60 / 3.10 | 7.30 / 9.30 / 10.20 | 7.80 / 8.70 | 7.90 / 9.70 |
| 100 | 150 | 1698 | 4348 | 9.70 / 11.70 | 5.60 / 7.40 | 15.30 / 18.30 / 27.90 | 15.60 / 18.90 | 15.60 / 20.20 |

The six-real-dealer result appears in the search tables. Synthetic cards are detached and use the same registry algorithm. Counts reflect different native group representations, and observed growth remains approximately linear through 100 dealers. The directory scan’s quadratic comparison count is real but did not dominate timing at this scale. Per-point synthetic heap, attached-layout and compositor timings were not collected.

The supplemental root run used the same six-adapter rotation at 4× CPU with 40 samples per count. At 13/25/50/100 synthetic dealers, title-only combined p95 was **1.6/2.6/4.9/9.5 ms**, with 13/25/50/100 links. The supported-plus-unsupported grader scenario was **2.6/4.7/8.8/19.6 ms**, with 23/45/90/183 links. The difference is consistent with additional per-link DOM and URL work. Detached counts are a footprint proxy. The normal attached six-dealer frame probe recorded no long tasks. Synthetic bulk loops deliberately combine many operations within a benchmark task, so that task duration is outside the normal-workload target.

## Runtime metadata and delivery

- **Startup validation:** All 13 records and method headers are parsed and shape-checked. Validation reads stable ID, name, homepage, enabled state, currency and method ID/kind/status, and requires lifecycle, evidence, capabilities and acceptance objects. The search coordinator looks up enabled dealers in static registry order. It does not sort metadata or evaluate nested lifecycle or acceptance dates and hashes to pick routes. Adapters currently check the documented native method and candidate/available status. Acceptance auditing is a separate concern.
- **URL and criterion work:** Adapters inspect the relevant endpoint, method identity, bindings, fixed query, value maps and currency as applicable. The coordinator validates returned URL scheme and exact host against the registry. Reece’s and Dale Roberts read capability evidence-ID lists. Dale Roberts compares scoped inputs and coverage. High Grade and MyComicShop inspect the recorded evidence kind, state, method, applicability and coverage for known outgoing queries. Their lookup keys, and Dale’s scope inputs, affect emitted dispositions. Removing all evidence would change behavior. QualityComix and Superworld use captured mapping guards and keep dispositions scoped without executing historical evidence prose.
- **Display and logging:** Rendering uses the adapter result and its reviewed disclosure codes. Dealer notes, narrative findings and raw metadata limitations are outside this path. Diagnostics use allowlisted event names and IDs with bounded facts, never historical evidence or full URLs. The registry scans the directory once per current dealer on each submission. Once-per-page metadata validation is already in place. Adapter map/binding checks recur by design, direct evidence lookup is cheap, and the current render replaces the result subtree. There is no measured excessive sorting or unbounded intermediate retention.
- **Research and audit:** Narrative findings, scope conditions, URLs used as citations, dates, test references, limitations prose, inactive route settings and archived research remain valuable to validation, traceability and review. Their startup use differs from scoped decision data. Archived reports, option captures and regression files are never fetched by the app. Native modules are loaded together with the shell, while document-level caching behavior beyond the local server is unmeasured. Minification and compression mainly change transfer and parse load. Deferring modules or evidence may move latency into first search and complicate offline caching.

### Directory byte attribution

Count UTF-8 bytes of each compact `"key":value` property in exactly one bucket, excluding surrounding object braces. Structural wrappers, delimiters and residual keys are the difference from full compact JSON. Formatting is the difference between the raw file and compact JSON. Buckets are disjoint and sum to the exact raw file size. Evidence references include capability evidence IDs, source links, dates and test references. Scope conditions count as narrative and the decision bucket includes structured scope inputs.

| Category | Bytes | Share |
| --- | ---: | ---: |
| Identity and configuration | 1,860 | 0.5% |
| Method settings | 26,381 | 7.0% |
| Capability flags | 10,224 | 2.7% |
| Evidence decision fields | 38,398 | 10.1% |
| References and dates | 56,929 | 15.0% |
| Limitations | 14,466 | 3.8% |
| Lifecycle and acceptance | 7,029 | 1.9% |
| Research narratives | 66,012 | 17.4% |
| Residual keys and delimiters | 16,545 | 4.4% |
| Formatting | 141,487 | 37.3% |

## Read-only delivery and projection experiment

The temporary experiment parses the single authoritative source, preserves its dealer sequence and every method header, keeps full lifecycle and acceptance objects, and retains full URL shape settings for the six accepted methods. It preserves Reece’s and Dale’s capability evidence-ID lists and each implemented dealer’s evidence decision fields, including scope method, applicability and inputs. It drops unused research prose and references from the projection. Other dealer shells preserve validation fields and empty evidence. It keeps evidence records conservatively by implemented dealer instead of attempting to prove every unused key. The output is deterministic for the same source and is a measurement candidate, not a minimum or a production file.

Both the source and candidate passed runtime shape validation. A local comparison of **162 inputs** deep-compared complete generated models and resolved operational notes, including all 76 fixture inputs, the 75 grade-input runs across six dealers (450 dealer cases), and 11 extra selection, encoding and no-link inputs. That verifies URLs, order, dispositions, evidence IDs and no-link outcomes for these inputs. It does not exercise startup migration, PWA cache versions or invalid projected data. The analysis-only script and its JSON output are in the local result files.

| Metadata delivery | Directory bytes | Startup bytes | Startup gzip estimate | Startup Brotli estimate |
| --- | ---: | ---: | ---: | ---: |
| Current full formatted | 379,331 | 464,584 | 70,266 | 53,449 |
| Full minified | 237,844 | 323,097 | 63,841 | 51,906 |
| Projection formatted | 94,226 | 179,479 | 36,072 | 29,670 |
| Projection minified | 49,046 | 134,299 | 34,911 | 29,243 |

Compression estimates use local Node zlib on each resource separately. They exclude HTTP overhead, cache effects and real hosting configuration. Full minification saves **141,487 bytes uncompressed (30.5% of startup)** but **6,425 gzip-estimated bytes (9.1%)**. The minified projection saves **330,285 bytes uncompressed (71.1%)** and **35,355 gzip-estimated bytes (50.3%)**. No browser startup timings were measured with replacement data. A byte reduction should not be converted into a claimed latency reduction.

| Option | Payload and CPU implications | Engineering and delivery tradeoffs |
| --- | --- | --- |
| A · Keep full authoritative runtime data | 464,584 bytes. Existing parse and validation are inexpensive on this host. | Zero workflow change, no drift, and current evidence and disclosures remain intact. Continue current static GitHub Pages structure and future offline packaging. Budget pressure grows with additional adapters and research. |
| B · Minify full data for delivery | 323,097 bytes. Same parsed object and validation work; fewer characters and smaller transfers. | Low runtime complexity and modest generation work. Keep formatted authoritative source and byte-equivalent generated artifact. Require equality and freshness checks, both deployment paths, and an offline cache version strategy. Static hosting needs no new service, but generation and review ownership need approval. |
| C · Generate compact runtime data | 134,299 bytes in the current experiment. Less parse data; the measured app already validates cheaply. | Moderate to high initial and ongoing maintenance. Deterministic single-source projection gives a strong payload benefit at larger scale. Omissions may alter URL guards, scope, dispositions and disclosures. Static output fits Pages and a versioned PWA shell, subject to regeneration discipline, integration coverage and rollback. No new dependency is needed in principle. |
| D · Independently maintained runtime and research files | Could approach C sizes, but the byte result depends on the duplicated field policy. | Repeated edits, difficult acceptance hash provenance, and drift risk between research and launch logic. Static hosting and PWA caches are possible, but ongoing cross-validation burden is greater than C. Prefer the single-source approach. |
| E · Load supplemental evidence on demand | The first load could approach C where launch evidence is already projected. Additional fetches could defer cost to first search. | Higher runtime and cache coordination complexity. Asynchronous availability of evidence risks different dispositions or disclosures online and offline. Evidence affecting a link should be available before presenting that link. Validate all fallback and stale-cache states, both mounts, and PWA behavior. |

A future C implementation should version the runtime format, use deterministic stable ordering, fail CI on stale output, verify source and output together, and publish both atomically. Keep authoritative evidence and acceptance hashes with the source. Run byte-exact URL, full disposition and disclosure equality, order, no-link and isolation comparisons over all fixtures and grade cases. Add coverage for disabled dealers, unavailable methods, malformed config, stale scope records, endpoint mutations and runtime version mismatch. Run actual browser Open/Copy and root/nested shell tests against the projected file, plus cache-version, offline repeat launch and rollback checks. Retain A as a known rollback path. No production projection or runtime changes are part of this review.

## Projections and provisional targets

The current directory already contains research for all 13 active dealers. This section projects increments, with decimal kB rounded to whole numbers. For active researched dealers, use 7–14 kB per further implementation, including adapter code, launch settings and acceptance/evidence additions, informed by recent measured increments. For dealers beyond the current roster add 10–50 kB each for new formatted research data, spanning representative current records. For the conditional compact case start from 134,299 bytes, add 8–19 kB per additional implementation (code plus retained launch/decision fields), and allow up to 1 kB per new dealer header. New catalog needs, architecture and evidence growth can exceed these ranges.

| Fully implemented roster | Current architecture estimate | Conditional compact estimate |
| --- | ---: | ---: |
| 11, Batch 3 | 500–535 kB | 174–229 kB |
| 13, Batch 4 | 514–563 kB | 190–267 kB |
| 25 | 718–1,331 kB | 286–507 kB |
| 50 | 1,143–2,931 kB | 486–1,007 kB |

These are planning ranges, not measured results. At Batch 3 the low estimate is borderline (499,584 bytes); higher estimates cross the budget. The **current** payload is below 500,000. Synthetic 13-dealer planning is under 50 ms. Six-dealer attached form submission and rendering-opportunity timings are under 100 ms, and 13-dealer detached results are a proxy only. Startup and representative frame probes recorded zero long tasks across both paths, and the maximum observed synchronous submission was 21.2 ms. Mobile local LCP was below 2.5 s. The measured retained heap does not demonstrate sustained unbounded growth. Keep the provisional targets and use crossings to trigger investigation. Physical iPhone, hosted cold starts and real 13-dealer submission remain release or future checkpoint measurements.

## Engineering validation time

Three sequential full functional runs followed the benchmarks, with fresh browser processes per deployment path. The root and nested timers include process and profile work, while the surrounding runner includes local server setup and shutdown. Chrome startup and fixture load costs were not independently isolated. Metadata validation includes document links, archives and historical preservation. Traceability runs the suite again to register IDs as part of the existing process.

| Step | #060A sample | #065A median | #065A range |
| --- | ---: | ---: | ---: |
| Command line | 0.190 s | 0.127 s | 0.126–0.215 s |
| Browser root | 0.817 s | 0.689 s | 0.659–0.747 s |
| Browser nested | 0.616 s | 0.686 s | 0.683–0.690 s |
| Browser runner total | 2.381 s | 2.321 s | 2.287–2.402 s |
| Metadata, links, preservation | 0.512 s | 0.499 s | 0.499–0.527 s |
| Acceptance integrity, separately timed | — | 0.515 s | 0.513–0.542 s |
| Traceability registration | 0.096 s | 0.131 s | 0.130–0.134 s |
| Traceability validation | 0.105 s | 0.102 s | 0.097–0.109 s |
| Git whitespace | 0.012 s | 0.010 s | 0.010–0.013 s |
| Complete flow | 3.295 s | 3.734 s | 3.679–3.898 s |

The new acceptance check contributes about 0.515 s. Excluding it for comparison gives about 3.219 s versus the old single 3.295 s run. No disproportionate tooling slowdown is established. All three runs passed **254 command-line tests** with **15 browser-only skips** and **269 browser tests at each path**, with zero failures. All 450 grade mapping cases, 311 scenarios, 168 referenced tests, 76 fixtures, 260 historical evidence records and four archives were preserved. Six scoped acceptance records matched the committed records and documented hashes. Four reviewed revision pairs were reproducible from the committed implementation and pre-acceptance metadata. The two earlier records bind to documented working-tree snapshots; their preserved hashes and acceptance references were checked without claiming exact reconstruction of those snapshots.

## Optimization priorities

No P0 blocker or P1 pre-Batch-3 change is justified. Existing dependencies, GitHub Pages and owner approval boundaries stay in place.

| Priority | Opportunity and evidence | Expected benefit, risk and validation | Timing |
| --- | --- | --- | --- |
| P2 | Compact generated metadata. Directory is 81.65% of startup and the candidate saves 330 kB uncompressed. | High potential delivery benefit, with medium/high generation and maintenance effort. Preserve authoritative data and scoped semantic equality using the C validation plan. Existing dependencies suffice. | Re-evaluate after the first two Batch 3 additions or a budget crossing; authorize separately before implementation. |
| P2 | Full minification. Saves 141 kB raw and 6.4 kB estimated gzip. | Lower risk than projection and lower transfer benefit. Low/medium build and freshness effort with exact parsed-object and startup checks. Keep evidence unchanged. | Evaluate if payload warning arrives before a projection is justified. |
| P3 | Dealer ID indexing. Repeated scan exists and 100-dealer current planning p95 is about 12 ms at 4× CPU. | Could remove the quadratic term. Low/medium implementation effort, with invalidation and order risks for editable dealers. Test order, failure and stale configuration cases. | Revisit if measured 13-dealer time grows or roster expands. |
| P3 | Evidence lookup indexing. Current evidence references are direct keys or limited scoped checks. | Little measured benefit now. Mapping scope incorrectly could change dispositions. Medium effort to validate across all historical and negative cases. | Monitor adapter-stage timings. |
| P3 | Prevalidate or cache adapter checks. Partial planner p95 is at most 1.20 ms for six real dealers at 4× CPU. | Small potential CPU saving, with fail-closed and stale configuration risk. Medium effort and explicit invalidation tests. | Revisit if validation becomes measurable in the hot path. |
| P3 | Incremental rendering or compact cards. Attached submit p95 in the disclosure-heavy case is 7.30 ms or less. | Could help dense future cards, with focus, clipboard, disclosure and accessibility regression risk. Medium effort and mobile browser verification. | Revisit for a measured attached-render or device bottleneck. |
| P3 | Lazy loading. Current cold readiness and LCP leave ample local margin. | May lower initial transfer but add first-search latency and offline complexity. Medium effort; measure hosted cold startup, cache, offline and first search together. | Physical-device and hosted release evaluation first. |
| P3 | Cache strategy. Warm metadata transfer was zero locally. | Host and PWA policy could improve repeat use. Requires cache-version and freshness tests and deployment evidence. | Review with authorized PWA delivery work. |
| P3 | Test-runner efficiency. Comparable validation time remains about three seconds. | Fixed Chrome overhead dominates, but a redesigned runner adds maintenance and may miss shared effects. Verify both mounts and full coverage if ever changed. | Retain full workflow. |
| P3 | Logger changes. DEBUG ring capped at 100 and repeated normal submissions retained no diagnostic entries. | No measured stability or latency benefit. Changes risk losing correlation, privacy or bounded retention. | Monitor only. |


## Local artifacts and release limits

Machine-readable root, nested and supplementary JSON, the projection script and estimates, and the timed validation log are in local temporary output. The historical JSON remains the comparison source alongside the committed #060A tables. The artifacts contain aggregate measurements and resource paths. Current authorization covers measurement only. Physical iPhone, Safari and Firefox release flows, offline/PWA and hosted network behavior remain release-level work.
