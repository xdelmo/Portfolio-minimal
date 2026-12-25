#!/bin/sh
# Ships the current branch: push, PR into devel (arguments go to `gh pr create`, e.g.
# --title "…" --body-file f.md), wait for the Actions checks, merge commit only on green.
# Exit 0 = merged. Not for release PRs (devel → master): those keep their branch and need the user's yes.
set -eu
branch=$(git branch --show-current)
case "$branch" in devel|master) echo "ship: refusing to ship $branch" >&2; exit 1 ;; esac

case " $* " in *test-results/*) echo "ship: the e2e run empties test-results/, so keep the body file somewhere else" >&2; exit 1 ;; esac

git fetch -q origin devel
changed=$(git diff --name-only "$(git merge-base origin/devel HEAD)" HEAD)
if [ "${SHIP_NO_DOCS:-}" != 1 ] && printf '%s\n' "$changed" | grep -Eq '^(src|scripts|e2e|\.github|\.githooks)/|^(package\.json|angular\.json|netlify\.toml|lighthouserc\.json)$' \
  && ! printf '%s\n' "$changed" | grep -Eq '^[^/]+\.md$|^(docs|handbook|\.claude/skills)/'; then
  echo "ship: code changed but no doc did. Update the docs this change makes stale (CLAUDE.md, DESIGN.md," >&2
  echo "      edm-style, CODING_STANDARDS.md, handbook/, docs/superpowers/changes/), or rerun with SHIP_NO_DOCS=1 if none is." >&2
  exit 1
fi

if [ "${SHIP_QUOTES_OK:-}" != 1 ] && ! node scripts/stale-quotes.mjs; then
  echo "ship: update them, or rerun with SHIP_QUOTES_OK=1 if they mean something else" >&2
  exit 1
fi

wait_for_port() {
  tries=0
  while curl -s -o /dev/null --max-time 5 http://localhost:4300/; do
    [ "$tries" -gt 0 ] || echo "ship: port 4300 is taken by another test run, waiting for it to finish"
    tries=$((tries + 1))
    [ "$tries" -le 360 ] || { echo "ship: port 4300 still taken after 30 minutes" >&2; exit 1; }
    sleep 5
  done
}

if printf '%s\n' "$changed" | grep -Eq '^(src|scripts|e2e)/|^package(-lock)?\.json$' && ! npm audit --omit=dev --audit-level=high; then
  echo "ship: npm audit failed, and CI would too: fix the dependency in its own issue and branch first" >&2
  exit 1
fi

if [ "${SHIP_NO_E2E:-}" != 1 ] && printf '%s\n' "$changed" | sh scripts/touches-markup.sh; then
  echo "ship: the markup or the copy changed, so the whole Chromium suite runs before the push"
  wait_for_port
  npm run build
  wait_for_port
  npx playwright test --project=chromium --reporter=line
fi

git push -q -u origin "$branch"
gh pr view --json number >/dev/null 2>&1 || gh pr create --base devel "$@"
pr=$(gh pr view --json number -q .number)
sha=$(git rev-parse HEAD)

stop_on_conflict() {
  [ "$(gh pr view "$pr" --json mergeable -q .mergeable 2>/dev/null)" = CONFLICTING ] || return 0
  echo "ship: PR #$pr conflicts with devel, so it could not merge even on green. Run" >&2
  echo "      git fetch origin && git merge origin/devel, resolve, then ship again" >&2
  exit 1
}

i=0
until [ "$(gh api "repos/{owner}/{repo}/actions/runs?head_sha=$sha" -q '[.workflow_runs[] | select(.name == "CI")] | length' || echo 0)" -gt 0 ]; do
  stop_on_conflict
  i=$((i + 1))
  [ "$i" -le 120 ] || { echo "ship: no CI run started for $sha on PR #$pr; push a new non-empty commit" >&2; exit 1; }
  sleep 5
done

tab=$(printf '\t')
while :; do
  checks=$(gh pr checks "$pr" 2>/dev/null || true)
  if printf '%s\n' "$checks" | grep -q "^CI ok${tab}pass" && printf '%s\n' "$checks" | grep -Eq "^CodeQL${tab}(pass|skipping)"; then break; fi
  stop_on_conflict
  if printf '%s\n' "$checks" | grep -Eq "^[^$tab]*$tab(fail|cancel)" && ! printf '%s\n' "$checks" | grep -q "^[^$tab]*${tab}pending"; then
    node scripts/ci-failures.mjs "$pr" >&2 || true
    echo "ship: PR #$pr has failing checks; fix them on the branch" >&2
    exit 1
  fi
  sleep 15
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
