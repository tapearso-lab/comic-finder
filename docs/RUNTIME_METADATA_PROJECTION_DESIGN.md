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

## Implemented runtime contract

#069B implements the projection in [the generator](../tools/generate-runtime-directory.mjs), commits the derived artifact alongside its source when the owner approves the commit, and integrates startup through [the search loader](../js/search.mjs). The design sections above describe the prior proposal. The contract below records the delivered scope.

The compact JSON envelope has `runtimeSchemaVersion: 1`, compatible authoritative `schemaVersion: 1`, the hexadecimal SHA-256 of the exact authoritative file in `sourceFingerprint`, a SHA-256 of the generator implementation in `generatorFingerprint`, and the dealer array. UTF-8 serialization includes one trailing LF. No timestamp or machine path is emitted. Identical bytes and generator code produce identical output. Dealer, method and array sequence follow source order. The generator uses explicit allowlists and preserves mapping order and literals.

- Each dealer keeps stable ID, display name, homepage, enabled flag, currency and lifecycle. Every method retains ID, kind, status, acceptance and a capability object. The projection keeps full lifecycle and acceptance shapes for compatibility.
- Candidate and available native routes for implemented or in-progress dealers keep endpoint, adapter identity, bindings, value maps, currency parameter and exact fixed values and purposes when present. Runtime adapters and the coordinator still validate method configuration and destination hosts.
- Reece’s and Dale Roberts keep capability evidence-ID lists. Scoped runtime evidence retains IDs, kind, coverage, state and scope method, applicability and input predicates. The generator conservatively keeps these decision shapes for all evidence of implemented or in-progress dealers. The complete evidence, test references, replay URLs, narrative limitations and archived records remain authoritative. Operational triggers remain in adapters and reviewed disclosure codes.
- The generator validates planning shapes, native bindings and evidence predicates before writing. The existing Python validator checks the full authoritative reproducibility, schema and historical evidence. The command-line suite checks the artifact and shell pin by regeneration and compares both planning paths.

`node tools/generate-runtime-directory.mjs` updates the derived file and the generated `dealer-runtime-integrity` meta value in `index.html`. Both writes use temporary files and atomic replacement individually. If interrupted between files, the temporary version mismatch fails closed and re-running generation after clearing any abandoned staging file restores a coherent pair. `node tools/generate-runtime-directory.mjs --check` compares exact regeneration against both tracked outputs and never rewrites either. Checks detect missing, modified, stale and incompatible artifacts and changes to source or generator. The tests also exercise deterministic repeated output.

### Deployment coherence and recovery

The app reads the expected SHA-256 Subresource Integrity value from its HTML shell. Browser fetch checks the exact directory bytes against this value at both deployment paths. Then the loader validates the runtime version, compatible source version and directory shape. The app holds controls disabled until initialization succeeds. Missing, malformed, incompatible, network-failed or detectably mixed configuration displays the recoverable reload message and emits the existing sanitized metadata failure event. The app does not need the authoritative directory to perform these checks. Method and dealer shape errors that reach adapters retain existing method-local or dealer-local failure isolation.

For #085A and later follow [online update consistency](ARCHITECTURE.md#online-update-consistency). Regenerate the asset URLs after directory generation. The directory request bypasses HTTP storage while retaining the integrity pin. The following describes the original checkpoint.

An intact old shell and matching old artifact can still load. An integrity pin does not prove which release is newest or fingerprint all JavaScript modules. Publish the verified shell, modules and directory from the same revision. The repository has no enforceable remote deployment gate. Before publication, run source validation, regeneration check, parity and both browser mounts from the exact revision to be deployed; after an authorized deployment, verify that the shell accepts the artifact and normal startup requests only the runtime directory. Current hosting behavior was not exercised.

No service worker, web manifest or offline cache exists at this checkpoint. The future PWA must precache a complete, versioned shell, module and directory set, finish validation before activation, keep the last coherent set through interrupted updates, and avoid planning with incomplete or mismatched cache contents. Exercise a cold offline start after installation and cache recovery on actual target devices when that work is authorized.

### Rollback

After commit, review a Git revert of the #069B changes as one coherent release. It restores the #069A startup loader, shell and validation workflow, and drops the required generated artifact and integrity pin. Deploy those parts together only under separate authorization. The authoritative directory and dealer IDs are unchanged, so there is no settings migration. No service worker currently requires cache cleanup. Future rollback must pair the restored assets and cache namespace. The runtime does not fall back automatically.
