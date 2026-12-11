import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstFailures, tally } from './flaky.mjs';

const result = (...statuses) => statuses.map((status) => ({ status }));

test('a test counts when its first attempt did not pass, whatever the retry did', () => {
  const report = {
    suites: [
      {
        title: 'moai.spec.ts',
        specs: [
          { title: 'hops', file: 'moai.spec.ts', tests: [{ projectName: 'webkit', results: result('failed', 'passed') }] },
          { title: 'idles', file: 'moai.spec.ts', tests: [{ projectName: 'webkit', results: result('passed') }] },
          { title: 'skips', file: 'moai.spec.ts', tests: [{ projectName: 'webkit', results: result('skipped') }] },
        ],
        suites: [
          { title: 'voice', specs: [{ title: 'speaks', file: 'moai.spec.ts', tests: [{ projectName: 'iphone', results: result('timedOut', 'failed') }] }] },
        ],
      },
    ],
  };
  assert.deepEqual(firstFailures(report), [
    { file: 'moai.spec.ts', title: 'hops', project: 'webkit' },
    { file: 'moai.spec.ts', title: 'voice › speaks', project: 'iphone' },
  ]);
});

test('only tests that failed first in two runs count, and never in a pull request that changes their spec', () => {
  const records = [
    { run: '1', file: 'a.spec.ts', title: 't', project: 'webkit' },
    { run: '1', file: 'a.spec.ts', title: 't', project: 'iphone' },
    { run: '2', file: 'a.spec.ts', title: 't', project: 'webkit' },
    { run: '3', file: 'b.spec.ts', title: 'u', project: 'firefox' },
    { run: '4', file: 'b.spec.ts', title: 'u', project: 'firefox' },
    { run: '5', file: 'c.spec.ts', title: 'v', project: 'chromium' },
  ];
  const changed = new Map([['4', ['e2e/b.spec.ts', 'src/x.ts']]]);
  assert.deepEqual(tally(records, changed), [{ key: 'a.spec.ts › t', runs: ['1', '2'], projects: ['iphone', 'webkit'] }]);
});
