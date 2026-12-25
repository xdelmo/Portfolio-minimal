import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { after, test } from 'node:test';

const temps = [];
after(() => {
  for (const dir of temps) rmSync(dir, { recursive: true, force: true });
});

function setup({ os = 'Linux', kernel = '6.8.0', dockerOk = true, ci = false, extra = {} } = {}) {
  const bin = mkdtempSync(join(tmpdir(), 'e2e-webkit-'));
  const log = join(bin, 'docker.log');
  temps.push(bin);
  writeFileSync(
    join(bin, 'uname'),
    `#!/bin/sh\nif [ "\${1:-}" = "-r" ]; then echo "${kernel}"; else echo "${os}"; fi\n`,
    { mode: 0o755 },
  );
  writeFileSync(
    join(bin, 'docker'),
    `#!/bin/sh\nif [ "\${1:-}" = "info" ]; then exit ${dockerOk ? 0 : 1}; fi\nprintf '%s\\n' "$*" >> "${log}"\n`,
    { mode: 0o755 },
  );
  writeFileSync(
    join(bin, 'node'),
    '#!/bin/sh\necho "1.66.1"\n',
    { mode: 0o755 },
  );
  const env = { ...process.env, E2E_LINUX: '', E2E_CPUS: '', ...extra, PATH: `${bin}${delimiter}${process.env.PATH}` };
  if (ci) env.CI = 'true';
  else delete env.CI;
  const run = (...args) => {
    const result = spawnSync('bash', ['scripts/e2e-webkit.sh', ...args], { encoding: 'utf8', env });
    const calls = (() => {
      try {
        return readFileSync(log, 'utf8').trim().split('\n').filter(Boolean);
      } catch {
        return [];
      }
    })();
    return { result, calls };
  };
  return { run };
}

test('skips docker when CI is set', () => {
  const { run } = setup({ ci: true });
  const { result, calls } = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /runs natively here/);
  assert.deepEqual(calls, []);
});

test('skips docker on macOS 15 or newer', () => {
  const { run } = setup({ os: 'Darwin', kernel: '24.1.0' });
  const { result, calls } = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /runs natively here/);
  assert.deepEqual(calls, []);
});

test('E2E_LINUX and E2E_CPUS force the CI image with a CPU limit on macOS 15', () => {
  const { run } = setup({ os: 'Darwin', kernel: '24.1.0', extra: { E2E_LINUX: '1', E2E_CPUS: '2' } });
  const { result, calls } = run('e2e/a11y.spec.ts');
  assert.equal(result.status, 0, result.stderr);
  assert.match(calls[0], /^run --rm --ipc=host --cpus 2 -e PW_WEBKIT=1 .*noble npx playwright test .* e2e\/a11y\.spec\.ts$/);
});

test('fails clearly when docker is not running', () => {
  const { run } = setup({ os: 'Linux', dockerOk: false });
  const { result, calls } = run();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Docker is not running/);
  assert.deepEqual(calls, []);
});

test('runs playwright webkit and iphone inside the matching docker image on Linux', () => {
  const { run } = setup({ os: 'Linux', dockerOk: true });
  const { result, calls } = run('e2e/moai.spec.ts', '-g', 'pins');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(calls.length, 1);
  assert.match(calls[0], /^run --rm --ipc=host --user \d+:\d+ -e HOME=\/tmp -e PW_WEBKIT=1 /);
  assert.match(calls[0], /mcr\.microsoft\.com\/playwright:v1\.66\.1-noble npx playwright test --project=webkit --project=iphone e2e\/moai\.spec\.ts -g pins$/);
});
