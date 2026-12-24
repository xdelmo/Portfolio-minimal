import { expect, test } from './fixtures';
import { CLOUD_CELL } from '../src/app/pixel-field/field';

test.describe('intro', () => {
  test.use({ intro: true });
  // every test here is about the intro's own seconds: waiting for the motion effects took WebKit past its 3.6 s bound,
  // so a test read the lift, or the empty page after it, instead of the intro (#213)
  test.use({ motionReady: false });

  test('covers the first view, then lifts away by itself', async ({ page }) => {
    await page.goto('/en/');
    const intro = page.locator('.site-intro');
    await expect(intro).toBeVisible();
    await expect(intro).toHaveAttribute('aria-hidden', 'true');
    // at the latest the CSS lift ends 3.6s after the first render, which a slow machine pushes back
    await expect(intro).toBeHidden({ timeout: 6000 });
  });

  test('centres the pixel row under the name', async ({ page }) => {
    await page.goto('/en/');
    // the global measure on <p> once left the row narrower than the name, off the centre (issue #234)
    const offset = await page.evaluate(() => {
      const px = [...document.querySelectorAll('.site-intro .px')].map((el) => el.getBoundingClientRect());
      return (px[0].left + px[px.length - 1].right) / 2 - innerWidth / 2;
    });
    expect(Math.abs(offset)).toBeLessThan(1);
  });

  test('draws its squares at the hero cloud cell size', async ({ page }) => {
    await page.goto('/en/');
    // they were 8px while the cloud and the seams are 16px cells, so the intro looked smaller than the site (issue #677)
    const sizes = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.site-intro .px')].map((el) => [el.offsetWidth, el.offsetHeight]),
    );
    expect(sizes.flat().every((size) => size === CLOUD_CELL)).toBe(true);
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`hides the page completely in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
      await page.goto('/en/');
      const background = await page.locator('.site-intro').evaluate((el) => getComputedStyle(el).backgroundColor);
      // rgb() is opaque; rgba() or "rgb(... / a)" would let the page show through
      expect(background).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
    });
  }

  test('never blocks a click', async ({ page, isMobile }) => {
    await page.goto('/en/');
    if (isMobile) {
      await page.locator('.site-menu summary').click();
      await page.locator('.site-menu a[href$="#work"]').click();
    } else {
      await page.locator('app-site-header .site-header > nav a[href$="#work"]').click();
    }
    await expect(page).toHaveURL(/#work$/);
  });

  // the line masks were as tall as a line: they cut the descenders until the split reverted (issue #586)
  test('the hero headline masks leave room below for the descenders', async ({ page }) => {
    await page.goto('/en/');
    // read the first mask in the same frame it is seen: the split reverts once the entrance ends
    const mask = await page.waitForFunction(() => {
      const div = document.querySelector('.hero h1 > div');
      return div && { overflow: getComputedStyle(div).overflowY, clip: getComputedStyle(div).clipPath };
    });
    const { overflow, clip } = (await mask.jsonValue()) as { overflow: string; clip: string };
    expect(overflow).toBe('visible');
    expect(clip).toMatch(/inset\(-[\d.]+[a-z]+ -[\d.]+[a-z]+ -[\d.]+[a-z]+/);
  });

  test('is shown once per session', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('.site-intro')).toBeHidden({ timeout: 6000 });
    await page.goto('/en/work/apexflow');
    await expect(page.locator('.site-intro')).toBeHidden();
  });

  test('lifts away even if reduced motion is switched on while it plays', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('.site-intro')).toBeVisible();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.site-intro')).toBeHidden();
  });

  // a slow phone or a busy CI: the motion script arrives about 2.4s in, too late to replay the 2s intro without holding
  // the page past the CSS fallback, which then finishes the lift
  test('leaves the lift to the CSS when the motion script comes too late to replay it', async ({ page }) => {
    // only the chunk that carries GSAP comes late, whenever it is asked for
    await page.route('**/*.js', async (route) => {
      const response = await route.fetch();
      if ((await response.text()).includes('GreenSock')) await new Promise((resolve) => setTimeout(resolve, 2300));
      await route.fulfill({ response });
    });
    // GSAP takes over by switching the CSS lift off on the panel: watch for it from the first render
    await page.addInitScript(() => {
      new MutationObserver(() => {
        const panel = document.querySelector<HTMLElement>('.site-intro');
        if (panel?.style.animationName === 'none') Object.assign(window, { replayed: true });
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['style'] });
    });
    await page.goto('/en/');
    await page.waitForFunction(() => !document.documentElement.classList.contains('intro-on'), null, { timeout: 10000 });
    // too late to replay without holding the page past the CSS lift: the CSS finished it
    expect(await page.evaluate(() => 'replayed' in window)).toBe(false);
  });

  // a slow phone: GSAP came after the lift, but the CSS lit the letters and coloured the squares by itself (issue #481)
  test('lights the letters and colours the squares without the motion script', async ({ page }) => {
    await page.route('**/*.js', async (route) => {
      const response = await route.fetch();
      if ((await response.text()).includes('GreenSock')) await new Promise((resolve) => setTimeout(resolve, 8000));
      await route.fulfill({ response });
    });
    await page.goto('/en/');
    // before the CSS lift starts (1.4s on phones, 3s on desktop)
    await page.waitForFunction(
      () => {
        const fg = getComputedStyle(document.querySelector('.site-intro') ?? document.body).color;
        const px = [...document.querySelectorAll('.site-intro .px')];
        const letters = [...document.querySelectorAll('.site-intro .letter')];
        return (
          px.length > 0 &&
          px.every((el) => getComputedStyle(el).backgroundColor !== fg && getComputedStyle(el).transform === 'matrix(1, 0, 0, 1, 0, 0)') &&
          letters.every((el) => getComputedStyle(el).opacity === '1')
        );
      },
      null,
      { timeout: 2800 },
    );
    expect(await page.evaluate(() => document.documentElement.classList.contains('intro-on'))).toBe(true);
  });

  // the CSS played the whole intro before GSAP arrived, letters and squares included, so it counts as seen (issue #481)
  test('counts as seen when the motion script came after the CSS lift', async ({ page }) => {
    await page.route('**/*.js', async (route) => {
      const response = await route.fetch();
      if ((await response.text()).includes('GreenSock')) await new Promise((resolve) => setTimeout(resolve, 8000));
      await route.fulfill({ response });
    });
    await page.goto('/en/');
    await page.waitForFunction(() => !document.documentElement.classList.contains('intro-on'), null, { timeout: 15000 });
    await page.unrouteAll({ behavior: 'wait' });
    await expect.poll(() => page.evaluate(() => sessionStorage.getItem('intro'))).toBe('1');
    await page.goto('/en/work/apexflow');
    await expect(page.locator('.site-intro')).toBeHidden();
  });

  // a slow network: GSAP arrives after the CSS lift, too late for heroEffect's entrance, so the CSS one shows the
  // hero copy coming in after the panel has gone instead of already in place (issue #329)
  test('raises the hero in after the CSS lift when the motion script comes after it', async ({ page }) => {
    await page.route('**/*.js', async (route) => {
      const response = await route.fetch();
      if ((await response.text()).includes('GreenSock')) await new Promise((resolve) => setTimeout(resolve, 8000));
      await route.fulfill({ response });
    });
    await page.goto('/en/');
    const copy = page.locator('.hero .copy');
    // under the panel the copy waits lowered (never transparent: it is the LCP, issue #381), so its entrance is
    // still to come when the panel has lifted
    await page.waitForFunction(
      () => {
        const panel = document.querySelector('.site-intro');
        return panel !== null && getComputedStyle(panel).visibility === 'hidden';
      },
      null,
      { timeout: 8000 },
    );
    expect(await copy.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(await copy.evaluate((el) => getComputedStyle(el).translate)).not.toBe('none');
    await expect(copy).toHaveCSS('translate', 'none');
  });

  // phones get the intro too (issue #381): the name wraps between its words and nothing runs off the screen
  test.describe('on a phone-sized screen', () => {
    test.use({ viewport: { width: 360, height: 740 } });
    test('appears, and the name fits the screen without breaking a word', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator('.site-intro')).toBeVisible();
      const fit = await page.evaluate(() => {
        const words = [...document.querySelectorAll('.site-intro .word')].map((el) => el.getBoundingClientRect());
        const letterTops = [...document.querySelectorAll('.site-intro .word')].map((word) =>
          new Set([...word.querySelectorAll('.letter')].map((el) => Math.round(el.getBoundingClientRect().top))).size,
        );
        return {
          inside: words.every((r) => r.left >= 0 && r.right <= innerWidth),
          whole: letterTops.every((lines) => lines === 1),
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(fit).toEqual({ inside: true, whole: true, overflow: 0 });
      await expect(page.locator('.site-intro')).toBeHidden({ timeout: 6000 });
    });
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('does not appear', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator('.site-intro')).toBeHidden();
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('does not appear', async ({ page }) => {
      await page.goto('/en/');
      await expect(page.locator('.site-intro')).toBeHidden();
    });
  });
});
