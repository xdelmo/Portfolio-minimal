import { expect, test } from './fixtures';
import { readdirSync } from 'node:fs';

// every post folder, so a new post does not break the count
const POST_COUNT = readdirSync('src/app/content/blog', { withFileTypes: true }).filter((d) => d.isDirectory()).length;

const POST = 'server-side-tables';

test('the menu leads to the blog, which lists every post with its date and reading time', async ({ page, isMobile }) => {
  await page.goto('/en/');
  if (isMobile) await page.locator('app-site-menu summary').click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog' }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/en\/blog\/?$/);
  await expect(page.locator('h1')).toHaveText('Blog');
  const posts = page.locator('.posts li');
  await expect(posts).toHaveCount(POST_COUNT);
  await expect(posts.first().locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
  await expect(posts.first()).toContainText(/\d+ min read/);
});

test('a post has its title, its date, code the keyboard can reach and a way to its project and back', async ({ page }) => {
  await page.goto(`/en/blog/${POST}`);
  await expect(page.locator('h1')).toHaveText('Ten records is easy, ten thousand is engineering');
  await expect(page.locator('.post .meta time')).toHaveText('2 March 2026');
  const code = page.locator('.prose pre').first();
  // a tab stop only while it overflows (issue #695)
  await expect.poll(() => code.evaluate((el) => el.hasAttribute('tabindex') === el.scrollWidth > el.clientWidth)).toBe(true);
  await code.evaluate((el) => { el.style.width = '120px'; });
  await expect(code).toHaveAttribute('tabindex', '0');
  await code.focus();
  await expect(code).toBeFocused();
  await code.evaluate((el) => { el.style.width = '3000px'; el.style.maxWidth = 'none'; });
  await expect(code).not.toHaveAttribute('tabindex');
  await code.evaluate((el) => { el.removeAttribute('style'); });
  await expect(page.locator('script[type="application/ld+json"]#ld-page')).toHaveCount(1);
  expect(await page.locator('#ld-page').textContent()).toContain('"BlogPosting"');
  await page.locator('.more .next').click();
  await expect(page).toHaveURL(/\/en\/work\/apexflow/);
  // the case study links its posts
  await page.getByRole('link', { name: 'Ten records is easy, ten thousand is engineering' }).click();
  await expect(page).toHaveURL(new RegExp(`/en/blog/${POST}`));
});

test('the Italian post sits at the same slug, with its alternates and Markdown twin', async ({ page }) => {
  await page.goto(`/it/blog/${POST}`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.locator('h1')).toHaveText('Gestire 10 record è facile, gestirne 10.000 è ingegneria');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', `https://www.emanueledelmonte.it/en/blog/${POST}`);
  const markdown = await page.request.get(`/it/blog/${POST}.md`);
  expect(markdown.status()).toBe(200);
  expect(await markdown.text()).toContain('# Gestire 10 record');
  expect(await (await page.request.get('/llms.txt')).text()).toContain(`/en/blog/${POST}.md`);
});

// issue #191: every code block of a post has a copy button
test('every code block copies its code to the clipboard and says so', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'reading the clipboard back needs the permissions only Chromium grants');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`/en/blog/${POST}`);
  const blocks = page.locator('app-code-block');
  await expect(blocks.first()).toBeVisible();
  await expect(blocks.locator('button')).toHaveCount(await blocks.count());
  const first = blocks.first();
  const button = first.getByRole('button', { name: 'Copy code' });
  await first.locator('.code-bar').evaluate((bar) => {
    (window as unknown as { __burstSeen?: number }).__burstSeen = 0;
    new MutationObserver((records) => {
      for (const r of records) {
        for (const n of r.addedNodes) {
          if (n instanceof HTMLElement && n.classList.contains('pixel-burst')) {
            (window as unknown as { __burstSeen: number }).__burstSeen += 1;
          }
        }
      }
    }).observe(bar, { childList: true });
  });
  await button.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __burstSeen?: number }).__burstSeen ?? 0)).toBe(6);
  await expect(first.locator('.pixel-burst')).toHaveCount(0);
  await expect(first.getByRole('button', { name: 'Copied' })).toBeVisible();
  await expect(first.getByRole('status')).toHaveText('Code copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await first.locator('pre code').textContent());
  // after a moment it offers to copy again
  await expect(first.getByRole('button', { name: 'Copy code' })).toBeVisible();
});

test('the Italian copy button speaks Italian', async ({ page }) => {
  await page.goto(`/it/blog/${POST}`);
  await expect(page.locator('app-code-block').first().getByRole('button', { name: 'Copia il codice' })).toBeVisible();
});

test('the article offers back-to-all link, reading progress, and adjacent navigation (issue #315)', async ({ page }) => {
  await page.goto(`/en/blog/${POST}`);
  const back = page.locator('.intro .back-link');
  await expect(back).toBeVisible();
  await expect(page.locator('.reading-progress')).toBeAttached();
  const adjacent = page.locator('.adjacent .adjacent-card');
  await expect(adjacent.first()).toBeVisible();
});

