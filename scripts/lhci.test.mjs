import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

const urls = JSON.parse(readFileSync('lighthouserc.json', 'utf8')).ci.collect.url;
const bin = mkdtempSync(join(tmpdir(), 'lhci-bin-'));
writeFileSync(join(bin, 'npx'), '#!/bin/sh\nprintf "%s\\n" "$@"\n', { mode: 0o755 });

const run = (...args) =>
  spawnSync('bash', ['scripts/lhci.sh', ...args], {
    encoding: 'utf8',
    env: { ...process.env, CI: 'true', PATH: `${bin}${delimiter}${process.env.PATH}` },
  });

const shardUrls = (...args) => {
  const r = run(...args);
  assert.equal(r.status, 0, r.stderr);
  return r.stdout
    .split('\n')
    .filter((a) => a.startsWith('--collect.url='))
    .map((a) => a.slice('--collect.url='.length));
};

test('the CI shards pass every URL exactly once', () => {
  assert.ok(urls.length > 1);
  const all = [...shardUrls('--shard=1/2'), ...shardUrls('--shard=2/2')];
  assert.deepEqual(all.toSorted(), urls.toSorted());
});

test('both --shard spellings select the same URLs', () => {
  assert.deepEqual(shardUrls('--shard', '2/2'), shardUrls('--shard=2/2'));
});

test('without --shard lhci gets no URL override and keeps extra arguments', () => {
  const r = run('--upload.target=filesystem');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.stdout.trim().split('\n'), ['lhci', 'autorun', '--upload.target=filesystem']);
});

test('rejects invalid shards', () => {
  for (const shard of ['0/2', '3/2', 'abc', `${urls.length + 1}/${urls.length + 1}`]) {
    const r = run(`--shard=${shard}`);
    assert.notEqual(r.status, 0, shard);
    assert.doesNotMatch(r.stdout, /autorun/, shard);
  }
  assert.notEqual(run('--shard').status, 0);
});
