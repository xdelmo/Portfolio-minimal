#!/bin/sh
# Ships the current branch: push, PR into devel (arguments go to `gh pr create`, e.g.
# --title "…" --body-file f.md), wait for the Actions checks, merge commit only on green.
# Exit 0 = merged. Not for release PRs (devel → master): those keep their branch and need the user's yes.
set -eu
branch=$(git branch --show-current)
case "$branch" in devel|master) echo "ship: refusing to ship $branch" >&2; exit 1 ;; esac

# Docs travel with the change (issue #542): code changed and no doc did → stop and ask.
# SHIP_NO_DOCS=1 says the change makes no doc stale.
git fetch -q origin devel
changed=$(git diff --name-only "$(git merge-base origin/devel HEAD)" HEAD)
if [ "${SHIP_NO_DOCS:-}" != 1 ] && printf '%s\n' "$changed" | grep -Eq '^(src|scripts|e2e|\.github|\.githooks)/|^(package\.json|angular\.json|netlify\.toml|lighthouserc\.json)$' \
  && ! printf '%s\n' "$changed" | grep -Eq '^[^/]+\.md$|^(docs|handbook|\.claude/skills)/'; then
  echo "ship: code changed but no doc did. Update the docs this change makes stale (CLAUDE.md, DESIGN.md," >&2
  echo "      edm-style, CODING_STANDARDS.md, handbook/, the spec's §17), or rerun with SHIP_NO_DOCS=1 if none is." >&2
  exit 1
fi

git push -q -u origin "$branch"
gh pr view --json number >/dev/null 2>&1 || gh pr create --base devel "$@"
pr=$(gh pr view --json number -q .number)
sha=$(git rev-parse HEAD)

i=0
until [ "$(gh api "repos/{owner}/{repo}/actions/runs?head_sha=$sha" -q '[.workflow_runs[] | select(.name == "CI")] | length' || echo 0)" -gt 0 ]; do
  i=$((i + 1))
  [ "$i" -le 120 ] || { echo "ship: no CI run started for $sha on PR #$pr; push a new non-empty commit" >&2; exit 1; }
  sleep 5
done

until gh pr checks "$pr" 2>/dev/null | grep -Eq '^CI ok[[:space:]]+pass'; do
  sleep 5
  if ! gh pr checks "$pr" --watch --fail-fast --interval 5 >/dev/null; then
    gh pr checks "$pr" | grep -v pass >&2 || true
    echo "ship: PR #$pr has failing checks; fix them on the branch" >&2
    exit 1
  fi
done
n=0
until gh pr merge "$pr" --merge; do
  [ "$(gh pr view "$pr" --json state -q .state)" = MERGED ] && break
  n=$((n + 1))
  [ "$n" -lt 3 ] || { echo "ship: could not merge PR #$pr" >&2; exit 1; }
  sleep 10
done
gh api -X DELETE "repos/{owner}/{repo}/git/refs/heads/$branch" >/dev/null 2>&1 || echo "ship: remote branch $branch not deleted" >&2
echo "ship: PR #$pr merged into devel"
