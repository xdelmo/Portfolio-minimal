import { TestBed } from '@angular/core/testing';
import { testProviders } from '../../../testing/test-providers';
import { ArticlePage } from './article/article';
import { coverScale } from './blog-cover';
import { BlogIndex } from './blog-index/blog-index';
import { CodeBlock } from './code-block/code-block';

describe('coverScale', () => {
  it('computes integer scales inside the target box and never drops below 1', () => {
    expect(coverScale(31, 27, 64)).toBe(2);
    expect(coverScale(21, 13, 64)).toBe(3);
    expect(coverScale(31, 27, 128)).toBe(4);
    expect(coverScale(200, 100, 64)).toBe(1);
  });
});

describe('BlogIndex', () => {
  it('renders all blog articles with dates, reading time, read-link and pixel art covers', async () => {
    TestBed.configureTestingModule({
      providers: testProviders(),
    });
    const fixture = TestBed.createComponent(BlogIndex);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent).toContain('Blog');
    const items = el.querySelectorAll('.posts li');
    expect(items.length).toBeGreaterThan(0);
    expect(items[0].querySelector('time')).not.toBeNull();
    expect(items[0].querySelector('.read-link')).not.toBeNull();
    for (const item of items) {
      const img = item.querySelector<HTMLImageElement>('.post-cover img');
      expect(img).not.toBeNull();
      expect(img?.getAttribute('alt')).toBe('');
      expect(img?.getAttribute('src')).toMatch(/^data:image\/png;base64,/);
    }
    expect(el.querySelector('.post-preview')).toBeNull();
  });
});

describe('ArticlePage', () => {
  async function render(slug: string) {
    TestBed.configureTestingModule({
      providers: testProviders(),
    });
    const fixture = TestBed.createComponent(ArticlePage);
    fixture.componentRef.setInput('slug', slug);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('renders a known article with title, date, cover, reading progress and adjacent navigation', async () => {
    const { el } = await render('server-side-tables');
    expect(el.querySelector('h1')?.textContent).toContain('Ten records is easy');
    const coverImg = el.querySelector<HTMLImageElement>('.article-cover img');
    expect(coverImg).not.toBeNull();
    expect(coverImg?.getAttribute('alt')).toBe('');
    expect(coverImg?.getAttribute('src')).toMatch(/^data:image\/png;base64,/);
    expect(el.querySelector('.reading-progress')).not.toBeNull();
    expect(el.querySelector('.back-link')).not.toBeNull();
    expect(el.querySelector('.adjacent')).not.toBeNull();
  });
});

describe('CodeBlock', () => {
  it('renders language tag, pre formatted code, and token spans', async () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(CodeBlock);
    fixture.componentRef.setInput('code', "const x = '42';");
    fixture.componentRef.setInput('lang', 'ts');
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.lang-tag')?.textContent).toBe('ts');
    expect(el.querySelector('pre code')?.textContent).toBe("const x = '42';");
    expect(el.querySelector('code')?.classList).toContain('language-ts');
    expect(el.querySelector('.tok-kw')?.textContent).toBe('const');
    expect(el.querySelector('.tok-str')?.textContent).toBe("'42'");
  });
});
