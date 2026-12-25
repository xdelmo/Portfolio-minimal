# shipping-with-ai-agents

Checked: 2026-12-25 at `677887f`

| Claim | State | Evidence |
| --- | --- | --- |
| Most commits are written by AI coding agents | verified | 639 of 831 non-merge commits at `677887f` carry a Claude co-author trailer |
| I describe a problem, an agent opens an issue and writes the change, the pull request merges when CI passes | verified | `CLAUDE.md` Git workflow; `scripts/ship.sh` |
| I do not review every pull request | verified | 1 of 530 merged pull requests has a review; `CLAUDE.md` |
| The repository decides what done means; no single step trusts the agent | ask | opinion |
| The rule is that every problem gets an issue before it is investigated, and the branch carries its number (exceptions exist) | verified | global rule of the workflow; #897, #895, #769, #657 merged from branches without a number |
| Example branches `fix/599-accent-contrast`, `feat/1-blog` | verified | pull requests #612, #190 |
| `branch-name.mjs` enforces prefix and slug in `pre-push` and CI; a worktree name is refused until renamed | verified | `scripts/branch-name.mjs`, `.githooks/pre-push`, `ci.yml` check job (skips Dependabot) |
| The hook refuses direct pushes to `devel` and `master`; my changes go through pull requests, the release workflow pushes directly | verified | `branch-name.mjs` `PROTECTED`; `.github/workflows/release.yml` pushes with `ALLOW_PROTECTED_PUSH` and a deploy key |
| `npm run ship` pushes, opens the pull request into `devel`, waits and merges with a merge commit on green | verified | `scripts/ship.sh` |
| A ruleset on both branches requires `CI ok` and CodeQL with no high-severity alert | verified | ruleset "CI ok required", active (owner and deploy keys can bypass); `codeql.yml` (issue #962) |
| `CI ok` is green only when every blocking job passed or was skipped | verified | `ci-ok` in `ci.yml`; `e2e-quarantine` is not in its `needs` |
| When a template or the interface copy changes, `ship.sh` runs the Chromium tests first (`SHIP_NO_E2E=1` skips) | verified | `scripts/touches-markup.sh` ignores blog Markdown |
| CI runs lint, unit and script tests, the build of both languages, e2e with axe in both themes | verified | `ci.yml`; `e2e/pages.spec.ts`; docs-only pull requests run less |
| Changed specs run five more times | verified | `scripts/e2e-changed.sh` `--repeat-each=5`, added or modified specs, job `e2e-changed` |
| A red CI is fixed on the branch, never merged to fix later | verified | `ship.sh` stops on a failed check; the ruleset. A known flaky test can be quarantined (`CODING_STANDARDS.md`) |
| An agent forgets everything between sessions, so docs are part of the change | verified | `CLAUDE.md` "Docs travel with the change" |
| A command goes in `CLAUDE.md`, a visual rule in the style guide, a spec change in its changelog | verified | same section |
| `ship.sh` stops when code changed and no doc did; skipping takes an explicit flag | verified | `scripts/ship.sh`, `SHIP_NO_DOCS=1` |
| A CI failure without an automatic guard becomes a rule in `CODING_STANDARDS.md` or `CLAUDE.md`, read before tests or motion code | verified | `CLAUDE.md` "Read before you change" |
| Most red CI runs were WebKit and iPhone failures nobody had seen locally, since WebKit did not run natively on my Mac | verified | header of `scripts/e2e-webkit.sh`; runs not recounted |
| `e2e:webkit` runs them in Playwright's Linux image at CI's version; macOS 15 runs them natively; the Linux machine uses the image | verified | `scripts/e2e-webkit.sh`; `playwright.config.ts` |
| A fanless laptop slept halfway through the suite, hence `caffeinate` | verified | issue #214, commit `32b6842`; `CLAUDE.md` |
| The same mistake rarely reaches CI twice | ask | no measurement |
| `devel` collects the work; only I say when it goes live, through one pull request to `master` after an explicit yes | verified | `CLAUDE.md` Releases; release pull requests range from 12 files (#945) to over 150 (#881), so not always large |
| Design direction, copy that speaks for me and privacy stay with me | ask | Emanuele's words |
| Agents are fast where there is a clear right answer; the repository is why I let them work alone | ask | opinion |
| The skills are a public Claude Code plugin, busywork, and the linked post explains each | verified | `xdelmo/busywork` is public; `busywork-agent-skills` post |
