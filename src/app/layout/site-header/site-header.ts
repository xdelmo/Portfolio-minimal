import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CONTENT } from '../../content/content';
import { currentUrl, inPageHref } from '../../core/current-url';
import { LanguageSwitch } from '../../core/i18n/language-switch/language-switch';
import { ThemeToggle } from '../../core/theme/theme-toggle';
import { MoaiMark } from '../moai-mark';
import { MusicToggle } from '../music-toggle';
import { PauseToggle } from '../pause-toggle';
import { RouteProgress } from '../route-progress';
import { SiteMenu } from '../site-menu/site-menu';

export const HOME_SECTIONS = ['work', 'about', 'experience'] as const;

@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RouterLinkActive,
    LanguageSwitch,
    ThemeToggle,
    PauseToggle,
    MusicToggle,
    SiteMenu,
    MoaiMark,
    RouteProgress,
  ],
  templateUrl: './site-header.html',
  styleUrl: './site-header.scss',
})
export class SiteHeader {
  protected readonly content = inject(CONTENT);
  private readonly url = currentUrl();
  protected readonly toMain = computed(() => inPageHref(this.url(), 'main'));
  protected readonly section = signal<string | null>(null);

  constructor() {
    const injector = inject(Injector);
    const router = inject(Router);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const seen = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) this.section.set(entry.target.id);
            else if (this.section() === entry.target.id) this.section.set(null);
          }
        },
        { rootMargin: '-50% 0px -50% 0px' },
      );
      const watch = (): void => {
        seen.disconnect();
        this.section.set(null);
        for (const id of HOME_SECTIONS) {
          const el = document.getElementById(id);
          if (el) seen.observe(el);
        }
      };
      watch();
      const sub = router.events.subscribe((event) => {
        if (event instanceof NavigationEnd) afterNextRender(watch, { injector });
      });
      destroyRef.onDestroy(() => {
        sub.unsubscribe();
        seen.disconnect();
      });
    });
  }

  skipToMain(event: Event): void {
    event.preventDefault();
    document.getElementById('main')?.focus();
  }
}
