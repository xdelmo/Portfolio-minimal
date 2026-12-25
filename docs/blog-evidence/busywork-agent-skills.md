# busywork-agent-skills

Checked: 2026-12-25 at `677887f`

| Claim | State | Evidence |
| --- | --- | --- |
| A public Claude Code plugin with ten skills for CI, merges, releases, README and docs, which read the repository's conventions | verified | busywork `8183ffd`: `.claude-plugin/plugin.json` lists 10; repository is public |
| For months I have handed these chores to AI agents, with skills written for my own projects | ask | only the author can confirm |
| Two commands install it | verified | busywork `8183ffd`: `marketplace.json`, README; https://code.claude.com/docs/en/discover-plugins |
| My personal skills took my habits for granted (merge commits, `devel`, issue first, no comments) | ask | private skills, only the author can confirm |
| In another repository the same rules do damage | ask | opinion |
| Every skill other than setup reads its rules from `## Repo conventions` in `CLAUDE.md`; `/busywork:setup` writes it after a few questions | verified | busywork `8183ffd`: the other nine `SKILL.md` files and `skills/setup/SKILL.md` |
| Code block with the seven entries | verified | identical to `skills/setup/SKILL.md` and README |
| When an entry it needs is missing, the skill stops and points to setup | verified | busywork `8183ffd`: each of the nine; `improve` checks on the first round |
| An agent that guesses the merge method gets it wrong silently; I would rather answer one more question | ask | opinion |
| `fast-ci`: cancels superseded runs, skips heavy jobs on docs-only pull requests, keys caches correctly | verified | busywork `8183ffd`: `skills/fast-ci` |
| `quality-ci`: the listed checks and a `ci-ok` job | verified | busywork `8183ffd`: `skills/quality-ci/SKILL.md` |
| `merge-prs` merges green pull requests and resolves conflicts with the repository's method | verified | busywork `8183ffd` |
| `release`: release pull request, SemVer from Conventional Commits, tag, GitHub Release, leftover issues | verified | busywork `8183ffd`; no release pull request when `integration-branch` is `none` |
| `readme` and `docs` | verified | busywork `8183ffd` |
| `flaky` finds tests that failed and passed on the same commit, measures and fixes | verified | busywork `8183ffd`: `skills/flaky` and its script |
| `cleanup` removes branches and worktrees of merged pull requests after showing the plan | verified | busywork `8183ffd`: `skills/cleanup` |
| `improve` improves the repository one round at a time, under `/loop` | verified | busywork `8183ffd`; https://code.claude.com/docs/en/scheduled-tasks |
| Each round aims at one improvement: an issue if the repository wants one, a branch in a worktree, a pull request merged only with green CI | verified | busywork `8183ffd`: `skills/improve` (rounds can be abandoned) |
| A candidate counts only with evidence; sources include issues, checks, code debt, security, documented rules and the screens | verified | busywork `8183ffd`: `skills/improve/references/search.md` |
| Among small, evidenced candidates security comes first, then UI or features the project already decided, then automation | verified | same file, "Pick" |
| It never lowers a threshold or deletes a test to pass a round; works in the round's worktree; releases stay with me | verified | busywork `8183ffd`: `skills/improve/SKILL.md` |
| Choices that are mine (a new look, an unplanned feature, public copy, a large dependency) are logged as "to ask" | verified | same file (design with a basis in the project's docs is a round) |
| Stops after ten rounds by default, three failures in a row, a `STOP` file, or when nothing has evidence | verified | same file, "Stop" |
| The first fix pull request came from busywork's own CI | verified | issue #12, PR #13, merged before the 1.0.0 release |
| On #8, #9 and #11 the macOS job was cancelled after 15 minutes without a runner | verified | check runs: 15 min each, annotation "not acquired by Runner", on 2026-12-09 |
| `gh pr checks` listed it as `fail` but exited 0 | verified | issue #12; cli/cli `pkg/cmd/pr/checks` source: cancel printed as fail, not counted as failed |
| A merge gated on the exit code went through, and the merge skill said 0 meant all passed | verified | issue #12; `merge-prs` at `cf6cead` |
| `merge-prs` merges by hand only when every line is `pass` or `skipping`, or an optional check is pending after the required ones passed; with auto-merge, GitHub waits for the required checks | verified | busywork `8183ffd`: `skills/merge-prs` sections 1 and 3A; https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/automatically-merging-a-pull-request |
| A pull request with no checks is not green; a job cancelled in the queue is rerun | verified | busywork `8183ffd`: same file |
| Public from the first commit; `check_skills.py` runs in CI and contributor rules ask for it before every commit | verified | busywork `8183ffd`: `CLAUDE.md`, `check.yml` |
| It checks frontmatter, that every skill folder is in the manifest, and home paths and personal emails in text files outside `scripts/` folders | verified | busywork `8183ffd`: `scripts/check_skills.py` (`SKIP_DIRS`, `TEXT_SUFFIXES`) |
| On pull requests that change code CI runs on Linux and Windows, macOS in a separate job; the scripts must work on macOS, Linux and Git Bash | verified | busywork `8183ffd`: `check.yml` (pushes after merge run Linux only), `CLAUDE.md` |
| SCOPE.md: an observed failure and its fix; no third-party skills or personal preferences | verified | busywork `8183ffd`: `SCOPE.md` |
