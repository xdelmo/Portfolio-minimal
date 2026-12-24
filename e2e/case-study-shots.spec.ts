import { expect, test } from './fixtures';

const CASES = [
  { slug: 'apexflow', expectedFigures: 3, expectedImgs: 3 },
  { slug: 'pokeverba', expectedFigures: 3, expectedImgs: 3 },
  { slug: 'wedding-3d-invite', expectedFigures: 2, expectedImgs: 5 },
];

test('every case study renders 3–5 lazy product screenshots with distinct project tints', async ({ page }) => {
  const tints = new Set<string>();
  for (const item of CASES) {
    await page.goto(`/en/work/${item.slug}`);
    const figures = page.locator('figure.case-shot');
    await expect(figures).toHaveCount(item.expectedFigures);
    const shotImgs = page.locator('figure.case-shot img');
    await expect(shotImgs).toHaveCount(item.expectedImgs);
    await expect(page.locator('img.shot')).toHaveAttribute('fetchpriority', 'high');
    const priorities = await shotImgs.evaluateAll((els) => els.map((el) => el.getAttribute('fetchpriority')));
    expect(priorities.every((p) => p !== 'high')).toBe(true);
    const dims = await shotImgs.evaluateAll((els) =>
      els.map((el) => ({ w: el.getAttribute('width'), h: el.getAttribute('height') })),
    );
    for (const d of dims) {
      expect(Number(d.w)).toBeGreaterThan(0);
      expect(Number(d.h)).toBeGreaterThan(0);
    }
    const count = await shotImgs.count();
    for (let i = 0; i < count; i++) {
      await shotImgs.nth(i).scrollIntoViewIfNeeded();
      await expect.poll(() => shotImgs.nth(i).evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    const tint = await page.locator('.intro').evaluate((el) => getComputedStyle(el).backgroundColor);
    tints.add(tint);
  }
  expect(tints.size).toBe(3);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const slug of ['apexflow', 'pokeverba', 'wedding-3d-invite']) {
    test(`${slug} keeps gaps between visual elements under 1700px with no overflow`, async ({ page }) => {
      await page.goto(`/it/work/${slug}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      const maxGap = await page.evaluate(() => {
        const items = [...document.querySelectorAll('img.shot, app-case-diagram, figure.case-shot, .next')];
        let worst = 0;
        for (let i = 1; i < items.length; i++) {
          const prev = items[i - 1].getBoundingClientRect();
          const next = items[i].getBoundingClientRect();
          worst = Math.max(worst, next.top - prev.bottom);
        }
        return worst;
      });
      expect(maxGap).toBeLessThanOrEqual(1700);
    });
  }

  test('wedding-3d-invite strips scroll sideways by keyboard without overflowing the page', async ({ page }) => {
    await page.goto('/en/work/wedding-3d-invite');
    const strip = page.getByRole('region', {
      name: /Three of the eleven vertical scroll-snap slides/i,
    });
    await strip.scrollIntoViewIfNeeded();
    await expect(strip).toHaveAttribute('tabindex', '0');
    expect(await strip.evaluate((el) => getComputedStyle(el).touchAction)).toBe('manipulation');
    expect(await strip.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await strip.focus();
    await expect(strip).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => strip.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });
});

test('on desktop strips do not overflow and figures clear the corner moai', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/work/wedding-3d-invite');
  const strip = page.getByRole('region', {
    name: /Three of the eleven vertical scroll-snap slides/i,
  });
  expect(await strip.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await expect(strip).not.toHaveAttribute('tabindex');
  const maxRight = await page.locator('figure.case-shot').evaluateAll((els) =>
    Math.max(...els.map((el) => el.getBoundingClientRect().right)),
  );
  expect(maxRight).toBeLessThanOrEqual(1280 - 96 + 1);
});

for (const size of [
  { width: 768, height: 1024, label: 'tablet' },
  { width: 844, height: 390, label: 'phone landscape' },
]) {
  test(`no horizontal overflow at ${size.label} (${String(size.width)}×${String(size.height)})`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    for (const item of CASES) {
      await page.goto(`/en/work/${item.slug}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), item.slug).toBeLessThanOrEqual(size.width);
    }
  });
}

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('case-study screenshots render whole and sharp without depixelate canvases', async ({ page }) => {
    await page.goto('/en/work/apexflow');
    const shotImgs = page.locator('figure.case-shot img');
    const count = await shotImgs.count();
    for (let i = 0; i < count; i++) {
      await shotImgs.nth(i).scrollIntoViewIfNeeded();
      await expect(shotImgs.nth(i)).toHaveCSS('opacity', '1');
    }
    await expect(page.locator('figure.case-shot canvas')).toHaveCount(0);
  });
});
