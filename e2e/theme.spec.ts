import { expect, test } from './fixtures';
import { press } from './site';

test('follows the system theme on first visit, before the app boots', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'dark', motionReady: false });

  test('the browser bar follows a dark system', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('meta[name="theme-color"][media="(prefers-color-scheme: dark)"]')).toHaveAttribute('content', '#121212');
  });
});

test('with JavaScript one theme-color follows the theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('meta[name="theme-color"]')).toHaveCount(1);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#121212');
});

// issue #678: the prerendered toggle showed the moon until hydration, then swapped to the sun
test.describe('before hydration', () => {
  // the app never boots here, so no motion effect will start
  test.use({ motionReady: false });

  test('in the dark theme the toggle shows the sun before the app boots', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on phones the controls are in the menu panel (menu.spec)');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.route('**/*.js', (route) => route.abort());
    await page.goto('/en/', { waitUntil: 'domcontentloaded' });
    const toggle = page.locator('.theme-toggle').first();
    await expect(toggle.locator('.sun')).toBeVisible();
    await expect(toggle.locator('.moon')).toBeHidden();
  });
});

test.describe('without JavaScript in a dark system theme', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'dark' });

  test('the toggle shows the sun', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on phones the controls are in the menu panel (menu.spec)');
    await page.goto('/en/');
    const toggle = page.locator('.theme-toggle').first();
    await expect(toggle.locator('.sun')).toBeVisible();
    await expect(toggle.locator('.moon')).toBeHidden();
  });
});

test('the toggle switches theme and the choice survives a reload',async ({ page, isMobile }) => {
  test.skip(isMobile, 'on phones the controls are in the menu panel (menu.spec)');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
});

test('the toggle label is translated', async ({ page, isMobile }) => {
  test.skip(isMobile, 'on phones the controls are in the menu panel (menu.spec)');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/it/');
  await expect(page.getByRole('button', { name: 'Passa al tema scuro' })).toBeVisible();
});

// counts the view transitions the page starts, so a test can tell the reveal ran
const countTransitions = () => {
  const w = window as unknown as { transitions: number };
  w.transitions = 0;
  const original = document.startViewTransition.bind(document);
  document.startViewTransition = (update) => {
    w.transitions++;
    return original(update);
  };
};

test('switching theme sweeps a reveal across the whole viewport', async ({ page, isMobile }) => {
  test.skip(isMobile, 'on phones the controls are in the menu panel (menu.spec)');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/en/');
  test.skip(!(await page.evaluate(() => 'startViewTransition' in document)), 'no View Transitions in this browser');
  await page.evaluate(countTransitions);
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => (window as unknown as { transitions: number }).transitions)).toBe(1);
});

// issue #116: from light to dark the light page closes into the toggle; from dark to light the light one grows from it
for (const [from, to, expected] of [
  ['light', 'dark', '::view-transition-old(root) reverse'],
  ['dark', 'light', '::view-transition-new(root) normal'],
] as const) {
  test(`from ${from} to ${to} the reveal runs on ${expected}`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'on phones the controls are in the menu panel (menu.spec)');
    await page.emulateMedia({ colorScheme: from });
    await page.goto('/en/');
    test.skip(!(await page.evaluate(() => 'startViewTransition' in document)), 'no View Transitions in this browser');
    await page.evaluate(() => {
      const w = window as unknown as { reveals?: string[] };
      const original = document.startViewTransition.bind(document);
      document.startViewTransition = (update) => {
        const transition = original(update);
        void transition.ready.then(() => {
          w.reveals = document
            .getAnimations()
            .filter((a): a is CSSAnimation => a instanceof CSSAnimation && a.animationName === 'theme-reveal')
            .map((a) => `${(a.effect as KeyframeEffect).pseudoElement ?? ''} ${a.effect?.getTiming().direction ?? ''}`);
        });
        return transition;
      };
    });
    await page.getByRole('button', { name: `Switch to ${to} theme` }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { reveals?: string[] }).reveals)).toEqual([expected]);
  });
}

test('with reduced motion the theme switches at once, without the reveal', async ({ page, isMobile }) => {
  test.skip(isMobile, 'on phones the controls are in the menu panel (menu.spec)');
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/en/');
  test.skip(!(await page.evaluate(() => 'startViewTransition' in document)), 'no View Transitions in this browser');
  await page.evaluate(countTransitions);
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => (window as unknown as { transitions: number }).transitions)).toBe(0);
});

// issue #134: the browser bar (theme-color) is the page background, from the first paint and after every switch
test('the browser bar takes the page background in both themes', async ({ page }) => {
  const bar = () => page.evaluate(() => document.querySelector('meta[name="theme-color"]')?.getAttribute('content'));
  const bg = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/en/', { waitUntil: 'domcontentloaded' });
  expect(await bar()).toBe('#121212');
  await page.goto('/en/');
  expect(await bar()).toBe(await bg());
  await press(page, 'Switch to light theme');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(bar).toBe(await bg());
  expect(await bar()).toBe('#dedede');
});
