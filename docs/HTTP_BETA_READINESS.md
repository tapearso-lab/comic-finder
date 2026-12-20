# HTTP beta readiness · #087B-3CR-3A

**#087B-3CR-4 assessment.** [Independent verification](TESTING.md#087b-3cr-4-independent-maintenance-verification) at accepted `53d2462` found no remaining local authorization blocker to isolated synthetic Cloudflare qualification. The four HTTP dealers precede HipComic. Keep challenge-only v1, zero session capacity and the approved S5 deferral. The earlier repair estimates and proposals below are planning history. [Owner gate](#operational-evidence-and-owner-gate) governs the next step.

**Historical baseline.** The original #087B-3CR-3A assessment used `7f1ec5a4360314ee540754dd415467ee079abe57` plus the uncommitted #087B-3CR-2 review because its supplied hash was a placeholder. The combined review was recorded at `3378621` before remediation.

## Four candidates

[Directory](../data/dealers.json) and [reports](research/DEALER_CAPABILITY_MATRIX.md) establish accepted native navigation. [#086A](ROADMAP.md#dealer-search-result-verification-feasibility) records owner-local means and V2 feasibility only. **No live allowlist entries are approved.** All four lack qualified positive and explicit-empty detectors. The following are candidate HTTPS GETs and proposed checks, not verified markup.

| Dealer, method and mean | Native scope and limits | Evidence to qualify on Cloudflare |
| --- | --- | --- |
| [Reece’s](research/dealers/reeces-rare-comics.md) advanced, 0.736 s · `reececomics.com/search` | Title, issue, grades, USD bounds, repeated CGC/CBCS. Action Comics #520 replay. Grader display discrepancy, limited minimum-price evidence, raw and PSA gaps. | Tie listings or explicit zero to the query. Check repeated grader handling against results independently of checkbox state. |
| [High Grade](research/dealers/high-grade-comics.md) advanced, 1.459 s · `www.highgradecomics.com/search-results/` | Prefix, numeric issue, raw/certified or individual CGC/CBCS/PGX/PSA, grades and USD bounds. HGC-09A replay. Related series, variants, partial certified evidence and PSA zero limit inference. | Distinguish actual result rows from other titles and variants. Require a search-specific empty state with the submitted defaults and filters. |
| [Superworld](research/dealers/superworld-comics.md) custom, 3.273 s · `www.superworldcomics.com/book-results/` | Contains, single numeric issue, raw or separate CGC/CBCS/PGX/PSA links, grades, no price. SWC-24 tested prefix/range. PGX positives unproven. | Qualify actual Contains requests and per-company listing/empty markers. Test slow pages and partial multi-link completion. |
| [Dale Roberts](research/dealers/dale-roberts-comics.md) advanced, 0.898 s including redirect · `www.dalerobertscomics.com/advanced-search` | Title or approximate title/issue keywords, raw, CGC/CBCS or pair, grades and USD bounds. DRC-16 scoped replay. Expandable groups obscure completeness. | Verify exact redirect target and unchanged query separately. Require inventory evidence inside results or explicit search-wide zero. Collapsed groups prove neither. |

Reuse accepted access qualification under D49. Do not repeat completed research, permission investigations or outreach without material new evidence. Obtain separate owner authorization for live requests. Stop on restriction or challenge. Capture permitted sanitized fixtures for listings, zero, ignored filters, pagination, unrelated content, errors, challenges, redirects and incomplete bodies. Match against manual truth for the same search. Verify edition, grade overlap and omitted-company limitations per query. Never infer inventory from HTTP 200, missing rows or a loading shell. Require separate owner acceptance before enabling each route. A missing permission blocks the four-dealer milestone unless the owner changes scope.

## Authorization decisions

The table preserves the original risks and closure criteria. B2, B3 and S4 passed locally. S1, S3 and M1 remain verified within the reference contract. Provider guarantees remain open.

| Finding | HTTP exposure and recommendation | Closure evidence |
| --- | --- | --- |
| B2 · stale recheck, B1 family | **Block live.** Suspension or quarantine can overtake a delayed success after reservation or before evidence publication. A send or false zero can escape. This is an asynchronous ordering risk. | Tie the final send and result decision to current authority, generation, suspension and original deadline. Invalidate outstanding decisions on change. Race both boundaries with suspension, policy change and pending, aborted and committed quarantine. Expect zero subsequent sends or unverified evidence. |
| B3 · discarded ingress, B1 family | **Block live.** A malformed POST at expiry followed by rollback revived a grant. Bad requests are ordinary. Clock behavior remains unqualified. | Record trusted time before early returns without allocating authority. Keep a shared nondecreasing watermark and fail closed through uncertain recovery. Test malformed, oversize, invalid and backward observations across requests, isolates and restart, including expiry ±1 ms. |
| S4 · inconsistent replay, S2 family | **Repair before live.** Paired timestamp corruption is synthetic. A bad migration or partial restore could also break consistency. A second validation succeeded 20 s early. No provider guarantee established. | Validate linked claim, start and grant chronology against the validation cutoff while retained. Preserve replay independently through cleanup and recovery. Test paired changes, impossible ordering, legitimate missing expired parents and replay just before, at and after the original horizon. Quarantine unverifiable state. |
| S5 · expired session publication | **Deferred with trust disabled.** Delayed enrollment returned a dead credential. No v1 session path is required. | Keep maxSessions zero, exclude enrollment, issuance by session and external credentials, regress challenge-only v1 and configuration. Reopen before any trust activation. Check session expiry independently at publication ±1 ms while preserving the live grant. |

Use one authoritative transaction and clock domain across workers. A successful acknowledgement proves a past commit. Define where dispatch becomes irreversible and where evidence becomes final, including delayed replies and revocation. A second asynchronous read alone repeats the race. Prove the boundary with deterministic interleavings and restricted runtime exercises. Preserve charges on uncertainty. No retrospective recall of sent traffic.

## Minimum implementation

Reuse [portable v1](GATEWAY_COORDINATION.md#portable-search-grants), planner, digest, admission, scope, dispatch and result validators. Replace the disposable store and fake ports for operation. Keep both 90% portability gates. Bind trusted environment and pseudonymous client outside JSON. No-store responses, bounded UTF-8, compatible planner releases, 8/2 KiB authorize and 4/2 KiB verify. Validate Turnstile once per eligible search with the original start, pending claim, 360 s replay floor subject to provider qualification, 10 s validation clipped to search expiry, protected single-use grants per binding and no automatic retry. Keep [admission and capacity limits](DECISIONS.md#087b-3c-2-admission-and-trust-policy) separate from quotas.

Preserve these [accounting obligations](GATEWAY_COORDINATION.md#atomic-accounting) across environments using the approved SQLite Durable Object and trusted configurable limits. Prove serialization, durable recovery and one writer per shared allowance.

1. Atomically spend and charge redemption, 20/minute and 120/hour per IP and 5,000/day global. Do not multiply by environment or planner.
2. Enforce independent persistent global and dealer switches on outstanding work. Manual stops survive restart and automatic recovery. Isolate dealer failures.
3. Reserve each actual send once against dealer, method, shared pool and stable search ID. HTML 10/minute and 500/day per dealer including redirects. D47 limits each dealer to five actual outbound requests per search across environments, including redirects. Apply stricter terms and conservative rolling windows.
4. Bind reservation to the spent context, operation, hop, deadline and generation. Reconstruct exact reviewed destinations and query vocabulary. No cookies, caller URLs, authenticated requests, extra page fetches or retries. At most one separately authorized same-query redirect with a fresh charge. Abandon uncertain work without refunds.
5. Protect provider resources before expensive work, including abandoned starts, denials, storage, cleanup, ingress and monitoring lag. Warn at 70%, suspend before 80% with margin. Fail closed on unavailable accounting or unsafe recovery. Test concurrent limits, exhaustion, expiry and switch precedence at reduced thresholds.
6. Keep [qualified feedback](GATEWAY_COORDINATION.md#dealer-feedback) requirements for any applicable pool. Defer authenticated API transport, credentials, HipComic quota feedback and API batching under D46. Never ignore a required HTTP restriction or reset signal. Stop and hold affected traffic on ambiguous restrictions.

Enforce [runtime budgets](ARCHITECTURE.md#initial-operating-budgets) including 5/10 ms preferred/hard CPU, 5/10 s elapsed across hops and 250 KiB/1 MiB transferred and decoded independently. Qualify streaming enforcement before live sends. Keep two concurrent browser verifications within the original 30 s. Render all alphabetical cards and exact Open/Copy immediately. Cancel superseded work, reject stale or invalid responses and avoid polling or challenge scripts when disabled. Preserve disclosures, affiliate links, accessible focus and encrypted Activity. Apply [coverage rules](REQUIREMENTS.md#dealer-result-verification) across every generated link. Nonexact positives are potential. Confirm zero only for complete explicit empties with exact or proven superset coverage on every link. Otherwise retain partial or unknown coverage.

## Approved sequence and historical estimates

[D48](DECISIONS.md#http-beta-decisions) governs sequencing. Qualify the isolated runtime before HTTP accounting design. After accounting qualification, qualify Reece’s and integrate the frontend in restricted TEST before qualifying the other three dealers. Complete all four before public republication. Measure operation before HipComic integration.

### Original estimates in superseded planning order

Planning estimates in active engineering hours, excluding approval waits, access negotiations and rework. No metered assistant allowance data is available.

| Order | Assignment and exit | Hours |
| --- | --- | ---: |
| 1 | Fix B2/B3 and S4 in focused failing-first changes. Independently replay the failures and review adjacent races before quota work. | 8–16 + 3–6 |
| 2 | #087B-3D-A HTTP accounting design decision, then separate portable ledger and switch implementation with failure and boundary tests. | 12–24 |
| 3 | Cloudflare adapter and restricted synthetic TEST. Prove access isolation, clock, durability, limits, logging and recovery. | 12–24 |
| 4 | #087C one assignment per dealer in table order. Reuse first classifier integration pattern. Record separate fixture, live and owner evidence. | 16–32 |
| 5 | #087D frontend, both mounts, accessibility, cancellation, partial coverage and native fallback. Can develop against fixtures after contracts stabilize. | 8–16 |
| 6 | Integrated acceptance, rollback exercise and separately authorized beta republication. | 6–12 |

Total 65–130 hours, or 13–26 fully used five-hour windows. At an assumed 15–25 active hours/week, about 3–9 weeks. These are scheduling scenarios, not account percentages or elapsed delivery commitments. Re-estimate after the first fix and first dealer.

**Isolated runtime gate.** Check [free-tier safeguards](GATEWAY_COORDINATION.md#free-tier-gate) for the separately authorized synthetic probe. Require restricted testers, reduced hard resource caps, native monitoring, sanitized logs, shutdown and no dealer egress or public grants. Measure CPU, bundle, dual planners, clock, streaming bytes and transaction delays. Keep full restricted TEST behind HTTP accounting. Require each live exercise to have separate permission, owner authorization and working safeguards.

**Public gate.** Meet [qualification](TESTING.md#gateway-qualification), including current/previous compatibility, privacy disclosure, device and browser checks, focused L1–L3 and comprehensive hosted L4 on the candidate. No automated live tests. Verify all four dealers and reduced-limit failures. Promote identical archived bytes with isolated configuration. Demonstrate [recovery](IMPLEMENTATION_PLAN.md#gateway-implementation-and-recovery) within 5 minutes for stops, 15 for gateway rollback, 30 for frontend and 4 hours for machine recovery. Preserve replay, charges, switches and vault. Verify served manifests and warm upgrades. Require explicit owner acceptance and separate deployment, publication and rollback authority.

## Operational evidence and owner gate

Use native aggregate counters and latency buckets by dealer, method and release. Track attempted, conclusively classified and unresolved checks, timeouts, blocks, 429s and rejection reasons with denominators. Measure send counts including redirects per search from transient enforcement state, transaction latency, contention, aborts and uncertain commits. Compare provider CPU, bytes, requests, storage, reads/writes and duration to projected headroom. Count fallback cases in synthetic browser exercises. Check accuracy against authorized manual samples, especially false zeros. Review after each dealer and first beta week before sizing HipComic. Stop affected verification on false zeros or access restrictions. No search identifiers in telemetry, raw IPs, criteria, URLs, tokens, bodies, persistent search records or new analytics service. Verify native seven-day retention and automatic capture settings.

**Recommendation.** After owner acceptance and separate authorization, proceed only with the isolated synthetic probe under the access, cost and shutdown controls above. Demonstrate a shared clock and revocation boundary across isolates, delayed acknowledgements, eviction and restart. Prove durable replay, suspension, generation and watermark recovery, including rejected ingress and uncertain writes. Verify actual dispatch and publication timing with synthetic destinations. A process-local marker alone cannot establish these guarantees. Full TEST, dealer traffic and release retain their separate accounting, permission and qualification gates.

**Approved scope.** [D43–D50](DECISIONS.md#http-beta-decisions) preserve HTTP safeguards and defer external trust and API work. S5 requires correction before activation. The local review covers the demonstrated S4 inconsistency. Comprehensive resistance to arbitrary coordinated storage corruption is outside this beta gate. Existing engineering, privacy, cost and recovery requirements continue to apply.
