# Emanuele Del Monte — Portfolio

[![CI](https://github.com/xdelmo/Portfolio-minimal/actions/workflows/ci.yml/badge.svg)](https://github.com/xdelmo/Portfolio-minimal/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/xdelmo/Portfolio-minimal)](https://github.com/xdelmo/Portfolio-minimal/releases)
[![Netlify Status](https://api.netlify.com/api/v1/badges/fdf854ce-9fd0-442d-8e79-9cedb4bd8100/deploy-status)](https://app.netlify.com/sites/emanueledelmonte/deploys)
[![License](https://img.shields.io/github/license/xdelmo/Portfolio-minimal)](LICENSE)

The source of [www.emanueledelmonte.it](https://www.emanueledelmonte.it), the portfolio of a Frontend Engineer who works with Angular. It is in English and Italian, built with Angular 22, prerendered to static HTML and hosted on Netlify.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/images/home-light.png">
    <img src="docs/images/home-light.png" width="100%" alt="Home page: the headline “Engineer by method, curious by nature” in a clearing between clouds of pastel pixels">
  </picture>
</p>

## Why read the code

- **Fast on a phone.** CI fails when one of the five pages it audits gets less than 90 for performance in Lighthouse, on a simulated phone, and the build fails when the initial JavaScript goes over 146 KB gzip.
- **Accessible, with tests that say so.** axe checks WCAG 2.2 AA in both themes, and other tests operate the controls by keyboard. One button pauses all automatic motion; with reduced motion GSAP is never downloaded.
- **Animated without blocking the page.** GSAP and Three.js load as lazy chunks after the first paint.
- **Readable by search engines and AI agents.** Every page has JSON-LD and a Markdown copy, next to `llms.txt`, the sitemap and an Atom feed per language.
- **No tracking.** No analytics and no third-party scripts. The [privacy page](https://www.emanueledelmonte.it/en/privacy) lists everything the browser stores.

It is one person's site, not a template: the texts, the domain and the Netlify redirects are written for it.

## Run it

You need Node 24 (see `.nvmrc`).

```bash
git clone https://github.com/xdelmo/Portfolio-minimal.git
cd Portfolio-minimal
npm ci
npm start
```

Open http://localhost:4200. English is under `/en/` and Italian under `/it/`: `npm start` runs a dev server for each, so the language switch works.

| Command | What it does |
|---|---|
| `npm run build` | prerenders both languages into `dist/portfolio/browser` |
| `npm run verify:quick` | lint, unit tests and script tests |
| `npm run e2e` | Playwright against the build; the first time, run `npx playwright install chromium firefox` |
| `npm run lhci` | Lighthouse CI against the build |

The [handbook](https://xdelmo.github.io/Portfolio-minimal/guida/setup/) (in Italian) has the other commands.

## How it works

- **Content** lives in `src/app/content/content.{en,it}.ts`, the interface strings in `src/locale/messages.it.xlf`. Each language is its own build, and a missing translation fails it.
- **Blog posts** are Markdown files, one per language, in `src/app/content/blog/<slug>/`. `scripts/blog.mjs` compiles them at build time, so no Markdown parser reaches the browser.
- **The pixel cloud** in the hero is drawn on a canvas by pure, unit-tested functions. It drifts, pulls back from the pointer and stops when it is off screen.
- **Motion** is a directive, `[appMotion]`, that runs small independent effects from `src/app/motion/effects/`. Pins and pointer effects need a screen at least 1024px wide and a mouse.
- **Netlify** picks the language on `/`, serves a 404 page per language and sends the security headers that `scripts/postbuild.mjs` writes at build time.
- **CI** runs ESLint, Vitest, Playwright on Chromium, Firefox, WebKit and two emulated phones, Lighthouse and `npm audit`. Code merges only when they all pass; a docs-only pull request runs a shorter check.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/about-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/images/about-light.png">
    <img src="docs/images/about-light.png" width="100%" alt="About section: the statement “A table with thousands of rows should feel like one with ten” beside a voxel moai with a peach topknot">
  </picture>
</p>

The moai follows the mouse and blows a bubble when you double-click it. There is also a hidden game: try ↑ ↑ ↓ ↓ ← → ← → B A, or the "Press start" key in the footer.

## Read more

- [Handbook](https://xdelmo.github.io/Portfolio-minimal/) (in Italian): architecture, technical decisions and developer guide. Its source is in `handbook/`.
- [Architecting this portfolio with Angular 22](https://www.emanueledelmonte.it/en/blog/inside-angular-portfolio)
- [Shipping a portfolio with AI agents and a CI gate](https://www.emanueledelmonte.it/en/blog/shipping-with-ai-agents)
- [The flaky test was right](https://www.emanueledelmonte.it/en/blog/flaky-test-real-bug)
- [Fact-checking my own blog against the code](https://www.emanueledelmonte.it/en/blog/fact-checking-my-blog)
- [Releases](https://github.com/xdelmo/Portfolio-minimal/releases), and the dated list of changes in section 17 of the [design spec](docs/superpowers/specs/2026-10-03-portfolio-v2-design.md) and, since 25 December 2026, in [`docs/superpowers/changes/`](docs/superpowers/changes/README.md) (in Italian)

## License

The code is under the [MIT License](LICENSE). Posts, texts, images and visual identity are not: they are © Emanuele Del Monte, all rights reserved ([details](LICENSE-CONTENT.md)). Third-party files keep their own licenses, listed on the site in [licenses.txt](https://www.emanueledelmonte.it/licenses.txt).
