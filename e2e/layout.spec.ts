import { expect, test, type Page } from './fixtures';
import { pressTab } from './tab';

const WIDTHS = [320, 375, 768, 1024, 1440, 1920];

/** Where the header row ends: the root clips sideways, so a row that overflows only shows in its children's boxes. */
const headerRight = (page: Page): Promise<number> =>
  page.locator('app-site-header header > *').evaluateAll((items) => Math.max(...items.map((el) => el.getBoundingClientRect().right)));

for (const width of WIDTHS) {
  test(`no horizontal scroll at ${String(width)}px`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'widths are checked once, in Chromium');
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/en/', '/it/', '/en/work/apexflow', '/it/work/pokeverba', '/en/blog/', '/en/blog/server-side-tables']) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${path} at ${String(width)}px`).toBeLessThanOrEqual(0);
    }
  });
}

for (const path of ['/en/', '/en/work/apexflow']) {
  test(`keyboard users can skip to the content on ${path}`, async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Safari does not Tab to links by default');
    await page.goto(path);
    const heading = await page.locator('h1').textContent();
    await pressTab(page);
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator('h1')).toHaveText(heading ?? '');
  });
}

test('after the router opens another page the focus is on its main content, not lost on the body (issue #181)', async ({ page }) => {
  await page.goto('/en/');
  const project = page.locator('main a[href$="/work/apexflow"]').first();
  await project.focus();
  await project.press('Enter');
  await expect(page).toHaveURL(/\/en\/work\/apexflow$/);
  await expect(page.locator('h1')).toHaveText('ApexFlow');
  await expect(page.locator('main')).toBeFocused();
});

test('a link to a spot on the same page keeps the focus where it is (issue #181)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the index of a case study is desktop only');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/work/apexflow');
  const outcome = page.locator('.toc a', { hasText: 'Outcome' });
  await outcome.focus();
  await outcome.press('Enter');
  await expect(page).toHaveURL(/#outcome$/);
  await expect(outcome).toBeFocused();
});

test('the header stays at the top while the page scrolls', async ({ page }) => {
  await page.goto('/en/');
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight / 2);
  });
  const header = page.locator('app-site-header header');
  await expect(header).toBeInViewport();
  expect((await header.boundingBox())?.y).toBe(0);
  // an anchor lands below the header, not under it
  await page.goto('/en/#experience');
  const [headerBottom, titleTop] = await page.evaluate(() => [
    document.querySelector('app-site-header header')?.getBoundingClientRect().bottom ?? 0,
    document.querySelector('#experience h2')?.getBoundingClientRect().top ?? 0,
  ]);
  // Firefox lands the anchor on fractional pixels (95.85 under a 96px header): allow less than one pixel
  expect(titleTop).toBeGreaterThanOrEqual(headerBottom - 1);
});

test.describe('contact and footer', () => {
  for (const [lang, alt] of [['en', 'Emanuele Del Monte'], ['it', 'Emanuele Del Monte']]) {
    test(`${lang}: the contact section shows Emanuele's photo and no CV line`, async ({ page }) => {
      await page.goto(`/${lang}/`);
      const photo = page.locator('#contact img');
      await photo.scrollIntoViewIfNeeded();
      await expect(photo).toHaveAttribute('alt', alt);
      await expect.poll(() => photo.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await expect(page.locator('#contact')).not.toContainText('CV');
    });
  }

  test("the contact photo is cut into a stepped pixel circle", async ({ page }) => {
    await page.goto('/en/');
    const photo = page.locator('#contact img');
    await photo.scrollIntoViewIfNeeded();
    const mask = await photo.evaluate((img) => getComputedStyle(img).maskImage || getComputedStyle(img).getPropertyValue('-webkit-mask-image'));
    expect(mask).toContain('svg');
  });

  test('the footer continues the dark contact band, with no gap between them', async ({ page }) => {
    await page.goto('/en/');
    await page.evaluate(() => { window.scrollTo(0, document.body.scrollHeight); });
    // both boxes in one go: the lazy motion chunk may add the experience pin spacer between two separate reads
    const [contact, footer] = await page.evaluate(() =>
      ['#contact', 'app-site-footer footer'].map((sel) => {
        const el = document.querySelector(sel);
        if (!el) throw new Error(`missing ${sel}`);
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, bg: getComputedStyle(el, '::before').backgroundColor };
      }),
    );
    expect(footer.bg).toBe(contact.bg);
    expect(Math.abs(footer.top - contact.bottom)).toBeLessThan(1);
  });
});

