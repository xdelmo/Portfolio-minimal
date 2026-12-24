import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

function jobsWithoutTimeout(yaml) {
  const jobs = yaml.slice(yaml.search(/^jobs:/m)).split(/^(?= {2}[\w-]+:\s*$)/m).slice(1);
  return jobs.filter((job) => !/^ {4}(timeout-minutes: \d+|uses: .+)$/m.test(job)).map((job) => job.match(/[\w-]+/)[0]);
}

test('every workflow job has a time limit, so a stuck runner cannot hold a pull request for six hours', () => {
  const dir = '.github/workflows';
  const found = readdirSync(dir)
    .filter((file) => /\.ya?ml$/.test(file))
    .flatMap((file) => jobsWithoutTimeout(readFileSync(`${dir}/${file}`, 'utf8')).map((job) => `${file}: ${job}`));
  assert.deepEqual(found, [], 'add timeout-minutes to the job');
});

test('the guard names only the jobs without a limit, and a limit on a step does not count', () => {
  const yaml = 'on: push\njobs:\n  a:\n    timeout-minutes: 5\n    steps: []\n  b:\n    steps:\n      - run: x\n        timeout-minutes: 5\n';
  assert.deepEqual(jobsWithoutTimeout(yaml), ['b']);
});
