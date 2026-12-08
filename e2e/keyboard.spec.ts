import { expect, test } from './fixtures';
import { CASE_STUDIES } from './site';

// axe checks names and contrast, not whether a page works from the keyboard. Screen readers and agentic
// browsers act on the same focus order and accessibility tree (issue #691).
const PAGES = ['/en/', '/it/', CASE_STUDIES[0], '/en/blog', '/it/blog/signals-in-production', '/en/privacy', '/en/404'];
const MAX_TABS = 80;

for (const path of PAGES) {
  test(`${path}: every Tab stop is visible, outlined and named, and Tab reaches the footer`, async ({ page }) => {
    await page.goto(path);
    let reachedFooter = false;
    for (let i = 0; i < MAX_TABS && !reachedFooter; i++) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const name = (el.getAttribute('aria-label') ?? el.getAttribute('title') ?? el.innerText).trim();
        return {
          what: el.outerHTML.slice(0, 120),
          named: name.length > 0 || el.hasAttribute('aria-labelledby'),
          outlined: s.outlineStyle !== 'none' || s.boxShadow !== 'none',
          visible: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight,
          inFooter: !!el.closest('footer'),
        };
      });
      if (!stop) continue;
      expect.soft(stop.named, `no name: ${stop.what}`).toBe(true);
      expect.soft(stop.outlined, `no focus ring: ${stop.what}`).toBe(true);
      // the browser may still be scrolling the focused element in (smooth scroll in Firefox and WebKit)
      if (!stop.visible) {
        await expect
          .poll(() => page.evaluate(() => { const r = document.activeElement?.getBoundingClientRect(); return !!r && r.bottom > 0 && r.top < innerHeight; }), { message: `focused off screen: ${stop.what}`, timeout: 1500 })
          .toBe(true);
      }
      reachedFooter = stop.inFooter;
    }
    expect(reachedFooter, `footer not reached in ${String(MAX_TABS)} Tabs`).toBe(true);
  });
}

test('the skip link is the first Tab stop and moves focus to the main content', async ({ page }) => {
  await page.goto('/en/');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveClass(/skip-link/);
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});
