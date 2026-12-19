import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ArticleCover } from '../../content/content.model';

export function coverScale(width: number, height: number, innerBox: number): number {
  return Math.max(1, Math.floor(innerBox / Math.max(width, height)));
}

@Component({
  selector: 'app-blog-cover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[style.--cover-w]': 'cover().width',
    '[style.--cover-h]': 'cover().height',
    '[style.--scale-sm]': 'smallScale()',
    '[style.--scale-lg]': 'largeScale()',
  },
  template: `
    <img
      [src]="cover().src"
      [attr.width]="cover().width * smallScale()"
      [attr.height]="cover().height * smallScale()"
      alt=""
      decoding="async"
    />
  `,
  styles: `
    @use 'styles/breakpoints' as bp;

    :host {
      --scale: var(--scale-sm);
      display: grid;
      place-items: center;
      background: var(--cover-bg);
      border: 1px solid var(--rule);
    }

    img {
      display: block;
      width: calc(var(--cover-w) * var(--scale) * 1px);
      height: calc(var(--cover-h) * var(--scale) * 1px);
      image-rendering: pixelated;
    }

    @include bp.up(lg) {
      :host {
        --scale: var(--scale-lg);
      }
    }

    @media (forced-colors: active) {
      :host {
        border-color: CanvasText;
        background: Canvas;
      }
    }
  `,
})
export class BlogCover {
  readonly cover = input.required<ArticleCover>();
  readonly smallBox = input.required<number>();
  readonly largeBox = input.required<number>();
  protected readonly smallScale = computed(() => coverScale(this.cover().width, this.cover().height, this.smallBox()));
  protected readonly largeScale = computed(() => coverScale(this.cover().width, this.cover().height, this.largeBox()));
}
