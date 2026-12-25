---
title: busywork, handing a repository’s chores to agents
description: An open source Claude Code plugin with ten skills for CI, merges, releases, README and docs, which read the repository’s conventions instead of guessing them.
date: 2026-12-09
updated: 2026-12-25
---
Every repository carries the same chores: a slow CI, pull requests waiting to be merged, a release to tag, a README that drifted from the code, docs that describe the previous version. For months I have handed them to AI agents, with skills written for my own projects.

[busywork](https://github.com/xdelmo/busywork) packages those skills as a public Claude Code plugin. Two commands install it:

```text
/plugin marketplace add xdelmo/busywork
/plugin install busywork@xdelmo
```

## The conventions live in the repository

My personal skills took my habits for granted: merge commits and never squash, a `devel` branch ahead of `main`, an issue before every change, no comments in code. In another repository the same rules do damage, because there the team may squash and have no `devel` branch at all.

So every other busywork skill reads its rules from a `## Repo conventions` section in the project’s `CLAUDE.md`. `/busywork:setup` writes that section after a few questions:

```markdown
## Repo conventions

- merge-method: merge
- integration-branch: devel
- issue-first: yes
- keep-release-branches: yes
- worktree-dir: .claude/worktrees
- docs-with-change: yes
- code-comments: avoid
```

When an entry it needs is missing, the skill stops and points to `/busywork:setup`. An agent that guesses the merge method gets it wrong silently, and I would rather answer one more question than clean up a git history.

## Ten skills, one chore each

- `/busywork:fast-ci` speeds up GitHub Actions workflows: it cancels superseded runs, skips heavy jobs on docs-only pull requests and keys caches on the right file.
- `/busywork:quality-ci` adds lint, typecheck, tests, build, e2e with axe, Lighthouse, `npm audit`, Dependabot, CodeQL and a `ci-ok` job to require to a frontend.
- `/busywork:merge-prs` merges pull requests with green CI and resolves conflicts with the repository’s merge method.
- `/busywork:release` opens the release pull request, computes the SemVer version from Conventional Commits, creates the tag and GitHub Release and closes leftover issues.
- `/busywork:readme` updates the README with real screenshots, and `/busywork:docs` creates a MkDocs site styled like the project and keeps it current with every change.
- `/busywork:flaky` finds the tests that failed and passed on the same commit, measures how often each one fails and fixes the cause.
- `/busywork:cleanup` removes branches and worktrees whose pull request is already merged, after showing the plan.
- `/busywork:improve` improves the repository on its own, one round at a time.

## One round at a time, with evidence

`/busywork:improve` runs under `/loop`. Each round aims at one improvement: an issue, a branch in a worktree and a pull request merged only with green CI.

A candidate counts only with evidence: a line of code, a command’s output or an open issue. The sources include issues, measurable checks (flaky tests, Lighthouse, axe, CI times), security alerts, debt in the code, the screens themselves and documented rules the code does not follow. Among small, evidenced candidates security goes first, then the interface and planned features. Automation (CI, hooks, scripts) comes next, because every later round benefits from it.

To make a round pass, the skill never lowers a threshold or deletes a test. It works only in the round’s worktree and leaves releases to me. Choices that are mine to make (product, public copy, design, a large dependency) go into the log as “to ask”. The loop stops after ten rounds (the default), after three failures in a row, or when I create a `STOP` file.

## The cancelled check that looked green

The first fix pull request came from busywork’s own CI. On pull requests #8, #9 and #11 the macOS job was cancelled after fifteen minutes without a free runner. `gh pr checks` listed it as `fail` but exited with code 0, and the merge skill took that 0 for “all green”.

Now `merge-prs` reads the state of every check and merges only when every line is `pass` or `skipping`; the one exception is an optional check still pending, once the required ones have passed. With auto-merge on, GitHub does the waiting, and only for the required checks. A pull request with no checks does not count as green, and a job cancelled in the queue is rerun.

## Public from the first commit

The repository has been public since its first line, so `scripts/check_skills.py` runs in CI, and the contributor rules ask for it before every commit. It checks each skill’s frontmatter, that every published skill appears in the plugin manifest, and that no home paths or email addresses other than GitHub’s noreply ones end up in the files (it skips the `scripts/` folders). On pull requests that change code, CI runs it on Linux and Windows, with macOS as a separate job, because the skills’ scripts must also work in Git Bash.

[SCOPE.md](https://github.com/xdelmo/busywork/blob/main/SCOPE.md) says what I accept: an issue with a failure observed in a real session, and its fix. New third-party skills and personal preferences are out: those belong in your own `CLAUDE.md` or, when they match one of its entries, in `## Repo conventions`.
