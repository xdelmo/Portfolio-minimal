import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { testProviders } from '../../../../testing/test-providers';
import { CONTENT_EN } from '../../../content/content.en';
import { WorkIndex } from './work-index';

describe('WorkIndex', () => {
  const setup = async () => {
    TestBed.configureTestingModule({
      providers: [...testProviders(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(WorkIndex);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  };

  it('renders both case studies and archive entries by default', async () => {
    const { el } = await setup();
    expect(el.querySelector('h1')?.textContent.trim()).toBe('Work');
    expect(el.querySelector('section.cases')?.hasAttribute('hidden')).toBe(false);
    expect(el.querySelector('section.archive')?.hasAttribute('hidden')).toBe(false);
    expect(el.querySelectorAll('.archive-row').length).toBe(CONTENT_EN.sideQuests.length);
    expect(el.querySelectorAll('.index-row').length).toBe(CONTENT_EN.projects.length);
  });

  it('filters visible sections when clicking filter buttons', async () => {
    const { fixture, el } = await setup();
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.filter-btn'));
    buttons[2].click();
    fixture.detectChanges();
    expect(el.querySelector('section.cases')?.hasAttribute('hidden')).toBe(true);
    expect(el.querySelector('section.archive')?.hasAttribute('hidden')).toBe(false);
    expect(el.querySelector('.view-toggle')).toBeNull();
    buttons[1].click();
    fixture.detectChanges();
    expect(el.querySelector('section.cases')?.hasAttribute('hidden')).toBe(false);
    expect(el.querySelector('section.archive')?.hasAttribute('hidden')).toBe(true);
    expect(el.querySelector('.view-toggle')).not.toBeNull();
  });

  it('toggles between grid and list layout classes', async () => {
    const { fixture, el } = await setup();
    const viewButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.view-btn'));
    expect(viewButtons[0].getAttribute('aria-pressed')).toBe('true');
    viewButtons[1].click();
    fixture.detectChanges();
    expect(viewButtons[1].getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('.cases-grid')?.classList.contains('is-hidden-desktop')).toBe(true);
    expect(el.querySelector('.cases-list')?.classList.contains('is-active')).toBe(true);
  });

  it('updates the stepped preview card on focus and mouseenter', async () => {
    const { fixture, el } = await setup();
    const rows = Array.from(el.querySelectorAll<HTMLAnchorElement>('.index-row'));
    const second = CONTENT_EN.projects[1];
    rows[1].dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(el.querySelector('.preview-title')?.textContent.trim()).toBe(second.title);
    const third = CONTENT_EN.projects[2];
    rows[2].dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(el.querySelector('.preview-title')?.textContent.trim()).toBe(third.title);
  });
});
