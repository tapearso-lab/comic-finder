# Session handoff

December 27, 2026 (US Central)

## Most recent working session

Main `b74fde2f0ec037f9ad6696aeb6b24ea0c365be03`. [Reece’s limit migration](TESTING.md#reeces-beta-limit-migration) open on ee471a5f, pages-beta e6e4f74. To revert, stop privately, verify suspension, use limit-20 on the current Worker and confirm policy and usage before restoring 4ac5b9b1. Never restore the old Worker against the 500 policy.

## Next assignment

Owner accepted e6e4f74. Do not replay qualification or redeploy unchanged code. Resolve [unattended renewal](GATEWAY_COORDINATION.md#operating-controls) before relying on continuous availability. Owner manages edge rules and [accepts upstream exhaustion risk](DECISIONS.md#dom-4-attended-beta) during unattended use. Retain emergency isolation on failure. Coverage ends 00:00 UTC December 28. No automatic renewal. Reconcile .tmp/dom4-ops.jsonl before any further action. To restore OFF after blocking, verify pages-beta still at the publication revision and use .tmp/dom4shell.py OFF with its full hash. Prior OFF c778909.

## Continuity

Reuse accepted engineering and Regression #29. Preserve audit anchors. TESTING.md split deferred.
