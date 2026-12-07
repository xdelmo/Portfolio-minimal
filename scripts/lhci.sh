#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

shard=""
extra_args=()
while [ $# -gt 0 ]; do
  case "$1" in
    --shard=*)
      shard="${1#--shard=}"
      ;;
    --shard)
      shift
      [ $# -gt 0 ] || { echo "lhci: --shard requires <index>/<total>" >&2; exit 1; }
      shard="$1"
      ;;
    *)
      extra_args+=("$1")
      ;;
  esac
  shift
done

args=()
if [ "$(uname)" = Linux ] && [ -z "${CI:-}" ]; then
  [ -n "${CHROME_PATH:-}" ] || CHROME_PATH=$(node -p "require('playwright').chromium.executablePath()")
  export CHROME_PATH
  args+=(--collect.settings.chromeFlags="--headless=new --no-sandbox")
fi

if [ -n "$shard" ]; then
  shard_urls=$(SHARD="$shard" node -e "
    const fs = require('node:fs');
    const m = /^([1-9]\d*)\/([1-9]\d*)$/.exec(process.env.SHARD || '');
    if (!m) { console.error('lhci: invalid --shard: ' + process.env.SHARD); process.exit(1); }
    const index = Number(m[1]);
    const total = Number(m[2]);
    if (index > total) { console.error('lhci: shard index exceeds total: ' + process.env.SHARD); process.exit(1); }
    const rc = JSON.parse(fs.readFileSync('lighthouserc.json', 'utf8'));
    const urls = rc.ci?.collect?.url || [];
    const matched = urls.filter((_, i) => i % total === index - 1);
    if (matched.length === 0) { console.error('lhci: shard matched 0 URLs: ' + process.env.SHARD); process.exit(1); }
    for (const url of matched) console.log(url);
  ")
  while IFS= read -r url; do
    url="${url%$'\r'}"
    [ -n "$url" ] && args+=("--collect.url=$url")
  done <<< "$shard_urls"
fi

exec npx lhci autorun ${args[@]+"${args[@]}"} ${extra_args[@]+"${extra_args[@]}"}
