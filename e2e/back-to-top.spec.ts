import { expect, test, type Page } from './fixtures';

const scrollBackUp = async (page: Page): Promise<void> => {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        window.scrollTo(0, innerHeight * 4);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            window.scrollTo(0, innerHeight * 3);
            resolve();
          }),
        );
      }),
  );
};

test('on phones a back-to-top button shows while scrolling back up past a screen and a half, and goes back up', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'phones');
  await page.goto('/en/');
  const button = page.getByRole('button', { name: 'Back to top' });
  await expect(button).toHaveCount(0);
  await scrollBackUp(page);
  await expect(button).toBeVisible();
  await button.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page.locator('main')).toBeFocused();
  await expect(button).toHaveCount(0);
});

// issue #683: a 10" tablet held upright has the phone header, so it gets the corner button too
test('on a tablet held upright the back-to-top button shows in the corner', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'desktop projects set the size');
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto('/en/');
  await scrollBackUp(page);
  await expect(page.getByRole('button', { name: 'Back to top' })).toBeVisible();
});

test('on phones the back-to-top button stays away while reading down the page', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'phones');
  await page.goto('/en/');
  await page.evaluate(() => {
    window.scrollTo(0, innerHeight * 3);
  });
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  await expect(page.locator('app-back-to-top button')).toHaveCount(0);
});

test('on desktop there is no back-to-top button in the corner', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop');
  await page.goto('/en/');
  await scrollBackUp(page);
  await expect(page.locator('app-back-to-top button')).toBeHidden();
});

// issue #197, #460: it steps in and out instead of popping. Checked by the animations the button runs on its way in and out,
// not by timing it: WebKit's frames in CI are too slow for a time window
const animatesIn = async (page: Page): Promise<boolean> => {
  return page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const host = document.querySelector('app-back-to-top');
        let animated = false;
        const watch = new MutationObserver(() => {
          const button = host?.querySelector('button');
          if (button?.classList.contains('is-entering') && button.getAnimations().length > 0) {
            animated = true;
            watch.disconnect();
            resolve(true);
          }
        });
        if (host) watch.observe(host, { childList: true, subtree: true, attributes: true });
        window.scrollTo(0, innerHeight * 4);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            window.scrollTo(0, innerHeight * 3);
          }),
        );
        setTimeout(() => {
          watch.disconnect();
          resolve(animated);
        }, 3000);
      }),
  );
};

const animatesOut = async (page: Page): Promise<boolean> => {
  await scrollBackUp(page);
  await expect(page.locator('app-back-to-top button:not(.is-entering):not(.is-leaving)')).toHaveCount(1);
  await expect(page.locator('app-back-to-top button')).toHaveCount(1);
  return page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const host = document.querySelector('app-back-to-top');
        let animated = false;
        const watch = new MutationObserver(() => {
          const button = host?.querySelector('button');
          if (button?.classList.contains('is-leaving') && button.getAnimations().length > 0)
            animated = true;
          if (!button) {
            watch.disconnect();
            resolve(animated);
          }
        });
        if (host) watch.observe(host, { childList: true, subtree: true, attributes: true });
        window.scrollTo(0, 0);
      }),
  );
};

test('on phones the button rises in, and sinks out before it goes', { tag: '@quarantine' }, async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phones');
  await page.goto('/en/');
  expect(await animatesIn(page)).toBe(true);
  expect(await animatesOut(page)).toBe(true);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('on phones the button simply goes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones');
    await page.goto('/en/');
    expect(await animatesOut(page)).toBe(false);
  });
});

// issue #326: at the foot of the page the footer has its own link, and the button would cover the footer's links
test('on phones the button steps aside while the footer shows', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phones');
  await page.goto('/en/');
  const button = page.getByRole('button', { name: 'Back to top' });
  await scrollBackUp(page);
  await expect(button).toBeVisible();
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect(button).toHaveCount(0);
});

test('on phones a small scroll up at the footer never shows the button', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phones');
  await page.goto('/en/');
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect(page.locator('app-site-footer')).toBeInViewport();
  const shown = await page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const host = document.querySelector('app-back-to-top');
        const watch = new MutationObserver(() => {
          if (host?.querySelector('button')) resolve(true);
        });
        if (host) watch.observe(host, { childList: true, subtree: true });
        window.scrollBy(0, -40);
        setTimeout(() => {
          watch.disconnect();
          resolve(false);
        }, 1000);
      }),
  );
  expect(shown).toBe(false);
});