test.describe('hero and work on phones', () => {
  test('the field sits behind the title on phones and on desktop', async ({ page }) => {
    await page.goto('/en/');
    const field = await page.locator('.hero app-pixel-field').boundingBox();
    const title = await page.locator('.hero h1').boundingBox();
    if (!field || !title) throw new Error('missing hero boxes');
    expect(field.x).toBeLessThanOrEqual(title.x);
    expect(field.y).toBeLessThanOrEqual(title.y);
    expect(field.y + field.height).toBeGreaterThanOrEqual(title.y + title.height);
  });

  test('on phones each project shows its image before its text', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only');
    await page.goto('/en/');
    const first = page.locator('#work .project').first();
    const media = await first.locator('.media').boundingBox();
    const text = await first.locator('.text').boundingBox();
    if (!media || !text) throw new Error('missing project boxes');
    expect(media.y).toBeLessThan(text.y);
  });

  test('project pictures below the hero leave the bandwidth to the hero', async ({ page }) => {
    // the hero fills the first screen, so no project picture is preloaded or fetched eagerly
    await page.goto('/en/');
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(0);
    // nor does Angular: the page is prerendered, so its scripts start from one inline loader after the first frame and
    // nothing preloads them (issue #151); the served page has no module script and no modulepreload
    await expect(page.locator('head link[rel="modulepreload"]')).toHaveCount(0);
    const served = await (await page.request.get('/en/')).text();
    expect(served).not.toMatch(/type="module"><\/script>|rel="modulepreload"/);
    expect(served).toContain('requestAnimationFrame(()=>setTimeout(');
    for (const shot of await page.locator('#work .shot').all()) {
      await expect(shot).toHaveAttribute('loading', 'lazy');
    }
  });
});

test('small text never drops under 14px, and section titles stay well below the headline', async ({ page }) => {
  await page.goto('/en/');
  const size = (selector: string) => page.locator(selector).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  for (const selector of ['#work .role', '#side-quests .tags', 'app-site-footer p']) {
    expect(await size(selector), selector).toBeGreaterThanOrEqual(14);
  }
  expect(await size('#work h2')).toBeLessThanOrEqual((await size('h1')) * 0.75);
});

// one vertical rhythm: 64px from a section's edge to its title, and 64px from its last line to whatever comes next,
// a band's pixel seam included (the seam sits above the band, inside the section before it)
for (const width of [1280, 390]) {
  test(`every home section keeps the same space above its title and below its content at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/en/');
    // measure with the experience pin in place, at rest at the top (a jump to the bottom and back left WebKit
    // measuring the deck where the pin had parked it)
    await expect(page.locator('app-home [data-motion]')).toHaveAttribute('data-motion', 'ready');
    const gaps = await page.evaluate(() => {
      const top = (el: Element) => el.getBoundingClientRect().top + scrollY;
      const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')];
      return sections.slice(0, -1).map((section, i) => {
        const parts = [...section.querySelectorAll<HTMLElement>('*')].filter(
          (el) => !el.closest('app-pixel-dissolve') && el.getBoundingClientRect().height > 0 && getComputedStyle(el).position !== 'absolute',
        );
        const bottom = Math.max(...parts.map((el) => el.getBoundingClientRect().bottom + scrollY));
        const title = section.querySelector('h2');
        const next = sections[i + 1];
        const seam = next.querySelector(':scope > app-pixel-dissolve');
        return { id: section.id, above: Math.round((title ? top(title) : 0) - top(section)), below: Math.round((seam ? top(seam) : top(next)) - bottom) };
      });
    });
    for (const gap of gaps) {
      expect(gap.above, `${gap.id}: space above the title`).toBeGreaterThanOrEqual(56);
      expect(gap.above, `${gap.id}: space above the title`).toBeLessThanOrEqual(72);
      expect(gap.below, `${gap.id}: space below the content`).toBeGreaterThanOrEqual(48);
    }
  });
}

// the header signs the site: the moai mark, a rule, then the full name on two lines, on every width (issue #483)
for (const width of [1280, 1024, 768, 390, 320]) {
  test(`the header shows the full name beside the mark, on two lines, and still fits at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width >= 1024 ? 800 : 640 });
    await page.goto('/en/');
    const name = page.locator('app-site-header .logo .name');
    await expect(page.locator('app-site-header .logo .mark')).toBeVisible();
    await expect(page.locator('app-site-header .logo')).not.toContainText('edm.');
    await expect(page.locator('app-site-header .logo .mark svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(name).toBeVisible();
    await expect(name).toHaveText(/Emanuele\s*Del Monte/);
    const lines = await name.locator('span').evaluateAll((spans) => spans.map((s) => Math.round(s.getBoundingClientRect().top)));
    expect(lines).toHaveLength(2);
    expect(lines[1]).toBeGreaterThan(lines[0]);
    expect(await headerRight(page)).toBeLessThanOrEqual(width);
  });
}

