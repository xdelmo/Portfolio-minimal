import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..');

function ship(t, { mergeable = 'MERGEABLE', runs = 1, checks, files = 'README.md', portBusy = 0, staleQuotes = false }) {
  const bin = mkdtempSync(join(tmpdir(), 'ship-'));
  t.after(() => rmSync(bin, { recursive: true, force: true }));
  const stub = (name, body) => {
    writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`);
    chmodSync(join(bin, name), 0o755);
  };
  checks.forEach((text, i) => writeFileSync(join(bin, `checks${i + 1}`), text));
  stub('sleep', 'exit 0');
  stub('node', `case "$*" in *stale-quotes*) exit ${staleQuotes ? 1 : 0} ;; *) echo "ci-failures $*" ;; esac`);
  stub('npm', 'echo "npm $*" >> "$(dirname "$0")/log"');
  stub('npx', 'echo "npx $*" >> "$(dirname "$0")/log"');
  stub('curl', `here=$(dirname "$0"); n=$(cat "$here/port" 2>/dev/null || echo 0); echo $((n + 1)) > "$here/port"; echo "curl" >> "$here/log"; [ "$n" -lt ${portBusy} ]`);
  writeFileSync(join(bin, 'log'), '');
  stub('git', `case "$1" in branch) echo fix/1-x ;; diff) printf '${files}\\n' ;; *) echo abc ;; esac`);
  stub(
    'gh',
    `here=$(dirname "$0"); echo "$*" >> "$here/log"
case "$*" in
  *mergeable*) echo ${mergeable} ;;
  "pr checks"*) n=$(cat "$here/n" 2>/dev/null || echo 0); [ "$n" -ge ${checks.length} ] || n=$((n + 1)); echo "$n" > "$here/n"; cat "$here/checks$n" ;;
  *actions/runs*) echo ${runs} ;;
  *) echo 7 ;;
esac`,
  );
  const run = spawnSync('sh', ['scripts/ship.sh'], { cwd: root, encoding: 'utf8', timeout: 20000, env: { ...process.env, PATH: `${bin}${delimiter}${process.env.PATH}` } });
  const log = readFileSync(join(bin, 'log'), 'utf8');
  return { status: run.status, stderr: run.stderr, log, merged: log.includes('pr merge') };
}

const PENDING = 'build\tpass\t1m\nE2E\tpending\t0\nCI ok\tpending\t0\nCodeQL\tpending\t0\n';
const GREEN = 'build\tpass\t1m\nE2E\tpass\t2m\nCI ok\tpass\t1s\nCodeQL\tpass\t2s\n';

test('merges once CI ok is green, not before', (t) => {
  const { status, merged } = ship(t, { checks: [PENDING, GREEN] });
  assert.equal(status, 0);
  assert.ok(merged);
});

test('a conflict stops the wait at once, also when it keeps CI from starting', (t) => {
  for (const runs of [1, 0]) {
    const { status, stderr, merged } = ship(t, { mergeable: 'CONFLICTING', runs, checks: [PENDING] });
    assert.equal(status, 1);
    assert.match(stderr, /git merge origin\/devel/);
    assert.ok(!merged);
  }
});

test('a red check waits for the others, then lists the failures without merging', (t) => {
  const red = 'E2E\tfail\t2m\nbuild\tpending\t0\n';
  const { status, stderr, merged } = ship(t, { checks: [red, 'E2E\tfail\t2m\nbuild\tpass\t1m\nCI ok\tfail\t1s\n'] });
  assert.equal(status, 1);
  assert.match(stderr, /ci-failures scripts\/ci-failures.mjs 7/);
  assert.ok(!merged);
});

test('a CodeQL alert stops the merge even when CI ok is green', (t) => {
  const { status, merged } = ship(t, { checks: ['CI ok\tpass\t1s\nCodeQL\tfail\t2s\n'] });
  assert.equal(status, 1);
  assert.ok(!merged);
});

test('waits for a free port before the build and again before the suite', (t) => {
  const files = 'README.md\\nsrc/app/pages/home/home.html';
  const { status, log } = ship(t, { files, portBusy: 2, checks: [GREEN] });
  assert.equal(status, 0);
  assert.match(log, /curl\ncurl\ncurl\nnpm run build\ncurl\nnpx playwright test/);
});

test('a doc that quotes a removed text stops it before anything is pushed', (t) => {
  const { status, stderr, merged } = ship(t, { staleQuotes: true, checks: [GREEN] });
  assert.equal(status, 1);
  assert.match(stderr, /SHIP_QUOTES_OK=1/);
  assert.ok(!merged);
});
