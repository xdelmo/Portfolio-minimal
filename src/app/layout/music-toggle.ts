import { ChangeDetectionStrategy, Component, Injector, inject, signal } from '@angular/core';
import { MotionPause } from '../motion/pause';

const on = signal(false);
let ctx: AudioContext | undefined;
let stop: (() => void) | undefined;

function toggle(pause: MotionPause, injector: Injector): void {
  if (on()) {
    on.set(false);
    stop?.();
    stop = undefined;
    setTimeout(() => {
      if (!on()) void ctx?.suspend();
    }, 450);
    return;
  }
  on.set(true);
  const context = (ctx ??= new AudioContext());
  void context.resume();
  import('../music/play')
    .then(({ play }) => {
      if (on() && !stop) stop = play(context, pause, injector);
    })
    .catch(() => {
      on.set(false);
    });
}

/** Turns the 8-bit ambient background music on and off; off by default. */
@Component({
  selector: 'app-music-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="icon-button icon-button--tint music-toggle"
      (click)="toggle()"
      [attr.aria-pressed]="on()"
      i18n-aria-label="@@music.toggle"
      aria-label="Background music"
      i18n-title="@@music.toggle"
      title="Background music"
    >
      <svg viewBox="0 0 8 8" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true">
        <path fill="currentColor" d="M1 3h2v2H1zM3 2h1v4H3zM4 1h1v6H4z" />
        @if (on()) {
          <path fill="currentColor" d="M6 3h1v2H6zM7 1h1v6H7z" />
        } @else {
          <path fill="currentColor" d="M5 2.5h1v1H5zM7 2.5h1v1H7zM6 3.5h1v1H6zM5 4.5h1v1H5zM7 4.5h1v1H7z" />
        }
      </svg>
    </button>
  `,
})
export class MusicToggle {
  private readonly pause = inject(MotionPause);
  private readonly injector = inject(Injector);
  protected readonly on = on;
  protected readonly toggle = (): void => { toggle(this.pause, this.injector); };
}
