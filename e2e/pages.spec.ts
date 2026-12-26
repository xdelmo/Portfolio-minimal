import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from './fixtures';
import { CASE_STUDIES, PROJECTS, press } from './site';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const PAGES = [
  '/en/',
  '/it/',
  '/en/work',
  '/it/work',
  ...CASE_STUDIES,
  '/en/404',
  '/it/404',
  '/en/privacy/',
  '/it/privacy/',
  '/en/blog',
  '/it/blog/signals-in-production',
];

for (const path of PAGES) {
  test(
    `${path} loads without errors, meets WCAG 2.2 AA in light and dark themes, and scrolls to the footer`,
    async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      const light = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(light.violations).toEqual([]);
      await page.emulateMedia({ colorScheme: 'dark' });
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.evaluate(async () => {
        await Promise.all(
          document
            .getAnimations()
            .filter((a) => a instanceof CSSTransition)
            .map((a) => a.finished.catch(() => undefined)),
        );
        await new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            resolve();
          });
        });
      });
      const dark = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      expect(dark.violations).toEqual([]);
      await page.locator('footer').scrollIntoViewIfNeeded();
      await expect(page.locator('footer')).toBeInViewport();
      expect(errors).toEqual([]);
    },
  );
}

test('pages declare the right language', async ({ page }) => {
  await page.goto('/it/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('search results get a title that names the skill, in the page language', async ({ page }) => {
  await page.goto('/en/');
  await expect(page).toHaveTitle('Emanuele Del Monte — Angular Frontend Engineer');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^I build Angular interfaces/,
  );
  await page.goto('/it/');
  await expect(page).toHaveTitle('Emanuele Del Monte — Frontend Engineer Angular');
  await page.goto('/en/work/apexflow');
  await expect(page).toHaveTitle('ApexFlow: Angular, Signals, RxJS — Emanuele Del Monte');
});

test('case study has canonical and hreflang links', async ({ page }) => {
  await page.goto('/it/work/apexflow');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://www.emanueledelmonte.it/it/work/apexflow',
  );
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
    'href',
    'https://www.emanueledelmonte.it/en/work/apexflow',
  );
  await expect(page.locator('link[hreflang="x-default"]')).toHaveCount(1);
});

