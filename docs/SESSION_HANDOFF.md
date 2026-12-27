# Session handoff

December 27, 2026 (US Central)

## Most recent working session

Main `a22e60f830928df841342bc6c710b204ee457391`. [Hosted acceptance and protected deployment](TESTING.md#dom-4-dual-stack-correction) passed. [Attended BETA](TESTING.md#dom-4-attended-beta) open on 4ac5b9b1, pages-beta e6e4f74. No further qualification submissions.

## Next assignment

Owner accepted e6e4f74. Do not replay qualification or redeploy unchanged code. Resolve [unattended renewal](GATEWAY_COORDINATION.md#operating-controls) before relying on continuous availability. Owner manages edge rules and [accepts upstream exhaustion risk](DECISIONS.md#dom-4-attended-beta) during unattended use. Retain emergency isolation on failure. Coverage ends 00:00 UTC December 28. No automatic renewal. Reconcile .tmp/dom4-ops.jsonl before any further action. To restore OFF after blocking, verify pages-beta still at the publication revision and use .tmp/dom4shell.py OFF with its full hash. Prior OFF c778909.

## Continuity

Reuse accepted engineering and Regression #28. Preserve audit anchors. TESTING.md split deferred.
