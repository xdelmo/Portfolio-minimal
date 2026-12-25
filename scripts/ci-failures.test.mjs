import assert from 'node:assert/strict';
import { test } from 'node:test';
import { failureLines, parseFailedChecks } from './ci-failures.mjs';

const at = (line) => `2026-12-24T11:50:00.1234567Z ${line}`;

test('keeps the test, the error and the line of a Playwright failure, once', () => {
  const block = ['  1) [webkit] › e2e/a.spec.ts:21:5 › a title ', '    \u001b[31mError: strict mode violation\u001b[39m', '    at somewhere', '    > 23 |  await expect(x)'];
  const log = ['npm ci', 'Received 10 of 10', ...block, ...block].map(at).join('\n');
  assert.deepEqual(failureLines(log), [block[0], '    Error: strict mode violation', block[3]]);
});

test('without a Playwright failure it shows what came before the first error', () => {
  const log = ['start', 'domutils  <=4.0.2', '##[error]Process completed with exit code 1.', 'Post job cleanup.'].map(at).join('\n');
  assert.deepEqual(failureLines(log), ['start', 'domutils  <=4.0.2', '##[error]Process completed with exit code 1.']);
});

test('shows every error line of a step, not only the first', () => {
  const log = ['look.mjs', '##[error]  26:5 no-undef', '##[error]  27:5 no-undef', 'Post job cleanup.'].map(at).join('\n');
  assert.deepEqual(failureLines(log), ['look.mjs', '##[error]  26:5 no-undef', '##[error]  27:5 no-undef']);
});

test('parseFailedChecks extracts failed and cancelled checks from tab-separated gh output', () => {
  const tsv = [
    'CI ok\tfail\t4s\thttps://github.com/o/r/actions/runs/1/job/10',
    'E2E (WebKit (1/3))\tcancel\t20m16s\thttps://github.com/o/r/actions/runs/1/job/20',
    'Build\tpass\t32s\thttps://github.com/o/r/actions/runs/1/job/30',
    'E2E Changed\tskipping\t0s\thttps://github.com/o/r/actions/runs/1/job/40',
  ].join('\n');
  assert.deepEqual(parseFailedChecks(tsv), [
    { name: 'CI ok', bucket: 'fail', link: 'https://github.com/o/r/actions/runs/1/job/10' },
    { name: 'E2E (WebKit (1/3))', bucket: 'fail', link: 'https://github.com/o/r/actions/runs/1/job/20' },
  ]);
});
