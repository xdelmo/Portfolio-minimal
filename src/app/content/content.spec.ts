import { CONTENT_EN } from './content.en';
import { CONTENT_IT } from './content.it';

describe('content', () => {
  it('opens the About with one statement in each language, not repeated in the paragraph', () => {
    for (const c of [CONTENT_EN, CONTENT_IT]) {
      expect(c.aboutStatement.length).toBeGreaterThan(20);
      expect(c.about.join(' ')).not.toContain(c.aboutStatement.replace(/\.$/, ''));
    }
    expect(CONTENT_IT.aboutStatement).not.toBe(CONTENT_EN.aboutStatement);
  });

  it('writes the About paragraph in the first person, like the rest of the site', () => {
    // the name and role are in the hero; the About opens on the path so far (#389)
    expect(CONTENT_EN.about[0]).toMatch(/^I started /);
    expect(CONTENT_EN.about.join(' ')).not.toMatch(/Emanuele Del Monte is /);
    expect(CONTENT_IT.about[0]).toMatch(/^Ho iniziato /);
    expect(CONTENT_IT.about.join(' ')).not.toMatch(/Emanuele Del Monte è /);
  });

  it('has the same projects, in the same order, in both languages', () => {
    expect(CONTENT_IT.projects.map((p) => p.slug)).toEqual(CONTENT_EN.projects.map((p) => p.slug));
  });

  it('uses url-safe slugs', () => {
    for (const p of CONTENT_EN.projects) expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('translates every summary', () => {
    CONTENT_EN.projects.forEach((p, i) => {
      expect(CONTENT_IT.projects[i].summary).not.toBe(p.summary);
    });
  });

  it('gives every project a case study with the same shape in both languages', () => {
    CONTENT_EN.projects.forEach((en, i) => {
      const it = CONTENT_IT.projects[i];
      expect(en.caseStudy.architecture.length).toBeGreaterThan(0);
      expect(en.caseStudy.decisions.length).toBeGreaterThan(0);
      expect(it.caseStudy.architecture.length).toBe(en.caseStudy.architecture.length);
      expect(it.caseStudy.decisions.length).toBe(en.caseStudy.decisions.length);
      expect(it.caseStudy.context).not.toBe(en.caseStudy.context);
      expect(it.repos.map((r) => r.url)).toEqual(en.repos.map((r) => r.url));
      it.repos.forEach((repo, j) => {
        expect(repo.label).not.toBe(en.repos[j].label);
      });
      expect(it.caseStudy.outcome).not.toBe(en.caseStudy.outcome);
      const texts = [
        ...(typeof it.caseStudy.context === 'string'
          ? [it.caseStudy.context]
          : it.caseStudy.context.flatMap((c) => [c.label, c.text])),
        it.caseStudy.outcome,
        ...it.caseStudy.architecture,
        ...it.caseStudy.decisions.flatMap((d) => [d.title, d.body]),
      ];
      for (const text of texts) expect(text.trim()).not.toBe('');
    });
  });

  it('keeps images identical across languages and describes them in each', () => {
    CONTENT_EN.projects.forEach((en, i) => {
      const it = CONTENT_IT.projects[i];
      expect(it.image?.src).toBe(en.image?.src);
      if (en.image && it.image) expect(it.image.alt).not.toBe(en.image.alt);
    });
  });

  // the easter egg is a reward for finding it: nothing on it is already on the page
  it('keeps the player card to what the site does not say elsewhere', () => {
    for (const content of [CONTENT_EN, CONTENT_IT]) {
      const { game, studies, stack } = content;
      expect(game.player).not.toBe(content.person.name);
      const studied = new Set(studies.flatMap((s) => [s.title, s.sprite]));
      const tools = new Set(stack.flatMap((level) => level.items));
      for (const a of game.achievements) {
        expect(studied.has(a.title) || studied.has(a.sprite) || tools.has(a.title)).toBe(false);
      }
    }
    expect(CONTENT_IT.game.achievements.map((a) => a.sprite)).toEqual(
      CONTENT_EN.game.achievements.map((a) => a.sprite),
    );
  });

  it('has the same number of experience, side quest, stack and glance entries', () => {
    expect(CONTENT_IT.experience.length).toBe(CONTENT_EN.experience.length);
    expect(
      CONTENT_IT.experience.map((e) => [e.highlights.length, e.tags, e.caseStudy?.slug]),
    ).toEqual(CONTENT_EN.experience.map((e) => [e.highlights.length, e.tags, e.caseStudy?.slug]));
    expect(CONTENT_IT.studies.length).toBe(CONTENT_EN.studies.length);
    expect(CONTENT_IT.privacy.sections.map((x) => x.paragraphs.length)).toEqual(
      CONTENT_EN.privacy.sections.map((x) => x.paragraphs.length),
    );
    expect(CONTENT_IT.sideQuests.length).toBe(CONTENT_EN.sideQuests.length);
    expect(CONTENT_IT.stack.map((g) => g.items)).toEqual(CONTENT_EN.stack.map((g) => g.items));
    expect(CONTENT_IT.glance.length).toBe(CONTENT_EN.glance.length);
    expect(CONTENT_IT.figures.map((f) => f.value)).toEqual(CONTENT_EN.figures.map((f) => f.value));
  });

  it('gives every wide case-study capture a version that reads on a phone, at most 800px wide (#875)', () => {
    for (const c of [CONTENT_EN, CONTENT_IT]) {
      const images = c.projects.flatMap((p) => (p.caseStudy.shots ?? []).flatMap((s) => s.images));
      const wide = images.filter((image) => image.width > 900);
      expect(wide.length).toBeGreaterThan(0);
      for (const image of wide) expect(image.mobileWidth ?? Infinity, image.src).toBeLessThanOrEqual(800);
    }
  });

  it('shows the whole product in the lead image on a phone, never a crop of the desktop capture', () => {
    for (const c of [CONTENT_EN, CONTENT_IT]) {
      const crops = c.projects.flatMap((p) => (p.image?.mobileSrc ? [p.image.mobileSrc] : []));
      expect(crops).toEqual(['images/work/wedding-invite-mobile.webp']);
    }
  });

  it('gives every project a four-digit year and keeps featured and year identical across languages', () => {
    for (const p of CONTENT_EN.projects) expect(p.year).toMatch(/^\d{4}$/);
    expect(CONTENT_IT.projects.map((p) => [p.featured, p.year])).toEqual(
      CONTENT_EN.projects.map((p) => [p.featured, p.year]),
    );
  });
});
