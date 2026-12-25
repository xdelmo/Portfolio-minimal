# inside-angular-portfolio

Checked: 2026-12-25 at `677887f`

| Claim | State | Evidence |
| --- | --- | --- |
| Most developer portfolios reach for Astro or plain HTML; Angular is usually written off as too heavy outside enterprise dashboards (Italian must say "la maggior parte", not "quasi tutti") | ask | opinion, no survey; Emanuele's words |
| I built the site with Angular 22 to test that assumption | ask | motive; the version is in `package.json` |
| Static prerendering, no Zone.js, Lighthouse CI mobile performance at 90 or above, WCAG 2.2 AA | verified | `angular.json` `outputMode`; no `zone.js` in `package.json`; `lighthouserc.json` minScore 0.9; axe tags in `e2e/pages.spec.ts` |
| Title and description: after-paint script loading, lazy GSAP and Three.js chunks | verified | `scripts/after-paint.mjs`; `src/app/motion/gsap.ts`; live privacy page fetches separate GSAP and Three chunks |
| No Node.js process in production; every route is prerendered into HTML | verified | `angular.json` `outputMode: "static"`; `src/app/app.routes.server.ts` prerenders `**`; `netlify.toml` publishes static files |
| Two static folders, `browser/en/` and `browser/it/`, served by Netlify's CDN | verified | `angular.json` `localize: true`; `netlify.toml` `publish` |
| The language switch sets `nf_lang`; the root redirects read it; without it the browser's language decides | verified | `language-switch.ts` `switchTo`; `netlify.toml` `Language` rules; https://docs.netlify.com/manage/routing/redirects/redirect-options/ (cookie overrides; first `Accept-Language`) |
| Zoneless is the default since Angular 21 | verified | https://angular.dev/guide/zoneless |
| The app keeps its state in Signals | verified | signal-based state across `src/app`; no `BehaviorSubject` in app code |
| Trimmed configuration code block | verified | `src/app/app.config.ts`; lines are omitted and the sentence says trimmed |
| Change detection is scheduled by explicit notifications; removing Zone.js shrinks the initial JavaScript | verified | https://angular.dev/guide/zoneless |
| LCP and TBT are two of the metrics Lighthouse weighs most | verified | https://developer.chrome.com/docs/lighthouse/performance/performance-scoring (TBT 30, LCP 25, CLS 25) |
| On a phone the LCP element is the paragraph under the hero headline, pure text | verified | Chromium, live `/en/` and `/it/`, 2026-12-25: `p.lede` at 360, 412 px; the headline is the LCP only on desktop (1350 px) |
| Angular injects module scripts; browsers fetch them at once and run them when the HTML is parsed | verified | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script (modules defer by default) |
| A postbuild step swaps the module tags for an inline loader run after the first frame | verified | `scripts/after-paint.mjs`, called by `scripts/postbuild.mjs`; unit test `scripts/after-paint.test.mjs` |
| Loader code block, in outline (the post must say so) | verified | same file; the real loader is minified and appends the scripts with `async = false` |
| FCP went from 1.9s to 1.2s on Lighthouse mobile | verified | issue #151, PR #154: 1.94 s to 1.22 s, 3 runs, local build |
| The styled page shows right away; hydration and event replay come after the first paint | verified | PR #154; `provideClientHydration(withEventReplay())`; e2e in `e2e/layout.spec.ts` |
| Smooth scroll, parallax, text reveals, an isometric voxel moai | verified | `src/app/motion/effects/`, `src/app/voxel/` |
| I wanted the site to feel alive | ask | motive |
| Neither GSAP nor Three.js is in the main bundle | verified | only dynamic imports load GSAP (`gsap.ts`); Three sits behind the lazy moai scene; live chunks are separate |
| The loader waits for the first paint, imports GSAP and each plugin in turn; MotionHost starts each effect in its own task | verified | `motion-host.ts` `afterPaint`, `nextTask`; `gsap.ts`; `e2e/motion.spec.ts` checks GSAP starts after paint |
| With reduced motion no GSAP effect runs and ScrollSmoother is not loaded, but GSAP itself still downloads because the phone menu asks for it | verified | `site-menu.ts` calls `MOTION_LOADER` with no motion check, on every page (`site-header.html`); live `/en/privacy/` with `reducedMotion: reduce` fetched the GSAP chunk |
| ScrollSmoother only with hover and a fine pointer; pins need 1024px and hover; touch keeps native scroll | verified | `smoother.ts` `SMOOTH_QUERY`; `motion-host.ts` `CONDITIONS`; pins in `sticky.ts`, `experience.ts`, `moai.ts` are gated on `desktop` |
| Stepped seams of SVG paths between home sections follow scroll through `--p` | verified | `pixel-dissolve.ts`; `home.html`; `effects/dissolve.ts`, `effects/hero.ts` |
| Simplified SCSS block, 48px as three rows of 16px cells | verified | `.seam` in `home.scss` (`clip-path` omitted); `[rows]="3"`; `--space-6: 48px` |
| Changing `--p` causes no layout recalculation | verified | `--p` only drives `opacity` of the paths |
| A pull request that changes the app passes these checks before it merges | verified | `scripts/ci-changes.mjs`: docs, script-test and e2e-only changes skip some or all of them; `ci-ok` in `ci.yml` |
| Lint is strictTypeChecked plus angular-eslint with zero warnings | verified | `eslint.config.cjs`; `lint` script `--max-warnings=0` |
| Vitest unit tests cover core services and state logic | verified | `ci.yml` check job; specs under `src/app/core` |
| Three mobile Lighthouse passes with performance at least 0.90 | verified | `lighthouserc.json`: `numberOfRuns` 3, median run, five URLs |
| Playwright e2e with axe WCAG 2.2 AA in both themes; quarantined tests do not block | verified | `e2e/pages.spec.ts`; `playwright.config.ts` `grepInvert`; `e2e-quarantine` is not in `ci-ok` needs |
| WebKit and iPhone run natively in CI and on macOS 15, and in the Linux image on my Linux machine | verified | `ci.yml` e2e matrix; `scripts/e2e-webkit.sh`; `playwright.config.ts` |
| Angular 22 holds up well on a content-first site if motion stays out of the initial bundle and CI enforces the floor | ask | opinion |
