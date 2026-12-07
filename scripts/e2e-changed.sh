#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
base=$(git merge-base HEAD "origin/${GITHUB_BASE_REF:-devel}" 2>/dev/null || true)
[ -z "$base" ] && { echo "e2e:changed: no origin/${GITHUB_BASE_REF:-devel} to compare with"; exit 0; }
specs=()
while IFS= read -r spec; do specs+=("$spec"); done < <(git diff --name-only --diff-filter=AM "$base" -- 'e2e/*.spec.ts')
[ ${#specs[@]} -eq 0 ] && { echo "e2e:changed: no e2e spec changed"; exit 0; }
echo "e2e:changed: ${specs[*]} ×5"
if [ $# -gt 0 ]; then
  exec npx playwright test "${specs[@]}" --repeat-each=5 --max-failures=1 --pass-with-no-tests "$@"
fi
projects=(--project=chromium --project=firefox --project=android)
[ -n "${CI:-}" ] && projects=()
npx playwright test "${specs[@]}" --repeat-each=5 --max-failures=1 --pass-with-no-tests ${projects[@]+"${projects[@]}"}
bash scripts/e2e-webkit.sh "${specs[@]}" --repeat-each=5 --max-failures=1 --pass-with-no-tests
