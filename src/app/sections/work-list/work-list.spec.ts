import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';
import { CONTENT_EN } from '../../content/content.en';
import { WorkList } from './work-list';

describe('WorkList', () => {
  async function render() {
    TestBed.configureTestingModule({ providers: testProviders() });
    const fixture = TestBed.createComponent(WorkList);
    fixture.componentRef.setInput('projects', CONTENT_EN.projects);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders one item per project with a link to its case study', async () => {
    const el = await render();
    const links = [...el.querySelectorAll('h3 a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/work/apexflow', '/work/pokeverba', '/work/wedding-3d-invite']);
  });

  it('shows an image with alt text for each project and a phone source only where one exists', async () => {
    const el = await render();
    const imgs = [...el.querySelectorAll('img.shot')];
    expect(imgs.map((i) => i.getAttribute('alt'))).toEqual(CONTENT_EN.projects.flatMap((p) => (p.image ? [p.image.alt] : [])));
    expect(imgs.every((i) => i.getAttribute('fetchpriority') !== 'high')).toBe(true);
    const sources = [...el.querySelectorAll('picture > source')];
    expect(sources).toHaveLength(CONTENT_EN.projects.filter((p) => p.image?.mobileSrc).length);
    for (const source of sources) {
      expect(source.getAttribute('media')).toBe('(max-width: 767px)');
    }
  });

  it('shows result and role without repeating summary or stack on home cards', async () => {
    const el = await render();
    const items = [...el.querySelectorAll('li.project')];
    CONTENT_EN.projects.forEach((project, i) => {
      expect(items[i].querySelector('.result')?.textContent).toBe(project.result);
      expect(items[i].querySelector('.role')?.textContent).toBe(project.role);
      expect(items[i].querySelector('.stack')).toBeNull();
      const demo = items[i].querySelector<HTMLAnchorElement>('a[target="_blank"]:not([href*="github.com"])');
      expect(demo?.getAttribute('href') ?? undefined).toBe(project.demoUrl);
    });
    expect(el.querySelectorAll('.button--primary')).toHaveLength(1);
    expect(items[0].querySelector('.button--primary')).not.toBeNull();
  });

  it('renders a media link to the case study with aria-hidden and tabindex -1', async () => {
    const el = await render();
    const mediaLinks = [...el.querySelectorAll('a.media')];
    expect(mediaLinks.map((a) => a.getAttribute('href'))).toEqual(['/work/apexflow', '/work/pokeverba', '/work/wedding-3d-invite']);
    for (const a of mediaLinks) {
      expect(a.getAttribute('tabindex')).toBe('-1');
      expect(a.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('renders a snap arrow button on each media frame', async () => {
    const el = await render();
    const arrows = [...el.querySelectorAll('.media .media-arrow')];
    expect(arrows.length).toBe(3);
    for (const arrow of arrows) {
      expect(arrow.hasAttribute('data-snap')).toBe(true);
      expect(arrow.querySelector('app-pixel-arrow')).not.toBeNull();
    }
  });
});
