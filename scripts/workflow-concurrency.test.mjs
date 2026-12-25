import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

function concurrencyIssues(yaml) {
  const match = /^concurrency:\s*\n((?: {2}.*\n?)*)/m.exec(yaml);
  if (!match) return ['missing concurrency block'];
  const block = match[1];
  const issues = [];
  const group = /^ {2}group:\s*(.+)$/m.exec(block);
  if (!group) issues.push('missing group');
  else if (/\bgithub\.event\./.test(group[1])) issues.push('group uses github.event.*');
  if (!/^ {2}cancel-in-progress:\s*(?:true|false|\$\{\{[^}]+\}\})\s*$/m.test(block)) issues.push('missing cancel-in-progress');
  return issues;
}

test('every workflow defines concurrency without github.event.* in group', () => {
  const dir = '.github/workflows';
  const found = readdirSync(dir)
    .filter((file) => /\.ya?ml$/.test(file))
    .flatMap((file) => concurrencyIssues(readFileSync(`${dir}/${file}`, 'utf8')).map((issue) => `${file}: ${issue}`));
  assert.deepEqual(found, []);
});

test('the guard catches missing blocks, missing cancel-in-progress, and github.event.* in group', () => {
  assert.deepEqual(
    concurrencyIssues('on: push\nconcurrency:\n  group: ci-${{ github.ref }}\n  cancel-in-progress: true\njobs: {}\n'),
    [],
  );
  assert.deepEqual(concurrencyIssues('on: push\njobs: {}\n'), ['missing concurrency block']);
  assert.deepEqual(
    concurrencyIssues('on: push\nconcurrency:\n  group: x-${{ github.event.number }}\njobs: {}\n'),
    ['group uses github.event.*', 'missing cancel-in-progress'],
  );
});
