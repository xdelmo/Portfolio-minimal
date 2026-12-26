import { expect, test } from './fixtures';
import { pressTab } from './tab';

// WCAG 1.4.12: text must survive these spacings without being cut off
const TEXT_SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';

// at 320 px, the width WCAG 1.4.10 asks content to reflow to (the 404's menu left the page there, issue #155)
for (const path of ['/en/', '/en/work', '/it/work/apexflow', '/en/privacy', '/en/404', '/en/blog/server-side-tables']) {
  test(`${path} survives WCAG text spacing without clipping`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    await page.addStyleTag({ content: TEXT_SPACING });
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main p, main a, main li, header a, header button, footer a')]
        .filter((el) => {
          const style = getComputedStyle(el);
          const hides = [style.overflowX, style.overflowY].some((o) => o === 'hidden' || o === 'clip');
          return hides && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
        })
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(clipped).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('keyboard focus is always visible and on screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no Tab key on touch screens');
  await page.goto('/en/');
  await expect(page.locator('app-home [data-motion]')).toHaveAttribute('data-motion', 'ready');
  const stops = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const onScreen = await pressTab(page);
    if (onScreen === null && stops.size > 0) break;
    if (onScreen === null) continue;
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const style = getComputedStyle(el);
      return {
        name: `${el.tagName} ${el.textContent.trim().slice(0, 30)}`,
        ring: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
      };
    });
    stops.add(info.name);
    expect(info.ring, `${info.name} shows a focus ring`).toBe(true);
    expect(onScreen, `${info.name} is on screen`).toBe(true);
  }
  expect(stops.size).toBeGreaterThan(20);
});
