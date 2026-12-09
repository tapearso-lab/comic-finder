# Proposed #069B runtime metadata projection

## Scope and files

Keep `data/dealers.json` authoritative for all 13 active dealers, research evidence, revisions and acceptance records. Propose a dependency-free, development-only `tools/generate-runtime-directory.mjs` and generated `data/dealers.runtime.json`. Let `js/search.mjs` load and validate only the generated artifact using a module-relative URL. Keep adapters, settings keys, operational disclosure catalog and destination validation intact wherever possible. Add regeneration, parity and failure checks to the established local and deployment validation workflow. This design awaits separate approval.

Retain dealer identity, order, enabled state, configured currency, method headers and the exact launch fields needed by enabled adapters. Keep sufficient shape and revision information to validate readiness. Preserve scoped evidence under stable IDs with its actual decision predicates. Start conservatively with the measured projection and strip additional scope inputs or lifecycle/header fields only after demonstrating that no adapter, validation or settings consumer needs them. Research, archived records and acceptance tooling continue reading the authoritative source. For the experiment, the projected payload keeps full lifecycle and acceptance shapes as compatibility scaffolding.

## Determinism and freshness

Use explicit field selection and a versioned runtime schema. Preserve semantic sequence for dealers, methods, bindings and arrays, with canonical serialization of unordered structures, stable UTF-8 encoding and no generated timestamps. Bind the output to an authoritative source SHA-256, generator version or content fingerprint, runtime schema version and an output fingerprint. Generate into a temporary path and atomically replace after validation.

Check regeneration byte-for-byte in the local validation workflow and make it a required check when a revision is published to Pages. Prefer deploying the shell, scripts and directory as one validated static artifact. A runtime contract version and release identity shared by the shell and directory should detect incompatible or mixed revisions without fetching the authoritative file. Check the expected directory fingerprint as part of that release identity. Runtime release comparison detects mismatched deployment assets. Regeneration against the authoritative source detects an outdated artifact in a coherent but stale build. Keep both checks.

## Failure behavior and offline delivery

For missing, malformed, stale or incompatible generated configuration, disable planning and show the existing availability error or a similarly actionable retry prompt. Keep the shell usable and log sanitized failure codes. Do not silently fall back to the full directory or to data from another release.

There is currently no service worker or manifest. Test network failure and recovery during #069B. When the offline shell is implemented, precache the matching runtime directory, shell, icon, styles and modules as one versioned asset set. Install the complete verified set before activating it, and keep the last coherent approved release available until activation succeeds. An interrupted install must leave the current release intact. A partial cache, incompatible release or invalid directory must prevent search planning for that release. Exercise first install, offline reload, update, interruption and cache mismatch in the subsequent PWA milestone. Static deployment at root and `/comic-finder/` uses relative paths with no runtime build tools.

## Workflow, validation and rollback

For each dealer, update the authoritative metadata and scoped research first, then regenerate, inspect the diff and rerun validation. Update the generator only when a genuinely new runtime predicate is introduced, with a targeted parity case. Validate schema, preservation and original fixture evidence against authoritative data, and run the same browser and planning regressions against the generated artifact. Retain revision traceability for acceptance. Check exact URL bytes, ordering, all dispositions, reviewed notes and evidence IDs across both data paths, and exercise malformed data, missing files, stale artifacts, partial delivery, logging privacy, setting compatibility and method isolation. Review both Pages mounts before publishing. If the change needs rollback, deploy the previous coherent commit and cache namespace together.

## Effort, risks and targets

Estimate two to four engineering days for generation, runtime validation, release consistency and regression integration, excluding separate PWA implementation and physical-device release validation. The major risks are an omitted scope operand, stale output during dealer changes, and mismatched shell/cache revisions. The temporary projection kept the existing runtime adapter API and represents a starting point for equivalence checks.

Propose **200,000 bytes or less** uncompressed at the current eight-adapter scope, allowing room above the measured 177,934 bytes for freshness metadata and validation. Keep the existing 500,000-byte provisional budget and all existing search, render, LCP, long-task and retention thresholds. Review growth at #075A and final integration. Owner approval is required for the generated artifact contract, generation/deployment gate and production switch. The logger and search history milestone is separate.
