import { expect, test } from './fixtures';

// WCAG 1.4.12: text must survive these spacings without being cut off
const TEXT_SPACING = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';

// at 320 px, the width WCAG 1.4.10 asks content to reflow to (the 404's menu left the page there, issue #155)
for (const path of ['/en/', '/it/work/apexflow', '/en/privacy', '/en/404', '/en/blog/server-side-tables']) {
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

const MAX_FRAMES = 60;

test('keyboard focus is always visible and on screen', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile, 'no Tab key on touch screens');
  const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await page.goto('/en/');
  await expect(page.locator('app-home [data-motion]')).toHaveAttribute('data-motion', 'ready');
  const stops = new Set<string>();
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press(tab);
    const info = await page.evaluate(async (maxFrames) => {
      const el = document.activeElement;
      if (!(el instanceof HTMLElement) || el === document.body) return null;
      const style = getComputedStyle(el);
      const onScreen = () => {
        const rect = el.getBoundingClientRect();
        return rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
      };
      const ring = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
      for (let frame = 0; frame < maxFrames && !onScreen(); frame++) await new Promise(requestAnimationFrame);
      return { name: `${el.tagName} ${el.textContent.trim().slice(0, 30)}`, ring, onScreen: onScreen() };
    }, MAX_FRAMES);
    if (!info) continue;
    stops.add(info.name);
    expect(info.ring, `${info.name} shows a focus ring`).toBe(true);
    expect(info.onScreen, `${info.name} is on screen within ${String(MAX_FRAMES)} frames`).toBe(true);
  }
  expect(stops.size).toBeGreaterThan(20);
});
