import { expect, test } from './fixtures';
import { PROJECTS, SIDE_QUESTS } from './site';

test('navigating to /work highlights the nav link and stays active on case studies', async ({ page, isMobile }) => {
  await page.goto('/en/');
  if (isMobile) {
    await page.locator('.site-menu summary').click();
    const link = page.locator('.site-menu nav').getByRole('link', { name: 'Work' });
    await link.click();
    await expect(page).toHaveURL(/\/en\/work$/);
    await expect(page.locator('h1')).toHaveText('Work');
  } else {
    const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' });
    await link.click();
    await expect(page).toHaveURL(/\/en\/work$/);
    await expect(page.locator('h1')).toHaveText('Work');
    await expect(link).toHaveAttribute('aria-current', 'page');
    await page.locator('.cases-grid .project h3 a').first().click();
    await expect(page).toHaveURL(/\/en\/work\/apexflow$/);
    await expect(link).toHaveAttribute('aria-current', 'page');
  }
});

test('home and case study links open /work', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('#work .work-all-link').click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.locator('h1')).toHaveText('Work');
  await page.goto('/en/work/apexflow');
  await page.getByRole('link', { name: 'See all projects' }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.locator('h1')).toHaveText('Work');
});

test('filters toggle sections and counts by keyboard', async ({ page }) => {
  await page.goto('/en/work');
  const filters = page.getByRole('group', { name: 'Filter projects' });
  const allBtn = filters.getByRole('button', { name: /All/ });
  const caseBtn = filters.getByRole('button', { name: /Case studies/ });
  const otherBtn = filters.getByRole('button', { name: /Other/ });

  await expect(allBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('section.cases')).toBeVisible();
  await expect(page.locator('section.archive')).toBeVisible();
  await expect(page.locator('.cases-grid .project')).toHaveCount(PROJECTS.length);
  await expect(page.locator('.archive-row')).toHaveCount(SIDE_QUESTS.length);

  await otherBtn.focus();
  await page.keyboard.press('Enter');
  await expect(otherBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('section.cases')).toBeHidden();
  await expect(page.locator('section.archive')).toBeVisible();

  await caseBtn.focus();
  await page.keyboard.press('Space');
  await expect(caseBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('section.cases')).toBeVisible();
  await expect(page.locator('section.archive')).toBeHidden();

  await allBtn.focus();
  await page.keyboard.press('Enter');
  await expect(allBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('section.cases')).toBeVisible();
  await expect(page.locator('section.archive')).toBeVisible();
});

test('desktop toggles grid and list view by keyboard and updates preview on focus and hover', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/work');
  const gridBtn = page.getByRole('button', { name: 'Grid view' });
  const listBtn = page.getByRole('button', { name: 'List view' });

  await expect(gridBtn).toBeVisible();
  await expect(listBtn).toBeVisible();
  await expect(page.locator('.cases-grid')).toBeVisible();
  await expect(page.locator('.cases-list')).toBeHidden();

  await listBtn.focus();
  await page.keyboard.press('Enter');
  await expect(listBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.cases-grid')).toBeHidden();
  await expect(page.locator('.cases-list')).toBeVisible();

  const rows = page.locator('.index-row');
  await expect(rows).toHaveCount(PROJECTS.length);
  await rows.nth(1).focus();
  await expect(page.locator('.preview-title')).toHaveText(PROJECTS[1].title);
  await rows.nth(2).hover();
  await expect(page.locator('.preview-title')).toHaveText(PROJECTS[2].title);

  await rows.nth(1).click();
  await expect(page).toHaveURL(new RegExp(`/en/work/${PROJECTS[1].slug}$`));
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('hides the layout toggle, avoids overflow, and keeps touch targets accessible', async ({ page }) => {
    await page.goto('/it/work');
    await expect(page.locator('h1')).toHaveText('Progetti');
    await expect(page.locator('.view-toggle')).toBeHidden();
    await expect(page.locator('.cases-grid')).toBeVisible();
    await expect(page.locator('.cases-list')).toBeHidden();
    await expect(page.locator('.archive-row')).toHaveCount(SIDE_QUESTS.length);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    const heights = await page.locator('.filter-btn, .archive-links a').evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().height),
    );
    expect(heights.every((h) => h >= 44)).toBe(true);
  });
});

test('serves canonical, hreflang, CollectionPage JSON-LD, OG image, Markdown twin, and llms entry', async ({ page, request }) => {
  await page.goto('/it/work');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.emanueledelmonte.it/it/work');
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', 'https://www.emanueledelmonte.it/en/work');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://www.emanueledelmonte.it/it/og/it-work.png');
  const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}') as {
    '@graph': { '@type': string }[];
  };
  expect(graph['@graph'].some((n) => n['@type'] === 'CollectionPage')).toBe(true);

  const md = await request.get('/it/work.md');
  expect(md.status()).toBe(200);
  expect(await md.text()).toContain('# Progetti — Emanuele Del Monte');
  const enMd = await request.get('/en/work.md');
  expect(enMd.status()).toBe(200);
  expect(await enMd.text()).toContain('# Work — Emanuele Del Monte');
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain('https://www.emanueledelmonte.it/en/work.md');
  expect(llms).toContain('https://www.emanueledelmonte.it/it/work.md');
  expect((await request.get('/it/og/it-work.png')).status()).toBe(200);
  expect((await request.get('/en/og/en-work.png')).status()).toBe(200);
});

test('under forced colours active filter and layout buttons keep Highlight contrast', async ({ page, browserName, isMobile }) => {
  test.skip(browserName === 'webkit', 'WebKit has no forced-color-adjust property to read back');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/en/work');
  const filterAdjust = await page.locator('.filter-btn[aria-pressed="true"]').evaluate((el) => getComputedStyle(el).forcedColorAdjust);
  expect(filterAdjust).toBe('none');
  if (!isMobile) {
    const viewAdjust = await page.locator('.view-btn[aria-pressed="true"]').evaluate((el) => getComputedStyle(el).forcedColorAdjust);
    expect(viewAdjust).toBe('none');
  }
});
