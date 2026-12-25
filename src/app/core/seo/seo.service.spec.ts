import { DOCUMENT, LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: LOCALE_ID, useValue: 'en' }],
    });
  });

  it('defaults og:type to website and emits article when requested', () => {
    const seo = TestBed.inject(SeoService);
    const doc = TestBed.inject(DOCUMENT);

    seo.update({ path: '/', title: 'Home', description: 'Portfolio', ogImage: 'home' });
    expect(doc.head.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('website');

    seo.update({ path: '/blog/test', title: 'Post', description: 'Body', ogImage: 'blog-test', ogType: 'article' });
    expect(doc.head.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article');
  });

  it('removes description, og:image, and seo links when omitted or noindex', () => {
    const seo = TestBed.inject(SeoService);
    const doc = TestBed.inject(DOCUMENT);

    seo.update({ path: '/', title: 'Home', description: 'Portfolio', ogImage: 'home' });
    expect(doc.head.querySelectorAll('link[data-seo]').length).toBeGreaterThan(0);

    seo.update({ path: '/404', title: 'Not found', description: '', noindex: true });
    expect(doc.head.querySelector('meta[name="description"]')).toBeNull();
    expect(doc.head.querySelector('meta[property="og:description"]')).toBeNull();
    expect(doc.head.querySelector('meta[property="og:image"]')).toBeNull();
    expect(doc.head.querySelector('meta[name="twitter:image"]')).toBeNull();
    expect(doc.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    expect(doc.head.querySelectorAll('link[data-seo]').length).toBe(0);
  });

  it('writes and removes JSON-LD scripts by id', () => {
    const seo = TestBed.inject(SeoService);
    const doc = TestBed.inject(DOCUMENT);

    seo.setJsonLd('ld-page', { '@type': 'BlogPosting', headline: 'Hi' });
    expect(doc.getElementById('ld-page')?.textContent).toContain('"BlogPosting"');

    seo.setJsonLd('ld-page', null);
    expect(doc.getElementById('ld-page')).toBeNull();
  });
});
