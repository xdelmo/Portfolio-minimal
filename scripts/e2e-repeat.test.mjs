import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summarize } from './e2e-repeat.mjs';

test('repeats of a test become one line per browser, with the first error', () => {
  const spec = (projectName, status, duration, message) => ({
    title: 'closes',
    file: 'menu.spec.ts',
    line: 84,
    tests: [{ projectName, results: [{ status, duration, errors: message ? [{ message }] : [] }] }],
  });
  const specs = [spec('android', 'passed', 3000), spec('android', 'failed', 5000, '\u001b[31mtoo fast\u001b[39m'), spec('android', 'passed', 1000)];
  const report = { suites: [{ suites: [{ specs }], specs: [spec('firefox', 'passed', 2000)] }] };
  assert.deepEqual(summarize(report), [
    { name: '[android] menu.spec.ts:84 closes', outcomes: { passed: 2, failed: 1 }, error: 'too fast', min: 1, median: 3, max: 5 },
    { name: '[firefox] menu.spec.ts:84 closes', outcomes: { passed: 1 }, error: undefined, min: 2, median: 2, max: 2 },
  ]);
});
