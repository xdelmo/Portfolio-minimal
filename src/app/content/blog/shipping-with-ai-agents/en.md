---
title: Shipping a portfolio with AI agents and a CI gate
description: Most commits on this site are written by AI agents and merged without human review, kept safe by issues first, branch guards and a blocking CI gate.
date: 2026-11-21
updated: 2026-12-25
---
Most commits on this site are written by AI coding agents. I describe a problem, an agent opens an issue, writes the change, and the pull request merges on its own when CI passes. I do not review every pull request.

That only works because the repository decides what “done” means. An agent can be confident and wrong, so no single step trusts it. The process does the checking.

## Changes start as an issue

The rule is that a problem gets a GitHub issue before anyone investigates it. The branch carries the issue number and a prefix that says what kind of change it is: `fix/599-accent-contrast` or `feat/1-blog`. A script, `scripts/branch-name.mjs`, enforces the prefix and slug format in the `pre-push` hook and again in CI, so a branch named by a worktree tool is refused until it is renamed, before it leaves the machine.

The hook also refuses direct pushes to `devel` and `master`. My changes and the agents’ go through a pull request; only the release workflow pushes directly.

## One command to ship

`npm run ship` runs `scripts/ship.sh`: it pushes the branch, opens the pull request into `devel`, waits for the GitHub Actions checks and merges with a merge commit only when they pass. A ruleset on both protected branches requires `CI ok`, a job that turns green only when every blocking job passed or was skipped, and a CodeQL scan with no high-severity alert.

When a template or the interface copy changes, `ship.sh` first runs the Chromium tests on my machine. The full gate runs in CI: lint with zero warnings, unit tests, script tests, the static build of both languages and Playwright end to end tests with axe accessibility checks in both themes. Specs changed by the pull request run five more times to catch flaky tests before they land.

A red CI is fixed on the branch. It never gets merged “to fix later”.

## Docs travel with the change

An agent forgets everything between sessions. Whatever it learned has to end up in a file the next session reads, so the docs are part of the change. A new command goes in `CLAUDE.md`, a visual rule in the style guide, a spec change in the spec’s changelog.

`ship.sh` enforces it: when code changed and no doc did, it stops. Skipping that check takes an explicit flag, which means a decision instead of an oversight.

## Failures become rules

When something breaks in CI and no automatic guard can prevent it, the fix comes with a rule in `CODING_STANDARDS.md` or `CLAUDE.md`. Agents read these files before writing tests or motion code.

The clearest example is WebKit. Most red CI runs used to be Safari and iPhone failures nobody had seen locally, because WebKit did not run natively on my Mac. So `npm run e2e:webkit` runs the same tests in Playwright’s Linux Docker image, at the same Playwright version as CI. Since I moved to macOS 15 WebKit runs natively there, and the image is still what my Linux machine uses. Another rule came from a fanless laptop sleeping halfway through the suite: wrap long runs in `caffeinate`.

Each rule is small. Together they mean the same mistake rarely reaches CI twice.

## What stays human

Some decisions are mine. `devel` collects the work, and only I say when it goes live: one pull request from `devel` to `master`, merged after an explicit yes. Design direction, copy that speaks for me and anything touching privacy stay with me too.

The agents are fast at the parts with a clear right answer. The repository is the reason I can let them work on their own.

The skills I wrote for these chores are now a public Claude Code plugin: [busywork](/en/blog/busywork-agent-skills) explains what each one does.
