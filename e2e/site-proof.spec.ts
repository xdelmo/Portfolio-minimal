import { expect, test, type Page } from './fixtures';

const ahead = (page: Page) => page.locator('#proof .gate.is-ahead');
const scrollCourse = (page: Page, edge: 'top' | 'bottom', at: number) =>
  page.locator('#proof .course').evaluate((el, [side, line]) => {
    window.scrollTo({ top: el.getBoundingClientRect()[side] + scrollY - innerHeight * line, behavior: 'instant' });
  }, [edge, at] as const);

test.describe('how this site is built', () => {
  test('the gates open one after the other as the change comes down', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('app-home [data-motion]')).toHaveAttribute('data-motion', 'ready');
    await expect(ahead(page)).toHaveCount(3);
    await expect.poll(async () => { await scrollCourse(page, 'top', 0.7); return ahead(page).count(); }).toBe(3);
    await expect.poll(async () => { await scrollCourse(page, 'bottom', 0.5); return ahead(page).count(); }).toBe(0);
    await expect.poll(async () => { await scrollCourse(page, 'top', 0.7); return ahead(page).count(); }).toBe(3);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('every gate is open and the change rests beside the article link', async ({ page }) => {
      await page.goto('/en/');
      await expect(ahead(page)).toHaveCount(0);
      const middle = (selector: string) => page.locator(selector).evaluate((el) => { const box = el.getBoundingClientRect(); return box.top + box.height / 2; });
      expect(Math.abs((await middle('#proof .change')) - (await middle('#proof .course a')))).toBeLessThanOrEqual(2);
    });
  });
});