test('article copy link button copies current URL to clipboard (issue #315)', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'reading the clipboard back needs the permissions only Chromium grants');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`/en/blog/${POST}`);
  const copyBtn = page.locator('.meta-row .action-btn');
  await expect(copyBtn).toBeVisible();
  await copyBtn.click();
  await expect(copyBtn).toContainText('Copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`/en/blog/${POST}`);
});

async function expectProgressBelowHeader(page: import('@playwright/test').Page): Promise<void> {
  const bar = page.locator('.reading-progress');
  const fill = page.locator('.reading-progress-fill');
  await expect(async () => {
    const [headerBox, barBox, scale] = await Promise.all([
      page.locator('app-site-header').boundingBox(),
      bar.boundingBox(),
      fill.evaluate((el) => getComputedStyle(el).scale),
    ]);
    expect(headerBox).not.toBeNull();
    expect(barBox).not.toBeNull();
    if (!headerBox || !barBox) return;
    expect(barBox.width).toBeGreaterThan(200);
    expect(barBox.y).toBeGreaterThanOrEqual(headerBox.y + headerBox.height - 1);
    expect(barBox.y).toBeLessThanOrEqual(headerBox.y + headerBox.height + 4);
    expect(parseFloat(scale)).toBeGreaterThan(0.1);
  }).toPass();
}

test('reading progress sits below the header and fills while keeping full width (issue #598)', async ({ page }) => {
  await page.goto(`/en/blog/${POST}`);
  const bar = page.locator('.reading-progress');
  await expect(bar).toBeAttached();
  const initialBox = await bar.boundingBox();
  expect(initialBox?.width ?? 0).toBeGreaterThan(200);

  await page.evaluate(() => {
    window.scrollTo(0, Math.round(document.documentElement.scrollHeight * 0.5));
  });
  await expectProgressBelowHeader(page);
});

test.describe('reading progress under ScrollSmoother (issue #598)', () => {
  test.use({ smoothScroll: true });

  test('pins below the fixed header on desktop scroll', async ({ page, isMobile }) => {
    test.skip(isMobile, 'ScrollSmoother runs on desktop pointers only');
    await page.goto(`/en/blog/${POST}`);
    await page.mouse.move(640, 400);
    await page.mouse.wheel(0, 800);
    await expect
      .poll(async () => {
        const [y, m] = await page.evaluate(() => [
          window.scrollY,
          new DOMMatrix(getComputedStyle(document.getElementById('smooth-content') ?? document.body).transform).m42,
        ]);
        return y > 400 && Math.abs(y + m) < 2;
      })
      .toBe(true);
    await expectProgressBelowHeader(page);
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`code blocks apply syntax colors in the ${colorScheme} theme (issue #597)`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/en/blog/signals-in-production');
    const colors = await page.evaluate(() => {
      const code = document.querySelector('app-code-block pre code');
      const kw = document.querySelector('app-code-block .tok-kw');
      const str = document.querySelector('app-code-block .tok-str');
      return {
        code: code ? getComputedStyle(code).color : null,
        kw: kw ? getComputedStyle(kw).color : null,
        str: str ? getComputedStyle(str).color : null,
      };
    });
    expect(colors.kw).not.toBeNull();
    expect(colors.str).not.toBeNull();
    expect(colors.kw).not.toBe(colors.code);
    expect(colors.str).not.toBe(colors.code);
  });
}

// the blog follows the design system: no transition with reduced motion, `/` separators, 16px icons, 32px tags (issue #604)
test('the blog keeps still with reduced motion and follows the design system', async ({ page, context, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/blog/');
  await expect(page.locator('.post-item').first()).toHaveCSS('transition-duration', '0s');
  const tag = page.locator('.project-tag').first();
  await expect(tag).toHaveCSS('transition-duration', '0s');
  expect((await tag.boundingBox())?.height).toBeGreaterThanOrEqual(32);
  await page.goto(`/en/blog/${POST}`);
  await expect(page.locator('.byline .meta-sep')).toHaveText('/');
  await expect(page.locator('.adjacent-card').first()).toHaveCSS('transition-duration', '0s');
  await expect(page.locator('app-site-footer .to-top svg')).toHaveCSS('width', '16px');
  const icon = page.locator('.action-btn svg');
  if (await icon.count()) await expect(icon).toHaveAttribute('width', '16');
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const firstBar = page.locator('app-code-block .code-bar').first();
    await firstBar.evaluate((bar) => {
      (window as unknown as { __burstReduced?: number }).__burstReduced = 0;
      new MutationObserver((records) => {
        for (const r of records) {
          for (const n of r.addedNodes) {
            if (n instanceof HTMLElement && n.classList.contains('pixel-burst')) {
              (window as unknown as { __burstReduced: number }).__burstReduced += 1;
            }
          }
        }
      }).observe(bar, { childList: true });
    });
    await firstBar.getByRole('button', { name: 'Copy code' }).click();
    await expect(page.locator('app-code-block').first().getByRole('button', { name: 'Copied' })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __burstReduced?: number }).__burstReduced ?? 0)).toBe(0);
  }
});

