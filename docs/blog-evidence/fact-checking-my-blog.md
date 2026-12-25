# fact-checking-my-blog

Checked: 2026-12-25 at `677887f`

| Claim | State | Evidence |
| --- | --- | --- |
| The posts describe code I wrote: Angular dashboard, Spring Boot backend, Three.js invitation, this site | verified | the eight posts at `1546211` |
| In December every technical claim in eight posts was checked against code and official docs | verified | issue #760, PR #761, 2026-12-08; later checks (#822, #952) still found errors |
| Seven posts needed corrections; the fix changed 53 lines | verified | PR #761: 53 additions, 53 deletions (posts, project text, diagram) |
| None of the errors was made up; each sentence was nearly right | ask | judgement |
| Three states: verified with a source, corrected, not verifiable | ask | PR #762's description only; no ledger kept |
| AI agents did the reading, one per group of posts, in parallel | ask | not recorded |
| They used angular.dev, three.js docs, WebGL 2 spec, web.dev, json-server 0.17 README | verified | issue #760 |
| I applied the fixes and read every diff | ask | Emanuele's words |
| Not verifiable: a load time measured once; an opinion about portfolios; those sentences stayed | ask | the opinion is in `inside-angular-portfolio`; no record of the load time |
| The most common error had the effect right and the mechanism wrong | ask | no tally |
| The site post said change detection runs only on signal changes; the guide lists more triggers | verified | diff `d841e61`; https://angular.dev/guide/zoneless |
| The invite post said the context is disposed; `dispose()` frees resources and does not force context loss | verified | diff `d841e61`; https://threejs.org/docs/pages/WebGLRenderer.html |
| The agents post said the hook renames; the script refuses and exits with an error | verified | diff `d841e61`; `scripts/branch-name.mjs` |
| Each was a summary written from memory | ask | not recorded |
| `_page`, `_limit`, `name_like` are json-server 0.17; the 1.0 betas changed them; the post names the version | verified | https://github.com/typicode/json-server ; npm `latest` 1.0.0-beta.15; `json-server-to-spring-boot` post |
| The controller, `TablePaginationState` and the bootstrap snippets now say they are simplified | verified | the three posts say "simplified" or "trimmed" |
| "Most" had become "quasi tutti" four times in two posts; a fifth, in the site post, was missed | verified | diff `d841e61`; `inside-angular-portfolio/it.md` still opens with "quasi tutti" (from `436db13`) |
| 559 of 714 non-merge commits carried the agent's co-author line, about 78% | verified | `git log d841e61^ --no-merges`: 714 commits, 559 with a Claude co-author trailer (either capitalisation) |
| The invite renders thirteen sections: cover, eleven content slides, footer | verified | private code, `6d6daf2` |
| Post, project description and case-study diagram say eleven content slides | verified | the post, `content.en.ts`, `diagrams.ts` |
| Since 22 November each new post is checked against the code before its pull request | verified | `052aaab` (#625); now the `blog-post` skill |
| The invite post came four days later and needed six fixes, three on code, three on the platform | verified | `b470778` 2026-11-26; diff `d841e61` |
| The platform three: Safari `Range`, the `INVALID_OPERATION` upload, an unsupported iOS filter claim | verified | diff `d841e61` |
| A careful read would have caught the code ones; only the specification catches the others | ask | opinion |
| The rule says: code claims against code, browser and library claims against official docs | verified | added by `1546211`; `.claude/skills/blog-post/SKILL.md` |
| The PokèVerba post, written after the rule, matched the code on every point | verified | PR #761; written 2026-12-04 |
