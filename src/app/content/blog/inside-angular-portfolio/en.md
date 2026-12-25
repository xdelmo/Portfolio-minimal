---
title: Architecting this portfolio with Angular 22
description: Zoneless static prerendering on Netlify, after-paint script loading, lazy GSAP and Three.js chunks, and Lighthouse CI holding mobile performance at 90+.
date: 2026-11-12
updated: 2026-12-25
---
Most developer portfolios reach for Astro or plain HTML; Angular is usually written off as too heavy outside enterprise dashboards.

I built this site with Angular 22 to test that assumption: static prerendering, no Zone.js, Lighthouse CI mobile performance at 90 or above, and WCAG 2.2 AA accessibility.

## Static prerendering and a zoneless architecture

No Node.js process runs in production. With `outputMode: "static"` in `angular.json`, the Angular build prerenders every route into a flat HTML file.

Combined with `@angular/localize`, the build outputs two static folders:

- `dist/portfolio/browser/en/` for the English locale
- `dist/portfolio/browser/it/` for the Italian locale

Netlify serves these static assets directly from its global CDN. An `nf_lang` cookie, set whenever a visitor toggles the language switch in the header, is read by the redirects in `netlify.toml`, which send the root `/` to the right language. Without the cookie, the browser’s language decides.

The application runs without `zone.js` (zoneless is the default since Angular 21) and keeps its state in Signals. The configuration, trimmed:

```ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions({ skipInitialTransition: true }),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
      withChunkReload(),
    ),
    provideClientHydration(withEventReplay(), withI18nSupport()),
    provideContent(),
  ],
};
```

Without Zone.js, change detection is scheduled by explicit notifications (signals read in templates, event listeners, `markForCheck`, the `async` pipe) instead of by patched browser APIs. That also shrinks the initial JavaScript footprint.

## First paint before client scripts

On mobile devices, two of the metrics Lighthouse weighs most are Largest Contentful Paint (LCP) and Total Blocking Time (TBT). On a phone, the LCP element here is the paragraph under the hero headline: pure text.

By default, Angular injects `<script type="module">` tags into the HTML document. Browsers download these bundles at once and run them as soon as the HTML is parsed, competing with the initial layout and font rendering.

So a postbuild step (`scripts/after-paint.mjs`) swaps the eager module tags for an inline loader executed after the initial animation frame (simplified):

```html
<script>
  requestAnimationFrame(() => {
    setTimeout(() => {
      // Asynchronously load Angular entry modules
    }, 0);
  });
</script>
```

This dropped First Contentful Paint from 1.9s down to 1.2s on Lighthouse mobile. Visitors see the styled page right away, while hydration and event replay attach after the first paint.

## Interactive motion without bundle weight

I wanted the site to feel alive: smooth scroll, subtle parallax accents, text reveals, and an interactive isometric voxel moai in the corner. GSAP (ScrollTrigger, SplitText, ScrollSmoother) and Three.js would weigh on the first load if they sat in the initial bundle, so they load in layers:

1. **Dedicated chunks**: Neither GSAP nor Three.js is present in the main bundle.
2. **Sequential loading via `MOTION_LOADER`**: The token waits until after the first paint, imports GSAP and each plugin one at a time, and `MotionHost` starts each effect in its own `setTimeout` task so startup never becomes one long task.
3. **User preferences first**: With `prefers-reduced-motion: reduce`, no GSAP effect runs and ScrollSmoother never loads, though the phone menu still downloads the GSAP core. ScrollSmoother runs only on `(hover: hover)` and `(pointer: fine)`, and desktop pins require at least `1024px` with hover, leaving touch devices on native scroll.

Between home sections, stepped seams drawn as layered SVG paths (`PixelDissolve`) form and dissolve synchronously with scroll progress via a CSS variable (`--p`). A simplified version:

```scss
.seam {
  position: absolute;
  inset-inline: calc(50% - 50vw);
  height: var(--space-6); // 48px: three rows of 16px cells
}
```

Updating a single CSS custom property moves the seams without triggering layout recalculations.

## Continuous automated verification

A pull request that changes the app passes these checks before it merges, apart from tests in quarantine:

- `npm run lint`: strict ESLint validation with `typescript-eslint` in strictTypeChecked mode and `angular-eslint`, allowing zero warnings.
- `npx ng test --no-watch`: Vitest unit tests covering core services and state logic.
- `npm run lhci`: three mobile Lighthouse CI passes enforcing a performance threshold of 0.90 or higher.
- `npm run e2e`: Playwright end-to-end tests including automated axe accessibility scans for WCAG 2.2 AA in both light and dark themes.
- `npm run e2e:webkit`: the WebKit and iPhone tests, which CI runs natively, run in Playwright’s Linux Docker image on my Linux machine; on macOS 15 they run natively with the rest of the e2e.

Angular 22’s static prerendering and zoneless reactivity hold up well on a content-first site, as long as third-party motion stays out of the initial bundle and CI enforces the performance and accessibility floor.
