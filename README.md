# Comic Finder

**[Open the Comic Finder public beta](https://mycomicfinder.com/)** · Launched December 13, 2026

Build searches across 12 comic dealers, review which filters each dealer supports and open or copy the generated links. Comic Finder requires an internet connection. Check inventory and prices on the dealer’s site.

All 12 active dealers passed scoped acceptance. Five other candidates are archived or deferred. The owner confirmed [hosted desktop beta acceptance](docs/TESTING.md#083f-hosted-desktop-acceptance) in Chrome and Firefox. Safari, physical mobile verification and full offline support remain [Phase 2 work](docs/ROADMAP.md#phase-2-verification-and-offline-work). [Release record](docs/PUBLIC_BETA.md) · [Dealer directory](data/dealers.json) · [Shortboxed deferral](docs/research/dealers/shortboxed.md#078-phase-1-deferral)

The owner accepted the [#085C desktop beta](docs/TESTING.md#085c-local-acceptance) on December 15, 2026 with [release-specific exceptions](docs/DECISIONS.md#085c-desktop-beta-authorization). Search links appear immediately in alphabetical order. After inventory checks finish, dealers appear alphabetically within Matches, Potential Matches, Check Directly and No Results. If you are using the list, grouping waits until focus leaves it. Use the arrow beside a destination for filter details and dealer notes, or **Expand all** to compare them. Native link limitations describe the search you open. Verified counts can use narrower price limits. Use **Edit filters** to return to the search form on mobile. In Search history, use the Dealer dropdown to find saved searches, including those where a dealer generated no link. Title-free entries show criteria. Expand **Record details** for readable fields and **Raw JSON** for the saved data. Search links and actions do not confirm inventory.

## Using Activity

Choose **Activity** to review recording preferences and set a unique password. Search works without setup. After setup this browser can keep recording even while Activity is locked. Use HTTPS or a secure local context with IndexedDB and native X25519 support. Records are local to this browser profile, origin and application path. Losing the password requires deleting both logs. Browser data removal can also erase them.

Unlock to browse Search history or Technical diagnostics. Apply filters, expand a record or restore criteria into the search form for review. Restoration does not contact a dealer. Close locks this tab. **Lock Activity** also locks other connected tabs. Inactivity locks the workspace after 15 minutes.

Select records or choose a scope under Export. Redacted sharing starts without criteria or URLs. Review the preview before copying or downloading. Personal exports, clipboard copies and restored form values are outside the vault. Turning off URL capture affects future searches. Use **Remove stored URLs** for existing history.

### Updating the local candidate

Keep browser caching enabled. After updating the files, reload normally at the same address. The first upgrade from an older cached page may need a regular reload to retrieve the new page. Never clear site data to update the app. Activity belongs to the same browser profile, scheme, host, port and application path. Changing any of these can show an independent vault. Keep your password and any personal exports private.

## Run locally

From the checkout root, run `bash start-server.sh` or use Python directly. Use the same hostname as before to access your existing Activity vault.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [Comic Finder locally](http://127.0.0.1:8000/). Stop the server with **Ctrl+C** in the terminal. Python 3 and a standard browser are enough. The app loads the version 1 directory and generates separate user-initiated links for Reece’s, Dale Roberts Comics, High Grade Comics, QualityComix, Superworld Comics, MyComicShop, ComicConnect, ComicLink Exchange and Auctions, Worldwide Comics advanced search, Heritage Current Auctions, HipComic marketplace search, and WTC Comics keyword and catalog search. There are no live inventory results in Comic Finder.

Run the [deterministic browser tests](http://127.0.0.1:8000/tests/) with the same server. They do not contact dealer sites. For [CLI checks and traceability](docs/TESTING.md#local-regression-workflow) with Node and Python 3, run `python3 tests/run_cli.py`. For [working-tree validation](docs/TESTING.md#084e-local-and-ci-orchestration) run `python3 tests/run_regression.py` instead. Preview the selected jobs with `--plan`. Use focused local checks and [verify hosted Regression](docs/TESTING.md#084f-github-desktop-verification) for qualifying main pushes. On macOS, VS Code’s bundled engine also runs the standalone suite with `ELECTRON_RUN_AS_NODE=1 '/Applications/Visual Studio Code.app/Contents/MacOS/Code' tests/suite.mjs`; DOM tests require the browser page.

The root `index.html` and `styles.css` contain the interface. `js/app.mjs` connects the form to the criteria model, `js/search.mjs` loads metadata and coordinates adapters, `js/reeces.mjs` and `js/dale-roberts.mjs` translate dealer-specific criteria, and `js/view.mjs` renders links and handles exact copying. All paths are relative for eventual subdirectory hosting.

## Project documentation

- [Project status](docs/PROJECT_STATUS.md) summarizes the approved scope, research progress and implementation readiness.
- [Session handoff](docs/SESSION_HANDOFF.md) records the current stopping point and next actions.

- [Requirements](docs/REQUIREMENTS.md) defines Phase 1 functionality and security requirements.
- [Architecture](docs/ARCHITECTURE.md) describes the approved stack and proposed module boundaries.
- [Roadmap](docs/ROADMAP.md) describes all five phases.
- [Decisions](docs/DECISIONS.md) records approved choices and open questions.
- [Testing](docs/TESTING.md) lists acceptance cases and release checks.
- [Changelog](CHANGELOG.md) records project changes.
- [Agent instructions](AGENTS.md) defines ongoing development standards.

## Repository privacy and licensing

Review every file and staged diff before committing. Ignore rules help prevent accidental staging, but they do not protect previously tracked files or guarantee that sensitive data is excluded. Keep credentials, personal collection information, want lists and local settings exports outside the repository. Settings exports use `comic-finder-settings.json` and are personal data. If private files must be held in the checkout, keep them under the ignored root directory `private-data/`. Example environment files may contain placeholders only. The project has no explicit open-source license.

[Phase 1 implementation readiness assessment](docs/IMPLEMENTATION_READINESS.md) · [Proposed owner decision register](docs/IMPLEMENTATION_DECISIONS.md)

The [owner-approved implementation order](docs/DECISIONS.md#approved-dealer-implementation-sequence) starts with Reece’s Rare Comics.

The [four foundational contracts](docs/DECISIONS.md#approved-phase-1-foundational-contracts) are approved. Dale Roberts is implemented and passed [scoped owner acceptance](docs/TESTING.md#dale-roberts-december-7-owner-acceptance). All three Batch 1 acceptances are committed, including [High Grade Comics](docs/TESTING.md#059-high-grade-comics-scoped-owner-acceptance). QualityComix passed [scoped owner acceptance](docs/TESTING.md#qualitycomix-owner-acceptance). Superworld Comics passed [scoped owner acceptance](docs/TESTING.md#superworld-comics-owner-review). MyComicShop passed [scoped owner acceptance](docs/TESTING.md#mycomicshop-owner-review). ComicConnect passed [scoped owner acceptance](docs/TESTING.md#comicconnect-owner-review). ComicLink Exchange and Auctions passed [scoped owner acceptance](docs/TESTING.md#069-comiclink-scoped-owner-acceptance). Worldwide Comics passed [scoped owner acceptance](docs/TESTING.md#071-worldwide-comics-scoped-owner-acceptance). Heritage Current Auctions passed [scoped owner acceptance](docs/TESTING.md#073-heritage-scoped-owner-acceptance). HipComic marketplace search passed [scoped owner acceptance](docs/TESTING.md#075-hipcomic-scoped-owner-acceptance). WTC keyword and catalog search passed [scoped owner acceptance](docs/TESTING.md#077-wtc-scoped-owner-acceptance). See the [local regression workflow](docs/TESTING.md#local-regression-workflow) and [traceability inventory](docs/REGRESSION_TRACEABILITY.md).

### Runtime dealer directory

Normal startup loads generated `data/dealers.runtime.json`. Edit the authoritative `data/dealers.json`, then regenerate the compact file and matching shell integrity pin together:

```sh
node tools/generate-runtime-directory.mjs
node tools/generate-runtime-directory.mjs --check
node tools/version-assets.mjs
node tools/version-assets.mjs --check
```

Regenerate the [asset URLs](docs/ARCHITECTURE.md#online-update-consistency) after JavaScript, stylesheet or icon changes too. Use the documented VS Code Node equivalent if standalone Node is unavailable. The check compares the generated bytes and shell pin without rewriting them. Run the [full local validation workflow](docs/TESTING.md#local-regression-workflow) before commit or release. [Runtime contract and rollback](docs/RUNTIME_METADATA_PROJECTION_DESIGN.md#implemented-runtime-contract)
