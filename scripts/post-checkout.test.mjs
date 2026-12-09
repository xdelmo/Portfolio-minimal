// The post-checkout hook must never fail a checkout: Netlify's cached clone runs it before npm exists (issue #298).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const hook = resolve('.githooks/post-checkout');
const repo = mkdtempSync(join(tmpdir(), 'post-checkout-'));
const git = (...args) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: repo, encoding: 'utf8' }).trim();
git('init', '-q');
const commit = (lock) => {
  writeFileSync(join(repo, 'package-lock.json'), lock);
  git('add', '.');
  git('commit', '-qm', lock);
  return git('rev-parse', 'HEAD');
};
const before = commit('{}');
const after = commit('{"v":2}');

const bin = mkdtempSync(join(tmpdir(), 'post-checkout-bin-'));
const realGit = execFileSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).trim();
writeFileSync(join(bin, 'git'), `#!/bin/sh\nexec "${realGit}" "$@"\n`, { mode: 0o755 });
const sh = execFileSync('sh', ['-c', 'command -v sh'], { encoding: 'utf8' }).trim();

const run = (env) =>
  spawnSync(sh, [hook, before, after, '1'], { cwd: repo, encoding: 'utf8', env: { PATH: bin, HOME: repo, ...env } });

test('skips without npm on PATH', () => {
  const r = run({});
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /npm not found/);
});

test('skips on CI and Netlify', () => {
  for (const env of [{ CI: 'true' }, { NETLIFY: 'true' }]) {
    const r = run(env);
    assert.equal(r.status, 0, r.stderr);
    assert.doesNotMatch(r.stdout, /running npm ci/);
  }
});

test('installs without a git error on a new worktree', () => {
  const tools = mkdtempSync(join(tmpdir(), 'post-checkout-npm-'));
  for (const tool of ['npm', 'npx']) {
    writeFileSync(join(tools, tool), `#!/bin/sh\necho "${tool} $*"\n`, { mode: 0o755 });
  }
  const r = spawnSync(sh, [hook, '0'.repeat(40), after, '1'], {
    cwd: repo,
    encoding: 'utf8',
    env: { PATH: `${tools}:${bin}`, HOME: repo },
  });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stderr, '');
  assert.match(r.stdout, /npm ci/);
});
