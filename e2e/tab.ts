import type { Page } from '@playwright/test';

const MAX_FRAMES = 60;

export async function pressTab(page: Page): Promise<boolean | null> {
  const webkitOnMac = process.platform === 'darwin' && page.context().browser()?.browserType().name() === 'webkit';
  await page.keyboard.press(webkitOnMac ? 'Alt+Tab' : 'Tab');
  return page.evaluate(async (maxFrames) => {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement) || el === document.body) return null;
    const onScreen = () => {
      const rect = el.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
    };
    for (let frame = 0; frame < maxFrames && !onScreen(); frame++) await new Promise(requestAnimationFrame);
    return onScreen();
  }, MAX_FRAMES);
}
