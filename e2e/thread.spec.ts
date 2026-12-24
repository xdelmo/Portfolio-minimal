import { REST_MS, expect, test, type Page } from './fixtures';

const thread = (page: Page) => page.locator('app-thread .thread');
const lit = (page: Page) => page.locator('app-thread .node.is-lit');

test('a pixel thread runs down the page and lights a node per section as it reaches it', async ({ page }) => {
  await page.goto('/en/');
  await expect(thread(page)).toBeVisible();
  await expect(page.locator('app-thread .node')).toHaveCount(6);
  await expect.poll(() => lit(page).count()).toBeLessThanOrEqual(1);

  await page.locator('#experience h2').evaluate((el) => {
    window.scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * 0.3);
  });
  // work, side quests and about are behind; stack still ahead
  await expect.poll(() => lit(page).count()).toBeGreaterThanOrEqual(3);
  expect(await lit(page).count()).toBeLessThan(5);

  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect.poll(() => lit(page).count()).toBe(6);
});

test('the thread ends where the contact band begins: the finale is the arrival, not one more stop', async ({ page }) => {
  await page.goto('/en/');
  await expect(thread(page)).toBeVisible();
  const threadBottom = await thread(page).evaluate((el) => el.getBoundingClientRect().bottom + scrollY);
  const contactTop = await page.locator('#contact').evaluate((el) => el.getBoundingClientRect().top + scrollY);
  expect(threadBottom).toBeLessThanOrEqual(contactTop + 0.5); // sub-pixel rounding in Firefox
});

test('the thread stays in front of the About band on desktop (issue #314)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the About band stacks above the thread only on desktop');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en/');
  await page.locator('#about').evaluate((el) => {
    window.scrollTo(0, el.getBoundingClientRect().top + scrollY + 200);
  });
  await expect.poll(() => thread(page).evaluate((el) => {
    const r = el.getBoundingClientRect();
    const host = el.closest<HTMLElement>('app-thread');
    if (!host) return false;
    host.style.pointerEvents = 'auto'; // hit testing skips what ignores the pointer
    return host.contains(document.elementFromPoint(r.left + r.width / 2, innerHeight / 2));
  })).toBe(true);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('there is no thread', async ({ page }) => {
    await page.goto('/en/');
    await page.waitForTimeout(500);
    await expect(thread(page)).toBeHidden();
  });
});

test('while the experience deck is pinned the thread stands still with it, and its node stays on the title after', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the deck is pinned on desktop only');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/');
  await expect(page.locator('#experience ol.is-stacked')).toHaveCount(1);
  const pinTop = await page.locator('#experience .deck').evaluate((el) => (el.parentElement?.getBoundingClientRect().top ?? 0) + scrollY);
  const pinLength = await page.locator('#experience .deck').evaluate((el: HTMLElement) => (el.parentElement?.offsetHeight ?? 0) - el.offsetHeight);
  // the experience node sits on its title, and the dashes keep their place on screen
  const sample = () =>
    page.evaluate(() => {
      const nodes = [...document.querySelectorAll<HTMLElement>('app-thread .node')];
      const titles = [...document.querySelectorAll<HTMLElement>('.trail section[id] h2')];
      const i = titles.findIndex((t) => t.closest('#experience'));
      const node = nodes[i].getBoundingClientRect();
      const title = titles[i].getBoundingClientRect();
      const track = document.querySelector<HTMLElement>('app-thread .thread');
      if (!track) return { gap: Infinity, phase: NaN, shift: NaN };
      const phase = (track.getBoundingClientRect().top + parseFloat(getComputedStyle(track).backgroundPositionY)) % 16;
      return { gap: Math.abs(node.top + node.height / 2 - (title.top + title.height / 2)), phase: (phase + 16) % 16, shift: parseFloat(getComputedStyle(track).backgroundPositionY) - scrollY };
    });
  const header = 96;
  const seen: number[] = [];
  const shifts: number[] = [];
  for (const into of [0, 0.5, 0.95]) {
    await page.evaluate((y) => { scrollTo(0, y); }, pinTop - header + pinLength * into);
    await expect.poll(async () => (await sample()).gap).toBeLessThan(8);
    // the dashes slide exactly as far as the page scrolls: the phase alone misses a drift by a multiple of 16 px
    // (issue #336); polled, since WebKit can read a frame before the thread catches up, a real drift never settles
    if (shifts.length) await expect.poll(async () => Math.abs((await sample()).shift - shifts[0])).toBeLessThanOrEqual(2);
    const { phase, shift } = await sample();
    seen.push(phase);
    shifts.push(shift);
  }
  // WebKit rounds the pinned scroll to whole pixels: a desync would be hundreds of pixels, not one
  expect(Math.max(...seen) - Math.min(...seen)).toBeLessThanOrEqual(2);
  // past the pin the section has moved down by the pin length, and the node with it
  await page.evaluate((y) => { scrollTo(0, y); }, pinTop + pinLength - header + 200);
  await expect.poll(async () => (await sample()).gap).toBeLessThan(8);
});

