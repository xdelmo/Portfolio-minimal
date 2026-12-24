import { ChangeDetectionStrategy, Component, ElementRef, LOCALE_ID, afterRenderEffect, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { type CaseDiagramData, rowsSent } from './diagrams';

@Component({
  selector: 'app-case-diagram',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './case-diagram.html',
  styleUrl: './case-diagram.scss',
})
export class CaseDiagram {
  readonly diagram = input.required<CaseDiagramData>();

  protected readonly active = linkedSignal(() => {
    const idx = this.diagram().modes.findIndex((m) => m.built);
    return idx >= 0 ? idx : 0;
  });

  protected readonly current = computed(() => this.diagram().modes[this.active()] ?? this.diagram().modes[0]);
  protected readonly frames = [2, 35, 68];
  protected readonly reading = signal<number | null>(null);
  protected readonly size = linkedSignal(() => this.diagram().rows?.sizes.at(-1) ?? 0);
  protected readonly sent = computed(() => rowsSent(this.size(), this.diagram().rows?.page ?? 0, this.current().built ?? false));

  private readonly numbers = new Intl.NumberFormat(inject(LOCALE_ID), { useGrouping: true });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect((onCleanup) => {
      this.current();
      const steps = [...host.querySelectorAll('.diagram-steps li')];
      const seen = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) if (entry.isIntersecting) this.reading.set(steps.indexOf(entry.target));
        },
        { rootMargin: '-50% 0px -50% 0px' },
      );
      for (const step of steps) seen.observe(step);
      onCleanup(() => {
        seen.disconnect();
      });
    });
  }

  protected format(value: number): string {
    return this.numbers.format(value);
  }
}
