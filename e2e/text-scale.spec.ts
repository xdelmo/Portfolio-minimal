import { expect, test } from './fixtures';

test.use({
  reducedMotion: 'reduce',
  launchOptions: { firefoxUserPrefs: { 'font.size.variable.x-western': 32 } },
});

const pages = ['/en/', '/it/', '/en/work/', '/en/blog/', '/en/blog/inside-angular-portfolio', '/en/work/apexflow', '/en/work/wedding-3d-invite'];

for (const width of [360, 1280]) {
  test(`text at 200% stays inside a ${String(width)}px viewport`, async ({ page, browserName }) => {
    test.skip(browserName !== 'firefox', 'the default font size is a Firefox preference');
    await page.setViewportSize({ width, height: 800 });
    for (const path of pages) {
      await page.goto(path);
      expect(await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))).toBe(32);
      const outside = await page.evaluate(() =>
        Array.from(document.querySelectorAll('body *'))
          .filter((el) => el.children.length === 0 && !el.closest('[aria-hidden="true"], canvas, svg, pre, .touch-line'))
          .filter((el) => {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || (r.right <= innerWidth + 1 && r.left >= -1)) return false;
            for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
              const box = p.getBoundingClientRect();
              if (getComputedStyle(p).overflowX !== 'visible' && box.right <= innerWidth + 1 && box.left >= -1) return false;
            }
            return true;
          })
          .map((el) => `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 30)}"`),
      );
      expect(outside, path).toEqual([]);
    }
  });
}