for (const [lang, label] of [['en', 'Contact me'], ['it', 'Scrivimi']] as const) {
  for (const width of [1280, 1024, 820, 768, 412, 390, 360]) {
    test(`the header carries the call to action and still fits, /${lang}/ at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto(`/${lang}/`);
      const cta = page.locator('app-site-header .site-header > .cta');
      await expect(cta).toBeVisible();
      await expect(cta).toHaveText(label);
      await expect(cta).toHaveAttribute('href', 'https://www.linkedin.com/in/emanueledelmonte/');
      await expect(cta).toHaveAttribute('target', '_blank');
      await expect(cta).toHaveAttribute('rel', 'me noopener');
      await expect(cta).toHaveAttribute('aria-describedby', 'new-tab');
      expect(await headerRight(page)).toBeLessThanOrEqual(width);
      expect((await cta.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      const [name, button] = await Promise.all([page.locator('app-site-header .logo').boundingBox(), cta.boundingBox()]);
      expect((name?.x ?? 0) + (name?.width ?? 0)).toBeLessThan(button?.x ?? 0);
    });
  }
  for (const width of [320]) {
    test(`where the bar has no room the call to action is in the menu panel, /${lang}/ at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto(`/${lang}/`);
      await expect(page.locator('app-site-header .site-header > .cta')).toBeHidden();
      await page.locator('.site-menu summary').click();
      const cta = page.locator('.site-menu .cta');
      await expect(cta).toBeVisible();
      await expect(cta).toHaveText(label);
      await expect(cta).toHaveAttribute('href', 'https://www.linkedin.com/in/emanueledelmonte/');
      await expect(cta).toHaveAttribute('target', '_blank');
      await expect(cta).toHaveAttribute('rel', 'me noopener');
      await expect(cta).toHaveAttribute('aria-describedby', 'new-tab');
      expect(await headerRight(page)).toBeLessThanOrEqual(width);
    });
  }
}

test('back to top sits in the middle of the footer, with an arrow pointing up', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/');
  const footer = await page.locator('app-site-footer footer').boundingBox();
  const top = page.getByRole('link', { name: 'Back to top' });
  const box = await top.boundingBox();
  if (!footer || !box) throw new Error('missing boxes');
  expect(Math.abs(box.x + box.width / 2 - (footer.x + footer.width / 2))).toBeLessThanOrEqual(8);
  await expect(top.locator('svg')).toBeVisible();
});

// the Start key's baseline is the bottom of its drawing: in a line box it sat off the links, and on phones it wrapped alone (issue #253)
test('the Start key sits on the line of the footer links, with the same height', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('[data-press-start]')).toBeVisible();
  const boxes = await page.locator('app-site-footer li').evaluateAll((items) =>
    items.map((li) => {
      const { top, height } = li.getBoundingClientRect();
      return { top, height };
    }),
  );
  expect(boxes).toHaveLength(5);
  for (const box of boxes) {
    expect(Math.abs(box.top - boxes[0].top)).toBeLessThan(1);
    expect(Math.abs(box.height - boxes[0].height)).toBeLessThan(1);
  }
});

// one frame per project, the same 3:2 window for a desktop screenshot, a phone screenshot or, without either,
// the project's pixel item: the list keeps one rhythm and no column is left empty
for (const width of [1280, 390]) {
  test(`every project sits in a frame of the same shape at ${String(width)}px, with a picture or a pixel item`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/en/');
    const frames = page.locator('#work .project .media');
    const count = await frames.count();
    expect(count).toBe(await page.locator('#work .project').count());
    // the layout box: the reveal may still be scaling a frame
    const boxes = await frames.evaluateAll((els) => els.map((el) => ({ w: (el as HTMLElement).offsetWidth, h: (el as HTMLElement).offsetHeight })));
    // from 1024px the lead project (the first) takes the whole row and its frame is larger; the others match
    for (const box of width < 1024 ? boxes : boxes.slice(1)) {
      expect(Math.abs(box.w / box.h - 3 / 2)).toBeLessThan(0.02);
      expect(Math.abs(box.h - boxes[boxes.length - 1].h)).toBeLessThanOrEqual(1);
    }
    for (let i = 0; i < count; i++) {
      expect(await frames.nth(i).locator('img.shot, app-quest-sprite').count(), `project ${String(i)}`).toBe(1);
    }
  });
}

