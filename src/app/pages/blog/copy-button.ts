import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, input, signal } from '@angular/core';
import { burstPixels } from '../../motion/pixel-burst';

export const COPIED_MS = 2000;

@Component({
  selector: 'app-copy-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    @if (canCopy()) {
      <button #btn type="button" [class]="buttonClass()" [class.is-copied]="copied()" (click)="copy(btn)">
        @if (copied()) {
          <svg viewBox="0 0 8 8" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true">
            <path fill="currentColor" d="M7 1h1v2H7zM6 3h1v1H6zM5 4h1v1H5zM4 5h1v1H4zM3 6h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z" />
          </svg>
          <span i18n="@@blog.copied">Copied</span>
        } @else {
          <svg viewBox="0 0 8 8" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true">
            <path fill="currentColor" fill-rule="evenodd" d="M0 0h6v1H1v5H0zM2 2h6v6H2zM3 3v4h4V3z" />
          </svg>
          <span>{{ label() }}</span>
        }
      </button>
      <span class="visually-hidden" role="status">@if (copied()) { {{ status() }} }</span>
    }
  `,
})
export class CopyButton {
  readonly value = input.required<string | (() => string)>();
  readonly label = input.required<string>();
  readonly status = input.required<string>();
  readonly buttonClass = input.required<string>();
  protected readonly canCopy = signal(false);
  protected readonly copied = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.canCopy.set(typeof (navigator.clipboard as Clipboard | undefined)?.writeText === 'function');
    });
    destroyRef.onDestroy(() => {
      clearTimeout(this.timer);
    });
  }

  protected async copy(btn: HTMLElement): Promise<void> {
    const raw = this.value();
    const text = typeof raw === 'function' ? raw() : raw;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    this.copied.set(true);
    burstPixels(btn, btn.offsetParent instanceof HTMLElement ? btn.offsetParent : btn.parentElement);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.copied.set(false);
    }, COPIED_MS);
  }
}
