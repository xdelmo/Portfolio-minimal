import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { after, test } from 'node:test';

const scriptSource = join(import.meta.dirname, 'e2e-changed.sh');
const temps = [];

after(() => {
  for (const dir of temps) rmSync(dir, { recursive: true, force: true });
});

function setupRepo({ withOrigin = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'e2e-changed-'));
  const bin = join(root, 'bin');
  const log = join(root, 'calls.log');
  temps.push(root);
  mkdirSync(join(root, 'scripts'), { recursive: true });
  mkdirSync(join(root, 'e2e'), { recursive: true });
  mkdirSync(bin, { recursive: true });
  copyFileSync(scriptSource, join(root, 'scripts', 'e2e-changed.sh'));
  writeFileSync(
    join(root, 'scripts', 'e2e-webkit.sh'),
    `#!/usr/bin/env bash\nprintf 'webkit:%s\\n' "$*" >> "${log}"\n`,
    { mode: 0o755 },
  );
  writeFileSync(
    join(bin, 'npx'),
    `#!/bin/sh\nprintf 'npx:%s\\n' "$*" >> "${log}"\n`,
    { mode: 0o755 },
  );
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
  git('init', '-b', 'devel');
  git('config', 'user.name', 'test');
  git('config', 'user.email', 'test@example.invalid');
  writeFileSync(join(root, 'e2e', 'old.spec.ts'), 'export {};\n');
  writeFileSync(join(root, 'README.md'), 'base\n');
  git('add', '.');
  git('commit', '-m', 'base');
  if (withOrigin) {
    git('update-ref', 'refs/remotes/origin/devel', 'HEAD');
  }
  const run = (args = [], extraEnv = {}) => {
    const env = { ...process.env, PATH: `${bin}${delimiter}${process.env.PATH}`, ...extraEnv };
    delete env.GITHUB_BASE_REF;
    if (!('CI' in extraEnv)) delete env.CI;
    const result = spawnSync('bash', ['scripts/e2e-changed.sh', ...args], {
      cwd: root,
      encoding: 'utf8',
      env,
    });
    const calls = (() => {
      try {
        return readFileSync(log, 'utf8').trim().split('\n').filter(Boolean);
      } catch {
        return [];
      }
    })();
    return { result, calls };
  };
  return { root, git, run };
}

test('exits 0 without running playwright when origin base ref is missing', () => {
  const { run } = setupRepo({ withOrigin: false });
  const { result, calls } = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /no origin\/devel to compare with/);
  assert.deepEqual(calls, []);
});

test('exits 0 without running playwright when only docs change or a spec is deleted', () => {
  const { root, git, run } = setupRepo();
  git('checkout', '-b', 'feature');
  writeFileSync(join(root, 'README.md'), 'updated\n');
  git('rm', 'e2e/old.spec.ts');
  git('add', 'README.md');
  git('commit', '-m', 'docs and delete spec');
  const { result, calls } = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /no e2e spec changed/);
  assert.deepEqual(calls, []);
});

test('passes explicit args to playwright and skips e2e-webkit.sh', () => {
  const { root, git, run } = setupRepo();
  git('checkout', '-b', 'feature');
  writeFileSync(join(root, 'e2e', 'new.spec.ts'), 'export {};\n');
  git('add', 'e2e/new.spec.ts');
  git('commit', '-m', 'add spec');
  const { result, calls } = run(['--project=chromium', '--workers=2']);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(calls, [
    'npx:playwright test e2e/new.spec.ts --repeat-each=5 --max-failures=1 --pass-with-no-tests --project=chromium --workers=2',
  ]);
});

test('runs local default projects and e2e-webkit.sh when called without args outside CI', () => {
  const { root, git, run } = setupRepo();
  git('checkout', '-b', 'feature');
  writeFileSync(join(root, 'e2e', 'old.spec.ts'), 'export const x = 1;\n');
  git('add', 'e2e/old.spec.ts');
  git('commit', '-m', 'modify spec');
  const { result, calls } = run();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(calls, [
    'npx:playwright test e2e/old.spec.ts --repeat-each=5 --max-failures=1 --pass-with-no-tests --project=chromium --project=firefox --project=android',
    'webkit:e2e/old.spec.ts --repeat-each=5 --max-failures=1 --pass-with-no-tests',
  ]);
});

test('omits default local project flags when CI is set and no args are passed', () => {
  const { root, git, run } = setupRepo();
  git('checkout', '-b', 'feature');
  writeFileSync(join(root, 'e2e', 'old.spec.ts'), 'export const x = 2;\n');
  git('add', 'e2e/old.spec.ts');
  git('commit', '-m', 'modify spec');
  const { result, calls } = run([], { CI: 'true' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(calls, [
    'npx:playwright test e2e/old.spec.ts --repeat-each=5 --max-failures=1 --pass-with-no-tests',
    'webkit:e2e/old.spec.ts --repeat-each=5 --max-failures=1 --pass-with-no-tests',
  ]);
});
