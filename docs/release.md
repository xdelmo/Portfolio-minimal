# Releases

The global `pr-release` skill drives a release; this page holds what is specific to this repository.

## Flow

- Work PRs go into `devel`; a release is the PR `devel → master`, merged without `--delete-branch` (`devel` is never deleted from origin).
- Before that merge, update the repo description and topics, `README.md` and the handbook (`handbook/**`, `mkdocs.yml`, page added to `nav`, `site_description` still true) through a `docs/<topic>` branch into `devel`. Run `node scripts/handbook-check.mjs` and `.venv/bin/mkdocs build --strict` first.
- `.github/workflows/release.yml` runs on every PR merged into `master` (and on `workflow_dispatch` with optional `pr_number` and `bump`). It runs `scripts/release.mjs`, pushing over the `RELEASE_DEPLOY_KEY` deploy key.

## `scripts/release.mjs`

Tested by `scripts/release.test.mjs`. It bumps `package.json` and `package-lock.json`, regenerates `src/app/core/version.generated.ts` (`scripts/version.mjs`), commits `chore(release): vX.Y.Z`, tags, pushes to `master` and runs `gh release create`.

```bash
node scripts/release.mjs --dry-run [--pr-number <n>]
node scripts/release.mjs [--pr-number <n>] [--bump patch|minor|major]
```

The release commit never carries `[skip ci]` or `[skip netlify]`: Netlify would skip the deploy and the footer would keep the old version (issue #386).

## After the tag

- Close the issues left open by PRs that targeted `devel` (issue #529): the loop in section 5 of the skill, with a comment that links the release and says the PR targeted `devel`, so GitHub did not close the issue.
- Clean up with `node scripts/cleanup-branches.mjs` (the plan), then `--apply` (issue #448, tests in `scripts/cleanup-branches.test.mjs`). It never touches `master`, `devel`, `v2` or `archive/*`; report what it marks as `kept` instead of forcing it.

## Checks

1. The footer of the live site shows the new version once Netlify has deployed: `curl -s https://www.emanueledelmonte.it/en/ | grep -o 'v[0-9]*\.[0-9]*\.[0-9]*' | head -1`.
2. `npm run test:scripts` is green.
3. If the release touched `handbook/**` or `mkdocs.yml`, `gh run list --workflow docs.yml --branch master --limit 1` is green and https://xdelmo.github.io/Portfolio-minimal/ shows the new pages.
