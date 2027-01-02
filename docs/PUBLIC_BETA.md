# Public beta publication and hosted checks

## 094-C4 frontend publication

January 2, 2027. Owner authorized frontend publication only. [Pages succeeded](https://github.com/tapearso-lab/comic-finder/actions/runs/53330151790) for [pages-beta 82624e47e0773d5f732594b2728c313c90e5021a](https://github.com/tapearso-lab/comic-finder/commit/82624e47e0773d5f732594b2728c313c90e5021a) on [continuous Beta](https://mycomicfinder.com/). [Integrity and compatibility checks](TEST_EVIDENCE.md#094-c4-publication-checks) passed. [Owner acceptance at C5](TEST_EVIDENCE.md#094-c5-owner-acceptance) closes #094-C.

For separately authorized recovery, confirm the remote tip still matches C4. Verify all 43 files in build/094C4/recovery against the [B6l tree](#094-b6l-coordinated-activation) and [manifest](TEST_EVIDENCE.md#094-b6l-release-checks). Forward-publish that complete tree with the verified tip as parent, including CNAME and .nojekyll. Monitor Pages and repeat B6l shell, versioned asset, directory, privacy and capabilities checks. Preserve Worker routing, accounting and Activity.

## 094-B6p release closeout

January 2, 2027. [Owner acceptance of Firefox A, B and C](TEST_EVIDENCE.md#094-b6p-owner-acceptance) closes #094-B5, #094-B6 and their remediation increments. The [B6o Worker](#094-b6o-worker-activation) and [B6l frontend](#094-b6l-coordinated-activation) remain live with their existing recovery paths.

For Dale Roberts, an independently recognized [primary inventory response](DECISIONS.md#094-b6k-primary-inventory) determines availability for the submitted search. Exclude clearly separate merchandising. Ambiguous or contradictory primary evidence leaves coverage unknown.

## 094-B6o Worker activation

January 2, 2027 at 15:50:34 UTC. Owner-authorized deployment `08a01297-2691-4fcb-a15f-67f7a5fb559d` routed 100% of comic-finder-d48-test to `9cca923d-acad-459f-981d-998f6b1e1a0a`. [Source, verification and C baseline](TEST_EVIDENCE.md#094-b6o-worker-checks). Pages remains at [B6l](#094-b6l-coordinated-activation).

For material regression verify the retained B6l modules and settings and route 100% back to `f564a316-e937-494e-8e6a-dcb34513bf81` on the same script. Recheck routing, bytes, bindings, capabilities, ledger, diagnostics, holds and errors. Preserve namespace and tables.

## 094-B6l coordinated activation

January 2, 2027 UTC. Owner authorized the accepted B6k pair. At 03:02:48 deployment `c7fac7d1-8695-427a-b74e-d616ae40a159` routed 100% of comic-finder-d48-test to `f564a316-e937-494e-8e6a-dcb34513bf81`. Published [pages-beta 51943c19c483b340f646587e95a1536a4421f2e5](https://github.com/tapearso-lab/comic-finder/commit/51943c19c483b340f646587e95a1536a4421f2e5) after Worker verification. [Pages succeeded](https://github.com/tapearso-lab/comic-finder/actions/runs/53239445251). [Integrity and C baseline](TEST_EVIDENCE.md#094-b6l-release-checks). This completes the release plan below. Owner acceptance was pending at B6l and [closed at B6p](#094-b6p-release-closeout).

For material regression restore either component independently. Check routing, settings and retained module hashes before returning 100% to [B6h](#094-b6h-recommendation-activation). For Pages check the tip and recovery manifest then forward-publish the complete [B5 tree](#094-b5-coordinated-pricing). Repeat the applicable integrity, capabilities, accounting and error checks. Preserve WRITER and diagnostic history.

## 094-B6k release pending

After separate authorization and hosted regression, qualify and roll out the Worker classifier with private tag dale-b6k-1, then publish the versioned frontend for “0 results”. Both are needed for the complete change. Existing wire results allow independent rollback to B6h and B5 respectively. Retain http-1c, API v1, bindings, quotas, holds and Invisible Turnstile. The B6b label below is historical. Only a separately authorized [owner C](#094-b6e-private-inspection) can settle live acceptance.

## 094-B6h recommendation activation

January 2, 2027 at 02:34:33 UTC. Owner-authorized deployment `50c74161-b198-46df-864b-9c12b6ccdc66` routed 100% of comic-finder-d48-test to `dd2f4b07-8504-409c-98ba-7ca052068cf8`. [Checks and observation window](TEST_EVIDENCE.md#094-b6h-worker-checks). For authorized recovery route 100% back to [B6f](#094-b6f-diagnostic-activation) on the same script after checking both retained modules and settings. Recheck traffic, modules, capabilities, accounting, holds and errors. Preserve namespace and tables.

## 094-B6f diagnostic activation

January 1, 2027 at 21:31:01 UTC. Owner-authorized deployment `da07934f-fbe6-4551-8713-bc4772dd830f` routed 100% of comic-finder-d48-test to `08c98336-a212-404f-a0d1-dd91c1908cb8`. [Verification and pre-search snapshot](TEST_EVIDENCE.md#094-b6f-worker-checks). Pages unchanged.

For material regression verify current routing, settings, namespace and both retained B6b modules against [B6b hashes](TEST_EVIDENCE.md#094-b6b-worker-checks) and build/094B6f/rollback. Follow the rollback below and recheck public capabilities. Preserve all private evidence.

## 094-B6e private inspection

[Activated in B6f](#094-b6f-diagnostic-activation). For separately authorized Worker activation, verify B6b hashes, settings, bindings, WRITER identity, ledger and holds first. Keep Pages, SQLite v1 and the namespace unchanged. For authorized rollback route 100% back to verified B6b `53eb7f1e-cd59-4ca7-984f-8b14278ac410` on the same script, check modules, settings, usage, holds and errors. Old wake reads only its ledger tables. Leave the optional table intact. No install, reset or migration.

Under private read authorization use Cloudflare MCP search and execute. Confirm active deployment of comic-finder-d48-test and resolve WRITER Coordinator from settings and GET /accounts/{account_id}/workers/durable_objects/namespaces. Stop on drift. Use POST /accounts/{account_id}/workers/durable_objects/namespaces/{id}/query/v2 with durable_object_name shared-http-v1, jurisdiction none and queries containing only read-only SQL. Check sqlite_master for the exact table name first. Absence before first recorded failure is normal. Bind UTC epoch milliseconds for the later of inspection time minus 24 hours and the start of the authorized observation window, then inspection time. Use the first parameter as an exclusive lower bound.

```sql
SELECT dealer, observed_ms, status, body_bytes, stage, category, reason, implementation
FROM last_verification_failure
WHERE dealer='dale-roberts-comics' AND observed_ms > ? AND observed_ms <= ?
LIMIT 1
```

Check implementation against the active version (B6f dale-b6e-1, B6h dale-b6g-1, B6l dale-b6k-1, B6o active dale-b6n-1) and [replacement rules](GATEWAY_COORDINATION.md#private-verification-failures). Compare a pre-check snapshot and UTC window. Exclude competing traffic before attributing a row. For restricted events check [hold evidence](GATEWAY_COORDINATION.md#private-restriction-evidence) separately. Do not export object contents or invoke the public gateway for inspection.

The [B6f owner C was consumed](TEST_EVIDENCE.md#094-b6g-dale-shelf-qualification). For any later qualification, after separate approval and deployment checks, allow one owner Firefox C only after quota spacing and a clear diagnostic window (one hour since prior row if identical suppression is possible). Use [B6b criteria](#094-b6b-dale-worker-activation), record UTC and public outcome, inspect privately, then stop. No A or Batman repeat or dealer navigation. Success or missing evidence cannot explain the earlier failure.

## 094-B6b Dale Worker activation

January 1, 2027 at 21:09:02 UTC. Owner-authorized deployment `e4cd3b7b-51d3-403c-ac63-7230c1805e08` routed 100% to `53eb7f1e-cd59-4ca7-984f-8b14278ac410`. [Integrity and operational evidence](TEST_EVIDENCE.md#094-b6b-worker-checks). B5 Pages unchanged.

**Recovery for material regression.** Confirm the above deployment is still current and compare bindings and runtime settings again. Verify [B5 hashes](TEST_EVIDENCE.md#094-b5-publication-checks) against build/094B6b/rollback and the retained version. Route 100% to `c40723f8-d098-41ff-95ea-f0b8671cf5de` on the same script without migration, reset or Pages change. Recheck routing, both modules, settings, capabilities, ledger, holds and errors. Recovery restores the earlier Dale limitation.

**Owner Firefox only.** Include foreign editions both times. A uses Thor #148, any certification and grade, $49.99–$84.99. C uses Thor #999999, raw only, 4.0–6.5, both prices blank. Record each outcome, respect quota spacing and stop on unexpected behavior. Qualified empty evidence should show “0 results for this keyword search · Inventory uncertain” with Open Search and Copy URL available. Do not follow dealer links. Batman #130 passed. No repeats.

## 094-B5 coordinated pricing

January 1, 2027 UTC. [Owner decision and #095](DECISIONS.md#094-b5-pricing-release-decision) supersede the [B4 hold](#094-b4-pricing-release-hold). [Regression #41](https://github.com/tapearso-lab/comic-finder/actions/runs/53071066006) succeeded on main `e4c1bff2d3b0b13c76f9dbbb7373de05712ae441`. Both packages prepared before routing. Deployment `b93e035f-d75c-474a-bc00-b4efdb62f44c` routed 100% to `c40723f8-d098-41ff-95ea-f0b8671cf5de`. Verified modules and bindings before and after routing, then pushed [pages-beta 0e10ea1a08eb71280f0e58b798c254062c60586b](https://github.com/tapearso-lab/comic-finder/commit/0e10ea1a08eb71280f0e58b798c254062c60586b). [Pages deployment](https://github.com/tapearso-lab/comic-finder/actions/runs/53166018751) succeeded at 16:28:55 UTC.

[Integrity and operational comparison](TEST_EVIDENCE.md#094-b5-publication-checks). Recovery remains [#092-F](#092-f-dale-roberts-activation). Check tip, forward-publish the full b621dac snapshot then promptly restore c3feaae0 at 100% per [B4 sequence](#compatibility-and-sequence). Reload stale tabs normally. Owner [Firefox checks](#proposed-firefox-owner-checks) pending under B5/B6. For validation pair 0.99 with 1.00 then swap fields so each submission remains invalid. Do not submit valid boundary values separately.

## 092-F Dale Roberts activation

December 31, 2026 Central. Owner confirmed hosted Regression #39 on main `7b5655069461b22d26c7a9e5bed919241d0fbcbc`. [Pages run 52995748667](https://github.com/tapearso-lab/comic-finder/actions/runs/52995748667) published `b621dacf8645b5b00e0e6fa32bc7ff8bf17df12a`. Verified all 43 files, canonical HTML including disclosure and 40 served assets.

Deployment `bb9afeeb-13bc-4718-9496-f081500e0f9b` routed 100% to `c3feaae0-7d37-4a7b-be31-f0e9b103f5f4`. Both module hashes matched the committed-source build. Only DALE_ROBERTS_HTTP=enabled added. All 18 prior bindings, SQLite v1, quotas and Invisible Turnstile preserved. Private window expired. One capabilities GET advertised Reece’s, High Grade and Dale Roberts available, Superworld unavailable with automatic hold epoch 2. Five rolling global charges before and after. No agent searches. Recovery references are [Worker d52e6161](#092-c4-canonical-dale-roberts-qualification) and [Pages e17fd51](#091-d-superworld-activation). [Owner Firefox acceptance](TESTING.md#092-g-firefox-acceptance) completed under #092-G. Dale Roberts remains operational alongside Reece’s and High Grade. Superworld verification remains automatically suspended at epoch 2 with native links available.

## 092-C4 canonical Dale Roberts qualification

December 30, 2026 (Central). Owner confirmed hosted Regression #38 on 28e289343278804f7bab5652cd0251bc63caa605. Deployment `efedcd90-ca00-4033-8377-f036e9c17e9b` routed 100% to Worker `d52e6161-efc9-4bb1-ba12-1acd905268b8`. Both module hashes matched the committed-source build. SQLite namespace, quotas, public settings and Pages e17fd51 unchanged. Recovery remains [53a0366b](#092-c1-dale-roberts-redirect).

After propagation and authenticated preflight, one private [canonical DRC-16](HTTP_BETA_READINESS.md#092-c3-private-canonical-candidate) GET returned HTTP 200 `listing-marker`. Dale usage rose from one to two, global from nine to ten. No restriction diagnostic or Dale hold. Superworld remained automatically held at epoch 2, Reece’s and High Grade unheld. Caller disposed. Cloudflare confirmed expiry of the 240-second window ending December 31 at 01:25:52.297 UTC. Dale remains publicly disabled. Inventory accuracy, title semantics and filter enforcement remain unverified.

## 092-C1 Dale Roberts redirect

December 30, 2026. Management renewal `4e97ad2a-c5b8-477e-a00c-587241144cc3` routed 100% to Worker `53a0366b-2301-4402-9f22-aef153c9755e`. Both module hashes, SQLite namespace, quotas and public configuration matched [#092-C](#092-c-dale-roberts-preflight), retained for recovery. The fresh binding opened after deployment confirmation. Unauthenticated status was denied and authenticated status confirmed eligibility. The prior denial remains unexplained.

One private DRC-16 GET returned HTTP 308 `redirect-path-query` (same origin, different path and query). No follow or retry. No inventory or query equivalence established. Dale usage rose from zero to one, global from eight to nine. No Dale hold or restriction diagnostic. Caller disposed. Cloudflare confirmed expiry of the four-minute window ending at 19:37:18.577 UTC.

## 092-C Dale Roberts preflight

December 30, 2026. Owner confirmed hosted Regression #37 on aa835640873e75843ba67d2fa05240f7e35837b8. Deployment `4ddb893f-cbc6-40f0-a254-237868cf03b1` routed 100% to Worker `47970867-c233-480a-8d27-740ed9abe54e`. Both module hashes matched the committed-source build. Recovery remains [db860db2](#091-d4-superworld-closeout). Pages e17fd51, SQLite v1, quotas, public settings and Invisible Turnstile preserved.

The disposable binding opened before deployment. Unauthenticated denial succeeded. After deployment the authenticated private `status-dale-roberts` returned HTTP 403. Cause unknown. Caller disposed without invoking `case-drc16`. No retry, dealer response or charge. Global usage stayed at eight, Dale at zero with no hold, Superworld automatically held at epoch 2, Reece’s and High Grade unheld. Cloudflare confirmed expiry of the 100-second management window ending at 19:30:53.919 UTC.

## 091-D4 Superworld closeout

December 30, 2026. **#091 administratively closed.** The private operator window renewal used Worker version `db860db2-eb4b-4279-aaa0-74c01b092f18` with the same [#091-D3 diagnostic code](#091-d3-diagnostic-worker). Pages stayed at e17fd51. After one authorized reconciliation, [Firefox qualification](TESTING.md#091-d4-firefox-qualification) triggered a new automatic hold. Superworld public verification is deferred. Native search remains available. Retain the implementation, fixtures and shared restriction diagnostics for future dealers. No further Superworld qualification without separately approved permissible access. Reece’s and High Grade remain operational.

## 091-D3 diagnostic Worker

December 30, 2026 at 16:06:49 UTC. Owner confirmed hosted Regression #36 on cd0dcc804641591006c930696506168ff6829acb. Cloudflare MCP deployment `9180ea3a-d450-41a3-95e7-f320d0dcfe09` routed 100% to `95754fa1-eda5-489c-b464-289d7ef552e4`. Both downloaded modules matched the Wrangler build before and after activation. SHA-256 for functional.js was `125eca613a24e50e44d6351a1b0fe585efd47968d0c1d851d86a7468546a17f3`. Runtime data unchanged.

All 17 bindings, domain, Invisible Turnstile, SQLite namespace, v1, generation 4 and quotas preserved. Read-only comparisons showed 5 global rolling charges, Reece’s 2 and High Grade 2 without holds, Superworld 1 with automatic hold at epoch 1. No global or resource stop. No [private event](GATEWAY_COORDINATION.md#private-restriction-evidence) retroactively recorded. No live searches. Recovery for material failure uses [#091-D](#091-d-superworld-activation) Worker 23a8372f at 100% with the same ledger and unchanged pages-beta e17fd51.

## 091-D Superworld activation

December 29 Central. Owner confirmed hosted Regression #35 on main `aaedc890efb6741669a8060e56ae69ad22091b9d`. Pages run 52681519858 published `e17fd515d1d324685e951e5c40bd3e011a404fa2`. All 43 files matched the staged manifest and the canonical shell and 40 served assets matched byte for byte.

Wrangler 4.176.0 built the bundle. Its login expired, so authenticated Cloudflare MCP uploaded the version and switched traffic after Pages verification. Deployment `8fd49382-867a-4bbd-b231-512e80c2d978` placed 100% on `23a8372f-3c44-430b-af7e-649a3e5b3ddb`. Both module hashes matched. Only SUPERWORLD_HTTP=enabled added. All 16 prior bindings, SQLite namespace, migration v1, BETA and Invisible Turnstile retained. No holds or suspension before or after. One capabilities GET advertised all three dealers. No agent searches. Owner Firefox acceptance pending.

Material failure recovery uses [#090-F](#090-f-attended-public-activation) Worker acfcaae2 at 100% preserving accounting and storage. The new frontend supports that Worker. Prior pages-beta 9391ed5 is archived if needed.

## 090-F attended public activation

December 28 Central. Owner approved direct public activation, superseding the isolation proposal below. Published pages-beta `9391ed5852940706e87be0ce8b2649a1aabf4d73` from the [#090-E BETA snapshot](#090-e-worker-deployment-and-recovery). [Pages run 52415007543](https://github.com/tapearso-lab/comic-finder/actions/runs/52415007543) succeeded. Verified all 43 publication files, canonical root, both dealer names, Turnstile disclosure, metadata pin and 40 served assets. Reused hosted Regression #34.

At 00:14:52 UTC December 29 deployment `770bd98a-c7fd-4727-b6bc-b9961511f87f` sent 100% to `acfcaae2-239e-4cc7-8f87-24d79f7db30c`. Only HIGH_GRADE_HTTP=enabled added. Same two module hashes, 15 prior bindings, BETA, custom domain, Invisible widget, SQLite writer and [#090-E operating state](TESTING.md#090-e-worker-verification). Before and after, no suspension or holds, Reece’s 5/500 and High Grade 0/500. Private operator window remains expired. No agent searches. Both remain enabled for continuous public Beta after [owner Firefox acceptance](TESTING.md#090-owner-acceptance). For material activation failure only, restore disabled version 9d190522 at 100% preserving the writer and accounting.

## 090-E Worker deployment and recovery

December 28 Central (December 29 UTC). Hosted Regression #34 passed on main `7e8c8088e2d454917c7c4951e2d767079a19f471` per owner confirmation. Worker `comic-finder-d48-test` version `9d190522-3724-4c5e-8dd8-0e86ea6fcf7b` received 100% at 00:06:12 UTC in deployment `ca2a9335-8989-4649-ae04-35204dbec8ac`. High Grade remains disabled. [Operational evidence](TESTING.md#090-e-worker-verification). Pages remains [4b6725a](#089-b-publication-and-activation). No new frontend published.

**Recovery.** Previous version `1cfb47a1-5eb3-4318-9d2e-103c0a91c509`, deployment `55eed443-5f6f-46b6-b7e9-b949187d7b88`, matches [#088-B archived hashes](TESTING.md#088-b-publication). Under rollback authority follow [emergency isolation](HTTP_BETA_READINESS.md#deployment-and-owner-controls), verify the active tip and bindings, then restore that version at 100% without force, migration, namespace replacement or ledger reset. Verify route, hashes, holds and usage before reopening. For a subsequent High Grade enablement, retain the disabled #090-E version as the immediate fallback. Reconcile any intervening management binding changes before rollback.

**Pending separate publication authority.** Verify remote pages-beta still matches 4b6725a and the full [#089-B manifest](#089-b-publication-and-activation). Local ignored build/090E contains two 43-file snapshots from 7e8c808 with existing CNAME and .nojekyll. BETA keeps the exact published gateway meta element. OFF uses the accepted unconfigured shell. Verify both sorted SHA-256 manifests before use.

| Stage | Bytes | Manifest SHA-256 |
| --- | ---: | --- |
| BETA | 382530 | `4d6837dbf4729fa60f447ac5e4c5aff36bc4b919a19fe9200513784b46dc3e09` |
| OFF | 382471 | `22589e18c78cd02b4941372210a3980fda181e4af097055fb605711ce79a21c0` |

Publish only the BETA payload through a forward pages-beta commit. Expect changes only to index.html and browser-gateway, reeces-scope, verification and view under js. Keep High Grade disabled. Verify Pages success, canonical HTML, all versioned assets, metadata pin, both dealer names and Turnstile disclosure in a fresh tab. Preserve Activity. Roll back Pages by restoring the complete previous tree in a forward commit under authorization.

**Historical isolation proposal superseded by #090-F.** The private cases cover Reece’s only and are denied on browser deployments. The TEST profile changes shared ingress, accounting and policy. BETA has no tester-only High Grade switch. Do not enable it on open ingress for an isolated test. Minimum existing-control alternative using the normal form requires owner approval for a brief interruption of public verification, a fresh private operator window and temporary High Grade enablement.

1. Have the owner restrict gateway ingress to the tester using the existing edge controls. Confirm denial for others, verify status for both dealers, record counters and holds, then hold Reece’s and verify that hold. Leave native links available.
2. Only with isolation confirmed, enable `HIGH_GRADE_HTTP=enabled` on the same accepted code and writer, preserving all other bindings. Verify only High Grade can send. Use fresh authority for one unrestricted Batman #73 submission then one #999999, spaced beyond one second with counter reconciliation between. Stop on any anomaly, restriction, unexpected dealer traffic or uncertain accounting. No retries.
3. Disable High Grade before removing isolation. Verify counters, holds, settings and the release. Restore only the temporary Reece’s hold under valid authority, then restore public Reece’s access. Preserve automatic holds. Require separate owner acceptance and approval for public High Grade activation. Monitor independent usage and keep the disabled recovery version available.

## 089-B publication and activation

December 28, 2026. Automatic Regression 52338061286 passed on main e66309ba159c8d3fd42743bf406e3b298e44b80d. Pages 52338422924 passed on pages-beta 4b6725aa0ae82b1985a4caadaaea38aa8c474e8a. Only index.html changed. All 43 staged files matched the publication tree (build/089B/BETA.sha256 digest df2a72732285f7c4903486782d66245ee87fac8cb4ac51359c45c271cbe350a1). Canonical HTTPS root including the addendum and all 40 runtime assets matched before activation.

Cloudflare confirmed the existing Comic Finder Gateway update. Reload and edit showed Invisible, gateway.mycomicfinder.com and pre-clearance off. Worker 1cfb47a1 unchanged. No dealer submissions by the agent. Both [owner Firefox searches passed](TESTING.md#089-firefox-acceptance). #089 is closed. Retain the [Managed rollback procedure](#089-a-invisible-turnstile).

Cloudflare MCP connectivity and read access are verified per owner report. MCP write permissions remain unverified. The widget change used the Cloudflare dashboard.

## 089-A Invisible Turnstile

Owner chose [Invisible](https://developers.cloudflare.com/turnstile/concepts/widget/) for each eligible search. The visible search privacy policy references the required addendum. Keep D45, Siteverify, limits and independent 15% reserves unchanged. The existing frame acknowledges hidden presentation before rendering and still supports Managed interaction.

1. After approval and passing hosted Regression on the reviewed revision, publish the shell with the existing BETA overlay and both markers. Verify canonical content in a fresh tab, including keyboard access to the addendum before search. Keep Managed until verified.
2. In [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/) select the existing widget matching the gateway hostname and deployed sitekey. Open Settings → Widget mode → Invisible. Save and reopen to verify. Leave hostnames, keys, pre-clearance and all other settings untouched. Stop if a replacement is requested.
3. The [#089 acceptance searches](TESTING.md#089-firefox-acceptance) are complete. Additional live checks require fresh owner authorization.
4. To roll back, restore Managed in the same settings, save and verify in a fresh tab. Keep the disclosure. Restore Managed before any shell rollback to 8396998. No Worker change or key rotation.

## 088-E frontend publication

December 27 Central (December 28 UTC). Owner confirmed hosted Regression on main `5edd6a8919e16f69b3643a9ff95c70c801eb65c8`. Forward publication `83969982da9ee41e833f0d22c8c49c2dd08b729f` changes only index.html, js/verification-results.mjs and js/view.mjs. Preserve the BETA overlay and both markers. Worker and Cloudflare configuration unchanged.

Local build/088E holds both 43-file snapshots. BETA is 379473 bytes (manifest SHA-256 `4821641df8079385a720687eb290c37baae38a986344780c4d46adb68ee77466`). OFF is 379414 bytes (`ca25639e651290f75f8d8d08c016f4812efea7ac19a83da01800ae6def969797`). For frontend rollback verify the current remote tip and full manifest, then restore the [previous 521ee45 tree](#088-maintenance-publication) in a forward pages-beta commit and verify canonical hashes. No Worker change required. A retained tab needs a freshly loaded document to pick up any revision.

## 088 maintenance publication

December 27 Central (December 28 UTC). Owner confirmed hosted Regression on main `31d1aa6f2025dcc54f8951a978a684cc9af18135`. Worker first, then Pages deployment 9 (run 52205372985) on `521ee45165b0e7ae945c43f22cf92e817b6db47a`. See [qualification](TESTING.md#088-b-publication). Only index.html and the app, view and browser-gateway modules changed on Pages. The same BETA meta overlay, empty .nojekyll and 17-byte CNAME remain.

Before attended qualification, wait for the canonical asset checks, then open a fresh document or reload the existing tab once before entering criteria. Verify the loaded browser-gateway asset version against the published import map and confirm the private usage baseline before submitting. A retained tab keeps its loaded JavaScript through publication. [#088-D](TESTING.md#088-d-retained-firefox-tab) reproduced the earlier client’s empty frame. Never clear Activity or site storage for an upgrade.

The local build/088B archive holds the two Worker modules in bundle and 43-path Pages snapshots. BETA is 378152 bytes (manifest SHA-256 `0c4d106a74ea7d07eb16767690b61d1a68510ef89fc3def620a98068dea4073f`). OFF is 378093 bytes (`17e4b36cfb06c1c251311562fb688e26c45178a2216f7845e9894a61afd5528f`). Verify the remote tip and complete manifest before a forward recovery commit. Use the matching OFF shell for native-only recovery. The earlier DOM-4 shell script expects the old assets.

Isolate first if rollback is required. Preserve the current writer and rolling state. Prior Pages `e6e4f746b7374e48ffefb2b8ad62f82b0aa3c420` matches the BETA manifest below. Restore that complete tree before reverting to Worker `93ce36db-27cf-48c5-a7d2-7ed401fd560d` (build/087C-DOM-4/continuous). Verify settings, hashes, holds and usage before reopening. Reuse [retained-tab compatibility](TESTING.md#088-verification-maintenance).

## Permanent Beta and FE-3 candidate

[Open Beta](https://mycomicfinder.com/) · [DOM-2 evidence](TESTING.md#dom-2-publication). [OFF recovery](TESTING.md#dom-4-firefox-stop) published at `c778909637361a1e7977d20fc22639d1a6466f10` after the first Firefox attempt. Restricted TEST shell `1e562720d083ef9aa1ab0c34f183768ef1b3adf3` published December 27 UTC via [Pages run #6](TESTING.md#dom-4-ingress-and-test-publication). Keep gateway suspension independent of shell stage. Previous `pages-beta` root `d1f5701f58724440cdec72b272158480fad0487e` is the [36-file rollback checkpoint](DOM2_PUBLICATION.sha256). Preserve the empty .nojekyll and exact 17 ASCII bytes of CNAME (mycomicfinder.com without newline) in every content change. The DOM-1 staged newline is obsolete.

After publication approval start from that verified remote tip, never the older local branch. Check the complete tracked path set and hashes before changing anything. Stage exactly the [TEST manifest](DOM3_TEST.sha256) from accepted `2891c7c9ebc94c1adcab46b32be9262f1b3b1c90` plus both markers. Replace only the OFF meta element in index.html with

```html
  <meta name="verification-gateway" data-stage="TEST" data-origin="https://mycomicfinder.com" content="https://gateway.mycomicfinder.com">
```

Compared with DOM-2 this adds browser-gateway, planner-core, reeces-scope, test-gateway and the three verification modules. It changes index.html, styles.css, runtime metadata, app, search and view. No deletions. All 37 versioned modules stay identical across stages. Local ignored build/087C-DOM-3 holds payload directories and sorted SHA-256 manifests (two spaces, relative paths, LF). Verify exact file sets and run `shasum -a 256 -c ../TEST.sha256` from TEST, substituting the matching name for each directory.

| Payload | Paths | Bytes | Manifest SHA-256 |
| --- | ---: | ---: | --- |
| DOM2 | 36 | 354370 | `036046fa6c092bd145ae0ddfc4f3046da68dfca26dd8f248dad5b4d52f72886d` |
| OFF | 43 | 377353 | `bc564311e8a16cb0c4f3d0d1c95962eafdc6eb8305ffcdbe2d8179b1cfd1f8bf` |
| TEST | 43 | 377412 | `acf45a11db46ef74210ddede81fc5681dd2547fdab8d5aa374c18eff910fa5a7` |
| BETA | 43 | 377412 | `4a57be52f926f20c34bd0d052b003e84d23ff350ae00a6980ef4f0aa41ffa305` |

BETA replaces TEST in data-stage only after activation approval. OFF restores the accepted unconfigured shell. Publish only payload files, never manifests, maps or private settings. Use a normal forward branch commit, verify Pages deployment, served shell and versioned asset hashes, metadata pin and notice before [authorized submissions](HTTP_BETA_READINESS.md#reeces-release-composition). Restore OFF or exact DOM2 by forward commit under rollback authority. Preserve domain settings and Activity. Stale tabs require server-side isolation.

## Domain cutover

**Historical procedure, completed.** Owner accepted fresh Activity. Use the [approved origins](ARCHITECTURE.md#permanent-origins) and [DOM-1 evidence](TESTING.md#dom-1-domain-readiness). Change only the domain of the existing #087A-P release. Keep the old address active until owner approval. No gateway or TEST activation. Historical exact-file procedures below predate CNAME.

### Preserve Activity before saving a custom domain

Notify affected users while the original address works. Allow time to preserve records or explicitly accept a fresh start. A redirect can prevent loading the old application even when site data survives. Do not depend on a cached tab, password alone or rollback.

1. In Firefox on macOS, use the original normal profile and container. Open the [original Beta](https://tapearso-lab.github.io&#47;comic-finder/). Repeat in every profile and device that matters. Never clear site data. If expected history is missing or locked, check the original address and profile, and stop before resetting anything.
2. In Activity note both categories’ recording, retention, capacity, URL and diagnostic settings privately. Unlock an existing vault. Under Search history expand Export or copy, select All retained, JSON and Full personal. Include criteria and only the URLs you need. Prepare preview, check counts and missing records, then Download. Repeat separately for Technical diagnostics if wanted. Verify saved files privately in Finder and a local viewer. These are plaintext outside the vault. Keep them in protected storage outside Git and cloud sharing. Do not send them for review.
3. Record unsent form values separately. The current app has no standalone saved-search library, settings file importer, vault backup importer or URL-encoded workspace. Restore criteria works within accessible history only. Search history includes recorded actions. Browser-managed caches, transient UI, filters, selections, in-memory diagnostics and unlock state do not transfer. Expired, removed or never-recorded data cannot be recovered by export.
4. At the new HTTPS root set up Activity afresh if desired, reapply settings and manually enter selected criteria. Update bookmarks. The original IndexedDB, wrapped private key, public writer material and history remain scoped to the old profile, origin and mount while retained. The unlocked working key is non-extractable. Never copy raw database files or weaken the namespace binding. Optional in-app history transfer requires a separate reviewed migration proposal.

### Pages and DNS sequence

1. Confirm preservation decision, owner authorization including the Pages-generated commit and rollback, a clean publication branch and the [35-path checkpoint](087A_PUBLICATION.sha256). Record previous DNS and Pages settings privately. Keep the [ownership TXT](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) indefinitely. Check conflicting A, AAAA, CNAME, wildcard and redirect rules. If CAA restricts issuance allow letsencrypt.org. Do not change unrelated records.
2. In GitHub repository Settings → Pages keep Deploy from a branch, pages-beta, /(root). Save only mycomicfinder.com as Custom domain **before** adding routing records. This may immediately divert old traffic. Schedule a maintenance window. [GitHub creates a commit](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) adding uppercase CNAME with that single hostname. Fetch and verify the change. Preserve it and empty .nojekyll in future releases and content rollbacks. Do not overwrite the branch with an old tree or put CNAME on main.
3. In Cloudflare DNS use Auto TTL and [DNS only](https://developers.cloudflare.com/dns/proxy-status/) for all five records. Add four separate A records at @ pointing to 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153. Add www CNAME to tapearso-lab.github.io without a path. No extra AAAA, wildcard, www redirect rule or proxy needed. Keep [flattening](https://developers.cloudflare.com/dns/cname-flattening/) off for www. Cloudflare edge certificates, caching and rewrites do not serve DNS-only traffic.
4. Check both public DNS answers and Pages DNS verification. Allow up to 24 hours for DNS propagation and potentially another wait for [Pages HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). Confirm valid certificates for both hosts and Enforce HTTPS as soon as available. Never enter private data over HTTP. Check HTTP and HTTPS for apex and www, the old project URL and a bookmarked asset in a fresh profile. Expect the old project root to land at the canonical root. Verify path and query behavior without assuming every deep link survives. Stop on loops, duplicated project prefix, broken TLS or mixed content.
5. Compare all 34 served runtime bodies with the checkpoint including versioned requests. Check CNAME and .nojekyll in Git. Verify Chrome and Firefox cold and warm reload, styles, icon, metadata integrity, 12 dealers, native generation without following links, Activity in a disposable profile and no gateway traffic. Record deployed SHA, manifest, redirects and HTTPS before updating the public link. Reuse hosted application evidence for unchanged bytes. Verify the Pages deployment separately.

**Rollback.** For content-only rollback keep CNAME. To reverse the domain move restore only the prior apex and www DNS state first, retaining ownership verification and the Pages claim during DNS drain to prevent dangling records. Remove the Pages custom domain under authorization, verify removal of CNAME and the original 35 paths, project URL, TLS and served hashes. Check cached redirects separately. Preserve both origins’ data. Rollback cannot merge vaults or guarantee immediate restored access.

**Restricted follow-on.** Keep both reserved hosts unrouted. Before attaching the [Worker Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) require confirmed isolation, suspension, edge restrictions and recovery. Cloudflare creates gateway DNS and TLS. No manual CNAME to workers.dev. Check [client header behavior](https://developers.cloudflare.com/fundamentals/reference/http-headers/), exclude same-zone proxy subrequests, address overwrite, visitor-IP removal, caching, script rewriting and challenge interception. Allow credential-free preflight and the gateway frame only within approved restrictions. Preserve the gateway-only [widget hostname](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/). DOM-3 defers the TEST host entirely. Follow [live qualification](HTTP_BETA_READINESS.md#reeces-release-composition) without additional dealer simulation.

## #087A-P publication

**#087A-C closed December 17, 2026.** The owner confirmed publication from main `e650abaaf7f65c11b748c7c46219a7f9abfed0f1` to pages-beta `18b708b5eab6b2ad01cf48ebdb8dce80a2c8541f`. All 35 manifest entries passed and the owner removed the publication worktree. Local Git history confirms both revisions, the expected publication tree and its rollback parent. Only the main worktree remains. See [acceptance totals](TESTING.md#087a-affiliate-acceptance) and the [beta-only exception](DECISIONS.md#087a-p-beta-exception).

**Rollback checkpoint (#085C).** Before publication, local and remote pages-beta matched `ade8fac3263949480a55dcdb405f4fe82df7613c`, tree `d57a3d89a6f29a64689fec7d3ea7cc7e7e558e23`. The local tree matched the [#085C manifest](085B_PUBLICATION.sha256). Independent HTTPS checks on December 17 matched all 34 decoded runtime responses including versioned assets and the root HTML. The marker was checked in Git. This establishes the served content at preparation time.

**Published manifest.** [087A_PUBLICATION.sha256](087A_PUBLICATION.sha256) covers 35 paths totaling 354,353 bytes (+672). SHA-256 `e589b3890ceaa264b043532a5c0e23738ce191514663f7f5c42b9b6594e5a9bb`. A disposable staging copy passed exact path, digest, empty marker and embedded directory pin checks. Both generator freshness checks passed. Published Git tree `029f91e3d2e94d4a06e6d84023eb8ea2af426ff3` uses regular 100644 files. Only `index.html`, `data/dealers.runtime.json`, `js/activity/destinations.mjs`, `js/disclosures.mjs`, `js/mycomicshop.mjs` and `js/view.mjs` differ. Keep the manifest, authoritative directory, documentation, tools, tests, launcher and private files off pages-beta.

### Archived owner commands

The publication is complete. These preparation commands are retained for reference only.

After separate authorization, start in the repository root on main. Use one Bash session. Stop on any unexpected result. Review the source changes and manifest first. The following stages only the 22 candidate files. GitHub Desktop can commit and push the same selection instead.

```bash
git status --short --branch
git diff --stat
git add -- data/dealers{,.runtime}.json index.html js/activity/destinations.mjs \
  js/{disclosures,mycomicshop,view}.mjs tests/{activity-capture.mjs,dealer-fixtures.json,suite.mjs,validate_repository.py} \
  docs/{087A_PUBLICATION.sha256,DECISIONS.md,PERFORMANCE.md,PROJECT_STATUS.md,REGRESSION_TRACEABILITY.md,ROADMAP.md,SESSION_HANDOFF.md,TESTING.md,PUBLIC_BETA.md} \
  docs/research/{DEALER_METADATA_SCHEMA.md,dealers/mycomicshop.md}
git diff --cached --check && git diff --cached --stat
```

Confirm the staged selection and clean unstaged diff. Only with source commit and push approval run

```bash
test "$(git branch --show-current)" = main &&
test "$(git rev-parse HEAD)" = 842f7d249ddc7cbfec2e6cf13d24989fd2fb7d09 &&
git diff --quiet && git diff --cached --check &&
git commit -m "Add MyComicShop affiliate links and prepare beta (#087A-P)" &&
git push origin main:main && git rev-parse HEAD
```

Confirm Pages still serves pages-beta at its root and the deployment matches the rollback target. In a disposable warm profile on the current site, save a synthetic search with URL recording enabled. Check that the old MyComicShop destination lacks attribution. Retain the origin, path, vault and cache. Prepare the isolated publication worktree.

```bash
prepare_affiliate_beta() {
  test "$(git branch --show-current)" = main && test -z "$(git status --porcelain)" || return 1
  source_sha=$(git rev-parse HEAD) || return 1
  checkpoint=ade8fac3263949480a55dcdb405f4fe82df7613c
  expected_tree=029f91e3d2e94d4a06e6d84023eb8ea2af426ff3
  test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$source_sha" || return 1
  test "$(git ls-remote origin refs/heads/pages-beta | cut -f1)" = "$checkpoint" || return 1
  test "$(git rev-parse pages-beta)" = "$checkpoint" || return 1
  manifest="$(git rev-parse --show-toplevel)/docs/087A_PUBLICATION.sha256"
  test "$(shasum -a 256 "$manifest" | cut -d' ' -f1)" = e589b3890ceaa264b043532a5c0e23738ce191514663f7f5c42b9b6594e5a9bb || return 1
  scratch=$(mktemp -d) || return 1
  site="$scratch/site"
  git worktree add "$site" pages-beta || return 1
  git -C "$site" restore --source="$source_sha" --staged --worktree -- index.html styles.css favicon.svg data/dealers.runtime.json js || return 1
  git -C "$site" ls-files > "$scratch/paths" || return 1
  awk '{print $2}' "$manifest" > "$scratch/expected" || return 1
  diff "$scratch/expected" "$scratch/paths" || return 1
  (cd "$site" && shasum -a 256 -c "$manifest") || return 1
  test "$(git -C "$site" write-tree)" = "$expected_tree" || return 1
  git -C "$site" diff --cached --stat || return 1
  printf 'Source %s\n' "$source_sha"
}
prepare_affiliate_beta
```

Confirm the source SHA, 35 matches and six changed paths above. Only with publication approval run the following. The push triggers Pages.

```bash
test "$(git -C "$site" rev-parse HEAD)" = "$checkpoint" &&
test "$(git -C "$site" write-tree)" = "$expected_tree" &&
test "$(git ls-remote origin refs/heads/pages-beta | cut -f1)" = "$checkpoint" &&
git -C "$site" commit -m "Publish affiliate beta #087A from $source_sha" &&
test "$(git -C "$site" rev-parse 'HEAD^{tree}')" = "$expected_tree" &&
git -C "$site" push origin HEAD:refs/heads/pages-beta &&
git -C "$site" rev-parse HEAD &&
git worktree remove "$site"
```

### #087A hosted acceptance

December 17, 2026. The owner confirmed **4/4 hosted checks passed**, including the deployment revision, all 34 hosted runtime checksums and root HTML, warm-cache compatibility, affiliate links and Activity/export privacy. The following verifier is retained for reference.

```bash
python3 - <<'PY'
from hashlib import sha256
from pathlib import Path
from subprocess import check_output
import re
from html import unescape
base = unescape(re.search(r'\[Open the Comic Finder public beta\]\((https://[^)]+)\)',
                          Path('README.md').read_text()).group(1))
def get(path):
    return check_output(['curl', '--fail', '--silent', '--show-error', '--compressed',
                         '--max-time', '20', base + path])
html = get('index.html')
version, = set(re.findall(rb'\?v=([a-f0-9]{24})', html))
for row in Path('docs/087A_PUBLICATION.sha256').read_text().splitlines():
    digest, name = row.split()
    if name == '.nojekyll':
        continue
    if name.endswith(('.mjs', '.css', '.svg')):
        name += '?v=' + version.decode()
    data = html if name == 'index.html' else get(name)
    if sha256(data).hexdigest() != digest:
        raise SystemExit('Checksum mismatch: ' + name)
if get('') != html:
    raise SystemExit('Root differs from index.html')
print('34 runtime checksums and root HTML match')
PY
```

- [x] Confirm the deployment SHA and all hosted checksums. Keep the first mismatch for investigation.
- [x] With cache enabled in the warm profile, reload normally if stale. Confirm version `6a87769295d67417d1843f6a`, search activation and all 12 dealers. Restart and unlock the original Activity vault. Verify the old URL remains unchanged.
- [x] In a fresh profile and the warm profile, use the [two accepted searches and exact URLs](TESTING.md#087a-affiliate-acceptance). Compare the Open link address and Copy without navigating. Check the visible commission disclosure, one attribution parameter, search caveats, alphabetical order and unaffected other dealers.
- [x] With URL recording enabled, verify the new saved link and personal export match. Confirm default redaction excludes the URL and ID. Actual commission attribution remains unverified.

If integrity, startup, search, privacy or Activity compatibility fails, preserve sanitized evidence and request rollback authorization. Stop if the remote tip changed. Restore the entire **#085C** tree above through a forward revert of the new publication commit, verify the tree before pushing and repeat hosted verification with the #085C manifest. Never force-push or clear site data. The older checkpoint below belongs only to the preceding release.

## #085C owner publication steps

**#085D closeout.** The owner reported publication from main `11baa0eee17d38f7f38668afcacfe7039d3c4717` to pages-beta `ade8fac3263949480a55dcdb405f4fe82df7613c` and completed [manual acceptance](TESTING.md#085c-local-acceptance) on December 15, 2026. Retain the [rollback checkpoint](#rollback-checkpoint). Independent hosted checksums were outstanding at closeout and [verified December 17](#087a-p-publication). The manifest checks below cover local staging only.

### Archived publication procedure

The [beta authorization](DECISIONS.md#085c-desktop-beta-authorization) superseded the #085B-1 hold for this candidate only. These steps describe the pre-publication state.

1. In GitHub Desktop select **main**. Review and select all candidate changes including new evidence, tools, tests and `start-server.sh`. Exclude generated build output and private files. Use **Commit to main** with summary `Prepare desktop beta usability and cache update (#085C)`, then **Push origin**. Confirm the working tree is clean and copy the full source SHA from History.
2. After separate publication authorization, confirm GitHub Pages still serves **pages-beta / (root)** at the rollback checkpoint. Seed disposable warm profiles as described [below](#warm-profile-procedure-085a). From Desktop choose **Repository → Open in Terminal** on main. Use the same terminal for both blocks. The first prepares an isolated worktree. Stop on any error or unexpected diff.

```bash
prepare_beta_worktree() {
  test "$(git branch --show-current)" = main && test -z "$(git status --porcelain)" || return 1
  source_sha=$(git rev-parse HEAD) || return 1
  checkpoint=a625acaef0612b017aef94d63e2141dc72fca8aa
  test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$source_sha" || return 1
  test "$(git ls-remote origin refs/heads/pages-beta | cut -f1)" = "$checkpoint" || return 1
  test "$(git rev-parse pages-beta)" = "$checkpoint" || return 1
  manifest="$(git rev-parse --show-toplevel)/docs/085B_PUBLICATION.sha256"
  test "$(shasum -a 256 "$manifest" | cut -d' ' -f1)" = bdac4819eaedf504f9d80943dafe3049e10ea6f6a37fbdc8d658012458ca74a7 || return 1
  scratch=$(mktemp -d) || return 1
  site="$scratch/site"
  git worktree add "$site" pages-beta || return 1
  git -C "$site" restore --source="$source_sha" --staged --worktree -- index.html styles.css favicon.svg data/dealers.runtime.json js || return 1
  git -C "$site" ls-files > "$scratch/paths" || return 1
  awk '{print $2}' "$manifest" > "$scratch/expected" || return 1
  diff "$scratch/expected" "$scratch/paths" || return 1
  (cd "$site" && shasum -a 256 -c "$manifest") || return 1
  git -C "$site" diff --cached --stat || return 1
  verified_tree=$(git -C "$site" write-tree) || return 1
  printf 'Source %s\n' "$source_sha"
}
prepare_beta_worktree
```

3. Confirm the SHA matches Desktop, all 35 entries match and the diff contains only HTML and eight JavaScript files with no mode changes. The empty marker comes from the checkpoint. Only when authorized to publish, run the following. The push triggers Pages. Never merge main into pages-beta or force-push.

```bash
git -C "$site" commit -m "Publish desktop beta #085C from $source_sha" &&
test "$(git -C "$site" rev-parse HEAD^{tree})" = "$verified_tree" &&
git -C "$site" push origin HEAD:refs/heads/pages-beta &&
git -C "$site" rev-parse HEAD &&
git worktree remove "$site"
```

4. Record source and publication SHAs and the Pages deployment URL and outcome. Confirm the serving SHA and decoded runtime responses including versioned URLs. Complete [warm-profile checks](#warm-profile-procedure-085a) and the [fresh-profile checklist](#reusable-hosted-smoke-checklist). Preserve first failures and follow the [rollback plan](#rollback-checkpoint).

### Candidate manifest

The [SHA-256 manifest](085B_PUBLICATION.sha256) has 35 exact relative paths, 353,681 bytes total, matching the published path set. It contains the 34 runtime files verified against #085B and an empty `.nojekyll`. A temporary local staging copy passed exact inventory, individual digest and embedded metadata pin checks. Manifest SHA-256 is `bdac4819eaedf504f9d80943dafe3049e10ea6f6a37fbdc8d658012458ca74a7`. The manifest was prepared from the uncommitted working candidate over `7887407`. The base commit alone is insufficient. Exclude the manifest itself, launcher, authoritative directory, tests, tools, profiles, build outputs and documentation.

### Rollback checkpoint

Verified the local `pages-beta` tip at `a625acaef0612b017aef94d63e2141dc72fca8aa`, tree `498690cb6edf5f151125f4e182b45d51443f0914`. No remote verification or branch modification in #085B-1. If startup, exact links, integrity, Activity unlock/persistence, privacy or essential smoke checks fail, preserve sanitized evidence and request rollback authority. Recheck the remote tip first. If unchanged since publication, prepare a forward revert on the publishing branch restoring the entire checkpoint tree including the marker. Verify tree identity before any authorized push. Stop on intervening changes. Never force-push or patch an individual cached asset. After rollback verify serving revision and decoded bytes, normal reload with cache enabled, search activation and the original synthetic vault after restart. Keep site data intact. Rollback to the older unversioned shell requires renewed warm-cache verification.

### Local launcher

`start-server.sh` is local only. It contains no personal paths and uses quoted script-relative directory resolution, Bash, Python 3 and IPv4 loopback port 8000. It is currently non-executable. Invoke `bash start-server.sh` from the repository root. Bash syntax and a temporary command-capture fixture invoked from an unrelated working directory with spaces in the script path verified the directory and exact arguments. A separate live bind attempt found port 8000 occupied. No listener was stopped. The launcher prints localhost. Use the same hostname, port and mount as the original Activity vault. Localhost and the numeric loopback address are separate browser origins.

## Warm-profile procedure (#085A)

Reusable warm-profile procedure originally prepared for #085C. Before any separately authorized publication verify both generated outputs and the complete asset set from the same accepted revision. Preserve the deployment path and the prior rollback checkpoint.

After authorized deployment, use a disposable profile already seeded with synthetic Activity on the prior hosted revision in each desktop browser. Leave HTTP caching enabled. Open the same project URL and reload normally if it still shows the old page. Check the new versioned module requests including Activity, successful metadata initialization and alphabetical cards. Restart at the same URL. Verify locked access, unlock with the original password, then check the old search, action, diagnostics, retention and URL setting. Keep the fresh-profile checklist too. Preserve any first failure with sanitized response status, cache indicators and revision identifiers. Never clear site data or share credentials and record contents.

## Desktop beta publication (#083E)

Published December 13, 2026. [Open the desktop beta](https://tapearso-lab.github.io&#47;comic-finder/). GitHub reported [successful deployment](https://github.com/tapearso-lab&#47;comic-finder/actions/runs/49142890929) for the new branch tip. At [#083F](TESTING.md#083f-hosted-desktop-acceptance) the owner confirmed all 15 hosted checks passed in both desktop Chrome and Firefox. This closes #083A–#083F.

| Reference | Commit |
| --- | --- |
| Accepted main, clean and confirmed on origin before publication | `d64ce8641e880189dd33c93902d65670f8eee8a4` |
| Published pages-beta | `a625acaef0612b017aef94d63e2141dc72fca8aa` |
| Rollback checkpoint, direct parent | `3e595b963d3e4aa7c1baff6874ccb02c3cadcda7` |

The prior deployment and HTTPS index matched the checkpoint before publication. An isolated index preserved the approved manifest and empty `.nojekyll`. Only the shell, stylesheet, app, disclosures and view modules changed. Privacy, runtime freshness and SHA-256 pin checks passed. After a fast-forward push to pages-beta only, all 34 public runtime responses at ordinary HTTPS URLs matched the accepted bytes, including the project root and runtime directory. Main remained at the accepted revision.

The owner accepted [Activity submit overhead](TESTING.md#083d-desktop-beta-acceptance) for public beta only. The measured 2.4 ms p95 exceeds the unchanged 2 ms target. The earlier failure, performance findings, [Phase 2 obligations and beta backlog](ROADMAP.md#phase-2-verification-and-offline-work) and production classifications stand.

Use the [hosted checklist](#reusable-hosted-smoke-checklist) in fresh desktop profiles. Check the dynamic dealer count, compact cards, visible limitations, Expand all, Collapse all and Edit search criteria focus. If an essential check fails, preserve sanitized evidence and request rollback authorization. To restore the checkpoint after authorization, verify the serving tip, revert the publication commit on pages-beta, compare the resulting tree with the checkpoint, then fast-forward and verify deployment again. Preserve both commits.

## December 13, 2026 · Public beta released (#083)

[Open Comic Finder](https://tapearso-lab.github.io&#47;comic-finder/)

The owner confirmed successful publication on GitHub Pages and passed the [hosted acceptance checks](TESTING.md#083-hosted-owner-acceptance). No release-blocking defect was identified in that scope. This is an online public beta. General production readiness and the [Phase 2 verification work](ROADMAP.md#phase-2-verification-and-offline-work) remain open.

| Release reference | Revision |
| --- | --- |
| Accepted main baseline | `707dd57454ce846f00507880d580d006ebae61f6` |
| Published pages-beta root commit | `3e595b963d3e4aa7c1baff6874ccb02c3cadcda7` |
| [#081E local acceptance](TESTING.md#081e-public-beta-acceptance) | `bd14356b7b1ca434dc8e2baeef9ca26ca8072652` |

The #082 publishing branch contains the 34 accepted runtime files and an empty `.nojekyll` marker. The runtime files match the accepted main baseline byte for byte. The owner’s hosted report is the evidence of publication. No site changes were made during #083.

## First-publication procedure retained for reference

The branch and site now exist. Do not repeat the first-publication commands below. Future changes require separate authorization and must preserve the existing publishing history. Track [beta refinements](ROADMAP.md#beta-refinement-backlog) separately from the shipped release.

## Before publication

1. Confirm the origin is the GitHub repository `tapearso-lab/comic-finder`, the release revision is available, and the remote repository, permissions and current Pages source match the owner's intent. Record any previous serving revision, URL, domain and HTTPS settings. If a live site or the proposed branch already exists, stop and agree on a migration or rollback plan. Do not overwrite it.
2. Publish only the 34 verified runtime files plus an empty `.nojekyll` marker from a dedicated branch. Keep tests, benchmarks, research, authoritative metadata and private artifacts out of the serving tree. A Pages project path is not an origin boundary. Other scripts served on the same origin can access browser storage. Review that trust boundary and do not host untrusted scripts on the same origin.
3. Use the exact source revision below. If any application byte changes, validate the new candidate before publishing. Documentation edits in the development checkout are outside the site.

## Prepare the first static branch

After approval, run in Bash from the sanitized checkout. The temporary repository has its own index. The author configuration uses the verified public identity from the source commit. Stop on a mismatch. No force push.

```bash
set -euo pipefail
revision=bd14356b7b1ca434dc8e2baeef9ca26ca8072652
remote=$(git remote get-url origin)
repository=tapearso-lab/comic-finder
test "$remote" = "https://github.com/$repository.git"
existing=$(git ls-remote --heads origin refs/heads/pages-beta)
test -z "$existing"
site=$(mktemp -d)
git archive "$revision" -- index.html styles.css favicon.svg data/dealers.runtime.json js | tar -x -C "$site"
test "$(find "$site" -type f | wc -l)" -eq 34
touch "$site/.nojekyll"
git -C "$site" init -b pages-beta
git -C "$site" config user.name "$(git show -s --format=%an "$revision")"
git -C "$site" config user.email "$(git show -s --format=%ae "$revision")"
git -C "$site" add -- .nojekyll index.html styles.css favicon.svg data/dealers.runtime.json js
git -C "$site" diff --cached --check
git -C "$site" diff --cached --name-only
```

Inspect all 35 paths and confirm public author and committer identities. In the same authorized shell, continue only after review.

```bash
git -C "$site" commit -m "Publish Comic Finder beta from $revision"
git -C "$site" rev-parse HEAD
git -C "$site" push "$remote" HEAD:refs/heads/pages-beta
```

Record both source and publication commit IDs. In the repository open **Settings → Pages → Build and deployment**. Choose **Deploy from a branch**, select **pages-beta** and **/(root)**, then **Save**. Check the Pages deployment run for that branch commit. Enable **Enforce HTTPS** when available. Verify the displayed site URL before testing. See GitHub's [publishing source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [HTTPS guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https).

## Reusable hosted smoke checklist

These boxes are a blank template for future releases. See the [original hosted acceptance](TESTING.md#083-hosted-owner-acceptance) and [desktop update acceptance](TESTING.md#083f-hosted-desktop-acceptance) for release-specific evidence.

Use fresh signed-out desktop Chrome and Firefox profiles, synthetic inputs and a disposable password. Record revision, browser, date, path, result and sanitized failures. Do not attach personal exports.

- [ ] Open the expected project path `/comic-finder/` on `https://tapearso-lab.github.io` from outside the local server. Confirm public access, valid HTTPS, no mixed content, direct load and refresh. Verify the deployment revision, JS MIME types, relative assets and successful directory integrity check. Only the runtime directory should load.
- [ ] Before setup generate a title/issue search and a title-free CGC 9.9 search. Check all 12 dealer outcomes, disclosures, keyboard focus, exact Copy URL equality with Open destinations and no automatic dealer requests.
- [ ] Set up Activity, close it, submit a synthetic search and reload. Confirm locked access, unlock, inspect and restore without submitting. Verify a redacted download and clipboard copy, cancellation and locking. Check storage, cache and network for unintended personal content.
- [ ] Clear both categories, remove test exports and clipboard data, then discard the profiles. Record the public beta decision. Do not imply Safari, physical mobile, offline or production acceptance.

If any essential check fails, withhold sign-off and preserve the first sanitized evidence. Seek authorization to unpublish the first release or restore the previous known-good source. Do not patch the hosted directory or integrity pin independently.

## 094-B4 pricing release hold

December 31, 2026 Central. [Qualification and failed Submit gate](TEST_EVIDENCE.md#094-b4-release-qualification). No publication, gateway calls or dealer access. GitHub pages-beta matches [#092-F](#092-f-dale-roberts-activation). Cloudflare management GETs confirmed that deployment, 100% version c3feaae0 and 19 bindings. Reece’s, High Grade and Dale operational and Superworld automatically held at epoch 2 are the last accepted state. Enabled route flags do not establish writer state. No live recheck.

### Local snapshots

Ignored build/094B4, source from e4c1bff. SHA-256 inventory below. Manifests use sorted relative paths within each tree. Source includes the retained #092-F packaging overlay. BETA uses the same gateway meta replacement, CNAME and empty .nojekyll as recovery. Only the shell and five modules differ from recovery. Both 43-file manifests checked. Fresh directory and asset checks passed, 37 modules, version `7f6e99a94be53f9f85ad789e`. Shell and Worker pins matched the exact binary directory.

| File | SHA-256 |
| --- | --- |
| source.sha256 | 875cb33dc84bae2a7baa394aa5692043c650769e0c3746fd51c0ade539b97b5d |
| BETA.sha256 | 7c129efb25d0fc4fa637974a3d58affe9fe810738ca3d5d5f838ce66c76a779f |
| recovery.sha256 | fc72fbd9e0022f83a2414b66714390bd52b3ab551e74eacac15e5a1dc6e17b97 |
| bundle/functional.js | ff8c1d3805ae8d4dd50f0ca09dcd63ae5c0514966ffa36afb6972be5beb036a1 |
| Both Data modules | 13faff19205321e35973b23950a1232fdddb949f0ee6502e57e6b512b8e2d245 |
| rollback/functional.js | 7c1c2680956f4013713a3fb2d843a9d7f6f98119241b92362280ca239d3ed45c |

Two clean-environment Wrangler 4.176.0 dry runs using source/gateway/cloudflare/092F.json produced identical JS and Data in bundle and repeat (380.86 KiB, gzip 78.49 KiB). Omit maps and README. Recovery matches the GitHub tip tree and retained #092-F BETA. Rebuilding 7b56550 with that overlay matched both retained Worker modules. The dry-run overlay lacks live bindings and must never be deployed directly.

### Compatibility and sequence

[Immutable manifest rule](GATEWAY_COORDINATION.md#scope-and-wire-format). API v1 and gateway tag reeces-1a match. Browser, Worker loader and request guard agree on http-1c. B1 already used that label at 292a80b. B2 changed eligibility and verification without changing normalized native plans. Thus 1c is fresh against public 1b and can identify the unchanged B1 planner, but alone cannot uniquely identify combined pricing. For the requested unique combined identifier, recommend a fresh matching revision before publication and pin its complete manifest. Never ship the B1-only package. Review the independent gateway release tag with the owner. Any identifier edit requires coordinated callers, guards, fixtures, refreshed assets and manifests, focused parity, mismatch and both-mount checks, hosted acceptance on the new SHA and a new release gate. No code change here.

| Browser | Worker | Expected verification |
| --- | --- | --- |
| Public 1b | Public 1b | Existing scope and filters |
| Public 1b | Candidate 1c | Unsupported revision, native only |
| Candidate 1c | Public 1b | Unsupported revision, native only |
| Candidate 1c | Candidate 1c | Combined pricing within eligible scope |

Capabilities mismatch stops before challenge. A switch mid-search can reject an old request. Keep coverage unknown, no automatic retries or reinterpretation of grants. Loaded tabs retain their code. Cached old HTML may still select old assets. Version queries improve freshness without guaranteeing historical bytes on cache miss. Reload normally after propagation and verify shell, imports, pin and prior synthetic Activity with cache enabled per [warm-profile procedure](#warm-profile-procedure-085a). Never clear storage.

After owner disposition, fresh preflight and separate authorization, stage both packages first. Switch Worker first and confirm version, module hashes and binding parity, then immediately publish the complete Pages tree. This puts the faster switch ahead of new clients and avoids serving new forms against a known old backend. Expect a verification gap until Pages propagates and tabs reload. No dual loading. Check canonical bytes and fresh and warm profiles.

Preserve all 19 bindings including secrets by reference, routes, origins, expired private window, WRITER Coordinator and same SQLite v1 namespace, epochs, independent holds, rolling usage, 500 dealer ceiling, budgets, quotas, Invisible Turnstile and D45. No install, migration, reseed or hold reset. Stop on drift. For authorized recovery before Pages changes restore c3feaae0 alone. After both change, restore the complete b621dac tree by forward commit after tip check, then promptly route 100% to retained c3feaae0 with unchanged state. Verify both hashes, bindings and canonical frontend, then reload. If old version unavailable require reviewed exact two-module recovery with preserved bindings. Never force push.

### Proposed Firefox owner checks

Only after separate authorization. Include foreign editions. Check immediate keyboard-accessible Open and Copy without following links, one automatic Invisible validation per eligible search, independent results and Superworld native only. Wait for completion and quota spacing. Stop on restriction, unexpected uncertainty or suspected false zero. Record observations before continuing. No retries.

1. Before valid searches try $0.99 in each bound separately. Expect inline $1 minimum, no links or verification. Check that $1.00 clears the minimum error before setting the next bounds.
2. [Thor #148](research/dealers/reeces-rare-comics.md#094-b2-direct-asking-prices), Any, no grades, $49.99–$84.99. High Grade requests $49–$85 with exact local bounds. Reece’s verification retrieves blank price bounds and compares locally. Prior prices would retain $50 and $75 and exclude $40, $85 and higher.
3. [Batman #130](TESTING.md#092-g-firefox-acceptance), raw only, exact 4.5, maximum $99.99, blank minimum. High Grade ceiling $100. Check Dale’s approximate keyword and inclusive cap. Historically two $99.99 copies.
4. [Thor #999999](research/dealers/reeces-rare-comics.md#raw-intent-follow-up), raw only, 4.0–6.5, prices blank. Prior explicit empty. For Reece’s require “Dealer reported 0 results · Partial coverage” only on a complete explicit empty. If no empty occurs record that check as unobserved. Never infer stock from these examples.