const WILD = {
  en: {
    title: 'A wild 404 appeared!',
    menu: 'What to do',
    prompt: 'What will you do?',
    hints: ['See the projects.', 'Write to me.', 'Open the player card.', 'Back to the home page.'],
    moves: ['My work', 'Contact', 'Bag: the player card', 'Run: to the home page'],
  },
  it: {
    title: 'È apparso un 404 selvatico!',
    menu: 'Cosa fare',
    prompt: 'Cosa vuoi fare?',
    hints: ['Guarda i progetti.', 'Scrivimi.', 'Apri la scheda giocatore.', 'Torna alla home.'],
    moves: ['Progetti', 'Contatti', 'Zaino: la scheda giocatore', 'Fuggi: alla home'],
  },
};
for (const [locale, { title, menu: label, moves, hints, prompt }] of Object.entries(WILD)) {
  test(`the ${locale} 404 is a wild encounter with a battle menu`, async ({ page, request }) => {
    // the local server answers 404 for any unknown URL; the per-locale page Netlify serves is checked by verify:deploy
    expect((await request.get(`/${locale}/nope`)).status()).toBe(404);
    await page.goto(`/${locale}/404`);
    await expect(page.locator('h1')).toHaveText(title);
    const nav = page.getByRole('navigation', { name: label });
    const menu = nav.locator('.move');
    for (const [i, name] of moves.entries()) await expect(menu.nth(i)).toHaveAccessibleName(name);
    // two by two, as in the game: right and left in a row, down and up between rows, wrapping round
    await menu.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(menu.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menu.nth(3)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menu.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(menu.first()).toBeFocused();
    // the dialog box keeps its explanation and says what the move under the cursor does, then asks again when you leave the menu
    const line = page.locator('.says');
    await menu.first().blur();
    await expect(line).toHaveText(prompt);
    await expect(page.locator('.text p').first()).toBeVisible();
    for (const [i, hint] of hints.entries()) {
      await menu.nth(i).focus();
      await expect(line).toHaveText(hint);
    }
    await menu.nth(3).blur();
    await expect(line).toHaveText(prompt);
    // the bag opens the player card of the Press start easter egg
    await menu.nth(2).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await menu.nth(3).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/$`));
  });
}

const hasWebGL = (page: Page) =>
  page.evaluate(() =>
    Boolean(
      document.createElement('canvas').getContext('webgl2') ??
      document.createElement('canvas').getContext('webgl'),
    ),
  );

const infiniteFoeAnimations = (page: Page) =>
  page.locator('.foe').evaluate((el) =>
    el
      .getAnimations()
      .filter((a) => a.effect?.getComputedTiming().iterations === Infinity)
      .map((a) => (a as CSSAnimation).animationName),
  );

async function countNutellaDraws(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { nutellaDraws: number };
    w.nutellaDraws = 0;
    const gl = WebGL2RenderingContext.prototype;
    const clear = Object.getOwnPropertyDescriptor(gl, 'clear')?.value as (
      this: WebGL2RenderingContext,
      mask: number,
    ) => void;
    gl.clear = function (mask: number) {
      if (this.canvas instanceof HTMLCanvasElement && this.canvas.closest('app-nutella-scene'))
        w.nutellaDraws++;
      clear.call(this, mask);
    };
  });
}

const nutellaDraws = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as { nutellaDraws: number }).nutellaDraws);

test('Nutella animates without a continuous CSS bob, and the pause button stops her', async ({
  page,
}) => {
  await countNutellaDraws(page);
  await page.goto('/en/404');
  expect(await infiniteFoeAnimations(page)).toEqual([]);
  test.skip(!(await hasWebGL(page)), 'no WebGL in this browser');
  const before = await nutellaDraws(page);
  await expect.poll(() => nutellaDraws(page), { timeout: 15_000 }).toBeGreaterThan(before + 2);
  await press(page, 'Pause animations');
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const atPause = await nutellaDraws(page);
  await page.waitForTimeout(400);
  expect(await nutellaDraws(page)).toBe(atPause);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('the wild 404 stands still', async ({ page }) => {
    await page.goto('/en/404');
    await expect(page.locator('h1')).toBeVisible();
    expect(await infiniteFoeAnimations(page)).toEqual([]);
    await expect(page.locator('app-nutella-scene')).toHaveCount(0);
    await expect(
      page.locator('app-nutella-figure img.still').filter({ visible: true }),
    ).toHaveCount(1);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('content is still there', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('h1')).toContainText('curious by nature');
    await expect(page.getByRole('link', { name: 'ApexFlow', exact: true })).toBeVisible();
  });

  test('Nutella still render is visible on the 404', async ({ page }) => {
    await page.goto('/en/404');
    await expect(
      page.locator('app-nutella-figure img.still').filter({ visible: true }),
    ).toHaveCount(1);
  });
});

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (
      m.type() === 'error' ||
      (m.type() === 'warning' && m.text().includes('Too many active WebGL contexts'))
    )
      errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test.describe('Nutella', () => {
  test('renders the still images from prerender', async ({ page }) => {
    await page.goto('/en/404');
    await expect(page.locator('app-nutella-figure img.still')).toHaveCount(2);
  });

  test('shifts mood with the battle menu and returns to idle', async ({ page }) => {
    await page.goto('/en/404');
    const figure = page.locator('app-nutella-figure');
    await expect(figure).toHaveAttribute('data-mood', 'idle');
    await page.locator('.move', { hasText: 'Run' }).focus();
    await expect(figure).toHaveAttribute('data-mood', 'down');
    await page.locator('.move', { hasText: 'Contact' }).focus();
    await expect(figure).toHaveAttribute('data-mood', 'curious');
    await page.locator('.move', { hasText: 'Contact' }).blur();
    await expect(figure).toHaveAttribute('data-mood', 'idle');
  });

  test('swaps to the 3D scene and barks on click', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/en/404');
    test.skip(!(await hasWebGL(page)), 'no WebGL in this browser');
    const canvas = page.locator('app-nutella-scene canvas');
    await expect(canvas).toBeVisible();
    await expect(page.locator('app-nutella-figure img.still.covered')).toHaveCount(2);
    await canvas.click();
    await expect(page.locator('.says')).toHaveText('Nutella used Bark!');
    await expect(page.locator('.says')).toHaveText('What will you do?');
    expect(errors).toEqual([]);
  });
});

for (const locale of ['en', 'it']) {
  test(`project images load in the ${locale} build`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    const images = page.locator('#work img.shot');
    await expect(images).toHaveCount(PROJECTS.filter((p) => p.image).length);
    // WebP, about a third of the JPEG (issue #353)
    for (const img of await images.all()) await expect(img).toHaveAttribute('src', /\.webp$/);
    // query the live DOM on every attempt: WebKit can replace the elements while hydrating
    await expect
      .poll(() =>
        page.evaluate(() =>
          Math.min(
            ...[...document.querySelectorAll<HTMLImageElement>('#work img.shot')].map((img) => {
              img.scrollIntoView();
              return img.naturalWidth;
            }),
          ),
        ),
      )
      .toBeGreaterThan(0);
  });
}

test('the home page has every section in order', async ({ page }) => {
  await page.goto('/en/');
  const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(['work', 'about', 'experience', 'side-quests', 'stack', 'proof', 'contact']);
});

for (const path of ['/en/', '/it/work/apexflow']) {
  test(`${path} is hydrated, not drawn again in the browser`, async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        (window as unknown as { prerendered: Element | null }).prerendered =
          document.querySelector('main h1');
      });
    });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(
      await page.evaluate(
        () =>
          (window as unknown as { prerendered: Element | null }).prerendered ===
          document.querySelector('main h1'),
      ),
    ).toBe(true);
  });
}

test('each page carries one JSON-LD graph that is replaced when navigating', async ({ page }) => {
  const types = () =>
    page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((els) =>
        els.map((el) =>
          (JSON.parse(el.textContent) as { '@graph': { '@type': string }[] })['@graph']
            .map((n) => n['@type'])
            .join(','),
        ),
      );
  await page.goto('/en/');
  expect(await types()).toEqual(['WebSite,ProfilePage,Person']);
  await page.locator('#work h3 a').first().click();
  await expect(page).toHaveURL(/\/en\/work\//);
  await expect.poll(types).toEqual(['BreadcrumbList,SoftwareSourceCode,Person']);
});

test('every page links a Markdown twin that exists, and llms.txt is published', async ({
  page,
  request,
}) => {
  for (const path of ['/en/', '/it/work/apexflow']) {
    await page.goto(path);
    const href = await page
      .locator('link[rel="alternate"][type="text/markdown"]')
      .getAttribute('href');
    const res = await request.get(new URL(href ?? '').pathname);
    expect(res.ok()).toBe(true);
    expect(await res.text()).toMatch(/^# /);
  }
  const llms = await request.get('/llms.txt');
  expect(await llms.text()).toContain('/it/work/apexflow.md');
});

test('every page links the Atom feed of its language, and the feed lists the posts', async ({
  page,
  request,
}) => {
  await page.goto('/it/');
  const href = await page
    .locator('link[rel="alternate"][type="application/atom+xml"]')
    .getAttribute('href');
  expect(href).toBe('https://www.emanueledelmonte.it/it/feed.xml');
  const feed = await (await request.get('/it/feed.xml')).text();
  expect(feed).toContain('<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="it">');
  expect(feed).toContain('<entry>');
});

test('og:image follows the page and is dropped on the 404', async ({ page, request }) => {
  await page.goto('/it/work/apexflow');
  const og = page.locator('meta[property="og:image"]');
  const src = await og.getAttribute('content');
  expect(src).toContain('/it/og/it-apexflow.png');
  expect((await request.get(new URL(src ?? '').pathname)).ok()).toBe(true);
  await page.locator('a[href$="/it/"], a[href="/"]').first().click();
  await expect(og).toHaveAttribute('content', /\/it\/og\/it-home\.png$/);
  await page.goto('/it/404');
  await expect(og).toHaveCount(0);
});

test('an unknown URL shows the not-found page and keeps the URL', async ({ page }) => {
  await page.goto('/en/');
  await page.evaluate(() => {
    history.pushState({}, '', '/en/nope');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(page.locator('h1')).toHaveText(/not found|doesn.t exist|404/i);
  await expect(page).toHaveURL(/\/en\/nope$/);
  // the previous page's share image and structured data must not survive client-side navigation
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test('a case study ends with the next one, which opens at its top (#91, #644)', async ({
  page,
  isMobile,
}) => {
  await page.goto('/it/work/apexflow');
  const next = page
    .getByRole('navigation', { name: 'Altri progetti' })
    .getByRole('link', { name: /Progetto successivo/ });
  await expect(next.locator('.next-result')).not.toBeEmpty();
  await expect(next.locator('.next-media .next-shot')).toBeAttached();
  await next.scrollIntoViewIfNeeded();
  if (!isMobile && (page.viewportSize()?.width ?? 0) >= 1024) {
    await next.locator('.next-media').hover();
    await expect(page.locator('app-pixel-cursor .pixel-cursor')).toHaveClass(/is-over/);
  }
  await next.click();
  await expect(page).toHaveURL(/\/it\/work\/pokeverba$/);
  await expect(page.locator('h1')).toHaveText('PokèVerba');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('on desktop a case study keeps an index of its sections beside the text, marking the one being read (#96, #643)', async ({
  page,
  isMobile,
}) => {
  await page.goto('/en/work/apexflow');
  const toc = page.getByRole('navigation', { name: 'On this page' });
  const bar = page.locator('app-case-study .reading-progress');
  if (isMobile || (page.viewportSize()?.width ?? 0) < 1024) {
    await expect(toc).toBeHidden();
    await expect(bar).toBeVisible();
    await page.evaluate(() => {
      window.scrollTo(0, Math.round(document.documentElement.scrollHeight * 0.5));
    });
    await expect
      .poll(() =>
        page
          .locator('app-case-study .reading-progress-fill')
          .evaluate((el) => parseFloat(getComputedStyle(el).scale)),
      )
      .toBeGreaterThan(0.1);
    return;
  }
  await expect(bar).toBeHidden();
  await toc.getByRole('link', { name: 'Key decisions' }).click();
  await expect(page).toHaveURL(/#decisions$/);
  await expect(toc.locator('[aria-current="location"]')).toHaveText('Key decisions');
  await expect(toc.locator('a').first()).toHaveClass(/is-passed/);
  await expect
    .poll(() =>
      toc
        .locator('ul')
        .evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--toc') || '0')),
    )
    .toBeGreaterThan(0.5);
  // it stays under the header while the page scrolls past it
  const top = await toc.evaluate((el) => el.getBoundingClientRect().top);
  expect(top).toBeGreaterThan(0);
  expect(top).toBeLessThan(200);
});

// issue #114: a shared link names the site; the 404 says what it is and has no empty description; the sitemap repeats
// each page's x-default
test('pages name the site, the 404 says what it is without empty descriptions, the sitemap has x-default', async ({
  page,
  request,
}) => {
  await page.goto('/en/');
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    'content',
    'Emanuele Del Monte',
  );
  for (const [path, title] of [
    ['/en/404', 'Page not found — Emanuele Del Monte'],
    ['/it/404', 'Pagina non trovata — Emanuele Del Monte'],
  ]) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(
      page.locator('meta[name="description"], meta[property="og:description"]'),
    ).toHaveCount(0);
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain(
    'hreflang="x-default" href="https://www.emanueledelmonte.it/en/work/apexflow"',
  );
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the whole home page meets WCAG 2.2 AA after scrolling through it, ${colorScheme} theme (axe)`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/en/');
    // walk down the page so every scroll animation reaches its final state, then check everything at once
    for (
      let y = 0;
      y < (await page.evaluate(() => document.documentElement.scrollHeight));
      y += 600
    ) {
      await page.evaluate((top) => {
        window.scrollTo(0, top);
      }, y);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1500);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('the Person in the JSON-LD has a photo that is really served', async ({ page, request }) => {
  await page.goto('/it/');
  const graph = await page.locator('script[type="application/ld+json"]').first().textContent();
  const person = (JSON.parse(graph ?? '{}') as { '@graph': { '@type': string; image?: string }[] })[
    '@graph'
  ].find((n) => n['@type'] === 'Person');
  expect(person?.image).toMatch(/\/images\/emanuele\.jpg$/);
  const response = await request.get(new URL(person?.image ?? '').pathname);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/jpeg');
});

for (const lang of ['en', 'it']) {
  test(`${lang}: the favicons are the site's own and are served`, async ({ page, request }) => {
    await page.goto(`/${lang}/`);
    const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
    const hrefs = await icons.evaluateAll((links) => links.map((l) => (l as HTMLLinkElement).href));
    expect(hrefs.map((h) => new URL(h).pathname).sort()).toEqual(
      [`/${lang}/apple-touch-icon.png`, `/${lang}/favicon.ico`, `/${lang}/favicon.svg`].sort(),
    );
    for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
  });
}

// A link to a home section from another page lands on that section. The home's motion effects start right after the
// navigation, and ScrollTrigger's first measure (scroll to the top and back) used to stop the smooth scroll after a
// few pixels, on desktop where the pins make it slow: the visitor stayed on the hero.
for (const [from, name, link] of [
  ['/en/404', 'Contact', (page: Page) => page.locator('.move', { hasText: 'Contact' })],
  [
    '/en/work/apexflow',
    'Experience',
    (page: Page) =>
      page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Experience' }),
  ],
] as const) {
  test(`${from}: ${name} lands on its home section`, async ({ page, isMobile }) => {
    test.skip(isMobile && from !== '/en/404', 'on phones the header links sit in the menu');
    await page.goto(from);
    const target = link(page);
    const id = ((await target.getAttribute('href')) ?? '').split('#')[1];
    await target.click();
    await expect(page).toHaveURL(new RegExp(`/en/#${id}$`));
    // where scrollIntoView puts it: at its scroll-margin (the sticky header plus 16px), or as far as the page goes
    const landed = () =>
      page.locator(`#${id}`).evaluate((s) => {
        const top = s.getBoundingClientRect().top;
        const stop = parseFloat(getComputedStyle(s).scrollMarginTop);
        const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
        return Math.abs(top - stop) <= 2 || (bottom && top > 0 && top < stop + innerHeight);
      });
    await expect.poll(landed).toBe(true);
  });
}

test('/en/404: My work opens the projects page', async ({ page }) => {
  await page.goto('/en/404');
  await page.locator('.move', { hasText: 'My work' }).click();
  await expect(page).toHaveURL(/\/en\/work$/);
  await expect(page.locator('h1')).toHaveText('Work');
});

test('on desktop the header marks the home section on screen', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the header links are in the menu on phones');
  await page.goto('/en/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.locator('[aria-current="location"]')).toHaveCount(0);
  await page.locator('#about').evaluate((el) => {
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
  });
  await expect(nav.locator('[aria-current="location"]')).toHaveText('About');
});
