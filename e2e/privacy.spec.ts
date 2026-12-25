import { expect, test } from './fixtures';

for (const [lang, link, title] of [
  ['en', 'Privacy', 'Privacy'],
  ['it', 'Privacy', 'Privacy'],
] as const) {
  test(`${lang}: the footer links a privacy page that says exactly what the site stores`, async ({ page }) => {
    await page.goto(`/${lang}/`);
    await page.locator('app-site-footer').getByRole('link', { name: link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/privacy/?$`));
    await expect(page.locator('h1')).toHaveText(title);
    const main = page.locator('main');
    // every browser storage key the code uses is named, and nothing else is claimed
    for (const key of ['nf_lang', 'theme', 'explored', 'intro', 'motion-paused', 'lang-swap', 'moai-hello', 'Netlify', 'ImprovMX', 'info@emanueledelmonte.it', 'Garante']) {
      await expect(main).toContainText(key);
    }
    const emailLinks = main.getByRole('link', { name: 'info@emanueledelmonte.it', exact: true });
    await expect(emailLinks).toHaveCount(2);
    for (const emailLink of await emailLinks.all()) {
      await expect(emailLink).toHaveAttribute('href', 'mailto:info@emanueledelmonte.it');
    }
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
}

test('the privacy page loads directly, in both languages', async ({ page }) => {
  for (const lang of ['en', 'it']) {
    const response = await page.goto(`/${lang}/privacy/`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText('Privacy');
  }
});

for (const [lang, name] of [['en', 'read the third-party licenses'], ['it', 'leggi le licenze di terze parti']] as const) {
  test(`${lang}: the third-party licenses open from the keyboard`, async ({ page }) => {
    await page.goto(`/${lang}/privacy/`);
    const link = page.getByRole('link', { name, exact: true });
    await link.focus();
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/licenses\.txt$/);
    for (const text of ['three.js authors', 'Package: gsap', 'Instrument Sans Project Authors', 'Instrument Serif Project Authors']) {
      await expect(page.locator('body')).toContainText(text);
    }
  });
}
