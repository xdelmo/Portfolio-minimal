import { CLOUD_CELL, WIND_S, layout } from '../../pixel-field/field';
import { type Palette, drawFrame } from '../../pixel-field/render';

export const CLOUD_WIDTH = 1536;
export const CLOUD_HEIGHT = 1024;
export const CELL_SIZES = [16, 24, 32, 48, 64] as const;

const SETTLED_MS = 10_000;
const FAR = [{ x: -1e5, y: -1e5, w: 0, h: 0 }];

export function drawCloud(ctx: CanvasRenderingContext2D, palette: Palette, background: string, wind: number, cell: number): void {
  const scale = cell / CLOUD_CELL;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawFrame(ctx, layout(CLOUD_WIDTH / scale, CLOUD_HEIGHT / scale), palette, {
    t: SETTLED_MS + (wind / 100) * WIND_S * 1000,
    animate: true,
    pointer: null,
    ripples: [],
    clear: FAR,
    exit: 0,
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, CLOUD_WIDTH, CLOUD_HEIGHT);
  ctx.globalCompositeOperation = 'source-over';
}
