import { expect, test } from './fixtures';

test('menu links scramble their letters on hover, but keep their real name', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the menu is hidden on phones');
  await page.goto('/en/');
  await expect(page.locator('app-pixel-cursor')).toHaveAttribute('data-motion', 'ready');
  const link = page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Experience' });
  // record every text the link shows instead of sampling it: on a slow WebKit the scramble ended between two polls (#213)
  await link.evaluate((el) => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() => seen.push(el.textContent)).observe(el, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  await link.hover();
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as unknown as { seen: string[] }).seen.some((text) => text !== 'Experience'),
      ),
    )
    .toBe(true);
  await expect(link).toHaveAccessibleName('Experience');
  await expect(link).toHaveText('Experience');
});

test('a scrambling menu link never wraps onto two lines', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the menu is hidden on phones');
  await page.goto('/it/');
  await expect(page.locator('app-pixel-cursor')).toHaveAttribute('data-motion', 'ready');
  const link = page.getByRole('navigation').getByRole('link', { name: 'Esperienza' });
  const height = (await link.boundingBox())?.height ?? 0;
  // force wide letters: every scramble frame draws "m"
  await page.evaluate(() => {
    Math.random = () => 12 / 26;
  });
  let tallest = 0;
  for (let i = 0; i < 3; i++) {
    await link.hover();
    for (let f = 0; f < 8; f++) {
      tallest = Math.max(tallest, (await link.boundingBox())?.height ?? 0);
      await page.waitForTimeout(25);
    }
    await page.mouse.move(5, 300);
    await page.waitForTimeout(450);
  }
  expect(tallest).toBeLessThanOrEqual(height + 1);
});

// A click pressed and released while the letters shuffle still follows the link. Replacing the link's text node
// between mousedown and mouseup left WebKit without a target for the click, so a quick click did nothing (Safari).
test('a menu link clicked while its letters shuffle still navigates', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the menu is hidden on phones');
  await page.goto('/en/work/apexflow');
  await expect(page.locator('app-pixel-cursor')).toHaveAttribute('data-motion', 'ready');
  const link = page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Experience' });
  const box = await link.boundingBox();
  if (!box) throw new Error('no menu link');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  // more than one shuffle step (45 ms) between press and release
  await page.waitForTimeout(100);
  await page.mouse.up();
  await expect(page).toHaveURL(/\/en\/#experience$/);
});

// A page change is a view transition, a still picture of the page: a shuffle caught half way froze in it and started
// again once the page arrived (issue #572). The click settles the link, and it stays still while the pointer rests.
test('a clicked menu link shows its real name and does not shuffle again on the new page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the menu is hidden on phones');
  await page.goto('/en/');
  await expect(page.locator('app-pixel-cursor')).toHaveAttribute('data-motion', 'ready');
  const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog' });
  await link.hover();
  await link.evaluate((el) => {
    el.addEventListener('click', () => {
      const seen: string[] = [el.textContent];
      Object.assign(window, { seen });
      new MutationObserver(() => seen.push(el.textContent)).observe(el, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    });
  });
  await link.click();
  await expect(page).toHaveURL(/\/en\/blog/);
  await page.waitForTimeout(800);
  const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
  expect(seen.every((text) => text === 'Blog')).toBe(true);
});

// The pointer usually leaves the link while the transition runs, when its leaving is ignored, and no later
// pointerleave came: the clicked link kept its underline on the new page (issue #574).
test('a clicked menu link loses its underline once the pointer moves away on the new page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the menu is hidden on phones');
  await page.goto('/en/');
  await expect(page.locator('app-pixel-cursor')).toHaveAttribute('data-motion', 'ready');
  const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog' });
  await link.click();
  await page.mouse.move(400, 500);
  await expect(page).toHaveURL(/\/en\/blog/);
  await page.waitForFunction(() => !document.activeViewTransition);
  await page.mouse.move(420, 520);
  await expect(link).not.toHaveAttribute('data-settled');
});

test('a menu link reached by keyboard shows its real word at once', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the menu is hidden on phones');
  await page.goto('/en/');
  await expect(page.locator('app-pixel-cursor')).toHaveAttribute('data-motion', 'ready');
  const link = page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Experience' });
  await link.evaluate((el) => {
    const seen: string[] = [];
    Object.assign(window, { seen });
    new MutationObserver(() => seen.push(el.textContent)).observe(el, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  await link.focus();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([]);
  await expect(link).toHaveText('Experience');
});
