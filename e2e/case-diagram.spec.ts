import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

for (const path of ['/en/work/apexflow', '/it/work/pokeverba']) {
  test(`${path}: architecture diagram defaults to built mode and switches interactively (#645)`, async ({ page }) => {
    await page.goto(path);
    const group = page.locator('app-case-diagram .diagram > .diagram-modes');
    const buttons = group.locator('button');
    await expect(buttons).toHaveCount(2);
    await expect(buttons.nth(0)).toHaveAttribute('aria-pressed', 'false');
    await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true');
    const initialCaption = await page.locator('app-case-diagram .diagram-caption').textContent();

    await buttons.nth(0).click();
    await expect(buttons.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('app-case-diagram .diagram-caption')).not.toHaveText(initialCaption ?? '');
    await expect(page.locator('app-case-diagram .diagram-steps li')).toHaveCount(3);
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`case study architecture diagram meets WCAG 2.2 AA in ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/en/work/apexflow');
    await page.locator('app-case-diagram .diagram-modes').first().evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    const results = await new AxeBuilder({ page }).include('app-case-diagram').withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('with reduced motion the architecture diagram buttons keep 0s transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/work/apexflow');
  await expect(page.locator('app-case-diagram .diagram-btn').first()).toHaveCSS('transition-duration', '0s');
});

test('ApexFlow counts the rows each design sends, by keyboard too', async ({ page }) => {
  await page.goto('/en/work/apexflow');
  const diagram = page.locator('app-case-diagram');
  const rows = diagram.getByRole('status');
  await expect(rows.locator('strong')).toHaveText('10');
  await expect(rows).toContainText('10,000 rows in the table');
  await diagram.getByRole('button', { name: 'All rows in the browser' }).press('Enter');
  await expect(rows.locator('strong')).toHaveText('10,000');
  await diagram.getByRole('group', { name: 'Rows in the table' }).getByRole('button', { name: '1,000', exact: true }).press('Enter');
  await expect(rows.locator('strong')).toHaveText('1,000');
  await diagram.getByRole('button', { name: 'Server-side with Signals' }).press('Enter');
  await expect(rows.locator('strong')).toHaveText('10');
});

test('the drawing stays on screen and lights the step being read', async ({ page }) => {
  await page.goto('/en/work/apexflow');
  const steps = page.locator('app-case-diagram .diagram-steps li');
  const frames = page.locator('app-case-diagram .svg-frame');
  for (const i of [0, 1, 2]) {
    await steps.nth(i).evaluate((el) => {
      const box = el.getBoundingClientRect();
      scrollBy({ top: box.top + box.height / 2 - innerHeight / 2, behavior: 'instant' });
    });
    await expect(frames.nth(i)).toHaveClass(/is-reading/);
    await expect(page.locator('app-case-diagram .svg-frame.is-reading')).toHaveCount(1);
    await expect(page.locator('app-case-diagram .diagram-svg')).toBeInViewport({ ratio: 1 });
    const covered = await steps.nth(i).evaluate((el) => {
      const stage = document.querySelector('.diagram-stage');
      return (stage?.getBoundingClientRect().bottom ?? 0) - (el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2);
    });
    expect(covered).toBeLessThanOrEqual(0);
  }
});
