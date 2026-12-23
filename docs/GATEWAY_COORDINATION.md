# Gateway authorization and quota coordination

**#087B-3A design baseline, December 18, 2026.** Baseline `275d2ae512ec657b5a6a7584fdc48f3286a71173`. [D11–D20](DECISIONS.md#087b-3a-authorization-and-quotas) are approved. The [offline wire contract](#offline-enforcement) and [portable admission](#portable-admission-and-claims) now integrate through [search grants](#portable-search-grants). [D21–D36](DECISIONS.md#087b-3c-2-admission-and-trust-policy) supersede earlier operating proposals. Provider adapters, storage topology and capacity estimates remain unqualified. No deployment, dealer permission or provider qualification follows from this design.

## Identity and compatibility

Retain [canonical criteria](../gateway/contracts.mjs) and [shared normalization](../js/criteria.mjs). All ten keys required. Reject coercions, aliases, duplicates and inactive non-null bounds. Accept any input key order. Serialize the normalized object in this order:

`title, issue, certification, companies, gradeMode, gradeMin, gradeMax, priceMin, priceMax, includeForeign`

Preserve company array order, strings including decimal precision, explicit nulls and booleans. Use ECMAScript JSON.stringify with no whitespace, replacer, Unicode normalization or trailing newline. Hash UTF-8 bytes. The link digest is lowercase 64-hex SHA-256 of the exact generated URL including encoding, ordering, repetition and attribution. The binding is the same digest algorithm over the serialized array:

`[1, plannerRevision, criteria, dealerId, linkIndex, linkDigest, verificationMethod]`

Index from zero within each ordered dealer plan. Method is `api` or `html`. Bind to the native generated link even for API verification. Never accept a URL, method override or API credential from the caller. Reconstruct and recompute at both endpoints using the same revision. Keep environment, search ID and policy generation in the grant record outside the v1 digest. A digest conveys no authority.

Pin each immutable revision to a trusted release manifest covering normalization, planner, adapters, contract and directory bytes. Verify module artifact integrity at packaging/load and directory pin before parsing. Reject mismatches. Advertise only loaded, qualified revisions. Keep API version 1, revision and gateway release independent. Never relabel current code as previous. Actual previous-package loading awaits resource and rollback qualification.