test('the first thing each project offers is its case study', async ({ page }) => {
  await page.goto('/en/');
  const projects = page.locator('#work .project');
  for (let i = 0; i < (await projects.count()); i++) {
    await expect(projects.nth(i).getByRole('link', { name: 'Read the case study' })).toHaveAttribute('href', /\/work\/[\w-]+$/);
  }
});

// at 1024px the studies once sat in three tiles, a third of the column each, two or three words to a line; the rows (issue #533) keep the text wide
test('the studies keep their words readable at 1024px', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/en/');
  const widths = await page.locator('#experience li .text').evaluateAll((els) => els.map((el) => (el as HTMLElement).offsetWidth));
  expect(widths.length).toBeGreaterThan(0);
  for (const w of widths) expect(w).toBeGreaterThanOrEqual(200);
});

test('below the About text on a tablet, the moai stands in the middle', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto('/en/');
  const centre = await page.locator('app-moai-figure').evaluate((el) => {
    const b = el.getBoundingClientRect();
    const p = (el.parentElement ?? el).getBoundingClientRect();
    return { el: b.left + b.width / 2, parent: p.left + p.width / 2 };
  });
  expect(Math.abs(centre.el - centre.parent)).toBeLessThanOrEqual(2);
});

// A project's actions sit on one row on wide screens and stack on phones (issue #94).
test('a project keeps its case study and code buttons on one row on desktop, stacked on phones', async ({ page, isMobile }) => {
  await page.goto('/en/');
  const project = page.locator('#work .project', { hasText: 'ApexFlow' });
  const read = await project.locator('.read').boundingBox();
  const code = await project.locator('.repo-link').first().boundingBox();
  if (!read || !code) throw new Error('missing buttons');
  if (isMobile) expect(code.y).toBeGreaterThan(read.y + read.height - 1);
  else expect(Math.abs(read.y + read.height / 2 - (code.y + code.height / 2))).toBeLessThanOrEqual(2);
});

// Browser translation leaves names and tools alone: "Del Monte" is no mountain, "Signals" no traffic lights (issue #136).
test('names and tools are kept out of automatic translation', async ({ page }) => {
  await page.goto('/it/');
  for (const selector of ['.logo .name', 'app-stack-list li', '#experience .tags', '#side-quests .tags']) {
    await expect(page.locator(selector).first(), selector).toHaveAttribute('translate', 'no');
  }
});

// a phone screenshot stands whole in the work list's 3:2 frame: with an auto grid row it kept its own height and the
// frame cut it (issue #229)
for (const width of [1280, 390]) {
  test(`every project picture fits inside its frame at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/en/');
    for (const media of await page.locator('#work .media').all()) {
      const [frame, shot] = await media.evaluate((m) => [m.getBoundingClientRect(), m.firstElementChild?.getBoundingClientRect()].map((r) => r && { top: r.top, bottom: r.bottom }));
      if (!frame || !shot) continue;
      expect(shot.top).toBeGreaterThanOrEqual(frame.top - 1);
      expect(shot.bottom).toBeLessThanOrEqual(frame.bottom + 1);
    }
  });
}

// ApexFlow leads the list (issue #231): from 1024px it takes the whole row, the other projects pair up under it
test('the lead project spans the work list on desktop, the next one sits under it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/en/');
  const boxes = await page.locator('#work .project').evaluateAll((els) => els.map((el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width }; }));
  const list = await page.locator('#work .projects').evaluate((el) => el.getBoundingClientRect().width);
  expect(boxes[0].w).toBeCloseTo(list, 0);
  expect(boxes[1].w).toBeLessThan(list / 2);
});

// issue #415: in a third of the width the Start key wrapped alone under the links at 1024px and from 768 to 1023
for (const width of [768, 1024, 1099, 1100]) {
  test(`the footer links stay on one line at ${String(width)}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/en/');
    await expect(page.locator('[data-press-start]')).toBeVisible();
    const tops = await page.locator('app-site-footer li').evaluateAll((items) => items.map((li) => Math.round(li.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
  });
}

// the previous/next cards stack below the md breakpoint and sit side by side from it (issue #604)
test('the post navigation stacks below 768px and splits from it', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'widths are checked once, in Chromium');
  const columns = () => page.locator('app-article .adjacent').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  await page.setViewportSize({ width: 767, height: 900 });
  await page.goto('/en/blog/server-side-tables');
  expect(await columns()).toBe(1);
  await page.setViewportSize({ width: 768, height: 900 });
  expect(await columns()).toBe(2);
});
