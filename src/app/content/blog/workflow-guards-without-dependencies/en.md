---
title: Three tiny tests that guard GitHub Actions workflows
description: Three zero-dependency Node tests catch script injection, missing job timeouts, and missing concurrency blocks across every workflow of this repository in under 100 ms.
date: 2026-12-25
---
You can enforce GitHub Actions hygiene without installing a YAML linter or a third-party action. This repository guards every workflow file with three plain `node:test` scripts: one blocks unsafe `${{ }}` interpolations in `run:` steps, one requires `timeout-minutes` on every job, and one requires a `concurrency:` block that avoids `github.event.*` in its `group`. Together they run in under 100 ms on my laptop with zero dependencies.

## Why write tests instead of trusting code review?

A rule in a contributing guide works until the next urgent workflow edit skips it. A test in `npm run test:scripts` fails on the pull request before the workflow ever runs on a release or a stalled runner.

Each guard in this repository came from a real case:

| Guard | Rule enforced | Real trigger |
| --- | --- | --- |
| `workflow-inputs` | No caller-controlled `${{ }}` in `run:` lines | Dispatch input interpolated in `release.yml` (issue #627) |
| `workflow-timeouts` | Every job sets `timeout-minutes` | A WebKit job hung for about an hour on a system install, until it was cancelled by hand (issue #866) |
| `workflow-concurrency` | Every workflow sets `concurrency:` safely | `release.yml`, `repos.yml`, and `triage.yml` had none (issues #901, #907) |

## How do you stop script injection in GitHub Actions?

Never place `inputs.*`, `github.event.*`, or `github.head_ref` inside a shell script line. Pass them as the entire value of an `env:` key, then read `"$VAR"` in bash. Two keys are scripts themselves, so they never take one: `run:`, and the `script:` input of `actions/github-script`.

`scripts/workflow-inputs.test.mjs` scans every `.yml` and `.yaml` file in `.github/workflows/`:

```js
const UNTRUSTED = /\$\{\{[^}]*\b(inputs\.|github\.event\b|github\.head_ref)/;
const MAPPING = /^\s*-?\s*(?!(?:run|script):)[A-Za-z_][\w-]*:\s*\$\{\{[^}]*\}\}\s*$/;

export function scriptLines(yaml) {
  return yaml
    .split('\n')
    .flatMap((line, i) => (UNTRUSTED.test(line) && !MAPPING.test(line) ? [`${i + 1}: ${line.trim()}`] : []));
}
```

It catches lines like `run: echo "${{ github.event.issue.title }}"` and `ARGS="--bump ${{ inputs.bump }}"`, while allowing `BUMP: ${{ inputs.bump || 'auto' }}` and `if: ${{ github.event.pull_request.merged }}`.

## How do you keep a stuck runner from blocking a PR for 6 hours?

GitHub Actions defaults to a 6-hour job timeout. Setting `timeout-minutes` on every job turns a stalled runner into a fast failure.

The limit paid off the day after it landed. On PR #918, the `WebKit (1/3)` shard spent roughly 19 minutes on setup before Playwright started. Because the job set `timeout-minutes: 20`, it stopped at 20 minutes and 16 seconds instead of tying up the pull request for hours. Rerunning that single shard finished green in under 5 minutes.

`scripts/workflow-timeouts.test.mjs` splits the `jobs:` section by top-level job name and rejects any job without a job-level `timeout-minutes: <n>` (or a reusable workflow `uses:`):

```js
function jobsWithoutTimeout(yaml) {
  const jobs = yaml.slice(yaml.search(/^jobs:/m)).split(/^(?= {2}[\w-]+:\s*$)/m).slice(1);
  return jobs
    .filter((job) => !/^ {4}(timeout-minutes: \d+|uses: .+)$/m.test(job))
    .map((job) => job.match(/[\w-]+/)[0]);
}
```

A timeout placed only on a step does not satisfy the check.

## How do you enforce concurrency across every workflow?

Verification workflows should cancel superseded runs on the same branch (`cancel-in-progress: true`). Workflows that release, label, or trigger external hooks should let the current run finish (`cancel-in-progress: false`), so a new one never stops it halfway.

In this repository, `release.yml`, `repos.yml`, and `triage.yml` were the three files still missing a `concurrency:` block. Once added, `scripts/workflow-concurrency.test.mjs` locked the rule in for every workflow:

```js
function concurrencyIssues(yaml) {
  const match = /^concurrency:\s*\n((?: {2}.*\n?)*)/m.exec(yaml);
  if (!match) return ['missing concurrency block'];
  const block = match[1];
  const issues = [];
  const group = /^ {2}group:\s*(.+)$/m.exec(block);
  if (!group) issues.push('missing group');
  else if (/\bgithub\.event\./.test(group[1])) issues.push('group uses github.event.*');
  if (!/^ {2}cancel-in-progress:\s*(?:true|false|\$\{\{[^}]+\}\})\s*$/m.test(block)) {
    issues.push('missing cancel-in-progress');
  }
  return issues;
}
```

The expression branch (`\$\{\{[^}]+\}\}`) exists because `claude-review.yml`, a workflow since removed, legitimately used `cancel-in-progress: ${{ github.actor != 'dependabot[bot]' }}`. A guard that accepted only `true` or `false` would have rejected it.

## What are the limits of regex workflow guards?

They check structure, not full YAML semantics: a heavily customized indentation style or an anchor alias would fool them. The injection guard also reads one line at a time and knows only the contexts in its pattern: an expression split over two lines gets past it. For a small repository with consistent 2-space indentation, that trade-off beats maintaining a separate YAML parser dependency. Each guard also includes a self-test with synthetic bad YAML, so breaking its main rule fails a test instead of silently passing.

A self-test covers only the cases you thought of. Checking this post against the code turned up two gaps. The injection guard accepted `run: ${{ github.event.comment.body }}`, and the same under `script:`, because the expression was the whole value of a key. And pull requests that touch only docs or another workflow ran a hand-written list of tests, where the concurrency guard was missing. Now `run:` and `script:` are never allowed keys, and the list is a glob: `scripts/workflow-*.test.mjs`.

The three files live directly in `scripts/` inside [xdelmo/Portfolio-minimal](https://github.com/xdelmo/Portfolio-minimal) and run on every pull request into `devel` or `master`, docs-only ones included.