test.describe('with smooth scroll', () => {
  test.use({ smoothScroll: true });

  test('the experience node stays on its title while the content glides through the pinned deck (issue #172)', async ({ page, isMobile }) => {
    test.skip(isMobile, 'smooth scroll and the pinned deck are desktop only');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/en/');
    await expect(page.locator('#experience ol.is-stacked')).toHaveCount(1);
    const pinTop = await page.locator('#experience .deck').evaluate((el) => (el.parentElement?.getBoundingClientRect().top ?? 0) + scrollY);
    const pinLength = await page.locator('#experience .deck').evaluate((el: HTMLElement) => (el.parentElement?.offsetHeight ?? 0) - el.offsetHeight);
    // the largest gap between the node and its title over every frame of a glide
    const glide = (y: number) =>
      page.evaluate(
        (to) =>
          new Promise<number>((resolve) => {
            const nodes = [...document.querySelectorAll<HTMLElement>('app-thread .node')];
            const titles = [...document.querySelectorAll<HTMLElement>('.trail section[id] h2')];
            const i = titles.findIndex((t) => t.closest('#experience'));
            let worst = 0;
            const end = performance.now() + 1500;
            const frame = () => {
              const node = nodes[i].getBoundingClientRect();
              const title = titles[i].getBoundingClientRect();
              worst = Math.max(worst, Math.abs(node.top + node.height / 2 - (title.top + title.height / 2)));
              if (performance.now() < end) requestAnimationFrame(frame);
              else resolve(worst);
            };
            scrollTo(0, to);
            requestAnimationFrame(frame);
          }),
        y,
      );
    const header = 96;
    await page.evaluate((y) => { scrollTo(0, y); }, pinTop - header);
    await page.waitForTimeout(1500);
    for (const into of [0.5, 0.95]) expect(await glide(pinTop - header + pinLength * into)).toBeLessThan(8);
  });

  test('the lit thread stays on the 60% line all the way down (issue #189)', async ({ page, isMobile }) => {
    test.skip(isMobile, 'smooth scroll is desktop only');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/');
    await expect(page.locator('#experience ol.is-stacked')).toHaveCount(1);
    for (const at of [0.2, 0.5, 0.8]) {
      // aimed again until the check holds: a ScrollTrigger refresh after the first aim moves the trail (issue #215)
      await expect(async () => {
        await page.evaluate((f) => {
          const trail = document.querySelector<HTMLElement>('.trail');
          if (trail) scrollTo(0, trail.getBoundingClientRect().top + scrollY - innerHeight * 0.6 + f * trail.offsetHeight);
        }, at);
        // how far the lit part ends from the line it is drawn to, once the glide has settled
        await expect
          .poll(
            () =>
              page.locator('app-thread .thread').evaluate((thread: HTMLElement) => {
                const lit = parseFloat(thread.style.getPropertyValue('--thread'));
                return Math.abs(Math.round(thread.getBoundingClientRect().top + lit * thread.offsetHeight - innerHeight * 0.6));
              }),
            { message: `at ${String(at)} of the trail`, timeout: REST_MS },
          )
          .toBeLessThanOrEqual(8);
      }).toPass({ timeout: 2 * REST_MS });
    }
  });
});
