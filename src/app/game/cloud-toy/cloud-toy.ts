import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, signal, viewChild } from '@angular/core';
import { readPalette } from '../../pixel-field/render';
import { CELL_SIZES, CLOUD_HEIGHT, CLOUD_WIDTH, drawCloud } from './cloud';

@Component({
  selector: 'app-cloud-toy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cloud-toy.html',
  styleUrl: './cloud-toy.scss',
})
export class CloudToy {
  protected readonly width = CLOUD_WIDTH;
  protected readonly height = CLOUD_HEIGHT;
  protected readonly sizes = CELL_SIZES;
  protected readonly wind = signal(40);
  protected readonly cell = signal(2);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    afterRenderEffect(() => {
      const ctx = this.canvas().nativeElement.getContext('2d');
      const wind = this.wind();
      const cell = CELL_SIZES[this.cell()];
      if (!ctx) return;
      const style = getComputedStyle(document.documentElement);
      drawCloud(ctx, readPalette(style), style.getPropertyValue('--bg').trim(), wind, cell);
    });
  }

  protected save(): void {
    this.canvas().nativeElement.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'pixel-cloud.png';
      link.click();
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    });
  }
}
