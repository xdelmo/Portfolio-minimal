import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import type { CaseShot } from '../../../content/content.model';
import { srcsetFor } from '../../../content/image-loader';
import { Depixelate } from '../../../depixelate/depixelate.directive';

@Component({
  selector: 'app-case-shot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, Depixelate],
  templateUrl: './case-shot.html',
  styleUrl: './case-shot.scss',
})
export class CaseShotFigure {
  readonly shot = input.required<CaseShot>();
  private readonly strip = viewChild<ElementRef<HTMLElement>>('strip');
  protected readonly overflows = signal(false);
  protected readonly srcset = srcsetFor;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const el = this.strip()?.nativeElement;
      if (!el) return;
      const measure = () => {
        this.overflows.set(el.scrollWidth > el.clientWidth + 1);
      };
      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(el);
      destroyRef.onDestroy(() => {
        observer.disconnect();
      });
    });
  }
}
