import { expect, test } from './fixtures';

test('project images are never priority and keep only one primary button', async ({ page }) => {
  await page.goto('/en/');
  const priorities = await page.locator('#work img').evaluateAll((els) => els.map((el) => el.getAttribute('fetchpriority')));
  expect(priorities.every((p) => p !== 'high')).toBe(true);
  await expect(page.locator('#work .button--primary')).toHaveCount(1);
  await expect(page.locator('#work .project').first().locator('.button--primary')).toHaveCount(1);
});

for (const vp of [
  { width: 1280, height: 800 },
  { width: 1512, height: 982 },
]) {
  test(`desktop ${String(vp.width)}×${String(vp.height)} shows display titles and wide lead screenshot`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop');
    await page.setViewportSize(vp);
    await page.goto('/en/');
    await expect(page.locator('app-home [data-motion]')).toHaveAttribute('data-motion', 'ready');
    const sizes = await page.evaluate(() => {
      const h2El = document.querySelector('#work > h2');
      const workEl = document.querySelector('#work');
      const leadEl = document.querySelector('#work .project:first-child .media');
      if (!h2El || !workEl || !leadEl) throw new Error('missing work elements');
      const h2 = parseFloat(getComputedStyle(h2El).fontSize);
      const h3s = [...document.querySelectorAll('#work .project h3')].map((el) => parseFloat(getComputedStyle(el).fontSize));
      const container = workEl.getBoundingClientRect();
      const lead = leadEl.getBoundingClientRect();
      return { h2, h3s, containerW: container.width, leadW: lead.width };
    });
    expect(sizes.h3s.every((s) => s > sizes.h2)).toBe(true);
    expect(sizes.leadW).toBeGreaterThanOrEqual((sizes.containerW * 2) / 3);
  });
}

test('desktop lead screenshot grows into place on scroll', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/');
  await expect(page.locator('app-home [data-motion]')).toHaveAttribute('data-motion', 'ready');
  const lead = page.locator('#work .project:first-child .media');
  const scale = () => lead.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  expect(await scale()).toBeLessThan(0.98);
  await lead.evaluate((el) => {
    window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.1);
  });
  await expect.poll(scale).toBeCloseTo(1, 2);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('work section shows edge-to-edge media, strong hierarchy, and stays compact', async ({ page }) => {
    await page.goto('/it/');
    await expect(page.locator('app-home [data-motion]')).toHaveAttribute('data-motion', 'ready');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const base = await page.evaluate(() => {
      const workEl = document.querySelector('#work');
      const h2El = document.querySelector('#work > h2');
      if (!workEl || !h2El) throw new Error('missing work section');
      const workHeight = workEl.getBoundingClientRect().height;
      const h2 = parseFloat(getComputedStyle(h2El).fontSize);
      const touchHeights = [...document.querySelectorAll('#work .actions a')].map((el) => el.getBoundingClientRect().height);
      const count = document.querySelectorAll('#work .project').length;
      return { workHeight, h2, touchHeights, count };
    });
    expect(base.workHeight).toBeLessThanOrEqual(2500);
    expect(base.touchHeights.every((h) => h >= 44)).toBe(true);
    for (let i = 0; i < base.count; i++) {
      const project = page.locator('#work .project').nth(i);
      const media = project.locator('.media');
      await project.evaluate((el) => {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
      });
      await expect
        .poll(() => media.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a))
        .toBeGreaterThanOrEqual(0.99);
      const p = await project.evaluate((el) => {
        const mediaEl = el.querySelector('.media');
        const h3El = el.querySelector('h3');
        const resultEl = el.querySelector('.result');
        if (!mediaEl || !h3El || !resultEl) throw new Error('missing project element');
        const mediaRect = mediaEl.getBoundingClientRect();
        const resultRect = resultEl.getBoundingClientRect();
        return {
          h3Size: parseFloat(getComputedStyle(h3El).fontSize),
          mediaLeft: mediaRect.left,
          mediaRight: mediaRect.right,
          mediaWidth: mediaRect.width,
          topToResult: resultRect.bottom - mediaRect.top,
        };
      });
      expect(p.h3Size).toBeGreaterThan(base.h2);
      expect(p.mediaLeft).toBeLessThanOrEqual(1);
      expect(p.mediaRight).toBeGreaterThanOrEqual(389);
      expect(p.mediaWidth).toBeGreaterThanOrEqual(388);
      expect(p.topToResult).toBeLessThanOrEqual(844);
    }
  });
});

for (const size of [
  { width: 768, height: 1024, label: 'tablet' },
  { width: 844, height: 390, label: 'phone landscape' },
]) {
  test(`no horizontal overflow on home at ${size.label}`, async ({ page }) => {
    await page.setViewportSize({ width: size.width, height: size.height });
    for (const path of ['/en/', '/it/']) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(size.width);
    }
  });
}

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('lead project image stays at scale 1', async ({ page }) => {
    await page.goto('/en/');
    const lead = page.locator('#work .project:first-child .media');
    expect(await lead.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a)).toBe(1);
  });
});
