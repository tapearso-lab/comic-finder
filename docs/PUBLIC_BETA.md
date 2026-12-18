# Public beta publication and hosted checks

## #085C owner publication steps

**#085D closeout.** The owner reported publication from main `11baa0eee17d38f7f38668afcacfe7039d3c4717` to pages-beta `ade8fac3263949480a55dcdb405f4fe82df7613c` and completed [manual acceptance](TESTING.md#085c-local-acceptance) on December 15, 2026. Retain the [rollback checkpoint](#rollback-checkpoint). Independent hosted checksum verification has not been recorded. The manifest checks below cover local staging only.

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
