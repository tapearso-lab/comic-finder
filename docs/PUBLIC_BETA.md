# Public beta publication and hosted checks

**Authorization required.** These instructions describe a future first publication. They have not been executed. The candidate is `bd14356b7b1ca434dc8e2baeef9ca26ca8072652` in the sanitized checkout. Review [#081E evidence](TESTING.md#081e-public-beta-acceptance) and obtain explicit approval for the release branch commit, push and Pages change. Publishing the site does not approve general production readiness or change dealer flags.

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

## Immediate hosted smoke test

Use fresh signed-out desktop Chrome and Firefox profiles, synthetic inputs and a disposable password. Record revision, browser, date, path, result and sanitized failures. Do not attach personal exports.

- [ ] Open the expected project path `/comic-finder/` on `https://tapearso-lab.github.io` from outside the local server. Confirm public access, valid HTTPS, no mixed content, direct load and refresh. Verify the deployment revision, JS MIME types, relative assets and successful directory integrity check. Only the runtime directory should load.
- [ ] Before setup generate a title/issue search and a title-free CGC 9.9 search. Check all 12 dealer outcomes, disclosures, keyboard focus, exact Copy URL equality with Open destinations and no automatic dealer requests.
- [ ] Set up Activity, close it, submit a synthetic search and reload. Confirm locked access, unlock, inspect and restore without submitting. Verify a redacted download and clipboard copy, cancellation and locking. Check storage, cache and network for unintended personal content.
- [ ] Clear both categories, remove test exports and clipboard data, then discard the profiles. Record the public beta decision. Do not imply Safari, physical mobile, offline or production acceptance.

If any essential check fails, withhold sign-off and preserve the first sanitized evidence. Seek authorization to unpublish the first release or restore the previous known-good source. Do not patch the hosted directory or integrity pin independently.
