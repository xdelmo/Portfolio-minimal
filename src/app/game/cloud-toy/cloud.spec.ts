import { CLOUD_CELL } from '../../pixel-field/field';
import type { Palette } from '../../pixel-field/render';
import { CELL_SIZES, CLOUD_HEIGHT, CLOUD_WIDTH, drawCloud } from './cloud';

interface FillCall {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  composite: GlobalCompositeOperation;
}

function fakeContext() {
  const transforms: [number, number, number, number, number, number][] = [];
  const fills: FillCall[] = [];
  const ctx = {
    globalAlpha: 1,
    globalCompositeOperation: 'source-over' as GlobalCompositeOperation,
    fillStyle: '',
    clearRect: vi.fn(),
    setTransform(a: number, b: number, c: number, d: number, e: number, f: number) {
      transforms.push([a, b, c, d, e, f]);
    },
    fillRect(x: number, y: number, w: number, h: number) {
      fills.push({ x, y, w, h, color: ctx.fillStyle, composite: ctx.globalCompositeOperation });
    },
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, transforms, fills };
}

const palette: Palette = {
  tones: ['#0066d4', '#7fb2ec', '#b9d5f5', '#c9b8f5', '#dccff8', '#ffc9a8'],
  alpha: 0.78,
};

describe('drawCloud', () => {
  it('scales by cell size, paints the background behind the pixels, and restores canvas state', () => {
    const cell = CELL_SIZES[2];
    const scale = cell / CLOUD_CELL;
    const { ctx, transforms, fills } = fakeContext();

    drawCloud(ctx, palette, '#e5e5e5', 40, cell);

    expect(transforms).toEqual([
      [scale, 0, 0, scale, 0, 0],
      [1, 0, 0, 1, 0, 0],
    ]);
    expect(fills.length).toBeGreaterThan(1);
    expect(fills.at(-1)).toEqual({
      x: 0,
      y: 0,
      w: CLOUD_WIDTH,
      h: CLOUD_HEIGHT,
      color: '#e5e5e5',
      composite: 'destination-over',
    });
    expect(ctx.globalCompositeOperation).toBe('source-over');
  });

  it('produces a different frame when wind changes', () => {
    const first = fakeContext();
    const second = fakeContext();

    drawCloud(first.ctx, palette, '#e5e5e5', 0, CELL_SIZES[1]);
    drawCloud(second.ctx, palette, '#e5e5e5', 100, CELL_SIZES[1]);

    expect(first.fills.slice(0, -1)).not.toEqual(second.fills.slice(0, -1));
  });
});