[Dispatch](../gateway/dispatch.mjs) requires a search-specific proof predicate for broadened coverage. A static policy flag cannot establish it. Future dealer qualification must review each predicate. Compare actual route, filters, omitted criteria, grade/company coverage, listing type and inventory scope with that specific planned link. Require complete evidence and a proven inclusion relationship for broadened zero. Unknown mappings, subset sampling or the 60% grade threshold alone cannot qualify. Broadened positives remain potential. Keep [aggregation](../gateway/results.mjs) over the entire generated set, including excluded and missing links. [Indicative totals](DECISIONS.md#inventory-count-presentation) may include overlapping listings across distinct validated bindings. Reject replayed bindings and never infer zero from errors.

## Authorization lifecycle

The sequence describes the target service. The #087B-3C-2 offline implementation exercises issuance and redemption without actual challenge or dealer services. Provider charges, distributed coordination and browser scheduling remain future work.

1. **Start.** Browser renders native links immediately and starts a monotonic 30-second timer on submit. If verification is available, propose one uncached capabilities request per search. At trusted ingress record the first receipt time. Return a random one-use start handle only after cheap client, environment, suspension and capacity checks. Store its keyed digest, environment, creation and absolute expiry. Bound outstanding starts per client and globally before allocation. Skip challenge scripts when suspended. No polling.
2. **Claim before external validation.** Validate envelope, bounds, exact revision and canonical plan. Partition links independently. If none qualify, return excluded scope without a grant or dealer call. Otherwise atomically check the unexpired start, current controls, issuance throttles and provider capacity. Spend the start and insert a unique keyed digest of the challenge across every environment sharing its validation scope. Reject duplicates, including simultaneous pending claims. Reserve validation cost before contacting Turnstile.
3. **Validate once.** Outside the transaction, the trusted adapter performs one bounded server-side validation with the correct environment secret. Require success, expected hostname, action, expected environment/site configuration and acceptable issuance age. Bind challenge context to this start where qualified. Confirm field and token semantics before use. On denial, timeout, malformed reply or uncertain completion, spend the claim without issuing a grant. Never retry. No credential reaches planning or logging.
4. **Issue.** In a new transaction check claim ownership, expiry, validation result, current suspensions and policy generation again. Narrow scope as needed. Generate independent 256-bit random grant and search ID using a secure random source. Return only the opaque grant, compact scope and remaining time. Persist only a keyed grant digest and transient search record with environment, expiry, permitted keyed binding digests, spent bits and counters. No raw grant, challenge, criteria, URL, reversible plan or durable history. Lost responses do not permit reissuance.
5. **Redeem.** Reconstruct the selected binding. Atomically require the correct environment, valid grant, permitted unused binding, eligible unchanged method, unexpired search, current switches and client/global verification capacity. Mark spent and charge verification together. Return a private dispatch context limited to that binding, search, route, policy and deadline. Two contenders for one binding produce at most one winner. Distinct bindings may proceed concurrently. A failed or uncertain attempt never refunds a committed redemption. No automatic fallback or retry.
6. **Finish.** Each send needs a separate reservation. Close exhausted grants to new redemptions while retaining outstanding dispatch context and counters through expiry. Fresh manual or automatic disables block further sends even for outstanding grants. Cancel in-flight work where possible and discard late responses. A sent request cannot be recalled.

**Transitions.** Start absent → open → claimed or expired. Challenge absent → claimed → spent-success or spent-failure → expired. An abandoned claim remains spent through the complete provider acceptance horizon plus bounded skew, independent of grant expiry. Validate that horizon before enabling issuance. Grant absent → active → partially spent → exhausted, revoked or expired. Binding unused → spent once. A disabled dealer loses its affected scope without invalidating unrelated dealers. Never reactivate revoked scope. Compare expiry on every operation even when cleanup lags. Delete expired rows in bounded demand-driven batches. No recurring idle sweep in beta. Bound sweep lag and pending state. Stop admission on backlog or unavailable storage. Keep individual client state only through its enforcement window. Qualify provider backups and deletion behavior.

**Time boundary.** Fix server expiry at first ingress plus 30 seconds. Include challenge time. Never reset it at issuance or redemption. Each verification ends at the earlier of that expiry and verify ingress plus 10 seconds. Use trusted absolute time across invocations with monotonic local elapsed guards. Browser stops at the earlier of its original deadline and the server allowance, subtracting transport time conservatively. Ignore stale searches. Server cannot attest time before first contact. Two concurrent browser verifications are a scheduling rule only. Attackers can ignore it. Atomic grants, throttles and reservations protect the server. Fail closed on unsafe clock jumps, skew or rollback. Never use client time to restore capacity.

**Client privacy.** Derive short-lived keyed rate identifiers from normalized trusted ingress IPs. Ignore caller forwarding headers. Share the enforcement key scope where limits span environments. Rotate with overlapping lookups for the longest active window so rotation cannot double allowances. Keep clear addresses out of coordinator storage, telemetry and responses. No persistent identity. Review NAT fairness and IPv6 grouping before launch.

## Scope and wire format

Offline contract examples use synthetic, shortened opaque handles. All four endpoint paths stay unchanged. Health and verify success retain their [existing shapes](ARCHITECTURE.md#offline-gateway-contracts). Use no-store for dynamic responses. Do not log bodies, query strings or tokens.

**Capabilities** replaces unbounded method tuples with advisory dealer rows. Each row contains dealer ID, configured method mask and currently available subset mask (1 HTML, 2 API, 3 both, 0 none). Omit start when globally suspended. Reconstruct exact native method eligibility during authorization.

```json
{"release":"r1","apiVersion":1,"plannerRevisions":["p2","p1"],"suspended":false,"dealers":[["dealer-a",3,3],["dealer-b",1,0]],"start":"example-start"}
```

**Authorize** adds the start handle to the existing complete request. Preserve unique dealer ID order. Independently select the preferred eligible policy per native link. Exclude missing, unsupported, ambiguous, disabled or over-capacity links locally. Continue after exclusions. Structural errors such as duplicate IDs still reject the request.

```json
{"apiVersion":1,"plannerRevision":"p2","criteria":{"title":"Batman","issue":"","certification":"any","companies":[],"gradeMode":"any","gradeMin":null,"gradeMax":null,"priceMin":null,"priceMax":null,"includeForeign":true},"dealerIds":["dealer-a","dealer-b"],"challenge":"example-challenge","start":"example-start"}
```

```json
{"grant":"example-grant","remainingMs":21500,"scope":["ahx","s"]}
```

One scope string per requested dealer. Character position equals zero-based link index. Here dealer A links 0 and 1 are authorized via API and HTML, link 2 is unsupported, dealer B link 0 is suspended. Proposed codes:

| Code | Meaning |
| --- | --- |
| a / h | Authorized API / HTML |
| x / p | Unsupported or ambiguous / permission or qualification absent |
| s / q | Suspended / insufficient quota |
| b | Binding ceiling reached |
| ! / - | Whole row only, unknown dealer / no generated links |
| + | Final suffix excludes every remaining index from 64 onward under the index bound |

Allocate at most 64 eligible bindings total in request then planner order. Exclusions consume no binding slots. Reserve no outbound capacity until dispatch. Use the returned method and local plan to recompute expected bindings. Retain placeholders for excluded links. Reject malformed lengths, codes, mismatched plans or inconsistent counts. If no eligible links remain for ordinary scope reasons, return 200 with `{"grant":null,"remainingMs":0,"scope":["p","-"]}`. Whole-request denials use the error contract. No omitted rows or truncation.

**Offline size arithmetic.** Compact UTF-8 JSON with maximum ASCII identifiers, two revisions, 12 dealers and single-digit masks. The former 12 full method tuples can require 2,366 bytes before any extra routes. Compact capabilities with a 43-character unpadded Base64URL start require at most 1,208 bytes. Authorization with twelve 65-character rows, 30,000 ms and a 43-character grant requires 901 bytes. Even 1,024 unescaped grant characters fit at 1,882 bytes. Arbitrary quotes or backslashes could exceed the ceiling, so issue only the constrained 43-character format while retaining the existing input bound. Sixty-four bare hex bindings alone need 4,096 bytes. Keep all responses at 2 KiB and check actual serialized bytes.

Retain the [field limits](ARCHITECTURE.md#offline-gateway-contracts) and configure dealer count from 1 through 12. With a full 2,048-byte criteria allowance, twelve 64-character IDs, a 64-character revision, 43-character start and a 2,048-character challenge requiring two bytes per escaped character, compact authorize is bounded by 7,144 bytes. Verify with 43-character grant and maximal fields fits 2,388 bytes. Extra whitespace or alternate escapes count toward raw 8/4 KiB ceilings. Validate actual Turnstile length, alphabet and encoding. Never truncate.

**Migration.** The #087B-2 baseline rejects unknown keys and any ineligible requested link. The new start, nullable grant, compact rows and masks break existing fixture consumers. No deployed verification client exists. The offline fixtures and strict schemas now use the compact format and retain the deterministic v1 vector. Reject mixed contracts. If independent clients ship first, negotiate a new version before rollout. No permissive fallback.

## HTTP and ports

FE-3 forwards the original v1 method, path and body over the private writer binding. At direct Cloudflare ingress reject Worker subrequests and derive a transient HMAC-SHA-256 input from the normalized provider client address. Ignore forwarded identity headers. Never log the address or stable input. The writer applies D32 daily Chicago rotation with overlap. TEST restricts that input to one configured tester. BETA accepts ordinary clients. Require [deployment checks](HTTP_BETA_READINESS.md#reeces-release-composition) for header trust and key continuity.

Keep the existing singleton and its serialized accounting realm named `test` for compatibility. Include the deployment stage in the protected environment key binding starts and grants. Do not partition shared replay or quota records. Request-local admission instances share the same store, transaction queue and clock domain. Charge transit against start expiry and verification cutoff. Require deployment period start to match the charged ledger. No persisted schema migration. Keep the existing 64 rows, 20 grants, one send per search, one-second spacing and 20 sends per rolling day for the initial increment. The FE-2 attempt record is unused by normal TEST and BETA.

Historical FE-2 adds a [restricted browser composition](ARCHITECTURE.md#frontend-verification-checkpoint) without changing v1 envelopes. Validation receives the claimed start alongside challenge, environment, deadline and abort signal. Never persist either raw token. The same singleton writer applies the existing ledger and clock sample for each browser call. One additive SQLite table `browser_attempt` holds one row with window start, ordered step and original expiry. Advance and sync before handling each step, including failures. Only a newer operator window can replace the attempt. Charge Worker transit against both the step and search budget. Old private code ignores this table. Keep it on rollback. No grant, quota or authority schema changes.

| Status | Proposed reason and action |
| --- | --- |
| 200 | Health, capabilities, explicit authorization scope or completed verification including unverified |
| 400 | `invalid-request`, `invalid-link` for malformed envelopes, schema or digest/index mismatch |
| 403 | `denied` for invalid, spent, expired or unauthorized authority. Do not distinguish token existence |
| 409 | `incompatible-planner` for unsupported revisions or incompatible released plans |
| 413 | `request-too-large` on raw body ceiling, including streamed bodies. Enforce before expensive parsing |
| 429 | `rate-limited` for trustworthy exhausted admission windows |
| 503 | `suspended`, `unavailable` for service disables, uncertain enforcement, dependencies or oversized output |

Example admission response at a known reset:

```json
{"reason":"rate-limited"}
```

The HTTP adapter may emit `Retry-After: 42` with 429 or temporary 503 only when a reliable upper bound on the blocking wait is known. Round up to positive seconds across all blockers. Omit for manual disables, untrusted resets and mixed uncertainty. Never echo upstream values blindly. No automatic retries. After redemption, failed dealer checks including budget exhaustion return 200 with existing unverified reasons. No error implies inventory absence.

Future operational ports may add reviewed fields and trusted retry delays through an explicit schema change. The current offline schemas below reject additional fields. Trusted context comes from the adapter, never the request JSON.

| Port | Proposed input and result |
| --- | --- |
| authority.available | Environment, client key, ingress time and release → switches, dealer masks, policy generation and optional one-use start |
| authority.issue | Context, start, challenge, ordered candidates and exclusions → scoped grant, remaining milliseconds and rows. Split internal claim and finalize transactions around injected challenge validation |
| authority.consume | Context, grant and one reconstructed binding → private spent-binding context with search ID, route, immutable ceilings, expiry and generation |
| budget.reserve | Private context, reviewed dealer, method, hop, operation identity and deadline → single-send reservation with sequence and reset epoch. Resolve limits from trusted configuration |
| budget.feedback | Reservation, shared allowance ID, window, sequence, observation time, presence/validity and remaining → applied, ignored-stale or blocked |
| Provider adapter | Trusted ingress, bounded UTF-8 reader, safe headers, clock, secure randomness, keyed digests, transaction store, challenge validation, metrics and operator controls |
| sendOnce | Reserved reviewed GET, deadline, manual redirect and byte caps → status, bounded body, completeness, transferred/decoded bytes, optional reviewed location and parsed quota facts |

The transport alone supplies allowlisted header authentication. No authenticated redirects, credentials in URLs, session cookies, method overrides or automatic retries. Enforce [destination validation](../gateway/dispatch.mjs) again for the one permitted HTML redirect, identical query and approved endpoint. Never hold a database transaction across external I/O. Abort on elapsed or streaming limits. Qualify enforcement of both byte measures before live use.

## Offline enforcement

[Core](../gateway/core.mjs) accepts only plain authority records with exactly the fields below. All successes and denials are mutually exclusive.

| Port | Exact offline success fields |
| --- | --- |
| available | Unsuspended capabilities require `{suspended:false,start}`. Suspended capabilities require `{suspended:true}`. For every POST check supply only `{suspended}` with a boolean. |
| issue | `{grant,remainingMs}`. Nonempty grants require an integer 1–30,000 ms. Empty scope requires null and zero. |
| consume | `{searchId,deadline}`. ID is 1–64 ASCII letters, digits, dot, underscore or hyphen. Absolute millisecond deadline is a safe integer strictly after validation time and at most 30,000 ms ahead. |

Start and issued grant use 43 Base64URL alphabet characters. Wire shape alone cannot establish entropy. Each denial contains only `reason` with a primitive string from `denied` (403), `rate-limited` (429), `suspended` or `unavailable` (503). Malformed replies, including unexpected scope changes, return sanitized 503 unavailable. Frozen bindings and scope are fixed at partition. If eligibility changes, deny issuance. Future transactional scope negotiation requires separate schema review.

**B1 and B2.** Gateway construction snapshots trusted plain policy configuration recursively, including nested rules, ceilings, generation and reviewed function references. Functions must be pure and independent of mutable external state. Replace the gateway configuration for a new generation. Selection identifies a candidate only. The authority must redeem exactly the method-bound digest. There is no second attempt. After consumption, recheck global availability and compare the selected live policy with its frozen configuration. Check the live selection before and after every reservation, including redirects. Abort on drift. Dispatch uses the frozen method, native link, criteria, destination rules and authentication mode. A reservation may remain charged after cancellation. These checks cannot make switches and counters atomic across requests. #087B-3C-2 binds generation and expiry to grant state. #087B-3D must recheck both alongside switches in each atomic reservation.

**S1–S3, M1–M2.** [Identity](../gateway/scope.mjs) validates and normalizes all ten criteria before hashing. `dealerLimit` is a shared integer from 1 to 12, default 12, for request and capability bounds. Advisory masks may include an ambiguous or otherwise ineligible route. The server alone authorizes each link and redeems the grant. Pass independently received capability rows to `decodeScope`. A requested method must be configured and available. Each decoded slot retains the authorized method and recomputed binding, or null for an exclusion.

Future frontend integration must use [validVerification](../gateway/results.mjs) on each closed response before using counts and pass the full decoded slots to `aggregate`. The validator matches method and binding, checks allowed failures and reconstructs the normalized classification to check evidence consistency. Broadened zero requires the server's complete coverage assertion backed by its specific proof. The client cannot independently prove dealer semantics. Invalid records are unresolved. Missing and excluded links prevent complete coverage. Duplicate or foreign bindings invalidate aggregation. Keep search-generation cancellation separate to reject late responses for identical searches.

## Portable admission and claims

**#087B-3C-1, December 19, 2026.** [Admission](../gateway/admission.mjs) and the [in-memory store](../gateway/transactions.mjs) form a standalone offline boundary. [Lifecycle evidence](TESTING.md#087b-3c-1-authorization-foundation) uses synthetic validators. At that checkpoint no grant was active. The standalone claim path remains available to the unchanged fixtures. The separate integrated path below never accepts its validation marker.

### Transaction ownership

One store owns one trusted configuration, clock domain and replay namespace. Each `transact(change)` runs a synchronous, local-only callback over keyed records using get, has, set, delete and entries. Serialize in order of arrival at the store, after any asynchronous derivations. Never perform network calls inside a transaction. The reference store queues calls, clones a draft and publishes a detached copy only on commit. Exceptions, asynchronous callbacks and uncloneable results abort. Fixture faults distinguish unavailable before execution, aborted before publication and uncertain acknowledgement after publication. Only `{status:"committed",value}` returns a decision. All other outcomes produce unavailable without retry. A committed denial may advance the clock watermark or record a spent claim.

The singleton control record holds clock high-water time, suspension and generation separately from transient capacity. Starts and challenge claims share the bounded row pool. The memory implementation copies and scans up to the configured population, with deletions capped independently per pass. A future SQLite adapter needs equivalent serialization, conditional transitions, indexed expiry and admission counts, rollback and acknowledgement semantics. Process loss destroys this store. Never restart with empty state as evidence of unused challenges or available production capacity.

**#087B-3CR-1 integrity checks.** Require one callback and a plain acknowledgement with only enumerable data fields `status` equal to `committed` and `value` equal to true. The decision stays local. An unacknowledged clock quarantine remains pending. A successful quarantine advances generation before authority can resume.

Compare stored timestamps with the prior committed watermark before cleanup. Starts retain ingress and admission separately for the search and rolling window. Claims retain ingress, claim time and whether capacity was reserved. Derive replay expiry from claim time independently of reservation expiry. Grants retain ingress and issuance. Check the spent start while retained and allow expired dependents to survive bounded deletion of their start. Check fixed session duration from issuance. Inconsistent rows fail closed even in a cleanup backlog. These additional fields change historical byte estimates. Recalculate indexed storage before provider adoption. There is no persistent reference schema to migrate.

**#087B-3CR-3B-R reference behavior.** Admission instances sharing one store object share clock observations, pending quarantine and a revocation marker. Suspension, policy advance and clock anomalies invalidate outstanding decisions synchronously, conservatively even if the write later aborts. Only confirmed quarantine clears the matching pending anomaly. Rejected envelopes checkpoint time through the control transaction without starting a search. Health observes local time without touching storage. The gateway checks the marker at publication and immediately before each transport call. A later revocation cannot recall a send but prevents verified evidence. This assumes one in-process writer and the integrated authority ports. Separate wrappers, processes and provider recovery need equivalent coordination before activation.

A claim keeps the unclipped validation end as a separate check on claim time after parent cleanup. The actual validation limit remains the earlier of that end and search expiry. Disposition checks the original claim time. A challenge grant retains that time and requires its validated reservation through the replay horizon. Internal session grants use a null claim time. Enrollment withholds expired trust independently of grant lifetime. HTTP v1 remains challenge-only with zero session capacity for beta. These reference row changes require no persistent migration. Recalculate storage and rejected-request costs before provider use.

### Portable operations

| Operation | Implemented behavior |
| --- | --- |
| inspect | Return suspension only. May update the control clock. Never allocate a start or consume entropy. Use inspection for repeated POST checks |
| issueStart | At trusted entry capture time before asynchronous work. Validate opaque client and environment context, derive protected keys and atomically check suspension, collision, capacity and admission. Return only a 43-character start |
| checkChallenge | Atomically spend one open start and insert a pending challenge once. Validate outside storage, then commit a matching disposition. Success returns only a validation marker and original deadline |
| suspend | Trusted administrative port independent of admission capacity. Suspending advances the generation so reopening cannot revive old starts |
| cleanup | Trusted idle sweep entry point. Delete at most one configured batch of expired rows. Preserve live replay records even when suspended. No scheduler installed |

Count each accepted start through its original rolling admission window even when abandoned or spent. Also bound unspent, unexpired starts by client and globally. A retained start expires at the later of its 30-second deadline and admission window end. Physical capacity includes expired rows awaiting cleanup and one reserved claim slot per open start. Admission needs space for two units. Spending converts the reserved slot into a claim. Expired open starts release the reservation without refunding retained rows. Overload returns rate-limited. Unreliable accounting returns unavailable. No control operation depends on admitting another start.

**Integrated time observations.** Both POST paths share trusted ingress and subsequent gateway clock samples with admission through the internal observe port. Reject decreasing or invalid observations through reservation, transport and evidence acceptance. Recheck publication after acknowledgement. The internal reportDeadline callback supplies the original absolute search cutoff so delayed authorize responses can only reduce remaining time. Neither hook is a wire field.

**Time and identity.** Inject a trusted nonnegative safe integer millisecond clock. Reject invalid, unsafe or backward time. The service remembers observations even during store outages. The control watermark never falls. A committed anomaly advances generation, invalidating existing starts. Capture ingress at the first trusted call, never at validation completion. Expiry is exclusive. Neither cleanup nor recovery extends authority. The existing local 10-second verification limit is unchanged. Forward jumps, provider clock trust, multi-process recovery and a separate monotonic guard remain unqualified.

Each start and private claim owner uses a separate 32-byte secure draw. The default uses Web Crypto. Injected production sources must be cryptographically secure. Reject failed, wrong-type, wrong-length or all-zero draws. Hash purpose, ingress and bytes together and encode the 256-bit result as unpadded Base64URL. Refuse a retained start-key collision without replacement. Claim ownership also requires the same challenge key, protected start reference and pending state. Deterministic inputs exist only in tests.

Require a trusted opaque 43-character client identifier and an injected domain-separated keyed protection function returning 64 lowercase hexadecimal characters. Protect client, environment, start and challenge in distinct domains. The fixtures use synthetic digests only. Client rate keys and replay keys deliberately span contexts sharing the store. Check environment and client separately on consumption. Store only protected keys, private non-bearer claim owner, timestamps, flags and dispositions. Keep raw challenges in the single validator call only. Return bounded reasons without exception text. No criteria, native URLs, raw IP history, challenge tokens or start handles enter storage or logs.

### Claim disposition and interruptions

Start absent → open → spent or logically expired. Claim absent → pending → validated, failed or uncertain → expired. Reject a duplicate challenge even across clients and environments sharing the store. A duplicate claim attempt cannot spend another start. A fresh challenge requires a matching live, unspent start. Committing the pair is the only path to validation.

Pass the challenge, environment, absolute cutoff and abort signal to the injected validator. The cutoff is the earlier of the original deadline and configured validation timeout. Accept only a plain record with exactly one enumerable boolean data field `valid`. False denies. A malformed reply, exception, timeout, suspension or uncertain state cannot authorize. Abort on timeout and ignore late settlement. Require the original pending owner and protected start reference at disposition. All claim states block replay until the configured horizon from claim time. Cleanup never shortens it. The operational horizon must cover the entire provider acceptance period plus clock margin.

Before claim commit no validation has started. A lost claim acknowledgement or crash after commit leaves a blocking claim. An interrupted external call or failed disposition leaves pending or uncertain state. A lost final acknowledgement cannot cause revalidation. Only a definitively committed success returns the internal marker. These guarantees require the store to survive the interruption. Recovery from lost durable state must quarantine old authority and restore replay protection first.

## Portable search grants

**#087B-3C-2, December 19, 2026.** [Admission](../gateway/admission.mjs) exposes `authorityFor({clientId, environment})` only with an explicit positive `maxGrants`. The trusted client context is captured outside request JSON. [Core](../gateway/core.mjs) passes trusted ingress, planner revision, method and route generation internally. [Scope planning](../gateway/scope.mjs) supplies ordered bindings, generation values and eligible selections. No public field, HTTP mapping, size ceiling or v1 digest changed. All fixtures use synthetic services. No live policy or frontend activation.

1. **Ingress.** Health allocates nothing. Unsuspended capabilities issue one start using the original trusted ingress time. POST availability checks never issue starts. Validate complete criteria and exact planner revision, reconstruct the eligible subset and freeze the offered scope before external validation. All-excluded returns 200 with the full exclusion rows, null grant and zero remaining time without validation or a grant.
2. **Claim transaction.** Validate the selected policy snapshot, protected start, client, environment, clock, generation, expiry, replay fence and capacity. Mark the start spent and create a pending challenge with a grant reservation until the original deadline. No validation on an uncertain claim acknowledgement.
3. **Outside transactions.** Run the single bounded validator. On success independently draw a 256-bit grant and a stable search ID using different purposes. Protect the grant lookup key. Protect each ordered tuple of v1 binding, method and route generation. Only the protected values enter storage. Entropy or preparation failure leaves the pending claim spent. The standalone validation marker has no exchange path.
4. **Disposition transaction.** Recheck pending ownership, start reference and deadline, unchanged selection, suspension, generation and collision freedom. Commit the challenge disposition and a single grant row together. Never narrow the requested scope during issuance. Failed validation issues nothing. Collisions abort without replacing authority. Return only a commit acknowledgement through storage. Publish the opaque grant and remaining time only after a confirmed commit. On lost acknowledgement a grant may exist, but its handle is withheld, the challenge remains blocked and there is no automatic retry.
5. **Redemption transaction.** [Grant logic](../gateway/grants.mjs) checks protected lookup, original client, environment, revision, method-bound entry, expiry and generation. Change one bit from unused to spent under the same transaction. Return the same private search ID and original absolute deadline for every winner. Concurrent losers cannot spend a bit twice. A failed or uncertain delivery never clears a committed bit. No stored raw grants, challenges, criteria or URLs. Search IDs are non-bearer correlation values restricted to the enforcement window.
6. **Dispatch.** Recheck spent membership and current authority after consumption, after outbound reservation and before accepting inventory evidence. Compare live and immutable policies, including redirects. Stop on mutation. Discard results after suspension, generation change or expiry. The local deadline is the earlier of original search expiry and verify ingress plus 10 seconds. No retry, fallback or redemption refund. The internal search ID reaches the budget interface for #087B-3D.

**Invalidation.** A trusted suspension advances the store generation. Release never restores it. Use `advancePolicy()` to invalidate outstanding state on policy replacement. Route generations must be monotonic and must not be reused. Advance the shared generation for revocation across deployments. Mutating configuration outside these interfaces cannot establish a durable revocation history. The reference generation applies to the whole store. Route checks also reject ineligible individual selections. Only one running shared store provides these guarantees. A later durable adapter must synchronize switches with reservations, retain policy generations across restart and prevent resurrection during recovery. A sent request cannot be recalled.

### Grant capacity

[D21–D31](DECISIONS.md#087b-3c-2-admission-and-trust-policy) supply the reviewed values used in [grant fixtures](../tests/grants.test.mjs). Configuration remains explicitly injected. [D37–D40](DECISIONS.md#gateway-capacity-ceilings) govern configured ceilings. Original compatibility fixtures retain D26. Admission rows cover starts and replay claims, including reserved claim space for open starts. A separate grant pool counts retained grants and pending grant reservations. The claim reserves a slot through the original deadline, then the disposition replaces it with one row or releases it on definite failure. Uncertain operations retain conservative charges. Fully spent grants stay through expiry. Never evict an unexpired replay record to admit more work.

Integrated start and claim demand triggers bounded cleanup before new capacity checks. Each sweep removes at most the injected batch size (approved 64). Expired rows beyond that batch can still block admission. The explicit cleanup port remains available for future configurable scheduling. No recurring idle invocations. Logical expiration applies even during idle periods. The in-memory reference scans and copies bounded state. Measure CPU, indexing, deletion lag, retention and actual storage before activating any provider.

The following #087B-3C-2 estimates preserve the original proposals. D37 leaves 1,038 units above the same 1,010 estimate before cleanup lag. D38 adopts the proposed slot count. D40 replaces the combined estimate. Validate margins under load before use.

| Historical sizing item | Estimate and disposition |
| --- | --- |
| Admission at the approved rates | 120 starts in a rolling minute. Six minutes of steady claims give 720. Allowing up to 30 seconds between start and claim gives a conservative seven-window bound of 840 claims. Adding 120 retained starts and 50 open reservations gives 1,010 units before cleanup lag. Only 14 units of provisional headroom under this deliberately conservative bound. Load-test bursts and backlog |
| Grant representation | One row per search. Up to 64 unique 64-hex protected digests and one 16-hex spent mask, including bit 63. No per-binding rows. 4,802 bytes for the maximal compact ASCII JSON value or 4,877 bytes including its lookup key as a JSON pair, using 64-character revision and maximal safe integer widths. Excludes heap, transaction copies, indexes and provider overhead |
| Proposed grant pool | 128 slots for owner review. A 30-second search window fits within one 120-start minute. Eight extra slots allow limited deletion lag. At maximum widths 128 serialized pairs total 624,256 bytes before overhead |
| Proposed combined reference bound | 1,024 admission rows plus 128 grant slots plus one control record gives at most 1,153 rows. Pending reservations occupy claim rows. This excludes trusted sessions, quota and provider accounting. Review these pools independently. D26 does not approve this combined ceiling |

### Trusted sessions and configuration

**#087B-3C-3 offline implementation.** [Configuration](../gateway/configuration.mjs) accepts a trusted profile with an explicit list of permitted environments. Use one consistent profile per shared store so changing environment cannot split global, client or replay accounting. A different profile or old control format fails closed. The disposable reference store has no deployed migration. Require a reviewed cutover preserving active charges and replay history before persistent configuration changes. Use generation advance for immediate policy revocation. The original limits interface remains for isolated fixtures and cannot enable sessions.

[D21–D36](DECISIONS.md#087b-3c-2-admission-and-trust-policy) supply defaults. Keep the rolling minute fixed, allow stricter counts, shorter validation or trust, and longer replay retention. Preserve hard search and verification deadlines, zero rollback tolerance and transactional suspension. [D37–D40](DECISIONS.md#gateway-capacity-ceilings) bound on-demand allocation to 2,048 admission rows, 128 grant slots and one control record, at most 2,177 combined. No quota storage draws from these pools. Cleanup deletes at most the configured batch per sweep on demand or by explicit invocation. Expiry checks apply even with a backlog. Full scans and copies in the reference store require indexed alternatives and load qualification before activation.

[Rotation](../gateway/sessions.mjs) derives protected client keys from the trusted opaque input and Chicago calendar day beginning at 03:00. The adapter must supply consistent private input across the overlap. Never persist that input. Check both current and preceding day against each row once. Even the shortest day exceeds every supported client-bound lifetime. New starts use the current key, grants retain their start key and new sessions use the preparation day. If the day changes during final key preparation, retry admission or omit optional enrollment. Challenge replay protection is independent of rotation. Qualify trusted proxy normalization, secret management, clock recovery and timezone data separately.

**Internal authority only.** With explicit positive maxSessions, issueWithSession can atomically add an independently drawn 256-bit credential after successful validation and grant creation. Retain only its protected lookup key, protected context, generation and fixed times. At saturation the search still gets its grant. issueTrusted checks the credential and spends a fresh admitted start together with grant publication. It never refreshes trust. invalidate removes matching trust for future issuance. Already issued grants retain normal deadlines and binding checks. Suspension and policy advance revoke both. Uncertain acknowledgements publish nothing and may leave charged or unreachable state through expiry. Downstream dispatch and budget checks remain mandatory.

**[D41–D42](DECISIONS.md#gateway-capacity-ceilings).** Sessions remain disabled pending external credential integration and qualification. The approved on-demand session ceiling allows about 5.7 new sessions/minute sustained over 180 minutes without deletion lag. At 357 bytes per maximum-width compact JSON key/row pair this is 365,568 bytes before indexes and transaction overhead. Continuous enrollment at 120/minute would need 21,600 live rows (7,711,200 bytes) plus cleanup margin. The offline profile enforces 1,024 sessions and 3,201 total authorization records, including control. Smaller pools cannot transfer unused capacity to another pool. Measure actual demand, costs and challenge fallback before activation. Future quota records require independent sizing. Approve a secure delivery, presentation, revocation and cross-origin request policy plus revised request and response bounds before connecting browser trust. v1 still requires the challenge and never emits a session. Native links remain independent.

### Admission decisions for owner review

**Historical #087B-3C-1 proposals only. Superseded by [D21–D36](DECISIONS.md#087b-3c-2-admission-and-trust-policy).** At that checkpoint no numeric admission defaults were installed. Offline tests supply explicit configuration. Verification ceilings remain separate. Review combined load, privacy and free capacity before use.

| Parameter | Suggested restricted TEST starting point | Rationale and unresolved qualification |
| --- | --- | --- |
| windowMs, clientStarts, globalStarts | 60,000 ms, 6 per client, 60 globally | Allow corrections while limiting anonymous churn. Review NAT fairness, peak demand and attack costs |
| clientOpen, globalOpen | 2 per client, 20 globally | Bound abandoned challenges. Independent of browser verification concurrency |
| maxRows | 1,024 transient rows plus one control record | At 60 starts/minute a six-minute replay horizon retains roughly 360 claims plus recent starts and reservations. Measure burst, cleanup lag and storage cost |
| cleanupBatch and idle cadence | 64 deletions per pass, propose a sweep every 15 seconds | Allow drainage above the proposed start rate. Verify alarm cost, backlog limits and indexed work |
| replayMs | 360,000 ms as a sizing hypothesis only | Never enable until the provider token lifetime, replay scope and clock margin establish a safe minimum. Portable structural floor 30,000 ms |
| validationMs | 5,000 ms clipped to remaining search time | Leave time for verification. Qualify actual latency, cancellation and timeout behavior |
| Clock | Zero tolerated rollback, hold on untrusted time | Define trustworthy forward-jump detection, skew bounds, monotonic checks and operator recovery |
| Client identity | Trusted normalized ingress address, keyed digest with hourly rotation and overlap through active windows | Approve proxy chain, IPv6 grouping, shared-key scope, retention, overlap lookup and recovery. No raw identity or forwarded header trust in portable code |

## Atomic accounting

**HTTP beta design.** [#087B-3D-A](#http-beta-coordination) specializes this earlier multi-method model and replaces the illustrative demand estimates for beta. [D43–D50](DECISIONS.md#http-beta-decisions) control scope.

Use one logical SQLite-backed Durable Object for all environments drawing on shared allowances. Bind environments to it through trusted service configuration. Namespace grant and configuration state per environment. Key shared counters by actual allowance owner, dealer and method independently of deployment name, policy revision and secret rotation. If cross-environment routing cannot guarantee one writer, block activation. DEV fixtures remain isolated.

Propose exact rolling second, minute and hour windows using indexed expiry events or conservative time buckets rounded outward. Use rolling 24 hours absent verified daily resets, plus any stricter provider-defined windows. Store aggregates and expiry boundaries with bounded pruning. No reset on process restart. Each transaction reads current time, switches, applicable windows and projected provider usage, then commits all affected increments or none. Serialize check-and-update with rollback on any error. A rejected operation still consumes infrastructure resources. Account for these separately from admitted work.

| Operation | Atomic charges and guards |
| --- | --- |
| Start and challenge | Client abuse throttle and outstanding state caps, ingress, coordinator, storage and validation headroom before expensive work |
| Consume | One per accepted binding, client 20/minute and 120/hour, global 5,000 verifications/day, all active switches and grant checks |
| Reserve | One unit per actual outbound HTTP send across search, dealer/method time windows, any shared account pools and applicable provider resources |
| Feedback | Apply stricter qualified dealer balance before admitting further work. Never refund on transport, parsing or classification failure |

[Approved limits](ARCHITECTURE.md#initial-operating-budgets) apply together. HipComic API provisionally 5/second, 120/minute, 5,000/day, 60 per user search, zero retries. Key the latter by stable search ID and HipComic API pool, shared across every invocation, route, link and future grade or raw/certified expansion. No fresh allowance for a new binding. HTML retains 10/minute and 500/day per dealer including redirects. [D47](DECISIONS.md#http-beta-decisions) caps actual sends at five per dealer per search across environments, including redirects. API and HTML counters are distinct unless a shared upstream pool also applies. Global verification counts redemptions, outbound counts sends. Never multiply an allowance by environments or the 64-binding limit.

Require a fresh reservation immediately before each send. Only the trusted single-send adapter can consume it. Duplicate operation IDs, stale grants, switch changes and expired dispatch contexts cannot produce additional sends. On an uncertain commit, lost reply or intervening timeout, abandon the send and keep any charge. No refunds. Reservations bound admissions. Delivery timing can bunch at a dealer, so qualify pacing with margin for scheduling and latency. Do not queue past the original deadline.

### Dealer feedback

Maintain a trusted profile per allowance owner, method and quota window. Qualify header source, units, whether the observed send is included, ordering, scope, missing-value policy and reset evidence. [HipCommerce](research/dealers/hipcomic.md#hipcommerce-access) has no qualified header semantics. Ignore unqualified data. Use local ceilings throughout.

- Assign a sequence and epoch at reservation. Mark uncertain in-flight costs conservatively. Reconcile only to the minimum of remaining local capacity, prior constrained balance and qualified reported capacity minus any charges not demonstrably reflected. Decrement that balance on subsequent reservations. Never credit an ordinary higher observation.
- Within the same epoch, delayed lower reports can tighten capacity. Never let stale or reordered reports raise it. Ignore proven prior-epoch observations. On ambiguous epochs block the affected pool until reconciled. Store aggregate state without raw headers. Zero latches exhaustion for subsequent reservations, even on a failed response. Already sent requests cannot be recalled.
- Missing required feedback or malformed feedback fails the affected verification. Hold the pool when safety depends on this evidence. Optional absence may continue under local and previously tightened limits only if explicitly qualified. Missing required feedback interface prevents dispatch. Uncertain feedback writes suspend affected work. For strict profiles serialize pending observations or block further reservations until resolved.
- Reopen only after a trusted reset boundary plus skew margin and any required new evidence. Recheck all local windows and manual switches. Without safe reset semantics require operator reconciliation. Never probe a restricted dealer to discover reset time.

## Storage and capacity

**Recommendation.** One writer makes global, per-client, search and dealer checks atomic without distributed commits. Keep transactions small, indexed and free of network I/O. Persist transient keyed claims, grants with compact spent flags, quota windows, feedback watermarks and independent manual switches. Aggregate counters separately from expiring identifiers. Keep schema and policy generations compatible through rollback. Measure lock queues, cold starts, regional latency, busy errors and expiry backlog. One hot dealer or attack can stall unrelated work. Cap queue depth and shed load before deadlines.

| Alternative | Trade-off |
| --- | --- |
| Separate object per dealer or environment | More parallelism, but fragmented shared limits and multi-object commit ambiguity. Revisit only with proven conservative preallocated budgets |
| Worker memory or eventually consistent key/value state | Useful for advisory disable caching. Eviction or concurrent writers cannot safely enforce single use |
| Shared transactional database | Potential alternative if conditional multi-row atomicity, latency, availability, billing and cleanup qualify. More infrastructure to verify |

Keep coordinator operations and transaction semantics portable. A future AWS Lambda Function URL adapter would need a separately approved transactional store with conditional writes and explicit expiry checks. Prove equivalent race, recovery, cost and privacy behavior before migration. No automatic provider failover or independent second writer.

### Illustrative daily demand

These are design estimates, not measured performance or billing units. Assume S successful searches each with one capabilities/start, one authorization and one challenge validation. V is redeemed links, O is outbound dealer sends including redirects, F is feedback transactions. Estimate Worker requests as 2S + V and coordinator calls as 3S + V + O + F (start, claim, finalize, consume, reserve, feedback). External network operations add S + O. No separate availability RPC on every verification. Assume five logical row mutations per search, three per redemption, five per send and one per report. Illustrative reads at six per coordinator call. Index changes, sweeps, retries by infrastructure, security denials, monitoring and storage internals are extra.

| Scenario | S / V / O / F | Worker requests | Coordinator calls | Reads | Mutations |
| --- | --- | ---: | ---: | ---: | ---: |
| Low | 25 / 50 / 50 / 0 | 100 | 175 | 1,050 | 525 |
| Moderate | 250 / 1,000 / 1,200 / 200 | 1,500 | 2,950 | 17,700 | 10,450 |
| High | 1,000 / 5,000 / 5,000 / 5,000 | 7,000 | 18,000 | 108,000 | 50,000 |
| Future single-search expansion stress | 1 / 1 / 60 / 60 | 3 | 124 | 744 | 368 |

At 5 requests/second, 60 calls require roughly 12 seconds of capacity even without network delay. One 10-second verification cannot be assumed to fit this expansion. The last row models demand only. Stop on earlier limits. With one authorized link per search at the global ceiling and one API send/report per link, 5,000 searches imply 15,000 Worker requests, 30,000 coordinator calls and 70,000 mutations. Two HTML sends per verification could imply 10,000 sends before tighter dealer limits. A single HTML dealer caps at 500/day. There is no finite abuse bound from successful redemption limits alone. For example 10,000 abandoned accepted starts add 10,000 Worker requests, coordinator calls, start inserts and eventual deletes. Pre-admission rejection still costs ingress.

At an assumed 2 ms of coordinator work per call, high demand implies 36 seconds of serial work/day, 500 calls/second theoretical service before overhead and 200 ms for 100 queued operations. This is a sensitivity calculation only. At 20 ms those figures become 360 seconds, 50/second and 2 seconds. Waiting time, billing duration and CPU differ. Peak races matter more than averages. The historical binary estimate of 2,312 bytes assumes 64 raw 32-byte digests, 8 flag bytes and 256 bytes of metadata. See [actual reference encoding](#grant-capacity) for the current sizing model. A burst of 1,000 such grants is about 2.31 MB. Three expiring start/claim/grant rows per search add up to 3,000 deletes at high demand, plus window events and client cleanup. At 64 deletions per batch this takes at least 47 batches for those rows alone. Measure actual index and write amplification.

### Free-tier gate

[Repository evidence](IMPLEMENTATION_READINESS.md#gateway-readiness) records Workers Free HTTP CPU of 10 ms, SQLite availability on Free, potential exhaustion failures, seven-day maximum native log retention and a documented 2,048-character Turnstile limit. No current online verification was performed. No zero-cost capacity conclusion is justified yet.

Before TEST validate exact account-wide Worker daily requests, CPU and memory, subrequests, bundle and concurrency limits, Durable Object invocation and duration units, CPU, object throughput, storage bytes, row reads/writes including indexes, alarm and deletion charges, reset zones, free cross-environment routing and transactional guarantees. Also verify Turnstile token lifetime, validation and widget allowances, TEST restriction costs, log/event limits, metrics lag, alert delivery and free hard-stop behavior. Confirm no billing method, paid upgrade or overage path is required. Block rollout if any dependency fails.

For each dimension compare observed plus reserved and projected unreported usage against its verified allowance. Warn at 70%, suspend before reaching 80%, including headroom for lag, denied traffic, alerts and cleanup. For illustration 18,000 coordinator calls require more than 22,500 available units at one unit per call before margin. Local configured application ceilings remain separate from these provider thresholds. Use native metrics and conservative internal counters. An application cannot prevent untrusted traffic reaching provider ingress. Require a free provider backstop. Fail closed when financial safety or usage visibility is uncertain. Restore only after trusted reconciliation. Manual global and dealer disables survive restart and automatic recovery.

## D48 durable integration proposal

The following design supersedes the preliminary TEST-only proposal for shared accounting. The [isolated adapter](ARCHITECTURE.md#isolated-test-adapter) remains suspended.

## HTTP beta coordination

**#087B-3D-A accepted at `f11de80`.** Implement only the four [D43 dealers](DECISIONS.md#http-beta-decisions), HTML GET and challenge-only v1 with zero session slots. The following implements the six [readiness obligations](HTTP_BETA_READINESS.md#operational-evidence-and-owner-gate). Keep [wire responses](#http-and-ports), [grant semantics](#portable-search-grants) and the [failure rules](#failure-analysis).

Review trace (tracking only). QP1 maps to consume below, QP2 to the transaction and row contracts, QP3 to the durable reservation, QP5 to independent route epochs and QP6 to [rotation overlap](#trusted-sessions-and-configuration). For QP4 use the existing [sequence, allowance owner and reset epoch rules](#dealer-feedback) for applicable HTTP constraints. API feedback remains deferred.

### Portable HTTP reference

**#087B-3D-B1, stages 1–2.** [Offline evidence](TESTING.md#087b-3d-b1-portable-http-accounting). Use the trusted [HTTP profile](../gateway/configuration.mjs) with zero sessions, one shared environment set and an explicit reservation delay bound. The older standalone ports remain isolated fixtures. No persistent migration, dealer transport or Worker activation. The [memory store](../gateway/transactions.mjs) commits two detached maps together. Authorization iteration excludes the versioned [quota rows](../gateway/quotas.mjs) and their physical-count manifest. The reference scans both bounded maps and clones full values. A logical mutation count cannot estimate indexed storage costs.

Install once under suspension with an explicit resource seed. Release requires safe headroom. Change count limits under suspension with `replaceLimits`, then construct a matching authority. This advances generation and preserves charges, including queues above a newly reduced limit. Keep the delay margin fixed across that transition. On clock rollback the HTTP profile retains a global hold after quarantine. Confirm an interrupted manual stop before release. Separate dealer reconciliation clears only the automatic hold and fences prior authority even after a failed restriction write.

[Core](../gateway/core.mjs) opens one private [admission context](../gateway/admission.mjs) per envelope before parsing. The common worst-case vector covers the most expensive enabled path. Its multiplier increments once, including health and malformed requests. Include guard entry, failed transactions and maintenance in reserved external headroom. Bounds include a visibility cutoff, invocation ceilings, verified opening usage, unresolved carry, external and lag exposure, and safety reserves. Use disjoint amounts. Rollover requires suspension, explicit operator reconciliation and a fresh nonoverlapping period with outstanding liabilities supplied as carry. No automatic credits. These are trusted fixture inputs. Measurement, upstream enforcement, actual per-invocation limits and independent shutdown remain operational gates.

The protected [grant entry](../gateway/grants.mjs) additionally binds dealer and route epoch. The public digest and wire shape stay unchanged. Only confirmed consumption creates the invocation's single-use budget. [Dispatch](../gateway/dispatch.mjs) validates the exact destination, supplies each hop internally and consumes the local reservation after the final membership check. The HTTP profile excludes API and qualified-header policies. No HTTP balance or reset semantics have been qualified. Treat block status, ambiguous restriction indicators, retry instructions or unexpected quota reports as a dealer hold before redirect or evidence. Never infer a reset from a response. Apply the [feedback rules](#dealer-feedback) before enabling any future qualified balance observations.

### Writer and transaction boundary

Use one fixed SQLite Durable Object binding and identity per shared allowance domain. All dealer-capable environments must reach the same object. Isolated synthetic TEST can use a separate empty namespace only while incapable of dealer sends. No caller-selected object, environment, limits or clock. Under gateway/cloudflare add only the class and SQLite migration, trusted ingress and binding translation, durable confirmation and provider I/O. Forward a bounded envelope with trusted first-receipt time and private context. Run core, authority, budget and final send gate together inside the writer so synchronous fences work across interleaved requests. Keep validation and transport outside SQL. Never export a reusable send permit over RPC.

1. Initialize once under an explicit suspended installation with schema version, policy fingerprint, control, quota manifest and resource seed. On wake serialize initialization, verify versions, required singleton rows, counts, epochs and [cross-record invariants](#transaction-ownership) before serving. Reject old formats, partial stores and incompatible rollback. No persistent reference data to import.
2. Retain transactions.mjs as oracle. Serialize through confirmation. In [transactionSync](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/) run exactly one synchronous callback on a detached authorization map plus separate keyed quota view. Preserve entries order with insertion ordinals. Reject thenables and invalid results. Detach retained references so later mutations cannot affect storage. Validate prior rows against the old watermark before sweep. Write changed rows, deletes, counts and control together with bound parameters. Throw to roll back. A committed denial still checkpoints time. Await storage synchronization before publishing the detached state or exact committed/true acknowledgement. Keep decisions local. On unknown completion discard cached state and reload before more work.
3. For minimum parity load the bounded authorization map once per wake, keep one private committed snapshot and apply detached drafts under that same queue. Never cache independently in Workers. Keep existing whole-map integrity checks initially. Measure CPU at 2,177 rows. A SQL rescan per transaction would exceed five million reads in 2,300 transactions. If CPU fails, require equivalent invariant and corruption fixtures before replacing scans with indexed projections. Quota reads use primary keys and an expiry index, outside authorization iteration.
4. Keep the existing shared clock domain and immediate revocation marker. Persist global manual, provider and clock holds plus separate manual and automatic dealer holds and monotone route epochs. Global stop advances authorization generation. Dealer stop advances only its route epoch and fences that dealer, including its old grant entries after release. Recheck selected epochs at issuance and every subsequent boundary. Never rewind counters on policy change. On rollback of time or invalid clock, block locally immediately and durably quarantine before release. If a stop or quarantine cannot be confirmed, close upstream access independently. Require a suspended recovery check on restart where continuity cannot be proven. Restore only after reconciling switches, time and charges or waiting out all affected windows with old authority revoked. Never infer safety from empty storage.

### Functional TEST writer

The [restricted round](../gateway/test-round.mjs) reuses schema v1, fixed WRITER identity and the existing HTTP store. A disposable Wrangler remote service binding calls the private Worker. The Worker passes its receipt time to the object. Keep the original absolute deadline. Reject future receipts and surface clock failures separately in the recovery candidate. An object serializes sends and permits a competing duplicate redemption inside the first case. The TEST profile reduces capacity to 64 authority rows plus 20 grants, 32 cleanup rows, one send per search and 20 per rolling day. It cannot establish full-population performance. The [M1 continuation procedure](HTTP_BETA_READINESS.md#first-functional-test-promotion) binds explicit rollover to trusted deployment usage and checks the first projected reservation without changing durable state. The operator window lasts at most 15 minutes and the search window at most four minutes from its beginning. Durable accounting expires independently of Worker configuration. [Stop and recovery](TESTING.md#functional-test-recovery).

### Submission gates

**[D58–D60](DECISIONS.md#d58d60-and-op20--clock-domains).** [Cloudflare time](https://developers.cloudflare.com/workers/runtime-apis/performance/) advances around I/O and does not measure CPU. The [Worker](../gateway/cloudflare/functional.mjs) still authenticates the fixed command and enforces its own deployment window. Its timestamp difference from the object is diagnostic only. Before a case, obtain one internal authenticated object time sample A. Let E be Worker elapsed time from receipt through reading the sample, B the smaller of 10 seconds and remaining Worker case window. Object cutoff is min(object window end, A + B − E). The sample occurs after ingress and before E ends. Charging all of E conservatively double-counts some transit but never resets the timer. Check delivery, dispatch, transport and publication, including the Worker's own return cutoff. Reject backward local readings. This assumes reliable elapsed intervals within each domain, not aligned clock origins. Keep durable watermark, replay and 30-second grant calculations entirely in the writer. No extra dealer request or storage operation for the sample. Charge the extra object invocation. Do not expose the sample through operator commands.

**Focused OP2 review.** Effort/risk refer to changes. Except the confirmed prior timestamp inversion and interrupted operator pair, availability concerns below are potential. Only the timing correction is authorized.

| Location and refusal | Risk without gate and overlapping defense | Runtime assumption and availability cost | Disposition, effort/risk |
|---|---|---|---|
| functional, test-round — wrong stage, caller, identity, case, window or busy | Arbitrary traffic or concurrent work. Private binding and fixed URL also constrain it | Correct provisioning, serial cases. Overlap rejected | Retain, low/high |
| functional — cross-clock order, local elapsed and expiry | Late sends. Core deadlines and abort also apply | Separate clocks can invert. Sample adds latency | Correct ordering, diagnostic delta, medium/medium |
| admission, quotas — missing ledger, headroom, visibility, rollback or global hold | Unbounded spend or stale authorization. Provider limits backstop | Current accounting and monotonic writer required. Can stop all dealers | Retain global hold for shared hazards, medium/high |
| core, contracts, scope — malformed body, incompatible planner, inactive method, mismatched criteria/link | Wrong or unauthorized destination. Grant digest also binds link | Package parity. Stale revision unavailable | Retain, low/high |
| admission — start rate, open slots, retained rows, claim and grant capacity | Abandoned challenges or exhaustion. Bounded sweep helps | Cleanup lag and shared TEST client can deny bursts | Retain, measure before tuning, medium/high |
| admission, grants — start ownership, challenge validity, replay, expiration and spent binding | Reuse or substitution. Atomic redemption and generation checks overlap | Start bounds validation work, grant permits specific links. Two transactions add latency | Retain distinct roles, high/high |
| sqlite, admission — integrity, transaction, sync or publication failure | Duplicate sends or lost revocation. Single writer also serializes | Durability acknowledgement and queue latency. Uncertain commits consume capacity | Retain, high/high |
| core, grants, dispatch — repeated policy, generation, suspension and authority checks | Revocation race across awaits. Reservation and final check overlap | Extra transactions may time out | Defer consolidation until identical fences proven, medium/high |
| quotas — client/global verification and dealer minute/day/search limits, permit age | Abuse and dealer overload. Operator ledger also caps cases | Distinct units. Contention or late permit loses capacity | Retain, low/high |
| dispatch, reeces — URL, redirect, cancellation, status, size, encoding, restriction | Unsafe fetch, overload or misleading evidence. Planner and transport both check URL | Identity HTML required. A restriction holds this dealer only | Retain, low/high |
| results, qualification — incomplete structure, scope, replay race or stale publication | False matching or zero. Query reflection and result binding overlap | Template drift, partial grades, latency. Unknown or partial instead of false certainty | Retain, medium/high |
| exercise — one failed concurrent probe | Unobserved peer and uncertain accounting. Reservations bound cost | Caller must drain both before teardown | Retain M1 correction, low/low |

### Local SQLite writer

**#087B-3D-B2, stage 3.** [Local evidence](TESTING.md#087b-3d-b2-sqlite-parity). The [bridge](../gateway/cloudflare/coordinator.mjs) requires LOCAL and the fixed WRITER identity `shared-http-v1`. It forwards only a synthetic trigger and trusted receipt timestamp. [Fixture code](../tests/d48/sqlite.mjs) creates its own envelopes inside the object and controls installation through harness configuration. The trigger receipt is checked separately from the local core’s synthetic envelope times. Never expose this harness as operational ingress.

The [store](../gateway/sqlite.mjs) accepts only explicit suspended installation with a trusted HTTP profile and seed on empty application tables. No import or automatic repair. Schema v1 checks DDL, unique key indexes, expiry index, version, control population, fingerprint, manifest, bounded rows and cross-record invariants at wake. The authorization table preserves insertion order by integer primary key. The quota table has a partial expiry index for clients and searches. Keep the seven fixed rows and dynamic key membership private after wake. Load dynamic values by key or earliest expiry with a bounded limit. Validate touched prior values against the old watermark before allowing any changes to commit. The portable sweep shares its deletion budget with authorization. A cold start reads all bounded rows once, including expired backlog.

Only admission callbacks run on this port. They return true and replace authorization records through set. Detached maps share frozen unchanged authorization values. Mutable quota drafts cover fixed and touched rows. Write only changed records, population and deletes together. Keep the queue closed through sync, discard the snapshot on failure, and reload on uncertain completion without retry. A suspended policy replacement requires a new matching writer. Confirm upstream closure independently after uncertain stops or lost continuity. Keep storage and recovery artifacts isolated and subject to the [retention gate](#writer-and-transaction-boundary).

### Quota rows and transitions

Extend configuration.mjs with validated shared [D47 settings](DECISIONS.md#d47--initial-http-beta-limits). Reject unknown keys, unsafe counts, inconsistent profiles and capacity overflow. Apply approved changes under hold with generation advance and preserved history. Keep starts, open slots, claims and grants under their existing limits. Evaluate trusted integer milliseconds in the transaction. Count timestamps in (now − window, now], including simultaneous events separately. Remove at equality. Use rolling 24 hours plus any stricter qualified upstream windows. No local midnight, deployment or secret reset.

| Durable key | Minimal value and lifetime |
| --- | --- |
| client / protected rotating identity | Sorted accepted verification times for one hour. Count last minute and hour across current and previous [Chicago keys](#trusted-sessions-and-configuration) once each. Append under current key only. Maximum 120 live timestamps per client |
| global / verification | Ordered time queue, at most 5,000 entries for 24 hours, no client or search identifiers |
| dealer / allowance owner / HTML | Ordered send reservation times, at most 500 per day per dealer. Count minute from same queue. Keep switches and qualified restriction state separately beyond event expiry |
| search / private search ID / dealer | Up to five reservations with original search expiry. Durable operation identity is (search ID, protected grant key, slot, authorization generation, route epoch, hop). Store the protected binding digest and verify cutoff with each. Enforce uniqueness also by slot and hop within this search and dealer. Never key the allowance by binding, revision or environment |
| resource / account / metering period | Fixed vector of precharges, opening usage, margins and holds per dimension. Carry unresolved liabilities across reset until reconciled |

Use closed versioned schemas for exactly these quota families alongside unchanged authorization validators. Validate exact fields, trusted key domains, safe nonnegative integer times and counts, sorted queues, lengths, unique tuples, slot range, spent parent and matching epochs while live. Reject unknown or inconsistent state before mutation or cleanup. Preserve expired dependents during bounded parent cleanup. Keep quota metadata and provider rows out of authorization capacity.

Use bounded arrays initially, binary search for cutoffs and measure full value rewrites (5,000 eight-byte times take 40 KB before encoding). Keep at most 5,000 client rows and 128 × 4 search rows separately from authorization, derived from daily admissions and retained grants. Enforce physical counts even with backlog. Prune touched vectors and sweep oldest expired keys on demand with one shared 64-row deletion budget per transaction. Never evict live charges. Deny allocation on backlog and allow explicit bounded drain. Logical expiry is immediate. Verify physical removal of expired pseudonyms and search IDs including idle shutdown, storage recovery copies and retention before activation. No recurring idle polling. Persist no raw identity, challenge, grant, binding, criteria, URL, response or search history.

1. **Admit and redeem.** In admission.mjs and grants.mjs pass trusted selected dealer and original verify cutoff privately from core.mjs. In the existing consume transaction validate authority, unused slot, current route, holds and both deadlines. Check 20/client/minute, 120/client/hour and 5,000 global/day together. Append client and global times and spend the bit in one commit. A known limit returns 429 with no spend or verification increment. Starts, validation, rejection, replay and spent-membership rechecks never charge verification. No second admission charge. Preserve provider costs on every path.
2. **Reserve and send.** Bind dispatch.mjs budget to the winning private invocation, protected grant lookup, slot, dealer, method, epochs and cutoff. Supply hop ordinal internally. Revalidate spent membership and exact reconstructed destination. Require hop zero first, hop one only after a permitted same-query redirect from that invocation. Atomically reject duplicates, check 10/dealer/minute, 500/dealer/day, five/dealer/search and tighter shared limits, append dealer time and search tuple together. Only confirmed success permits the existing post-reservation recheck and synchronous final fence immediately before one manual-redirect send. Consume the local permit once. No automatic redirects or retries. Keep reservations even on abort, timeout, lost acknowledgement or no send. Bound reservation-to-send delay and extend dealer windows by that qualified margin to prevent bunching. Abandon late permits.
3. **Finish.** Apply [HTTP restrictions](#dealer-feedback) before following redirects or publishing evidence. Hold affected traffic on ambiguous restrictions, blocks or uncertain required updates. Recheck generation, switches and time after awaits and before publication. Discard stale evidence. After consumption return unverified on failure. Never return zero from failure. Two browser verifications at once, each ending at the earlier of first verify receipt + 10 s and original search receipt + 30 s including queue, validation and hops. Cancel superseded work. Native cards, Open and Copy remain immediately available.

### Resource guard and sizing

Reserve a conservative account-wide envelope for ingress outside the writer, including malformed requests, health, unauthorized traffic, other environments, cold loads, failed commits and the cost of reaching the guard itself. Require enforceable upstream bounds and independent shutdown or remain suspended. At object entry before planning, atomically precharge the worst remaining route cost including all rechecks, validator, possible redirect, storage indexes, cleanup, duration and monitoring. Use one ledger write per envelope. Check coverage and holds in each subsequent transaction. Stop before exceeding that allocation. Never credit unused or uncertain work automatically. Bound resident idle time separately. Keep shutdown and cleanup reserves unavailable to ordinary traffic.

For each metered dimension compare trusted opening usage + subsequent precharges + uncovered in-flight, external and lag bounds + proposed cost and safety margin to the verified allowance. Avoid counting the same covered interval twice. Warn at 70%. Reject and latch suspension if the projection reaches 80% or a lower safe cutoff. Enforce per-invocation CPU, bytes, memory and subrequest ceilings independently. Missing bounds, drift, stale visibility or uncertain reset block admission. Native analytics can tighten estimates and support operator reconciliation only. Require verified period rollover, carryover accounting and safe headroom before clearing automatic holds. Manual stops always win.

[Remote TEST](TESTING.md#087b-4a-op-remote-qualification) measured 20 suspended requests, CPU p50/p99 1.101/5.043 ms, mean 1.898 ms. The p99 exceeds the 5 ms preference and leaves only 4.957 ms to 10 ms on that sample. Startup was separate. Analytics progressed 1 → 54 → 62 against 65 conservatively charged invocations. Neither a lag bound nor active-path CPU is established.

Daily sensitivity for S successful searches, V redeemed and classified links and O sends including redirects. One Worker and one object call per envelope W = 2S + V. External calls S + O. Existing core transactions T = 4S + 3V + 3O (start, authorize inspection, claim, disposition, verify inspection, consume, first recheck, final classification check, reserve and post-check per send and O − V extra redirect checks). Add W ledger transactions. Assume eight SQL reads per transaction, one control or ledger write each, five authorization changes per search, three changes per redemption and two per reservation. Allow three deletes per search plus one per redemption and send, and double all writes for index sensitivity. Assume 2 ms object CPU per transaction and 10 resident seconds per envelope at 0.125 GB with no overlap. Worker column uses 5 ms per envelope. These are planning scenarios, not measured bounds.

| S / V / O | W | T + W | Worker / object CPU seconds | Reads | Writes incl. allowance | GB-s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 25 / 100 / 100 | 150 | 850 | 0.75 / 1.70 | 6,800 | 3,500 | 187.5 |
| 250 / 1,000 / 1,200 | 1,500 | 9,100 | 7.5 / 18.2 | 72,800 | 37,400 | 1,875 |
| 500 / 2,000 / 2,000 | 3,000 | 17,000 | 15 / 34 | 136,000 | 70,000 | 3,750 |

Last row saturates four equally used dealer days with no redirects. Against the [recorded resource units](HTTP_BETA_READINESS.md#d48-test-procedure), writes already reach warning before other traffic. Add up to 2,177 authorization reads per full wake, actual scans, abandoned starts, denials, feedback and maintenance separately. A thousand abandoned starts add 1,000 envelopes, 2,000 transactions and roughly 8,000 modeled writes including deletion. Continuous residency alone gives 10,800 GB-s/day. Verify idle eviction and cap active periods before relying on duration headroom.

### Implementation and acceptance order

1. Add portable configuration and quota transitions with memory fixtures under existing gateway discovery. Test below/at/above every count, time and byte boundary, equal timestamps, rotation and DST, malformed state, expiry backlog and shared last-unit races. Preserve B2/B3/S4 regressions. Prove rechecks are free of duplicate charges and rollback cannot split redemption.
2. Connect core and fake dispatch. Race two bindings, environments and switches before and after each await, replay duplicate hops, lose acknowledgements, interrupt validation and sends, force feedback holds and assert exact send counts, unknown coverage and private-marker isolation. Run gateway and gateway-integration plus repository checks. Require hosted regression for executable acceptance.
3. Add the isolated adapter and compare identical operation traces against SQLite through eviction, restart, transaction failure, stale policy and incompatible schema. Recount [both portability ratios](TESTING.md#gateway-qualification) at ≥90% each. Keep SQL and bindings outside portable logic. The suspended graph had only 90.65% gateway-only. Recount the integrated graph before accepting it.
4. Separately authorize [combined functional qualification](HTTP_BETA_READINESS.md#first-functional-test-promotion). Measure cold/warm CPU, queue and commit tails, clock across I/O, concurrent isolation, storage amplification, cleanup, idle duration, ingress bounds, reduced warning/stop races, lost visibility and recovery. Prove shared routing, retention, streaming limits and unchanged browser fallback during the first separately authorized functional deployment. No new product limits or provider decision requested. Owner acceptance covers this design only.

## Failure analysis

| Threat or failure | Containment and residual risk |
| --- | --- |
| Guessing, theft or replay | High entropy, HTTPS, memory-only client grants, no-store, environment scoping, short expiry and atomic spent flags. A stolen bearer can still win a first-use race. Review client binding versus mobile address changes |
| Concurrent challenge reuse | Unique claim before validation, retain failures through replay horizon. No retry on uncertain completion |
| Quota races or environment bypass | Single trusted writer, atomic multi-window commits and shared pool IDs. Reject inconsistent routing or limits |
| Destination expansion | Pinned plan, exact index, digest, selected method and reviewed parameter rules. Reject changed policies or attempts to add scope |
| Stale feedback or clock changes | Monotone lower allowances, trusted epochs, skew guards and operator hold on ambiguity |
| Coordinator timeout, restart or state loss | No local permissive fallback. Keep ambiguous charges. Restore switches and counters first. Quarantine old grants and wait out replay and quota windows or reconcile from trusted evidence before reopening |
| Resource exhaustion | Validate sizes before parsing, bound outstanding state, challenge attempts and queues. Protect administrative shutdown capacity. Measure abuse before admission |
| Sensitive retention | Fixed diagnostic codes and aggregate counts only. Exclude addresses, tokens, handles, bindings, criteria, URLs, headers, bodies and raw exceptions from logs, traces, backups and exports. Audit automatic provider captures and transient storage retention |

In every case leave ordinary alphabetical links, Open, Copy, disclosures, affiliate behavior, local Activity, vault and exports independent. Never hide a dealer or report zero because verification failed.

## Proposed work and owner gates

Overall complexity is high because state races and resource accounting cross several boundaries. Split into independently reviewed assignments. No assignment below is authorized by this design alone.

| Assignment | Scope and evidence |
| --- | --- |
| #087B-3B and #087B-3BR-1 | [Offline contract evidence](TESTING.md#087b-3br-1-contract-hardening). Fixture-driven scope partitioning, deterministic bindings, new status mapping, specific superset proof and compact size boundaries. Fake ports only |
| #087B-3C-1 | Portable transactions, start admission and atomic challenge claims [tested offline](TESTING.md#087b-3c-1-authorization-foundation) |
| #087B-3C-2 | [Portable grant lifecycle](#portable-search-grants) and [offline acceptance](TESTING.md#087b-3c-2-grant-lifecycle). Apply [capacity decisions](DECISIONS.md#gateway-capacity-ceilings) in separately authorized work |
| #087B-3C-3 | [Trusted sessions, identity rotation and validated configuration](#trusted-sessions-and-configuration) implemented offline and accepted at `e47ff1c` |
| Isolated Cloudflare qualification | Under [D48](DECISIONS.md#http-beta-decisions), use synthetic inputs with dealer egress disabled before quota design |
| #087B-3D, high | Use runtime findings to design, implement and qualify HTTP accounting, switches, provider projections and applicable feedback. Simulate competing environments, failures and recovery offline |
| Operational provider integration, high | After renewed owner approval and free-tier evidence, isolate Cloudflare ingress, validation, SQLite storage, alarms, native monitoring and transport bindings. Preserve both 90% portability gates |
| Separate qualification | Restricted TEST only with explicit approval, synthetic upstream responses, reduced quotas, deployment and recovery evidence. Dealer integration and frontend work retain their own gates |

**Offline acceptance.** See [recorded results](TESTING.md#087b-3br-1-contract-hardening). Maintain [gateway fixtures](../tests/gateway.test.mjs) for exact UTF-8 and one-byte-over body cases, escaped challenge values, maximal rows, missing and mismatched revisions, canonical ordering, repeated URL fields, excluded first/middle/final links, all excluded, 64/65 boundaries, wrong methods, stale results and variable supersets. Check request and response ceilings separately. Assert every error preserves native behavior.

Race duplicate starts, challenge claims, redemptions, distinct bindings and last-unit reservations with forced interleaving and failure before and after commit. Test 29,999/30,000 ms, 10-second cutoff, expiry during validation, rotation overlap, daylight/UTC boundaries, clock jumps, replay after cleanup and restart. Exercise exact limits and one over for every window, 59/60/61 across multiple links and expansions, rejected redirects, no refunds, concurrent feedback, absent/invalid/zero/reset reports, manual disable precedence and 70/80% transitions. Inject private markers and inspect responses, storage expiry, diagnostics and artifacts. Recount portable source and run focused smoke when implementation changes.

**Deferred runtime evidence.** Validate actual Turnstile token bounds, duplicate behavior, provider timestamps, transaction isolation under concurrency and faults, latency percentiles, CPU, transferred and decoded caps, abort behavior, cold starts, retention, counter drift, alert lag, real operation billing units and kill-switch recovery. Preserve [existing qualification gates](TESTING.md#gateway-qualification).

**Owner choices before operational work.** Qualify [combined capacity and safety margins](#grant-capacity), proxy trust, identity grouping and the single-writer topology. Qualify the approved timing and admission settings before operational use. Qualify each dealer feedback profile and reset rule before activation. Existing limits, dealer restrictions and production exceptions stand.
