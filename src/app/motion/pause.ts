import { Injectable, signal } from '@angular/core';

const KEY = 'motion-paused';
const ATTR = 'data-motion-paused';

function read(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** One switch for all automatic motion (WCAG 2.2.2): the pixel field, the moai and the GSAP effects follow it. */
@Injectable({ providedIn: 'root' })
export class MotionPause {
  readonly paused = signal(read());

  constructor() {
    this.publish();
  }

  toggle(): void {
    this.paused.update((paused) => !paused);
    try {
      sessionStorage.setItem(KEY, this.paused() ? '1' : '0');
    } catch {
      // storage blocked: the choice lasts until the page is closed
    }
    this.publish();
  }

  private publish(): void {
    if (typeof document === 'undefined') return;
    document.documentElement.toggleAttribute(ATTR, this.paused());
  }
}