test('every blog post shows its pixel art cover with integer scaling and no extra focus stops (issue #842)', async ({ page }) => {
  for (const url of ['/en/blog/', '/it/blog/']) {
    await page.goto(url);
    const items = page.locator('.post-item');
    await expect(items).toHaveCount(POST_COUNT);
    const checks = await items.evaluateAll((rows) =>
      rows.map((row) => {
        const host = row.querySelector('app-blog-cover');
        const img = host?.querySelector('img');
        if (!host || !img) return { ok: false, reason: 'missing' };
        const rect = img.getBoundingClientRect();
        const style = getComputedStyle(img);
        const wRatio = rect.width / img.naturalWidth;
        const hRatio = rect.height / img.naturalHeight;
        const focusable = host.querySelectorAll('a, button, [tabindex]').length;
        return {
          ok:
            img.complete &&
            img.naturalWidth > 0 &&
            img.getAttribute('alt') === '' &&
            host.getAttribute('aria-hidden') === 'true' &&
            focusable === 0 &&
            style.imageRendering === 'pixelated' &&
            Math.abs(wRatio - Math.round(wRatio)) < 0.01 &&
            Math.abs(hRatio - Math.round(hRatio)) < 0.01 &&
            Math.round(wRatio) === Math.round(hRatio) &&
            rect.width > 0,
          wRatio,
          hRatio,
          imageRendering: style.imageRendering,
          focusable,
        };
      }),
    );
    expect(checks.every((c) => c.ok), JSON.stringify(checks)).toBe(true);
  }
});

test('phone blog index and article keep height and fold budgets with covers visible (issue #842)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/it/blog/');
  const indexMetrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    scrollHeight: document.documentElement.scrollHeight,
  }));
  expect(indexMetrics.scrollWidth).toBeLessThanOrEqual(indexMetrics.innerWidth);
  expect(indexMetrics.scrollHeight).toBeLessThanOrEqual(561.1 * POST_COUNT);

  await page.goto('/it/blog/signals-in-production');
  const articleMetrics = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const time = document.querySelector('.meta time');
    const cover = document.querySelector('.article-cover');
    if (!h1 || !time || !cover) return null;
    const coverRect = cover.getBoundingClientRect();
    return {
      h1Bottom: h1.getBoundingClientRect().bottom,
      timeBottom: time.getBoundingClientRect().bottom,
      coverBottom: coverRect.bottom,
      coverWidth: coverRect.width,
      coverHeight: coverRect.height,
    };
  });
  expect(articleMetrics).not.toBeNull();
  expect(articleMetrics?.coverHeight ?? 0).toBeGreaterThan(0);
  expect(Math.round(articleMetrics?.coverWidth ?? 0)).toBe(Math.round(articleMetrics?.coverHeight ?? -1));
  expect(articleMetrics?.coverBottom ?? Infinity).toBeLessThanOrEqual(844);
});

test('desktop blog index keeps meta and title together with the cover beside them (issue #847)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout only');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/blog/');
  const metrics = await page.evaluate(() => {
    const item = document.querySelector('.post-item');
    const meta = item?.querySelector('.post-meta-row');
    const h2 = item?.querySelector('h2');
    const cover = item?.querySelector('.post-cover');
    const moai = document.querySelector('app-moai-guest .body');
    if (!meta || !h2 || !cover) return null;
    const metaBox = meta.getBoundingClientRect();
    const h2Box = h2.getBoundingClientRect();
    const coverBox = cover.getBoundingClientRect();
    const moaiBox = moai?.getBoundingClientRect() ?? null;
    return {
      gap: h2Box.top - metaBox.bottom,
      h2Right: h2Box.right,
      coverLeft: coverBox.left,
      coverRight: coverBox.right,
      moaiLeft: moaiBox?.left ?? null,
    };
  });
  expect(metrics).not.toBeNull();
  expect(metrics?.gap ?? Infinity).toBeGreaterThanOrEqual(0);
  expect(metrics?.gap ?? Infinity).toBeLessThan(32);
  expect(metrics?.coverLeft ?? 0).toBeGreaterThanOrEqual(metrics?.h2Right ?? Infinity);
  if (metrics?.moaiLeft !== null && metrics?.moaiLeft !== undefined) {
    expect(metrics.coverRight).toBeLessThanOrEqual(metrics.moaiLeft);
  }
});

test('desktop article header places the pixel art cover to the right of the title (issue #842)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout only');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/blog/signals-in-production');
  const boxes = await page.evaluate(() => {
    const h1 = document.querySelector('h1');
    const cover = document.querySelector('.article-cover');
    if (!h1 || !cover) return null;
    const h1Box = h1.getBoundingClientRect();
    const coverBox = cover.getBoundingClientRect();
    return { h1Right: h1Box.right, coverLeft: coverBox.left };
  });
  expect(boxes).not.toBeNull();
  expect(boxes?.coverLeft ?? 0).toBeGreaterThanOrEqual(boxes?.h1Right ?? Infinity);
});
