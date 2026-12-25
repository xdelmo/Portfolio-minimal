# flaky-test-real-bug

Checked: 2026-12-25 at `677887f`

| Claim | State | Evidence |
| --- | --- | --- |
| The footer's "Press start" opens a player card | verified | `site-footer`, `player-card`; `e2e/game.spec.ts` |
| In November its test failed in CI on Firefox at 360px: the click succeeded, no card | verified | issue #537; run 43526232174, 2026-11-13 |
| It passed 5 of 5 on Firefox on macOS and 6 of 6 in CI's image | verified | issue #537 |
| The issue called it load-dependent with two suspects, late listener and slow lazy import; both wrong | verified | issue #537; cause in PR #580 |
| Two days later it failed again and blocked a release; the same commit had just passed in another run | verified | run 43634109366 attempt 2, 2026-11-15 21:55 UTC, after run 43765027790 passed on `506f5f6`; issue #579, PR #580 |
| The click's target was `app-root` | verified | PR #580 |
| Press and release on different elements send `click` to the closest common ancestor | verified | https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event |
| `pointerdown` hit "Press start", `pointerup` hit "Back to top" | verified | PR #580; `CODING_STANDARDS.md` |
| The button hides while the footer shows, to leave its links free | verified | issue #326; `back-to-top.ts`, `e2e/back-to-top.spec.ts` |
| First code block, simplified, with the observer's last report | verified | `back-to-top.ts` before PR #580 |
| The observer reports asynchronously | verified | https://w3c.github.io/IntersectionObserver/ |
| The scroll handler ran before the observer, so the button showed for a frame over "Press start" | verified | PR #580 |
| Playwright checks that the element receives pointer events | verified | https://playwright.dev/docs/actionability#receives-events |
| Second code block, the fix, simplified, measures on every scroll; the observer only triggers an update | verified | PR #580; today's `back-to-top.ts` also requires scrolling up (commit `2991642`) |
| A new test jumped to the footer and failed if the button appeared within a second; the button now shows only while scrolling up, and the test starts at the footer and scrolls up a little | verified | `e2e/back-to-top.spec.ts`, phone projects only; commit 2991642; it fails on both phones without the footer check (issue #964) |
| A person with a fast flick saw the same flash | verified | PR #580 (End key or fast flick) |
| A tap at the wrong moment would not have opened the card | verified | press and release on different elements, or a tap on "Back to top" (test comment for #579) |
| Why only Firefox caught it was never established | verified | no record in #537, #579, PR #580; PR #852 |
| Pixel test: pause, resume, a different canvas within 5 s; on WebKit 3 failures in 30 | verified | PR #174: 3 in 30 runs in CI's image; issue #53 |
| WebKit in CI's image drew the home at about 4 frames a second | verified | PR #174; `CODING_STANDARDS.md`; `e2e/field-draws.ts` |
| The test now counts canvas draws | verified | `e2e/field-draws.ts`, used by `pause.spec.ts`, `pixel-field.spec.ts` |
| The moai hops on click; an attribute marks the hop for 300 ms | verified | `HOP_MS = 300`, `data-hop` in `moai-scene.ts` |
| A slow WebKit runner missed it; a `MutationObserver` now records it from before the click | verified | issue #812, PR #813, `watchHop` in `e2e/moai.spec.ts` |
| In both cases the site was right and the tests depended on machine speed | verified | #53, #812 |
| Playwright calls flaky a test that fails then passes on retry | verified | https://playwright.dev/docs/test-retries#retries |
| Three questions to tell them apart | ask | Emanuele's method, opinion |
| In December known flaky tests moved to a job that does not block a merge | verified | issue #823; `e2e-quarantine` in `ci.yml` |
| "Press start" would have qualified, and its failure would have blocked nothing | verified | #823 criterion: intermittent on Firefox, failed on an unrelated pull request (#537) |
| Opening, description, "Two tests that were wrong" | verified | the rows above |
