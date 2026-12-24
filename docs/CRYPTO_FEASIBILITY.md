# #081A cryptographic foundation and feasibility

**December 11, 2026 (US Central)** · Baseline `96d14ef85c23b3ffb3fdbc63920fe3eb637ce115`

**Current decision:** The owner approved the independent v4 HPKE profile in [#081A-4A](#081a-4a-approved-architecture-closeout). The earlier checkpoints below retain their original decisions and measurements.

## Checkpoint and decision (historical)

The isolated [crypto module](../tools/logging/crypto.mjs) implements the approved RSA-OAEP 3072/SHA-256, single-use AES-256-GCM and 600,000-iteration PBKDF2-HMAC-SHA-256 protocol. The v1 wire format uses binary fields, exact descriptor and routing shapes, strict algorithm/version/length checks, and fixed-order UTF-8 JSON arrays for unambiguous authenticated fields. Record key wrapping and key-pair verification use distinct OAEP labels. Wrapped private keys are namespace, vault generation, revision and fingerprint bound. The unlocked reader imports a non-extractable private key and checks the current lease before releasing plaintext. The locked writer imports only a public key. Password changes rewrap the private key without rewriting records. Synthetic examples never reach browser storage or the dealer runtime.

**Keep the integration checkpoint stopped for owner review.** Per-record RSA private operations make maximum exports infeasible on the measured desktop. A first page of 50 is comfortably within the 500 ms envelope on desktop in isolation. Finding the first match of a rare filter can require decrypting every row. This probe has no approved full-scan time threshold, but the measured latency warrants review.

Evaluate **batch key wrapping** as a separate security design. Seal a small, bounded batch's wrapping key to the same password-protected public key, then use native AES-KW to wrap its independently generated single-use AES-GCM record keys. This would replace a private operation per record with one per batch while preserving independent record AEAD, locked writes and individual deletion. Authenticate each record's batch reference, retain a batch key only while records refer to it, and cap any unlocked key cache. A batch key compromise affects its batch. Consider transaction and crash behavior, authenticated association, migration, quotas and small-batch sparsity before selecting a batch size. A worker can improve responsiveness, but moving the same RSA work off the main thread does not establish export speed. Cursor narrowing helps ordinary searches through already-approved metadata but cannot accelerate worst-case protected content matches. Keep the existing algorithms, capacities and gates for this checkpoint. [Approved design](PERSISTENT_LOGGING_DESIGN.md)

## Reproduction and methodology

Run these commands from the repository root with Node 22 or newer and a reference browser. The repository's documented VS Code bundled Node workflow also works.

```sh
node tests/activity-crypto.mjs
node tools/logging/run.mjs
node tools/logging/run.mjs --capacity-check
node tools/logging/run-browser.mjs /path/to/chrome
node tools/logging/run-browser.mjs /path/to/firefox firefox
python3 tests/validate_repository.py HEAD
```

The browser runner serves a fixed local asset list and starts a temporary browser profile. For a desktop browser with no automation, serve the checkout on loopback with the existing local HTTP procedure and open `/tools/logging/`. For physical iPhone, serve the same files over trusted HTTPS from an owner-controlled local test host. A plain HTTP LAN address does not provide the secure context required by this design. Navigate to `/tools/logging/` in Safari, run the test with the page visible and device awake, and save the JSON from the page. Record model, OS/browser release, power mode and whether other workload was active. The test page requests no dealer resources, uses only fixtures and requires no password entry. No files need to be deployed publicly.

The report uses nearest-rank p50/p95/max in milliseconds. Key operations and corpus runs use five samples, individual operations use 50. Each corpus contains 600 unique encrypted rows. Search mixes are a 12-result fixture and a compact no-result fixture. Diagnostic mixes use typical typed facts or an empty facts object. The paced writer runs 50 records with a 16 ms pause after each write, and the burst writer runs 600 records at width eight. Individual timings are serial. Scans and export serialization use width eight and an absent text match forces a full scan. The benchmark serializes each decoded record and discards its string. It does not create a complete downloadable file, run IndexedDB, join action records or measure end-to-end UI. Time an AES/RSA operation from invocation through promise completion. A 16 ms timer measures event-loop delay across the whole run. Capture Long Task observations when exposed and Chrome used JS heap range when available. JS heap sampling excludes browser-native key memory and is no retained-heap test.

Capacities divide decimal byte budgets by accounted envelope size. Accounting includes actual ciphertext, tag, IV and 384-byte RSA wrap, a canonical encoding of routing fields, and a 128-byte fixed allowance for index and row overhead. IndexedDB physical usage remains unmeasured. Scale measured 600-row p95 by the resulting record count to estimate capacity-equivalent work. `--capacity-check` measures one realistic search export serialization at each full record count, reusing a bounded corpus without omitting any decryption. `--exhaustive` performs three passes for all default and maximum corpora and both scan and export modes. That run can take many minutes. Results from any capacity-equivalent run do not represent complete file delivery. [Browser workflow](TESTING.md#local-regression-workflow)

## Measured desktop results

Apple M3, 8 GB, macOS 15.6.1 arm64. Headless Chrome 158.0.8127.109, headless Firefox 162.0 and Node 24.22.3 via VS Code. No CPU throttle. Values below are p50 / p95 / max in ms. With five samples, p95 is the maximum.

| Operation | Chrome | Node |
| --- | ---: | ---: |
| Generate pair | 104.8 / 415.9 / 415.9 | 170.4 / 387.4 / 387.4 |
| Setup including key generation | 203.5 / 378.9 / 378.9 | 219.9 / 333.8 / 333.8 |
| Unlock including key-pair check | 47.2 / 48.7 / 48.7 | 44.2 / 44.7 / 44.7 |
| Rewrap including two derivations | 91.1 / 91.3 / 91.3 | 87.3 / 88.0 / 88.0 |
| Search seal | 0.10 / 0.10 / 2.20 | 0.08 / 0.17 / 1.60 |
| Search open | 1.20 / 1.30 / 1.60 | 1.26 / 1.36 / 1.40 |
| Action seal | <0.10 / 0.10 / 0.10 | 0.06 / 0.08 / 0.14 |
| Action open | 1.10 / 1.20 / 1.30 | 1.26 / 1.35 / 1.43 |
| Diagnostic seal | <0.10 / 0.10 / 0.10 | 0.06 / 0.07 / 0.11 |
| Diagnostic open | 1.20 / 1.20 / 1.30 | 1.28 / 1.40 / 1.43 |
| Paced writes, 50 with delays | 871.9 / 887.2 / 887.2 | 865.3 / 879.0 / 879.0 |
| Burst writes, 600 | 24.5 / 53.6 / 53.6 | 26.6 / 54.7 / 54.7 |

Chrome's displayed clock resolved common individual seal durations only to 0.1 ms. Realistic search, action and diagnostic rows account for 4,036, 945 and 956 bytes respectively. Similar decrypt latencies across all three sizes and scan throughput near 850 rows/s indicate the per-record private operation dominates. For a 100 MB store with 103,842 compact searches, the five-second desktop gate would require processing more than 20,700 records/s before UI and export overhead.

| Chrome corpus | Bytes per record | First 50 p50/p95/max (ms) | 600-row no-match p50/p95/max (ms) | 600-row serialize p50/p95/max (ms) |
| --- | ---: | ---: | ---: | ---: |
| Realistic search | 4,036 | 56.2 / 57.2 / 57.2 | 697.6 / 704.4 / 704.4 | 698.9 / 719.3 / 719.3 |
| Compact search | 963 | 58.1 / 58.5 / 58.5 | 699.0 / 703.1 / 703.1 | 697.7 / 702.4 / 702.4 |
| Realistic diagnostic | 956 | 57.6 / 58.0 / 58.0 | 693.2 / 694.8 / 694.8 | 697.5 / 702.4 / 702.4 |
| Compact diagnostic | 904 | 58.1 / 58.2 / 58.2 | 693.3 / 694.4 / 694.4 | 692.8 / 700.7 / 700.7 |

| Chrome corpus | Default/max records | Default/max no-match estimate (s) | Default/max serialize estimate (s) |
| --- | ---: | ---: | ---: |
| Realistic search | 4,955 / 24,777 | 5.8 / 29.1 | 5.9 / 29.7 |
| Compact search | 20,768 / 103,842 | 24.3 / 121.7 | 24.3 / 121.6 |
| Realistic diagnostic | 5,230 / 52,301 | 6.1 / 60.6 | 6.1 / 61.2 |
| Compact diagnostic | 5,530 / 55,309 | 6.4 / 64.0 | 6.5 / 64.6 |

A separate Node capacity-equivalent check measured **6.62 s** for a realistic default history (4,955 decryptions) and **32.73 s** for a realistic maximum history (24,777 decryptions), one sample each with JSON serialization. The measured maximum is 6.5 times the five-second desktop budget before file delivery. The compact worst case in the table is an estimate, and diagnostic capacity estimates were derived from the repeated 600-row probes.

Chrome reported eight Long Tasks in the full benchmark, including one of 7.3 s, with timer-lag p50/p95/max 0.0 / 1.2 / 7,302.7 ms across 458 samples. These aggregate numbers cover the DevTools-driven harness and cannot attribute stalls to paced use or a specific operation. Sampled browser JS heap ranged from 0.85 to 24.1 MB. Node timer-lag p50/p95/max was 0.27 / 1.05 / 6.19 ms over 2,472 samples. Node did not expose browser memory or Long Task metrics.

### Firefox cross-check

Firefox's clock resolved short operations only to 1 ms. The native-profile launch succeeded after the first invocation exited early.

| Operation | Firefox p50 / p95 / max (ms) |
| --- | ---: |
| Generate pair | 366 / 367 / 367 |
| Setup including key generation | 288 / 829 / 829 |
| Unlock including key-pair check | 8 / 10 / 10 |
| Rewrap including two derivations | 69 / 70 / 70 |
| Search seal / open | <1 / 1 / 1 · 7 / 8 / 10 |
| Action seal / open | <1 / 1 / 1 · 7 / 8 / 9 |
| Diagnostic seal / open | <1 / 1 / 1 · 7 / 11 / 28 |
| Paced writes, 50 with delays | 846 / 870 / 870 |
| Burst writes, 600 | 51 / 53 / 53 |

| Firefox corpus | First 50 p50/p95/max (ms) | 600-row no-match p50/p95/max (ms) | 600-row serialize p50/p95/max (ms) | Default/max no-match estimate (s) | Default/max serialize estimate (s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Realistic search | 197 / 251 / 251 | 2,156 / 2,242 / 2,242 | 2,132 / 2,216 / 2,216 | 18.5 / 92.6 | 18.3 / 91.5 |
| Compact search | 182 / 235 / 235 | 2,154 / 2,225 / 2,225 | 2,143 / 2,422 / 2,422 | 77.0 / 385.1 | 83.8 / 419.2 |
| Realistic diagnostic | 180 / 183 / 183 | 2,142 / 2,213 / 2,213 | 2,139 / 2,144 / 2,144 | 19.3 / 192.9 | 18.7 / 186.9 |
| Compact diagnostic | 179 / 181 / 181 | 2,140 / 2,143 / 2,143 | 2,166 / 2,193 / 2,193 | 19.8 / 197.5 | 20.2 / 202.2 |

Firefox's timer lag was 0 / 1 / 72 ms over 6,217 samples. Long Task and JS heap observations were unavailable. Its bulk results corroborate the export blocker and show why the Chrome measurements alone should not be treated as cross-browser throughput.

## Remaining checks

Safari 26.2 rejected WebDriver session creation because remote automation is disabled. No settings were changed. Safari and physical iPhone metrics require reference verification. Chrome, Firefox and Node establish an early export blocker. Startup, synchronous handler, workspace, quota, paced Long Task and long-run retention gates need later integrated acceptance. No performance target was relaxed. No persistent storage, logging hooks or Activity UI were added.

## Validation

The standalone security fixtures passed. They cover randomized independent AES keys and IVs, three record types, a public-only crypto provider, wrong password, malformed and unsupported versions, iteration bounds, ciphertext, wrapped-key, tag and routing tampering, an authenticated key-pair mismatch, rewrap compatibility and stale unlock/read/rewrap guards. The crypto module validates transport parameters and record class/routing consistency. Criteria-specific and event-catalog admission policies remain caller responsibilities for storage integration.

CLI regression passed 344 with 22 browser-only skips and 1,832 exact comparisons. Sequential root and nested Chrome regression each passed 364 with 1,847 comparisons. Traceability, whitespace, privacy and repository validation passed. All 12 accepted dealer records and existing production assets match the baseline.

## #081A-1 batch performance remediation

This checkpoint compares isolated envelopes and keeps the v1 per-record RSA baseline and its security fixtures. No production wire format or security policy changed. The two batch candidates use native RSA-OAEP to seal a fresh 256-bit batch key, then use either AES-KW or AES-GCM to wrap independent, fresh, single-use record AES-GCM keys. A separate P-256 ECDH/HKDF/AES-KW screen measures per-record key management without payload AEAD or a password-wrapped private-key lifecycle. Keep the previously approved algorithms in production pending an owner decision.

### Security and lifecycle analysis

- **Locked writer lifetime.** Generate a random 32-byte seed only when flushing one bounded group. RSA-seal it under the vault public key and import a non-extractable handle with only `wrapKey` permission. Wipe the raw buffer when sealing/import settles, then drop the wrap-only handle after that flush. The batch never resumes with the same key. Keep neither a symmetric key nor a reusable write handle in IndexedDB, a cache, cross-tab messages or a later flush. JS cannot guarantee erasure of native copies. Malicious running code could intercept the seed during that window, exposing at most that batch rather than the single record key in v1. The proposed upper bound is 256 records and 256 KiB of queued plaintext per writer, with at most one flush in progress per tab. The prototype bounds each crypto micro-batch to 16 operations. A larger queued flush needs both byte and row guards in integration.
- **Envelope integrity.** Bind protocol, algorithm, vault namespace/generation/fingerprint, store and opaque batch ID to the RSA-OAEP label. Bind the batch ID, ordinal and existing routing metadata to every record's payload AEAD. The AES-GCM wrapping variant also authenticates that record context in the key wrap and uses a unique ordinal-derived IV under its single-use batch key. AES-KW has no GCM nonce management for wrapping. Fresh per-record keys and IVs protect payloads in both variants, and authenticated payload delivery occurs only after integrity checks. Treat unwrap and decrypt errors as one failure surface. Public-key writers still permit fabricated envelopes from anyone with the public key.
- **Lock boundary.** Lock clears the password-derived reader's private-key reference, the current batch unwrap handle, decrypted views and plaintext buffers that can be released. Guard each asynchronous delivery with the existing lease. The prototype exposes one current batch to the unlocked reader and checks its lease on every open. A wrap-only handle is not a decryption handle. A persistent native `CryptoKey` or a long-lived symmetric key would extend exposure to local profile copies or process compromise and is outside this proposal. An exposed transient raw seed would reveal up to one batch. A compromise of the vault private key retains the existing whole-vault impact. The clear batch ID and ordinal add an observable grouping and position signal alongside existing timestamps, categories and sizes. Owner approval of this metadata and exposure is required.
- **Sealing, crash recovery and concurrent writers.** Use one independent random ID/key per immutable group, per tab and store. Publish a header, records and header reference counts together in one transaction after crypto. Validate current vault, category and URL policy generations before committing. Failed or aborted transactions publish neither rows nor headers. A quota retry can reuse already sealed ciphertext and record IDs, with no extra GCM invocation. Never reuse a failed batch's seed with revised inputs. Separate categories avoid cross-category exposure or references. Queue flush on bounded latency, row count or byte budget. Tab termination may lose only pending groups. Concurrent tabs never share an open batch or nonce counter.
- **Partial deletion and rotation.** Use per-row age and severity indexes and count each header once against its category's capacity. Removing one row decrements the header's reference count in the same transaction and preserves all survivor ciphertext. Cascade deleted searches to actions and account the relevant headers in the same transaction. Delete the header when its last reference disappears. Verify counts and remove orphans in bounded maintenance. An isolated surviving row still needs a private operation for its header, making sparse batches a material worst case. Deleting rows locally cannot revoke previously copied ciphertext and headers.
- **URL scrubbing and migration.** Require unlock for scrub or compaction. Re-encrypt surviving sanitized rows into new sealed groups with unchanged row IDs/timestamps, new keys and IVs, revision checks and atomic header reference updates. Keep the existing scrub visibility barrier. Never append to an old group. Mixed-version reads must handle both versions after unlock. Migrate v1 or compact sparse v2 after unlock in resumable bounded transactions, with matching policy generations and orphan cleanup. The first pass through a sparse corpus still incurs its original private operation count, and both compaction and migration add work and may require extra temporary quota. Password rewrap only replaces the vault private-key descriptor and leaves all envelopes intact.

### Prototype methodology

Use synthetic search, action and diagnostic fixtures. A 512-row realistic search corpus compares both modes at 1, 16, 64 and 256 rows per group, with five samples of seal, first-50, absent-match and open/serialize. Public-only locked seal completes before the reader exists. The paced probe makes 64 arrivals 16 ms apart, flushing groups of four. Each capacity case accounts for ciphertext, tags, IVs, row wraps, authenticated routing data and a 128-byte row/header allowance. It repeats decryptions on a bounded corpus to reach actual default and maximum record counts. It unwraps every logical batch on each pass, constructs a full synthetic export Blob and separately runs an absent-match filter. Full workloads have three repetitions with nearest-rank p50/p95/max. These are crypto and serialization timings, with no IndexedDB scan, file delivery, action join or export/redaction UI pipeline. Reuse of a 512-row corpus does not model full store residency, fragmentation or physical quota.

Use up to 256 rows per AES-KW group for capacity-equivalent packed comparisons, and 64 independently sealed singletons to estimate pathological fragmentation. The initial idealized Node and Chrome runs used full groups. The revised probe also applies a 256 KiB input limit per group, so realistic searches can fill a group well before 256 rows. Apply the same byte allowances to both. Absolute counts are larger than v1 because per-row wrapping overhead is lower. Compare time per byte and rate, alongside the original v1 results above. Browser timer lag, Long Task support and sampled JS heap remain partial responsiveness evidence. The HTML runner only starts on request and can be run on an owner-controlled trusted HTTPS origin on iPhone with no dealer access.

```sh
node tests/activity-batches.mjs
node tools/logging/run-batches.mjs
node tools/logging/run-batches.mjs --quick
node tools/logging/run-browser.mjs /path/to/chrome chrome batch
node tools/logging/run-browser.mjs /path/to/firefox firefox batch
```

On iPhone, use the same synthetic page and trusted HTTPS setup above, then select **Run batch benchmark with full capacity workloads**. Keep the page visible, record model, OS/Safari version and power settings, and retain the JSON report. Compare p95 for each maximum compact and realistic Blob with the 10-second iPhone gate. Desktop gates still apply to each supported reference browser. Verify lower-level checks before interpreting a fast result as an end-to-end pass.

### Comparative desktop results

Same Apple M3 / 8 GB desktop as #081A. Node 24.22.3, Chrome 158 and Firefox 162 where reported. The values below are p50 / p95 / max. With three or five samples, p95 is the run maximum.

| Platform | Wrapper | Rows per group | Seal 512 (ms) | First 50 (ms) | No-match 512 (ms) | JSON Blob 512 (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Node | AES-KW | 1 | 40.2 / 41.8 / 41.8 | 64.6 / 64.8 / 64.8 | 660.7 / 670.4 / 670.4 | 674.2 / 709.2 / 709.2 |
| Node | AES-KW | 16 | 13.7 / 16.0 / 16.0 | 6.2 / 6.4 / 6.4 | 52.9 / 54.1 / 54.1 | 54.4 / 55.3 / 55.3 |
| Node | AES-KW | 64 | 11.9 / 15.5 / 15.5 | 2.4 / 2.6 / 2.6 | 21.1 / 26.8 / 26.8 | 21.6 / 25.5 / 25.5 |
| Node | AES-KW | 256 | 10.6 / 24.7 / 24.7 | 2.3 / 2.4 / 2.4 | 13.3 / 18.2 / 18.2 | 13.8 / 18.7 / 18.7 |
| Node | AES-GCM | 1 | 38.4 / 62.3 / 62.3 | 66.0 / 68.7 / 68.7 | 679.8 / 682.5 / 682.5 | 706.0 / 718.1 / 718.1 |
| Node | AES-GCM | 16 | 15.8 / 18.7 / 18.7 | 6.6 / 6.9 / 6.9 | 55.7 / 93.9 / 93.9 | 57.0 / 59.6 / 59.6 |
| Node | AES-GCM | 64 | 13.0 / 17.5 / 17.5 | 2.6 / 2.8 / 2.8 | 24.1 / 26.0 / 26.0 | 24.1 / 39.1 / 39.1 |
| Node | AES-GCM | 256 | 13.0 / 18.3 / 18.3 | 2.7 / 2.9 / 2.9 | 16.2 / 18.1 / 18.1 | 20.1 / 28.6 / 28.6 |
| Chrome | AES-KW | 1 | 24.5 / 29.4 / 29.4 | 60.3 / 61.5 / 61.5 | 622.6 / 635.0 / 635.0 | 622.9 / 640.7 / 640.7 |
| Chrome | AES-KW | 16 | 9.5 / 10.6 / 10.6 | 5.7 / 5.8 / 5.8 | 47.2 / 50.3 / 50.3 | 49.2 / 50.4 / 50.4 |
| Chrome | AES-KW | 64 | 8.5 / 10.2 / 10.2 | 2.1 / 2.2 / 2.2 | 19.9 / 24.6 / 24.6 | 19.1 / 30.2 / 30.2 |
| Chrome | AES-KW | 256 | 9.0 / 10.6 / 10.6 | 2.1 / 2.2 / 2.2 | 10.4 / 10.7 / 10.7 | 12.0 / 15.1 / 15.1 |
| Chrome | AES-GCM | 1 | 23.3 / 26.0 / 26.0 | 58.6 / 59.0 / 59.0 | 601.9 / 619.4 / 619.4 | 608.3 / 615.9 / 615.9 |
| Chrome | AES-GCM | 16 | 10.2 / 22.6 / 22.6 | 5.5 / 5.7 / 5.7 | 45.6 / 45.6 / 45.6 | 50.1 / 54.4 / 54.4 |
| Chrome | AES-GCM | 64 | 9.1 / 10.3 / 10.3 | 2.2 / 2.3 / 2.3 | 18.9 / 23.9 / 23.9 | 20.2 / 27.0 / 27.0 |
| Chrome | AES-GCM | 256 | 8.7 / 9.9 / 9.9 | 2.1 / 2.3 / 2.3 | 11.1 / 13.6 / 13.6 | 14.3 / 16.0 / 16.0 |
| Firefox | AES-KW | 1 | 92.0 / 96.0 / 96.0 | 357.0 / 359.0 / 359.0 | 3681.0 / 3724.0 / 3724.0 | 3672.0 / 3768.0 / 3768.0 |
| Firefox | AES-KW | 16 | 16.0 / 18.0 / 18.0 | 29.0 / 30.0 / 30.0 | 238.0 / 238.0 / 238.0 | 236.0 / 239.0 / 239.0 |
| Firefox | AES-KW | 64 | 13.0 / 15.0 / 15.0 | 8.0 / 9.0 / 9.0 | 67.0 / 70.0 / 70.0 | 71.0 / 74.0 / 74.0 |
| Firefox | AES-KW | 256 | 12.0 / 12.0 / 12.0 | 8.0 / 9.0 / 9.0 | 24.0 / 31.0 / 31.0 | 24.0 / 26.0 / 26.0 |
| Firefox | AES-GCM | 1 | 89.0 / 91.0 / 91.0 | 354.0 / 359.0 / 359.0 | 3635.0 / 3686.0 / 3686.0 | 3652.0 / 3664.0 / 3664.0 |
| Firefox | AES-GCM | 16 | 16.0 / 23.0 / 23.0 | 29.0 / 30.0 / 30.0 | 239.0 / 240.0 / 240.0 | 237.0 / 238.0 / 238.0 |
| Firefox | AES-GCM | 64 | 12.0 / 16.0 / 16.0 | 8.0 / 9.0 / 9.0 | 68.0 / 71.0 / 71.0 | 67.0 / 69.0 / 69.0 |
| Firefox | AES-GCM | 256 | 11.0 / 12.0 / 12.0 | 8.0 / 9.0 / 9.0 | 25.0 / 27.0 / 27.0 | 26.0 / 28.0 / 28.0 |

Packed AES-KW capacity runs below constructed a complete synthetic Blob. Node used newline-delimited JSON during the initial capacity check. Browser runs constructed a JSON array envelope. Sparse figures are estimates from 64 single-row groups and include the larger accounted header overhead. The first browser run used DevTools await-promise. A separate Chrome run, where listed, invokes the page UI and explicitly yields between slices.

| Platform | Corpus | Capacity MB | Records | Blob MB | Blob p50/p95/max (s) | Filter p50/p95/max (s) | Sparse Blob estimate (s) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Node | Search realistic | 20 | 5352 | 17.8 | 0.15 / 0.16 / 0.16 | 0.15 / 0.15 / 0.15 | 17.1 |
| Node | Search realistic | 100 | 26760 | 89.2 | 0.76 / 0.76 / 0.76 | 0.74 / 0.74 / 0.74 | 85.3 |
| Node | Search compact | 20 | 30128 | 7.8 | 0.65 / 0.68 / 0.68 | 0.64 / 0.69 / 0.69 | 33.8 |
| Node | Search compact | 100 | 150643 | 39.2 | 3.25 / 3.29 / 3.29 | 3.23 / 3.25 / 3.25 | 169.0 |
| Node | Diagnostics realistic | 5 | 7612 | 1.9 | 0.17 / 0.17 / 0.17 | 0.17 / 0.22 / 0.22 | 5.6 |
| Node | Diagnostics realistic | 50 | 76125 | 19.3 | 1.65 / 1.65 / 1.65 | 1.62 / 1.63 / 1.63 | 56.1 |
| Node | Diagnostics compact | 5 | 8267 | 1.7 | 0.18 / 0.18 / 0.18 | 0.18 / 0.19 / 0.19 | 5.8 |
| Node | Diagnostics compact | 50 | 82670 | 16.7 | 1.78 / 1.80 / 1.80 | 1.74 / 1.76 / 1.76 | 58.1 |
| Chrome | Search realistic | 20 | 5352 | 17.8 | 0.14 / 0.14 / 0.14 | 0.12 / 0.12 / 0.12 | 5.7 |
| Chrome | Search realistic | 100 | 26760 | 89.2 | 0.73 / 0.78 / 0.78 | 0.61 / 0.72 / 0.72 | 28.4 |
| Chrome | Search compact | 20 | 30128 | 7.8 | 0.52 / 0.53 / 0.53 | 0.51 / 0.54 / 0.54 | 18.9 |
| Chrome | Search compact | 100 | 150643 | 39.2 | 2.65 / 2.67 / 2.67 | 2.60 / 2.63 / 2.63 | 94.4 |
| Chrome | Diagnostics realistic | 5 | 7612 | 1.9 | 0.13 / 0.14 / 0.14 | 0.13 / 0.13 / 0.13 | 4.9 |
| Chrome | Diagnostics realistic | 50 | 76125 | 19.3 | 1.34 / 1.35 / 1.35 | 1.32 / 1.33 / 1.33 | 49.1 |
| Chrome | Diagnostics compact | 5 | 8267 | 1.7 | 0.14 / 0.15 / 0.15 | 0.15 / 0.15 / 0.15 | 5.0 |
| Chrome | Diagnostics compact | 50 | 82670 | 16.7 | 1.43 / 1.50 / 1.50 | 1.42 / 1.45 / 1.45 | 49.8 |
| Firefox | Search realistic | 20 | 5345 | 17.8 | 0.64 / 0.69 / 0.69 | 0.64 / 0.64 / 0.64 | 33.1 |
| Firefox | Search realistic | 100 | 26725 | 89.1 | 3.19 / 3.21 / 3.21 | 3.14 / 3.17 / 3.17 | 165.3 |
| Firefox | Search compact | 20 | 30128 | 7.8 | 1.24 / 1.24 / 1.24 | 1.31 / 1.37 / 1.37 | 122.9 |
| Firefox | Search compact | 100 | 150643 | 39.2 | 6.32 / 6.41 / 6.41 | 6.28 / 6.29 / 6.29 | 614.4 |
| Firefox | Diagnostics realistic | 5 | 7612 | 1.9 | 0.31 / 0.32 / 0.32 | 0.32 / 0.34 / 0.34 | 33.2 |
| Firefox | Diagnostics realistic | 50 | 76125 | 19.3 | 3.14 / 3.22 / 3.22 | 3.16 / 3.18 / 3.18 | 332.0 |
| Firefox | Diagnostics compact | 5 | 8267 | 1.7 | 0.35 / 0.39 / 0.39 | 0.34 / 0.37 / 0.37 | 30.4 |
| Firefox | Diagnostics compact | 50 | 82670 | 16.7 | 3.43 / 3.44 / 3.44 | 3.57 / 3.57 / 3.57 | 304.1 |
| Chrome page/yield | Search realistic | 20 | 5345 | 17.8 | 0.20 / 0.21 / 0.21 | 0.19 / 0.19 / 0.19 | 5.9 |
| Chrome page/yield | Search realistic | 100 | 26725 | 89.1 | 1.06 / 1.06 / 1.06 | 0.95 / 1.04 / 1.04 | 29.4 |
| Chrome page/yield | Search compact | 20 | 30128 | 7.8 | 0.51 / 0.53 / 0.53 | 0.51 / 0.53 / 0.53 | 18.9 |
| Chrome page/yield | Search compact | 100 | 150643 | 39.2 | 2.79 / 2.89 / 2.89 | 2.67 / 2.72 / 2.72 | 94.6 |
| Chrome page/yield | Diagnostics realistic | 5 | 7612 | 1.9 | 0.14 / 0.15 / 0.15 | 0.14 / 0.14 / 0.14 | 4.8 |
| Chrome page/yield | Diagnostics realistic | 50 | 76125 | 19.3 | 1.46 / 1.52 / 1.52 | 1.39 / 1.40 / 1.40 | 47.7 |
| Chrome page/yield | Diagnostics compact | 5 | 8267 | 1.7 | 0.18 / 0.19 / 0.19 | 0.16 / 0.17 / 0.17 | 5.3 |
| Chrome page/yield | Diagnostics compact | 50 | 82670 | 16.7 | 1.60 / 1.66 / 1.66 | 1.50 / 1.56 / 1.56 | 53.4 |

| Platform | Paced locked flush (ms) | Paced timer lag (ms) | Paced tasks ≥50 ms | Highest sampled capacity JS heap MB | Longest observed capacity task (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Node | Not collected | Not collected | Not collected | Unavailable | Unavailable |
| Chrome | 1.2 / 2.6 / 2.6 | 0.0 / 1.5 / 5.3 | 0 | 59.2 | 15732 |
| Firefox | 1.0 / 9.0 / 9.0 | 0.0 / 1.0 / 11.0 | Unavailable | Unavailable | Unavailable |
| Chrome page/yield | 1.0 / 1.5 / 1.5 | 0.0 / 2.2 / 2.5 | 0 | 325.0 | 95 |

Timer lag and Long Task data cover the synthetic harness. Browser heap excludes native buffers and Blob backing storage. The initial DevTools-driven Chrome maximum compact search workload showed a single 15.7-second observed task across the repeated phase. Do not interpret that as an individual handler duration. Benchmarks do not establish the integrated paced Long Task gate.

| Platform | P-256 write per row (ms) | P-256 unwrap 128 (ms) |
| --- | ---: | ---: |
| Chrome | 0.10 / 0.20 / 0.70 | 8.10 / 8.50 / 8.50 |
| Firefox | 0.00 / 1.00 / 4.00 | 9.00 / 10.00 / 10.00 |
| Chrome page/yield | 0.10 / 0.20 / 29.90 | 8.30 / 14.40 / 14.40 |

The P-256 probe includes a 65-byte public point and 40-byte AES-KW wrapped key per record. On Chrome, the initial 8.5 ms p95 at width 16 implies about 9.1 seconds at 137,000 compact rows after allowing for the larger key encoding before payload authentication, serialization or file delivery. That lower bound gives no five-second desktop headroom at compact maximum size.

### Gate assessment

- Packed AES-KW cut the Node maximum realistic history probe from 32.73 s with per-record RSA to 0.76 s p95 with batching, while the modeled count rose from 24,777 to 26,760 records as per-row overhead fell. The page-driven Chrome run constructed the packed compact 100 MB history Blob in 2.89 s p95 at 150,643 records. That leaves 2.11 s for storage, joining, redaction and delivery under the five-second desktop gate. Firefox took 6.41 s at that same compact count and missed the gate with crypto and Blob creation alone. The realistic 100 MB bound of 256 KiB per group produced 74-row groups and a short tail in both browsers.
- Sparse survival invalidates a dense-only pass. The compact maximum used 589 unwraps in packed groups. The modeled one-survivor workload still fits approximately 80,906 groups under the same cap. The first Chrome estimate was 94.4 s and Firefox's was 614.4 s. Low steady arrival rates can also produce undersized groups without deletion. Those are projections from measured single-group scans. The proposed explicit lock handling and independent deletion rules permit that sparse state.
- The page-driven Chrome run yielded between approximately 8 ms slices. Paced groups of four had 1.0 / 1.5 / 1.5 ms flush time and zero observed Long Tasks. The 64-action probe in 16-row groups accounted for 43,412 bytes and measured 1.8 / 3.6 / 3.6 ms to seal and 5.4 / 6.0 / 6.0 ms to open. Maximum realistic history export phases still recorded up to a 95 ms Long Task and sampled up to 325 MB of JS heap. Those bulk measurements include temporary results and browser scheduling. They are neither an end-to-end heap measurement nor a paced-handler failure. The first CDP-triggered run overstated apparent uninterrupted task durations relative to this UI-driven measurement. The runner now waits for the page's click handlers to be registered.
- Initial Chrome and Firefox probes sealed headers in up to 0.2 ms and 2 ms respectively. That measures the import/seal path with the transient seed and does not bound native erasure or suspended work. First-50 access was fast in packed desktop samples. Rare content filters and large exports remain separate gates. Safari WebDriver automation was unavailable at #081A and no browser preferences were changed. Physical iPhone performance remains unmeasured. None of these profiles establishes the 10-second iPhone export target.

### Proposed design amendments for owner review

1. Keep v1 and reserve a distinct batch envelope version. Pilot RSA-OAEP with AES-KW for sealed groups. AES-GCM wrapping adds nonce state and slightly more per-row storage with no demonstrated advantage. Authenticate routing and batch identity at both envelope layers. Retain one short-lived, wrap-only flush key per writer and bound group size by both records and bytes. Abandon use of that key if a flush fails or exceeds its deadline. A watchdog can prevent publication after a deadline while native operations may still finish later.
2. Add a separate header entry with category usage and a reference count, and account for fragmented headers against the existing cap. Specify whether the current 16-mutation transaction limit applies to prepared rows within a larger atomic group write or whether a smaller group will ship. Measure the storage commit cost before asking to change that limit. Small flushes and action-heavy workloads can produce mostly singletons even without deletions.
3. Preserve all clear metadata limits except the explicitly reviewed proposal for opaque group ID and ordinal. Keep the 15-minute lock, locked restarts, independent pruning and password rewrap. Ensure writes continue across lock without retaining an unwrap-capable handle. Test a close, timeout or stale generation during flush, partial reference deletion, crash recovery, concurrent appends, scrubbing and resumable mixed-version migration before integration.
4. Prototype an unlocked export worker that owns the reader key and terminates on lock. Use a chronological merge over interleaved groups. Avoid re-unwrapping the same group for every non-adjacent row, with a bounded unlocked cache discarded on lock. Benchmark packed, paced-small and sparse surviving distributions with actual storage and file output. Compaction may improve later exports but can't guarantee the first sparse export gate. Per-record P-256 is a candidate only if the full key lifecycle, authenticated envelope and target-browser maximum workloads prove sufficient.

**Recommendation:** approve further bounded feasibility work on immutable AES-KW groups only if the narrower threat model is acceptable. Hold architecture adoption and storage integration until sparse and paced workloads, actual file export and physical iPhone data demonstrate headroom. No gate, capacity or privacy setting was changed.

### Validation and regression disposition

Both v1 and batch synthetic security fixtures passed. The browser benchmark ran on Chrome and Firefox using local temporary profiles. The original CLI regression recorded 344 passes with 22 browser-only skips and 1,832 exact model comparisons. The first Chrome pair recorded 364 root passes and 363 nested passes, with a ComicLink initialization timeout on nested. The first-failure frame state is recorded in the [test log](TESTING.md#081a-1-batch-crypto-verification). One diagnostic confirmation passed 364 at each path with 1,847 exact comparisons each. The successful confirmation leaves the intermittent cause unresolved. No timeout was changed and the bounded release protocol remains unchanged. Traceability, whitespace, privacy and repository preservation checks passed. Production files and all twelve accepted dealer records match the baseline.

## #081A-2 architecture and fragmentation feasibility

This checkpoint adds a disposable synthetic IndexedDB probe and leaves the approved v1 envelope unchanged. No production module imports the probe. The previous in-memory results above remain a separate measurement.

### Threat-model decision

**Reject a persisted symmetric wrap-only key for the copied-profile requirement.** The disposable IndexedDB check writes a synthetic, non-extractable AES-KW handle with only `wrapKey` permission, reloads it on another connection, and exercises its permissions. A compliant web API can restore the wrap capability and refuse both raw export and unwrap. This is an API capability boundary. It is independent of how a copied profile represents the underlying key. Chromium's clone implementation serializes symmetric key data for its embedder, and Blink documents that this serialized data is invisible to web pages even if the embedder saves plaintext bytes. A browser key handle takes no input from the vault password when restored. Relying on non-extractability, OS profile permissions or unspecified browser storage encryption would drop the approved confidentiality guarantee for copied profiles. This conclusion follows from the browser code and API probe. No real profile or key was copied or inspected. [Chromium serialization implementation](https://chromium.googlesource.com/chromium/src/+/ea9e38bb9e5d051d8c61b17d5e057dfcc452c9db/components/webcrypto/algorithm_implementation.cc#98) · [Blink visibility and persistence contract](https://chromium.googlesource.com/chromium/src/+/05f9ab8a4ed78b8a0730fde9c4dee2f046c5dd39/third_party/blink/public/platform/web_crypto.h) · [Web Crypto API permissions](https://developer.mozilla.org/en-US/docs/Web/API/CryptoKey/extractable)

| Candidate | Locked-state and copied-profile impact | Disposition |
| --- | --- | --- |
| Immutable RSA/AES-KW groups | Public-only writer with a transient raw seed. A seed leak covers its group, up to 256 rows, while persisted material remains encrypted to the password-protected vault key. Batch ID and ordinal expose storage grouping and order. | Measure actual fragmented first exports, with worker and bounded key cache. |
| Persist a symmetric wrap-only key | Password-independent recovery by the browser. API usage flags cannot prevent a copied-profile reader from recovering or reinterpreting browser serialization. Scope would grow to all groups associated with the persisted key. | Rejected. |
| Persist the symmetric key encrypted under the password | Protects copied key bytes. A locked writer cannot restore the key after restart, so continuing recording would require a separate public-key path and fragmented envelopes. | Fails continuous locked recording as a standalone design. |
| Hold an in-memory wrap-only key between flushes | Changes from one flush's lifetime to the retention interval, expands the number of records exposed per memory compromise, and cannot span a restart without unsafe persistence. | No approval assumed. Low-frequency or restarted capture still yields small groups. |
| Fresh X25519 or P-256 encapsulation per immutable group | An alternative password-wrapped recipient private key could preserve the approval boundary, with ephemeral public material and versioned HKDF context per group. A complete design needs authenticated domain context, validated keys, interoperable import and malicious input tests. | Native key-recovery screening only. No password lifecycle, production envelope, or end-to-end candidate pass was demonstrated. |
| Compaction after unlock | Keeps lock confidentiality if the unlocked worker owns the private key. Rewrites encrypted survivors into new groups, retains stable record IDs and performs atomic reference-count updates. Delays or races need revision checks. Copied old ciphertext and keys survive deletion. | Does not improve an uncompacted first export. Requires temporary quota and at least one complete expensive read before improving future scans. |

For either immutable-group candidate, the additional grouping metadata is a 16-byte random ID (32 hex characters in the probe) plus an ordinal in the range 0–255. The key exposure change is a 32-byte transient flush seed covering up to 256 rows instead of one row. The raw seed lasts through header sealing and import. The wrap-only handle lasts through the flush and has no disk or cross-tab lifetime. The X25519 header prototype holds a 32-byte ephemeral public point and a 40-byte AES-KW-wrapped seed, versus 384 wrapped bytes for RSA. The password-protected descriptor still encloses the private key. The new 72-byte header saves 312 bytes per group. It changes the accounting density and can fit more singleton groups under the same cap.

Both candidates preserve independent row deletion. The last reference removes that header from the live IndexedDB graph. Existing backups, copied profiles and previously exported Blobs are outside that deletion operation. An unlocked compactor could reseal current survivors, and this would leave old copies of the removed rows intact. No duration or keystroke-based retention exception was introduced.

### Synthetic IndexedDB and worker procedure

The seeder creates unique randomized envelopes and writes immutable headers and retained rows to a fresh database. A different worker closes and reopens the database for each export, with the reader unlocked from the synthetic password descriptor. This approximates restart of the capture/read context. It leaves an actual browser restart of the full device workload unverified. Scenario chronology is synthetic rather than hours of wall-clock waits. The paced shape limits each writer to two saved searches per group, with three actions each in independently sealed action groups. Fragmentation seals eight parent rows per header and persists three survivors, with one action per survivor. The singleton case keeps one of two. The packed realistic case is action-heavy and holds 64 parents per group. Compact packed keeps 256 smaller parent rows with no actions. Separate security cases perform actual transaction abort, cross-connection writes, stale-generation rejection and header deletion.

The default and maximum targets are 20 MB and 100 MB of modeled history accounting using live envelopes and a 128-byte structural allowance. Physical database bytes and quota differ. Each export walks chronological IndexedDB pages of at most 96 parents, loads joins by indexed parent order and reads missing headers. It opens at most eight header groups concurrently and keeps at most 16 unlocked handles. It restores chronological ordering after grouped opens and redacts criteria, URLs and correlation IDs before serializing. It creates a complete UTF-8 JSON Blob and validates the first chunk's redaction. It does not dispatch a download of synthetic data. Times exclude seeding and present unlock separately. Export elapsed includes retrieval through Blob creation, and delivered elapsed also includes worker setup/result messaging. Blob/string buffering belongs to the worker. The page metrics capture window JS heap when available, not full process or worker peak memory. The page records timer lag and Long Tasks where supported. A canceled export terminates the disposable reader worker after progress and withholds the output. Scope of the cancellation fixture is no result publication, not proven synchronous erasure of browser-internal crypto memory.

Each capacity measurement is a single exploratory run per shape and browser. Such times can establish a miss, and cannot establish reliable p95 headroom. The native profile separately times RSA decrypt, RSA plus batch key import, AES-KW plus record key import, AES-GCM authentication, UTF-8 decode and schema validation. It tests RSA scheduling widths 1, 4, 8 and 16 and an X25519/HKDF key-only screen when available. Native stage measurements include promise scheduling. Do not add overlapping stage measurements as though they were serial wall time.

```sh
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-smoke
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-full
node tools/logging/run-browser.mjs /path/to/firefox firefox fragment-focus
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-tune
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-x25519
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-diagnostic
```

### Owner Safari and iPhone procedure

1. Serve the benchmark from this checkout using a certificate already trusted by the device. Keep the certificate and private key outside the repository. Bind to loopback for desktop Safari or to the machine's specific LAN interface for iPhone. Open the certificate's hostname on port 8443. Plain LAN HTTP cannot exercise the secure-context code.

   ```sh
   python3 tools/logging/serve-benchmark.py --bind LOCAL_INTERFACE --certificate TRUSTED_CERT.pem --key PRIVATE_KEY.pem
   ```

   The server exposes only benchmark assets. Stop it with Control-C after saving the results.
2. Open `/tools/logging/` in Safari on the Mac or iPhone. In **IndexedDB benchmark workload**, choose **Short validation** and tap **Run IndexedDB fragmentation benchmark**. Confirm that it completes and all security outcomes are true.
3. Choose **Default and maximum capacity probes**, run again, and keep the app in front. For a device reserved for the longer check, choose **Full matrix** to include maximum singleton survivorship. The page may take several minutes. No password entry or real data is required.
4. Select **Save benchmark JSON**. Report the hardware model, OS and Safari releases, power settings and any interruption. Retain failed or partial results if they appear in the JSON pane. Compare the full Blob elapsed data to the five-second desktop and ten-second iPhone gates. The tool creates and cleans up named synthetic databases on normal completion. Closing the entire tab during a run can leave a synthetic database on the benchmark origin.

Safari WebDriver was unavailable in the prior checkpoint without enabling browser automation. The bench does not require a browser preference change when run manually.


### Measured Chrome IndexedDB workloads

Apple M3, 8 GB, macOS 15.6.1 arm64, headless Chrome 158 on loopback with a disposable profile. Each row is one complete first export after a separate reader context opened the seeded database. No compaction preceded any measurement. [Machine-readable Chrome report](benchmarks/081a-2-chrome-rsa.json)

| Shape | Budget MB | Parent rows | Joined actions | Headers opened | First 50 ms | Complete Blob s | Absent filter s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| packed | 20 | 3,971 | 7,942 | 126 | 21.3 | 0.43 | — |
| packed | 100 | 19,856 | 39,712 | 622 | 81.7 | 2.24 | — |
| paced | 20 | 3,210 | 9,630 | 3,210 | 71.5 | 4.06 | — |
| paced | 100 | 16,050 | 48,150 | 16,050 | 110.5 | 21.10 | — |
| fragmented | 20 | 11,878 | 11,878 | 7,920 | 52.8 | 9.74 | 9.75 |
| fragmented | 100 | 59,394 | 59,394 | 39,596 | 75.0 | 49.80 | 49.42 |
| compact | 20 | 30,128 | 0 | 118 | 23.2 | 0.71 | 0.71 |
| compact | 100 | 150,642 | 0 | 589 | 89.9 | 3.59 | 3.53 |
| singleton | 20 | 16,181 | 0 | 16,181 | 69.0 | 19.39 | — |
| singleton | 100 | 80,906 | 0 | 80,906 | 104.5 | 97.45 | — |

The paced 100 MB export opened 16,050 headers and needed 21.10 s even though its first page took only 110.5 ms. The partial-deletion layout opened 39,596 headers and needed 49.80 s. The 100 MB singleton measurement is an actual full 80,906-row and 80,906-header export at 97.45 s. The final file was approximately 14.8 MB after redaction. The retained ciphertext and header accounting, rather than final file size, determined the workload. Packing reduced the number of private operations enough to complete the 100 MB realistic action-heavy shape in 2.24 s and the compact shape in 3.59 s on this machine. Neither result proves the browser-wide gate.

The worker moved this probe away from the page thread. Chrome observed zero window Long Tasks across its export cases, and sampled window JS heap stayed below 1.68 MB. This does not include worker heap or native Blob buffers. All join counts matched retained action counts. All cases returned a redacted Blob on completion. The separate lock/cancellation fixture terminated the worker after its first progress message and published no output. The tool records cancellation call duration, not a guarantee native operations already stopped at that instant.

<!-- 081A-2 measured report arm -->

### Additional browser measurements

| Platform and suite | Shape | MB | Parents | Joined actions | Opened headers | First 50 ms | Export s | Filter s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Firefox RSA | packed | 20 | 3,971 | 7,942 | 126 | 40.0 | 0.93 | — |
| Firefox RSA | compact | 100 | 150,642 | 0 | 589 | 40.0 | 5.92 | 6.01 |
| Firefox RSA | paced | 20 | 3,210 | 9,630 | 3,210 | 196.0 | 12.09 | — |
| Firefox RSA | fragmented | 20 | 11,878 | 11,878 | 7,920 | 132.0 | 29.01 | 28.95 |
| Firefox RSA | fragmented | 100 | 59,394 | 59,394 | 39,596 | 145.0 | 150.12 | 152.51 |
| Firefox RSA | singleton | 20 | 16,181 | 0 | 16,181 | 185.0 | 60.16 | — |
| Chrome diagnostic RSA | diagnostic | 5 | 8,266 | 0 | 33 | 9.6 | 0.18 | — |
| Chrome diagnostic RSA | diagnostic | 50 | 82,670 | 0 | 323 | 48.1 | 1.96 | — |
| Chrome diagnostic RSA | diagnostic-singleton | 5 | 4,258 | 0 | 4,258 | 62.4 | 5.05 | — |
| Chrome diagnostic RSA | diagnostic-singleton | 50 | 42,589 | 0 | 42,589 | 85.8 | 50.82 | — |
| Chrome X25519 | singleton | 20 | 21,645 | 0 | 21,645 | 17.6 | 1.44 | — |
| Chrome X25519 | singleton | 100 | 108,225 | 0 | 108,225 | 58.2 | 7.50 | — |
| Chrome X25519 | compact | 100 | 150,920 | 0 | 590 | 106.3 | 3.27 | 2.89 |
| Chrome X25519 | diagnostic-singleton | 50 | 58,004 | 0 | 58,004 | 33.3 | 3.91 | — |

Machine-readable reports. [Firefox RSA](benchmarks/081a-2-firefox-rsa.json) · [Chrome diagnostic RSA](benchmarks/081a-2-chrome-diagnostic.json) · [Chrome X25519](benchmarks/081a-2-chrome-x25519.json)

### Native crypto profile

Milliseconds, p50 / p95 / maximum. Zero values are below the exposed clock resolution.

| Stage | Chrome | Firefox |
| --- | ---: | ---: |
| RSA unwrap + import, 16 samples | 1.2 / 1.3 / 1.3 | 8.0 / 15.0 / 15.0 |
| AES-KW unwrap + import, 512 | 0.0 / 0.0 / 0.2 | 0.0 / 0.0 / 1.0 |
| AES-GCM authentication, 512 | 0.0 / 0.0 / 0.4 | 0.0 / 0.0 / 2.0 |
| Decode and schema validation, 512 | 0.0 / 0.0 / 0.3 | 0.0 / 0.0 / 1.0 |
| Raw AES key import alone, 128 | 0.0 / 0.0 / 0.1 | 0.0 / 0.0 / 0.0 |
| 64 RSA decryptions at width 1, 3 | 72.4 / 72.8 / 72.8 | 477.0 / 481.0 / 481.0 |
| 64 RSA decryptions at width 4, 3 | 72.6 / 74.9 / 74.9 | 241.0 / 286.0 / 286.0 |
| 64 RSA decryptions at width 8, 3 | 72.7 / 72.9 / 72.9 | 241.0 / 244.0 / 244.0 |
| 64 RSA decryptions at width 16, 3 | 72.0 / 73.4 / 73.4 | 241.0 / 242.0 / 242.0 |
| 128 X25519/HKDF headers before unwrap, 5 | 3.4 / 3.9 / 3.9 | 5.0 / 5.0 / 5.0 |

<!-- End 081A-2 measured report arm -->

### Disposable browser restart

A separate Chrome process test seeded 24 paced parents and 72 actions, intentionally aborted an extra transaction, closed Chrome, then reopened the same disposable profile on the same origin. Only the password-encrypted descriptor crossed the restart in the automation process. The restarted browser sealed and committed one new parent using the public key before running the read-side unlock. The final redacted export contained all 25 expected parents and 72 actions. The aborted parent did not appear. This is a functional probe with a small synthetic dataset, not a capacity timing or proof of resilience against abrupt OS power loss. [Restart test report](benchmarks/081a-2-chrome-restart.json)

```sh
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-restart
```

### Firefox bottleneck

Firefox 162 on the same desktop completed the compact 100 MB first export in 5.92 s and the no-match scan in 6.01 s. The export attributed 0.813 s to IndexedDB retrieval, 5.024 s to opening, joining and redaction, 0.048 s to JSON serialization and 0.006 s to Blob construction. The fragmented 100 MB pass took 150.12 s. Only 5.502 s was retrieval and 0.049 s was serialization plus Blob construction. Opening, joining and redaction took 144.532 s. Small timing gaps contain scheduling, paging and measurement overhead. Firefox's matched default singleton case took 60.16 s compared with Chrome's 19.39 s.

The native profile measured 8 ms median and 15 ms p95 for a Firefox RSA unwrap plus key import. Sampled AES-KW unwrap/import, raw import, payload AEAD and decode had medians below the clock's 1 ms resolution. Separate RSA-only work at width eight took 241 ms median for 64 operations, compared with 477 ms at width one. Width 16 also took 241 ms. Increasing concurrency beyond eight did not improve this native measurement. The comparable Chrome profile was about 72 ms across widths. These measurements point to private-key processing at high header counts. Moving that work to a worker and reducing cache misses keeps the UI free and still leaves the elapsed export cost.

### Experimental X25519 comparison

The implemented synthetic v3 header derives a domain-separated AES-KW encapsulation key from an ephemeral X25519 public point and the vault recipient key. The wrapped seed still feeds a non-extractable wrap-only writer key. The encapsulation creates one additional transient extractable seed handle for the native `wrapKey` call. It retains neither the seed nor that handle between flushes. The recipient private key is password-wrapped with PBKDF2-SHA-256 at 600,000 iterations and AES-GCM, with a pairing challenge after unlock. Password rewrap preserves the recipient key and existing ciphertext. The v3 label includes vault scope, group identity and the candidate version. The reader verifies record AEAD with the matching context and checks its lease before delivery. This candidate is an experiment and has received no production approval.

The complete Chrome 100 MB singleton case used 108,225 independently sealed headers, up from 80,906 with RSA because header accounting fell. It took 7.50 s for retrieval, opening, redaction and Blob creation, or 7.71 s including the worker startup, unlock and returned metrics. The stages included 2.48 s of storage retrieval and 4.84 s of opening, joining and redaction. The new header recovered considerable throughput and still missed the five-second desktop gate. Packed compact took 3.27 s and 50 MB diagnostic singletons took 3.91 s. The experimental route used page-sized Blob chunks, with at most 17,567 serialized characters in a singleton history page. Chrome observed no window Long Tasks in those exports. Approximate peak browser process-tree RSS was 854,736 KiB for the run, with 130 samples. RSS includes native/browser memory and may double-count shared pages. It is distinct from the window JS heap samples.

Firefox's native X25519/HKDF header screen took 5 ms at p95 for 128 inputs before the seed and record unwraps. The full experimental matrix ran in Chrome. The decision to stop this candidate rests on an observed Chrome desktop miss, so no Firefox or iPhone end-to-end X25519 timing is claimed.

### Compaction and decision

Compaction improves only a subsequent export. Even without building a Blob, scanning the uncompacted 100 MB fragmented store took 49.42 s in Chrome and 152.51 s in Firefox. Those scans include joins and redaction, so they are a reference for the cost of reading the live layout and are not exact compaction times. A compactor would also re-encrypt and transactionally publish new groups, keep enough temporary quota for both versions, and handle lock, rollover, clear and deletion races mid-migration. No compaction was applied before any measured first export.

**No candidate demonstrated all approved gates.** Keep the approved production architecture unchanged and leave logging integration blocked for owner review. The choices supported by the evidence are to defer it under the existing limits, or separately approve a changed product constraint such as longer cancellable completion for full fragmented exports or different retained capacities. A packed-only result, a faster worker, an API wrap-only flag or a precompacted demo does not satisfy the approved full first-export requirement.

### Worker tuning and memory

The Chrome tuning probe read the same fragmented 20 MB database four times and kept chronological order. Every run opened exactly 7,920 headers and emitted a 4,668,085-byte Blob. The bounded cache eliminated repeat opens in this fixture. Smaller cache and concurrency settings did not materially accelerate or slow native RSA. [Worker tuning report](benchmarks/081a-2-chrome-worker-tuning.json)

| Header width | Cache entries | Serialization | Full export s |
| ---: | ---: | --- | ---: |
| 8 | 16 | Retained page strings | 9.82 |
| 1 | 1 | Retained page strings | 9.79 |
| 4 | 8 | Retained page strings | 9.78 |
| 8 | 16 | Page Blobs | 9.88 |

The page-Blob variant keeps one page of serialized text in application JS at a time, with a measured maximum of 37,727 characters in this probe. Blob backing storage still grows with the output. The recorded window heap is not the worker heap. The Chrome browser-process sum peaked at approximately 815,200 KiB during this separate tune run and can double-count shared memory. All four exports had zero observed window Long Tasks. Main-page timer-lag maxima ranged from 2.1 to 2.8 ms. Worker termination remained available after the first progress notification. This supports responsiveness and bounded key counts while leaving the five-second elapsed-time failure intact.

### Diagnostic capacities and test disposition

Chrome's compact diagnostic RSA layout took 0.18 s at 5 MB and 1.96 s at 50 MB. The singleton diagnostic layouts took 5.05 s and 50.82 s respectively. These are complete first Blobs before download. Compare the 50 MB X25519 diagnostic singleton result of 3.91 s separately from the larger history miss. All continued writing experiments use public keys and fresh record keys.

Verification covered the original single-record and batch fixtures, experimental X25519 headers and concurrent read leases, password rewrap, tampering, low-order input rejection and stale operations. Chrome and Firefox synthetic IndexedDB probes checked commit isolation, transaction abort, stale generations and last-reference removal. The updated Chrome probe also checked partial survivor deletion. Restart and cancellation results are reported above. The application CLI and sequential root/nested Chrome regression were run separately, and the production bytes and dealer records remained unchanged. The nested ComicLink observation remains unresolved on the [reliability register](PERFORMANCE_HISTORY.md#079b-targeted-browser-reliability-and-mixed-retention). The bounded release procedure and its timeouts did not change.

The diagnostics benchmark emitted its complete JSON before a temporary-profile cleanup race returned a nonzero exit. The affected disposable directory was removed. The runner now makes bounded retries for filesystem cleanup, and a short Chrome smoke run completed and cleaned up successfully with that fix. No browser regression deadline or performance gate was edited.

## #081A-3 final independent HPKE candidate

The owner revised export targets for both log categories and all three formats to 2/3 seconds desktop/iPhone for up to 100 records, 10/20 seconds at default retained capacity and 30/60 seconds at maximum retained capacity. Existing write responsiveness, first-page access, security, deletion, capacity and retention requirements remain in effect. All #081A through #081A-2 numbers above retain their original gate and scope. [Current approved limits](PERSISTENT_LOGGING_DESIGN.md#export-completion-limits)

### Proposed wire amendment

The isolated version 4 candidate uses **RFC 9180 Base mode with DHKEM(X25519, HKDF-SHA256) `0x0020`, HKDF-SHA256 `0x0001`, AES-256-GCM `0x0002`**. Every row generates a fresh ephemeral key and uses exactly one HPKE context and sequence number zero. The resulting AES key is independent across records and single-use. At sequence zero the 96-bit base nonce is the AEAD nonce. The row stores the 32-byte encapsulated X25519 public key and ciphertext with its 16-byte tag, with no separate random nonce or batch/header reference. There is no batch seed, persistent symmetric writer key or batch reference counting. At the envelope level the exposed 32-byte encapsulation replaces the v1 RSA wrapped-key bytes and separately stored nonce, for 364 fewer cryptographic overhead bytes per row before accounting or encoding differences. Each encrypted action remains an independent record joined to its search on read. [RFC 9180 §§4–5, 7](https://www.rfc-editor.org/rfc/rfc9180.html#section-4)

The KEM context is `enc || pkR`. Use the RFC's exact `HPKE-v1` labeled extract and expand framing and KEM/HPKE suite identifiers. Base mode uses empty PSK and PSK ID. Web Crypto performs X25519, HMAC-SHA256, AES-GCM and PBKDF2. The code assembles only RFC-defined HKDF labels and one-block expansions, since every output is at most 32 bytes. The profile implements ephemeral setup and single-message seal/open. It exposes neither PSK/authenticated modes, multi-message contexts nor the exporter API. An all-zero shared secret is rejected even if a provider returns one. The pinned IETF vector for the exact suite decrypts the sequence-zero ciphertext to the published bytes. The vector's recipient key and plaintext are public test data. [Official AES-256 test-vector corpus](https://github.com/cfrg/draft-irtf-cfrg-hpke/blob/5f503c564da00b0687b3de75f1dfbdfc4079ad31/test-vectors.json) · [RFC test-vector description](https://www.rfc-editor.org/rfc/rfc9180.html#appendix-A)

At the application layer, `info` binds the stable vault namespace, generation, recipient fingerprint and record protocol version. AES-GCM AAD separately binds canonical fixed-order UTF-8 metadata: format and schema versions, store, row and parent IDs, timestamp, severity and accounted size. This distinction permits password rewrap to advance the wrapper revision without changing record context. Recipient PKCS#8 remains password-wrapped using PBKDF2-HMAC-SHA256 at 600,000 iterations, fresh salt and AES-256-GCM with a fresh nonce. A pairing challenge verifies that the decrypted private key matches the retained public key. Locked writers import only the public key. Readers hold a non-extractable private handle in memory and check lease validity across async work. The old envelope and descriptor remain readable by their original isolated prototypes. No migration is implemented or approved.

The explicit low-order, malformed point, injected all-zero result and unsupported native X25519 fixtures fail closed. Context substitutions, ciphertext and tag mutations, changed IDs and scopes, stale output, and wrong passwords fail without disclosure. Password rewrap keeps existing ciphertext readable. A copied profile contains public encapsulations and password ciphertext, with neither exportable nor wrap-only symmetric handles retained. Offline password guessing, process compromise and already published downloads remain outside the lock boundary. HPKE Base does not authenticate a writer identity. Anyone with the public recipient key can construct a new, syntactically valid row. AES-GCM rejects modification of existing rows under the bound context. No algorithm fallback is used. A missing secure-context Web Crypto implementation or native X25519 makes this candidate unavailable on that device.

### Performance procedure and interpretation

The synthetic worker study uses true IndexedDB rows and independent HPKE encapsulations, chronological page retrieval, independent action joins, a redaction projection and complete JSON, CSV and text Blobs. Crypto concurrency is bounded, and page-sized native Blob parts replace retaining the entire output as plaintext JS strings. Blob backing storage necessarily grows with each complete output. The worker publishes progress and the fixture terminates it on a synthetic lock before delivering pending results. Read-side tests also assert stale leases reject during pending native operations. Native handle erasure is not timing-tested. Neither the export test nor the restart fixture writes any real log.

Small cases target 100 top-level records and include linked actions in addition to the history count. An early Chrome screening run counted its action rows in that limit, and its corrected 100-parent result is identified separately. Default/maximum cases include realistic searches with two actions, compact searches and compact diagnostics. Reports give total rows, independently joined action count, modeled bytes, full Blob time, first access, absent-match scan, locked seed throughput and progress/cancellation. Each repeat opens a new reader worker on the same seeded database, so OS and browser storage caches can remain warm. Synthetic timestamps establish order and represent retained rows. Expiry and capacity rotation are separate from the measured export. The timed export ends at Blob creation. It excludes OS download finalization and records worker dispatch plus unlock separately. Window task/heap samples are distinct from aggregate process RSS, which includes native Blob and shared memory. Neither standalone synthetic seed throughput nor these export timings establish integrated production handler or retention gates.

The one-format screening matrix performs 20 repeats for small cases and up to five per format for each capacity. A nearest-rank estimate from five is the sample maximum and has limited tail resolution. The joint 20-repeat probe creates all three complete Blobs on each pass with one authenticated IndexedDB read and three serializers, which is a stress comparison, not three independent per-format timing series. The acceptance command independently repeats each format 20 times. Two observed misses stop a format's run, since two misses preclude a 20-sample nearest-rank p95 pass. Reports preserve the planned and executed sample counts.

```sh
node tests/activity-hpke.mjs
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-hpke-smoke
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-hpke
node tools/logging/run-browser.mjs /path/to/firefox firefox fragment-hpke
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-hpke-joint
node tools/logging/run-browser.mjs /path/to/firefox firefox fragment-hpke-joint
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-hpke-acceptance
node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-hpke-restart
```

For Safari and physical iPhone, use the trusted-local-HTTPS server procedure above and open `/tools/logging/`. Choose **HPKE short validation** first, then **HPKE capacity screening**. For acceptance data, choose **HPKE 20-sample capacity verification (long)** and keep the page in front. Use **Save benchmark JSON** after the run or at a completed checkpoint. Take one report per browser/device with OS, browser version, hardware, power settings and any interruption. Safari and iPhone compatibility and performance require actual platform evidence.

<!-- 081A-3 measured exports -->

### Measured HPKE exports

| Browser / workload | Budget MB | Parents | Actions | Format | n | p50 / p95 / max s | Delivered p95 s | Gate s |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Early Chrome single-format checkpoint · packed | 20 | 33 | 66 | json | 20 | 0.008 / 0.009 / 0.010 | 0.069 | 2 |
| Early Chrome single-format checkpoint · packed | 20 | 33 | 66 | csv | 20 | 0.008 / 0.009 / 0.009 | 0.063 | 2 |
| Early Chrome single-format checkpoint · packed | 20 | 33 | 66 | txt | 20 | 0.008 / 0.008 / 0.008 | 0.063 | 2 |
| Early Chrome single-format checkpoint · diagnostic | 5 | 100 | 0 | json | 20 | 0.008 / 0.009 / 0.009 | 0.064 | 2 |
| Early Chrome single-format checkpoint · diagnostic | 5 | 100 | 0 | csv | 20 | 0.008 / 0.009 / 0.009 | 0.062 | 2 |
| Early Chrome single-format checkpoint · diagnostic | 5 | 100 | 0 | txt | 20 | 0.008 / 0.009 / 0.018 | 0.075 | 2 |
| Early Chrome single-format checkpoint · packed | 20 | 4,274 | 8,548 | json | 5 | 0.824 / 0.835 / 0.835 | 0.902 | 10 |
| Early Chrome single-format checkpoint · packed | 20 | 4,274 | 8,548 | csv | 5 | 0.876 / 0.930 / 0.930 | 0.996 | 10 |
| Early Chrome single-format checkpoint · packed | 20 | 4,274 | 8,548 | txt | 5 | 0.831 / 0.841 / 0.841 | 0.907 | 10 |
| Early Chrome single-format checkpoint · compact | 20 | 36,496 | 0 | json | 5 | 2.187 / 2.222 / 2.222 | 2.301 | 10 |
| Early Chrome single-format checkpoint · compact | 20 | 36,496 | 0 | csv | 5 | 2.221 / 2.276 / 2.276 | 2.356 | 10 |
| Early Chrome single-format checkpoint · compact | 20 | 36,496 | 0 | txt | 5 | 2.267 / 2.415 / 2.415 | 2.495 | 10 |
| Early Chrome single-format checkpoint · diagnostic | 5 | 10,224 | 0 | json | 5 | 0.618 / 0.619 / 0.619 | 0.679 | 10 |
| Early Chrome single-format checkpoint · diagnostic | 5 | 10,224 | 0 | csv | 5 | 0.627 / 0.648 / 0.648 | 0.707 | 10 |
| Early Chrome single-format checkpoint · diagnostic | 5 | 10,224 | 0 | txt | 5 | 0.629 / 0.681 / 0.681 | 0.745 | 10 |
| Chrome joint · packed | 20 | 100 | 200 | joint | 20 | 0.024 / 0.036 / 0.040 | 0.091 | 2 |
| Chrome joint · diagnostic | 5 | 100 | 0 | joint | 20 | 0.009 / 0.009 / 0.010 | 0.065 | 2 |
| Chrome joint · packed | 20 | 4,274 | 8,548 | joint | 20 | 0.908 / 0.919 / 0.920 | 0.987 | 10 |
| Chrome joint · compact | 20 | 36,496 | 0 | joint | 20 | 2.268 / 2.397 / 2.413 | 2.506 | 10 |
| Chrome joint · diagnostic | 5 | 10,224 | 0 | joint | 20 | 0.640 / 0.649 / 0.654 | 0.712 | 10 |
| Chrome joint · packed | 100 | 21,372 | 42,744 | joint | 20 | 4.524 / 4.648 / 4.700 | 4.769 | 30 |
| Chrome joint · compact | 100 | 182,481 | 0 | joint | 20 | 11.327 / 11.579 / 11.610 | 11.949 | 30 |
| Chrome joint · diagnostic | 50 | 102,249 | 0 | joint | 20 | 6.294 / 6.388 / 6.433 | 6.596 | 30 |
| Firefox joint · packed | 20 | 100 | 200 | joint | 20 | 0.025 / 0.027 / 0.027 | 0.037 | 2 |
| Firefox joint · diagnostic | 5 | 100 | 0 | joint | 20 | 0.009 / 0.010 / 0.010 | 0.018 | 2 |
| Firefox joint · packed | 20 | 4,274 | 8,548 | joint | 20 | 1.082 / 1.152 / 1.199 | 1.170 | 10 |
| Firefox joint · compact | 20 | 36,496 | 0 | joint | 20 | 2.825 / 2.909 / 2.970 | 2.925 | 10 |
| Firefox joint · diagnostic | 5 | 10,224 | 0 | joint | 20 | 0.752 / 0.769 / 0.786 | 0.782 | 10 |
| Firefox joint · packed | 100 | 21,372 | 42,744 | joint | 20 | 5.662 / 6.130 / 6.559 | 6.226 | 30 |
| Firefox joint · compact | 100 | 182,481 | 0 | joint | 20 | 15.026 / 21.589 / 27.931 | 21.774 | 30 |
| Firefox joint · diagnostic | 50 | 102,249 | 0 | joint | 20 | 8.427 / 8.978 / 10.192 | 9.015 | 30 |

Machine-readable data. [Early Chrome single-format checkpoint](benchmarks/081a-3-chrome-screening-checkpoint.json) · [Chrome joint](benchmarks/081a-3-chrome-hpke.json) · [Firefox joint](benchmarks/081a-3-firefox-hpke.json)

- **Chrome joint** · Seed throughput 7,109–9,196 rows/s. First-access probes 4.6–88.6 ms. Maximum absent-filter scan 10.71 s. Largest sampled timer lag 8.5 ms. Observed window Long Tasks 0. Process-tree RSS peak 836,416 KiB. No cancellation published an export. Largest termination call 0.1 ms.
- **Firefox joint** · Seed throughput 4,810–6,442 rows/s. First-access probes 5.0–38.0 ms. Maximum absent-filter scan 22.61 s. Largest sampled timer lag 425.0 ms. Window Long Tasks unavailable. Process-tree RSS peak 1,724,720 KiB. No cancellation published an export. Largest termination call 1.0 ms.

The early Chrome checkpoint contains completed cases from a screening run that later failed in the synthetic filter helper. The corrected joint rerun is the reference for repeated results. Its 100-parent action case includes 200 actions, while the earlier screening applied a 100-item limit across parents and actions.

<!-- End 081A-3 measured exports -->

### Security coverage and limitations

| Check | Evidence |
| --- | --- |
| Interoperable sequence-zero open | Exact RFC-linked Base-mode AES-256 vector with the published recipient and ephemeral inputs. Wrong `info` and AAD are rejected. |
| Envelope validity and per-record key separation | Wrong versions, unknown envelope fields, malformed encodings, low-order public points and simulated all-zero native shared secrets are rejected. Same plaintext sealed twice has distinct encapsulations and ciphertext. A modified store context, row ID, timestamp, size, severity, parent or authentication tag fails. |
| Password lifecycle and copied storage | Wrong passphrases, changed wrapper revision and iteration bounds fail. Rewrap changes the encrypted descriptor while existing records remain readable under the new password. Persisted candidate material consists of a password-encrypted private descriptor and encrypted envelopes. No persisted symmetric key permits password-independent opening. Offline guessing and an already compromised unlocked process remain residual risks. |
| Locked recording after a browser-process restart | The disposable Chrome profile retained 28 searches and 84 actions. A deliberately aborted extra row stayed absent. The restarted profile committed a public-only write before opening its password-protected reader. It exported the expected 29 parents and 84 actions with zero batch-header opens. [Machine-readable restart report](benchmarks/081a-3-hpke-restart.json) |
| Cancellation, stale operations and transactions | A read returned after a synthetic lock is rejected by its lease. Worker cancellation suppresses result publishing. The disposable database exercises concurrent commits, explicit abort and stale-generation checks. No production timeouts or lock policy are changed. |
| Unsupported browsers | Secure context and native X25519 are required. A simulated unsupported primitive fails closed. Safari and iPhone still require a platform run. |
| Application requirements | Clipboard, background lifecycle lock triggers, production migration, retention/rotation integration and real save/download handling require later authorized implementation and tests. The prototype does not establish these production acceptance claims. |

Run the fixtures with `node tests/activity-hpke.mjs`. Earlier v1 RSA and batch fixtures remain separate. Artifact construction is synthetic and uses no persisted symmetric writer key or HPKE batch-header records. The legacy synthetic security probe still checks the copied-profile API argument using a disposable wrap-only test key that is removed during that probe.

### Chrome desktop observations

On the Apple M3 reference desktop, Chrome completed all eight joint cases with 20 samples each. It processed 182,481 parent rows at maximum compact history capacity and joined 42,744 actions to 21,372 parents at maximum realistic history capacity. Joint p95 for maximum compact history was 11.58 s through Blob creation and 11.95 s through delivery of the result metadata. Maximum diagnostics was 6.39 s and 6.60 s respectively. Single first-page readings ranged from 4.6 ms to 88.6 ms. The no-match maximum compact scan took 10.71 s.

No joint export sampled a window Long Task. Maximum sampled window timer lag was 8.5 ms and sampled window JS heap reached about 2.13 MB. Process-tree RSS peaked at 836,416 KiB across 1,231 samples and may double-count shared memory. It includes native backing stores and is not a measurement of worker JS alone. The largest single serialized page among these three-format runs held 313,344 characters. Cancellation occurred after the first 96 processed parents in these cases, and no canceled output was returned. These are synthetic Desktop observations. They do not establish production handler responsiveness, retention behavior or device acceptance.

The initial individual-format Chrome run produced the archived completed small and default cases, then failed in an absent-filter helper when it encountered a missing optional field. The helper now supplies a string fallback. The repeated joint matrix used the corrected helper and measured a separate full filter scan. Report comparisons keep the two runs separate.

### Desktop disposition and remaining approval

Both desktop browsers completed all eight joint workloads with 20 samples each and met their revised tier, including when the measured interval included cold worker startup, unlock and delivery of the benchmark result. Firefox's maximum compact history p95 was 21.59 s through Blob creation and 21.77 s through result delivery. Its maximum diagnostic p95 was 8.98 s and 9.02 s respectively. The maximum action-heavy history joined 42,744 actions and completed at 6.13 s p95. Firefox's aggregate process-tree RSS reached 1,724,720 KiB across 1,658 samples in the joint stress run. The aggregate includes shared pages and the native backing cost of up to three Blobs. It is not a physical iPhone memory prediction.

These measurements support advancing the independent v4 HPKE candidate to owner architecture review. They establish feasibility for the tested joint desktop workloads. The independent per-format Chrome screening stopped after completed small and default cases, and the joint measurements do not establish separate maximum-capacity p95 distributions for each format. Physical Safari and iPhone results, production integration tests and owner adoption remain pending. No further algorithm or capacity change is proposed. The direct per-format 20-sample mode is available for platform verification.

The application CLI passed 344 checks with 22 browser-only skips and 1,832 exact model comparisons. One sequential diagnostic Chrome regression passed 364 checks and 1,847 exact model comparisons at each deployment path. The historic nested ComicLink initialization observation remains open at its recorded scope. No regression deadline or bounded release protocol changed. The disposable crypto and export harness did not modify production files or any of the twelve accepted dealer records.

The published vector also passed in both browser engines. The final Chrome smoke verified progress delivery and the interactive cancel control suppressed publication of a pending report after processing had started. [Native vector and cancellation reports](benchmarks/081a-3-native-vector-and-cancel.json)

## #081A-4 Final platform verification

**December 12, 2026 (US Central)** · The owner preferred the independent v4 RFC 9180 candidate and deferred device-side Safari and iPhone testing. Desktop independent results are tracked separately from the #081A-3 joint matrix. The approved desktop tiers remain 2/10/30 s p95 and physical iPhone tiers 3/20/60 s p95 for small, default and maximum capacity. No alternate algorithms are evaluated in this checkpoint.

### Independent desktop procedure

Run `fragment-hpke-acceptance` separately in Chrome and Firefox. Each case seeds a disposable IndexedDB store and runs JSON, CSV and text independently. Archive the raw reports, record how many samples completed for each format, and report incomplete cases as incomplete. Each repeat includes a fresh reader worker. Blob completion and result delivery are recorded separately. The earlier usage interruption left both small Chrome cases complete. The resumed command starts at case index 2 so those samples retain their provenance. No warm samples from the joint matrix enter the independent results.

```sh
CF_LOGGING_CHECKPOINT=CHROME_CHECKPOINT.json node tools/logging/run-browser.mjs /path/to/chrome chrome fragment-hpke-acceptance
CF_LOGGING_CHECKPOINT=FIREFOX_CHECKPOINT.json node tools/logging/run-browser.mjs /path/to/firefox firefox fragment-hpke-acceptance
```

The reference desktop is an Apple M3 with 8 GB RAM and macOS 15.6.1 arm64. Chrome 158.0.8127.109 and Firefox 162.0 run headlessly, with no configured CPU throttling. The independent gates use nearest-rank p95 (the 19th observation in a sorted 20-sample series). Both the Blob interval and the longer worker-delivery interval are retained. Neither interval includes operating-system file save completion.

To resume after an interruption, preserve the old checkpoint and set `CF_LOGGING_START_CASE` to the first uncompleted zero-based case index. Use a new checkpoint file for the resumed segment. Compare the workload order and browser/device configuration before combining completed non-overlapping segments. Archive failures and interruptions separately from elapsed times.

### Independent desktop export results

The table reports p95 through worker delivery, including worker startup and unlock. Each cell includes completed over planned samples. The raw samples also retain Blob completion, stage costs, throughput, Blob sizes, progress and responsiveness. All 48 independent series completed. The #081A-3 joint measurements remain in their original checkpoint.

<!-- 081A-4 independent results -->
| Browser / workload | Capacity | Parents / actions | JSON | CSV | TXT | Gate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Chrome small](benchmarks/081a-4-chrome-small-checkpoint.json) · packed | 100 | 100 / 200 | 0.083 s (20/20) | 0.089 s (20/20) | 0.078 s (20/20) | 2 s |
| [Chrome small](benchmarks/081a-4-chrome-small-checkpoint.json) · diagnostic | 100 | 100 / 0 | 0.062 s (20/20) | 0.062 s (20/20) | 0.062 s (20/20) | 2 s |
| [Chrome capacity](benchmarks/081a-4-chrome-capacity-checkpoint.json) · packed | 20 MB | 4,274 / 8,548 | 0.955 s (20/20) | 0.949 s (20/20) | 0.978 s (20/20) | 10 s |
| [Chrome capacity](benchmarks/081a-4-chrome-capacity-checkpoint.json) · compact | 20 MB | 36,496 / 0 | 2.407 s (20/20) | 2.995 s (20/20) | 2.528 s (20/20) | 10 s |
| [Chrome capacity](benchmarks/081a-4-chrome-capacity-checkpoint.json) · diagnostic | 5 MB | 10,224 / 0 | 0.691 s (20/20) | 0.701 s (20/20) | 0.693 s (20/20) | 10 s |
| [Chrome capacity](benchmarks/081a-4-chrome-capacity-checkpoint.json) · packed | 100 MB | 21,372 / 42,744 | 4.244 s (20/20) | 4.418 s (20/20) | 4.257 s (20/20) | 30 s |
| [Chrome capacity](benchmarks/081a-4-chrome-capacity-checkpoint.json) · compact | 100 MB | 182,481 / 0 | 11.069 s (20/20) | 11.107 s (20/20) | 11.492 s (20/20) | 30 s |
| [Chrome capacity](benchmarks/081a-4-chrome-capacity-checkpoint.json) · diagnostic | 50 MB | 102,249 / 0 | 6.144 s (20/20) | 6.297 s (20/20) | 6.200 s (20/20) | 30 s |
| [Firefox](benchmarks/081a-4-firefox-acceptance.json) · packed | 100 | 100 / 200 | 0.034 s (20/20) | 0.034 s (20/20) | 0.046 s (20/20) | 2 s |
| [Firefox](benchmarks/081a-4-firefox-acceptance.json) · diagnostic | 100 | 100 / 0 | 0.020 s (20/20) | 0.018 s (20/20) | 0.018 s (20/20) | 2 s |
| [Firefox](benchmarks/081a-4-firefox-acceptance.json) · packed | 20 MB | 4,274 / 8,548 | 1.025 s (20/20) | 1.120 s (20/20) | 1.094 s (20/20) | 10 s |
| [Firefox](benchmarks/081a-4-firefox-acceptance.json) · compact | 20 MB | 36,496 / 0 | 2.781 s (20/20) | 2.785 s (20/20) | 2.801 s (20/20) | 10 s |
| [Firefox](benchmarks/081a-4-firefox-acceptance.json) · diagnostic | 5 MB | 10,224 / 0 | 0.769 s (20/20) | 0.765 s (20/20) | 0.751 s (20/20) | 10 s |
| [Firefox](benchmarks/081a-4-firefox-acceptance.json) · packed | 100 MB | 21,372 / 42,744 | 5.211 s (20/20) | 5.390 s (20/20) | 5.257 s (20/20) | 30 s |
| [Firefox](benchmarks/081a-4-firefox-acceptance.json) · compact | 100 MB | 182,481 / 0 | 14.223 s (20/20) | 13.817 s (20/20) | 13.767 s (20/20) | 30 s |
| [Firefox](benchmarks/081a-4-firefox-acceptance.json) · diagnostic | 50 MB | 102,249 / 0 | 7.791 s (20/20) | 7.773 s (20/20) | 7.694 s (20/20) | 30 s |
<!-- End 081A-4 independent results -->

Chrome completed all 480 independent deliveries, with zero per-sample budget misses. Its highest delivered p95 was 0.089 s for 100 records, 2.995 s at default capacities and 11.492 s at maximum capacities. Chrome's longest delivery was 17.567 s for a 100 MB compact-history text sample. First-50 delivery ranged from 58.1 to 258.3 ms across eight single-case readings. Public-key seed throughput ranged from 8,316 to 9,312 rows/s. The maximum compact absent-match scan took 10.56 s through worker computation. All eight export cancellation probes suppressed output. During independent reads, Chrome observed zero window Long Tasks, a 32.7 ms maximum window timer delay and a sampled window JS heap peak of 2.81 MB. Browser process-tree RSS peaked at 867,936 KiB during the resumed segment. The largest Blob was 69.61 MB and the largest serialized page contained 313,344 characters. Blob size measures application output. Process-tree RSS covers the browser and its descendants. Worker JS heap remains a separate metric.


Firefox also completed all 480 deliveries, with zero per-sample budget misses. Its highest delivered p95 was 0.046 s for 100 records, 2.801 s at default capacities and 14.223 s at maximum capacities. The longest delivery was 14.971 s for a 100 MB compact-history JSON sample. First-50 delivery ranged from 13 to 181 ms across eight single-case readings. Public-key seed throughput ranged from 5,706 to 6,463 rows/s. The maximum compact absent-match scan took 13.266 s through worker computation. Every export cancellation probe suppressed pending output. Firefox did not expose window Long Task or JS heap measurements. Its browser process-tree RSS peaked at 1,837,680 KiB during the independent matrix. Maximum output Blob and serialized-page sizes matched Chrome's workload.

### Firefox lag and memory attribution

The #081A-3 outlier occurred in sample 19 of the Firefox 100 MB compact-history joint workload. Its main-window timer ran 425 ms late, with p95 delay of 1 ms across 1,676 timer samples. The same export took 27.931 s through Blob creation, including 24.997 s opening/joining and 2.040 s in storage. Sample 18 peaked at 53 ms of window timer lag, and one 50 MB diagnostic sample peaked at 69 ms. These are event-loop delay observations, not identified Long Tasks or proof of a specific worker or browser cause. The original evidence has no correlated process, worker or allocation trace for the delayed tick.

The independent Firefox run observed a comparable 401 ms window delay in sample 6 of the 100 MB compact-history JSON series. The tick arrived 4.943 s after dispatch in a visible document. The last reported worker progress showed 54,816 rows at 4.042 s of worker export time. A later tick at 5.056 s was 97 ms late, with the same last-received progress. The export delivered in 14.971 s. The benchmark sends progress on a bounded cadence, so the last received progress does not identify which execution context was delayed.

A 50 MB diagnostics text export also had a 535 ms visible-window delay at 6.192 s after dispatch, with three other delayed ticks between 69 and 173 ms. Its last recorded worker progress showed 61,056 rows at 5.089 s of export time. The sample delivered in 10.009 s. Across the independent Firefox matrix, two of 480 export samples had a window timer delay of 50 ms or more. They occurred in two different maximum-capacity workload shapes. The p95 completion gate and responsiveness observations describe different properties.

The diagnostic probe records delayed window ticks with visibility and preceding worker progress, and separately samples the worker timer. Optional reported worker heap is distinct from optional window JS heap. Firefox exposed neither a window heap value nor Long Task entries in the historical artifact. Process-tree RSS is browser-wide, includes browser-native memory and may double-count shared pages. Application-level facts are rows, bounded pages and output Blob sizes. These three views cannot be interchanged. Temporal overlap can guide attribution, and a later clean run would not establish the original root cause.

```sh
node tools/logging/run-browser.mjs /path/to/firefox firefox fragment-hpke-lag
```

The targeted Firefox probe repeated the maximum compact history in three joint and three JSON-only runs. All six exports completed. Window timer lag peaked at 9 ms, while worker timer lag peaked between 93 and 101 ms in individual exports. The additional absent-match scan exposed a 91 ms worker maximum and a 1 ms window maximum. Worker delays occurred without corresponding large window delays during this probe. The historical 425 ms spike and the new 401 ms and 535 ms spikes remain unattributed. Firefox exposed neither window nor worker JS heap in the probe. Browser process-tree RSS peaked at 1,863,408 KiB across 270 samples, including shared pages and native allocations. The largest produced Blob was 33.39 MB, a workload output size. This diagnostic sample is separate from acceptance and cannot establish allocation, scheduling or garbage-collection causality. [Window and worker trace](benchmarks/081a-4-firefox-lag.json)

### Owner-only HTTPS verification

Device testing was explicitly deferred. The local HTTPS server passed a loopback smoke check with a disposable certificate, normal certificate and host validation, and an allowlisted asset check. The dealer directory and key URL returned 404. No OS trust settings were changed. The server enforces keeping the certificate and key outside the checkout. No Safari or iPhone timing or compatibility result is recorded.

When resuming device checks, use an existing trusted local certificate whose SAN covers the exact host you will type. If a local CA is needed, prepare it for the verification session and use a short-lived server certificate with a SAN for the private LAN endpoint. Keep the CA signing key and server private key on the Mac outside the checkout. Share only the CA's public certificate, through an owner-controlled channel. Verify the public certificate's fingerprint on both devices before manually trusting it. On Mac, use Keychain Access to set trust for that certificate. On iPhone, install the received certificate and enable its SSL trust in **Settings → General → About → Certificate Trust Settings**. Remove the test trust/profile after verification. Stop at a Safari certificate warning and correct the trust or host mismatch before continuing. [Apple iPhone trust instructions](https://support.apple.com/en-us/102390) · [Apple certificate management guidance](https://support.apple.com/guide/deployment/depb5eff8914/web)

```sh
python3 tools/logging/serve-benchmark.py --bind LOCAL_INTERFACE --certificate TRUSTED_CERT.pem --key PRIVATE_KEY.pem
```

Use a private interface on the same local network as the iPhone. Open `https://CERTIFICATE_HOST:8443/tools/logging/` on each device. Proceed in stages and save the machine-readable report after each successful stage. First choose **HPKE short validation**, then **HPKE content-filter progress and cancellation**, then **HPKE capacity screening** and finally **HPKE 20-sample capacity verification (long)**. Keep the browser visible. Use the explicit cancel control to verify that pending output is suppressed. Save checkpoints if a run is interrupted. Record device model, OS and Safari version, power settings, interruption or reload details, and any exposed memory measurements. Leave unavailable metrics unreported, then shut down the server and remove temporary trust. This test is local and synthetic and does not require publishing or exposing production data.

### Filtering progress and cancellation

Chrome and Firefox each performed an absent-match scan over 36,496 independent encrypted records. Both processed the entire store, produced three progress notifications and created no Blob. Chrome completed in 2.375 s and Firefox in 2.848 s. Separate cancel probes terminated each worker after its first 96 filtered records and suppressed the pending result. These were functional probes run at reduced scheduling priority during the Chrome acceptance run. They are not independent acceptance timings. [Machine-readable filter and cancellation evidence](benchmarks/081a-4-filter-cancellation.json)

### Regression and repository checks

The isolated RSA, batch, experimental curve and HPKE security fixtures passed. The application CLI passed 344 checks, with 22 browser-only skips and 1,832 exact model comparisons. Traceability reported 377 scenarios, 264 referenced tests and 109 shared fixtures. Runtime projection freshness, privacy, portability, repository integrity and whitespace checks passed. The production shell, styles, JavaScript and dealer data match the baseline. The previous sequential browser regression and the unresolved ComicLink initialization observation remain in the reliability register.


### Disposition

The reference Chrome and Firefox platforms passed the scoped synthetic export budgets for both log categories and all supported formats. At the end of #081A-4, the independently encrypted v4 profile was ready for final owner architecture review. Preserve the validated password and lock boundaries, existing integration gates and release reliability protocol. Deferred Safari and iPhone compatibility and timing, integrated production behavior and the cause of the Firefox responsiveness outliers remain open. [Approved v4 specification](PERSISTENT_LOGGING_DESIGN.md#native-web-crypto-envelope-and-key-lifecycle)

## #081A-4A Approved architecture closeout

On December 12, 2026, the owner approved the independent v4 RFC 9180 Base X25519 HPKE profile. New vaults use v4 exclusively. Earlier test formats remain historical prototypes, with no production compatibility or migration scope. The approval closes #081A through #081A-4 and makes #081B ready for separate authorization. Existing desktop feasibility evidence and performance gates remain in effect.

The [later beta decision](DECISIONS.md#accelerated-phase-1-public-beta) moves the previously required pre-release Safari and physical iPhone checks and unresolved Firefox responsiveness investigation to Phase 2. These remain open. Preserve the bounded release reliability protocol and its incident evidence. [Implementation specification](PERSISTENT_LOGGING_DESIGN.md) · [Owner decision](DECISIONS.md#081a-4a-independent-v4-hpke-adoption)
