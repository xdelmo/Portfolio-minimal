import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { scrollToTop } from '../../motion/smoother';

/** It shows once the page has scrolled this many screens down. */
export const SHOW_AFTER_SCREENS = 1.5;

@Component({
  selector: 'app-back-to-top',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './back-to-top.html',
  styleUrl: './back-to-top.scss',
})
export class BackToTop {
  protected readonly shown = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const footer = document.querySelector('app-site-footer');
      let lastY = window.scrollY;
      const update = (): void => {
        const y = window.scrollY;
        const footerSeen = (footer?.getBoundingClientRect().top ?? Infinity) < window.innerHeight;
        const goingUp = y < lastY || (y === lastY && this.shown());
        lastY = y;
        this.shown.set(goingUp && !footerSeen && y > window.innerHeight * SHOW_AFTER_SCREENS);
      };
      const observer = new IntersectionObserver(update);
      if (footer) observer.observe(footer);
      update();
      window.addEventListener('scroll', update, { passive: true });
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', update);
        observer.disconnect();
      });
    });
  }

  /** Like the footer's link: up at once with reduced motion, and the focus to the start of the content. */
  protected toTop(): void {
    scrollToTop();
  }
}
