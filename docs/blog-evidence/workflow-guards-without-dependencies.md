# workflow-guards-without-dependencies

Checked: 2026-12-25 at `11231ab`

| Claim | State | Evidence |
| --- | --- | --- |
| Title, description, opening: three `node:test` files guard injection, job timeouts and concurrency on every workflow file | verified | `scripts/workflow-{inputs,timeouts,concurrency}.test.mjs` read `.github/workflows/*.y(a)ml`; called by `test:scripts` and `.github/workflows/ci.yml` check job; run: 6 pass |
| Together they run in under 100 ms on a laptop | verified | `node --test scripts/workflow-*.test.mjs`, macOS, Node 24: 37 to 39 ms reported, 50 to 60 ms wall |
| Zero dependencies; no YAML linter or third-party action needed to enforce these rules | verified | the three files import only `node:` modules; no actionlint or YAML linter in `package.json` or workflows; callers as above |
| The injection guard blocks unsafe `${{ }}` in `run:` steps, one line at a time, for the contexts in its pattern | verified | `scripts/workflow-inputs.test.mjs`; an expression split over lines passes `scriptLines`, and the limits section says so |
| The concurrency guard requires a block that avoids `github.event.*` in `group` | verified | `concurrencyIssues`; self-test in the same file |
| A rule in a contributing guide works until an urgent edit skips it | ask | opinion; Emanuele's words needed |
| A test in `test:scripts` fails on the pull request before the workflow runs on a release or a stalled runner | verified | `ci.yml` check job, pull requests into `devel` and `master`; `release.yml` runs when a release pull request closes |
| Each guard came from a real case | verified | issues #627, #866, #901, #907 |
| Table: dispatch input interpolated in `release.yml` (#627) | verified | issue #627; fix `e8681b7`, parent has `inputs.pr_number` in the script and `eval`; guard `workflow-inputs.test.mjs` |
| Table: a WebKit job hung about an hour on a system install (#866) | verified | issue #866; run 51580589845 attempt 1: step "Install WebKit system dependencies" 12:02:30 to 13:05:37 UTC on 2026-12-24 |
| Table: until it was cancelled by hand | verified | issue #866 |
| Table: `release.yml`, `repos.yml`, `triage.yml` had no concurrency (#901, #907) | verified | issues #901, #907; `a776b71` adds the three blocks |
| Table: every workflow sets `concurrency:` safely | verified | `concurrencyIssues` in `scripts/workflow-concurrency.test.mjs` rejects `github.event.*` in the group |
| Never place `inputs.*`, `github.event.*`, `github.head_ref` in a shell line; read `"$VAR"` | verified | https://docs.github.com/en/actions/reference/security/secure-use (intermediate environment variable); `release.yml` does so |
| Pass them as a whole `env:` value; `run:` and the `script:` input of `actions/github-script` are scripts | verified | `scriptLines` rejects both keys, self-test in `scripts/workflow-inputs.test.mjs`; https://docs.github.com/en/actions/reference/security/secure-use |
| The guard scans every `.yml` and `.yaml` file in `.github/workflows/` | verified | test body; run: pass |
| Code block `UNTRUSTED`, `MAPPING`, `scriptLines` | verified | `scripts/workflow-inputs.test.mjs`; same logic, one line wrapped; called by the test in that file |
| It catches the two `run`/`ARGS` examples and allows the `BUMP` and `if` examples | verified | self-test "the guard tells a mapping from a script line": pass |
| GitHub Actions defaults to a 6-hour job timeout | verified | https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax ("Default: 360") |
| `timeout-minutes` on every job turns a stalled runner into a fast failure | verified | same page: the job is cancelled at the limit; `ci-ok` in `ci.yml` fails on a cancelled job |
| The limit paid off the day after it landed, on PR #918 | verified | `e1b17fa` (#867, merged 2026-12-24); run 51757505375 on 2026-12-25 |
| `WebKit (1/3)` spent about 19 minutes on setup before Playwright started | verified | attempt 1: "Install Playwright webkit" 08:46:21 to 09:05:29; tests start 09:05:29, job from 08:46:04 |
| It stopped at 20 m 16 s because of `timeout-minutes: 20` | verified | attempt 1: 08:46:04 to 09:06:20, cancelled; `e2e` job limit in `ci.yml` |
| Rerunning that shard finished green in under 5 minutes | verified | attempt 2: 09:07:11 to 09:11:28, success |
| The timeout guard splits `jobs:` by job and rejects a job with no job-level `timeout-minutes: <n>` or `uses:` | verified | `jobsWithoutTimeout`, called by both tests in the file |
| Code block `jobsWithoutTimeout` | verified | `scripts/workflow-timeouts.test.mjs`; same code, wrapped |
| A timeout only on a step does not satisfy the check | verified | self-test: pass |
| Verification workflows cancel superseded runs | verified | `ci.yml`, `deploy-check.yml`, `flaky-scan.yml`: `cancel-in-progress: true` |
| Workflows that release, label or call hooks let the current run finish | verified | `cancel-in-progress: false` in `release.yml`, `triage.yml`, `repos.yml`; `docs.yml` publishes and cancels, so the post says "release" |
| `release.yml`, `repos.yml`, `triage.yml` were the three files missing the block | verified | issue #901; `a776b71` |
| The concurrency guard then locked the rule for every workflow | verified | `48d9250`; test run by `test:scripts` and `ci.yml` |
| Code block `concurrencyIssues` | verified | `scripts/workflow-concurrency.test.mjs`; same code, wrapped |
| The expression branch exists for `claude-review.yml`, which used that `cancel-in-progress` | verified | `48d9250` contains the branch; the file before `8d3a542` has that line |
| `claude-review.yml` has since been removed | verified | `8d3a542` |
| A guard accepting only `true` or `false` would have rejected it | verified | the regex in `concurrencyIssues` |
| Indentation or anchor aliases would fool the regex guards | verified | `jobsWithoutTimeout` returns nothing for 4-space jobs; a job written as an alias is not split off. The concurrency guard fails loudly instead |
| For a small repository the trade-off beats a YAML parser dependency | ask | opinion |
| Each guard has a self-test with synthetic bad YAML | verified | one self-test in each of the three files |
| Breaking a guard's main rule fails its self-test | verified | the self-tests cover the main rule only: removing the `uses:` branch, the expression branch or the "missing group" report leaves them green |
| Checking the post found two gaps: `run:` and `script:` as whole-value keys, and the concurrency guard missing from the docs-only list | verified | `origin/devel` at `f554486`: old `MAPPING` and hand-written list in `ci.yml` |
| Docs-only and other-workflow pull requests ran that list | verified | `scripts/ci-changes.mjs` `DOCS_PATTERNS`; `ci.yml` check job |
| Now `run:` and `script:` are never allowed keys and the list is a glob | verified | `scripts/workflow-inputs.test.mjs` self-test; `ci.yml` check job |
| The three files live in `scripts/` of xdelmo/Portfolio-minimal | verified | repository is public; files listed |
| They run on every pull request into `devel` or `master`, docs-only included | verified | `ci.yml` triggers and check job |
