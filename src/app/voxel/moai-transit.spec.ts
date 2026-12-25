import { MOAI_TRANSIT_GAP, MOAI_TRANSIT_ROWS, moaiTransit } from './moai-transit';

describe('moaiTransit', () => {
  it('clamps out-of-range and non-finite progress values', () => {
    const start = {
      phase: 'about',
      corner: false,
      cutY: MOAI_TRANSIT_ROWS,
      frontier: false,
      pukaoVisible: true,
      pukaoLift: 0,
      shadow: 1,
      tilt: 0,
      sy: 1,
    };
    expect(moaiTransit(Number.NaN)).toEqual(start);
    expect(moaiTransit(-0.5)).toEqual(start);
    expect(moaiTransit(0)).toEqual(start);
    expect(moaiTransit(1.5)).toEqual({
      phase: 'corner',
      corner: true,
      cutY: MOAI_TRANSIT_ROWS,
      frontier: false,
      pukaoVisible: true,
      pukaoLift: 0,
      shadow: 1,
      tilt: 0,
      sy: 1,
    });
  });

  it('unbuilds top-down during the about exit while keeping shadow at 1', () => {
    const early = moaiTransit(0.05);
    const late = moaiTransit(0.4);
    expect(early.phase).toBe('about');
    expect(early.corner).toBe(false);
    expect(early.frontier).toBe(true);
    expect(early.shadow).toBe(1);
    expect(early.pukaoVisible).toBe(true);
    expect(late.cutY).toBeLessThan(early.cutY);
    expect(late.pukaoVisible).toBe(false);
    expect(late.shadow).toBe(1);
  });

  it('hides the moai across the gap and switches corner placement at the midpoint', () => {
    const [gapStart, gapEnd] = MOAI_TRANSIT_GAP;
    expect(moaiTransit(gapStart)).toMatchObject({ phase: 'gap', corner: false, cutY: -1, shadow: 0, pukaoVisible: false });
    expect(moaiTransit(gapEnd)).toMatchObject({ phase: 'gap', corner: true, cutY: -1, shadow: 0, pukaoVisible: false });
  });

  it('rematerializes in the corner, drops the pukao in steps, and settles with sy', () => {
    const rebuild = moaiTransit(0.75);
    expect(rebuild.phase).toBe('corner');
    expect(rebuild.corner).toBe(true);
    expect(rebuild.frontier).toBe(true);
    expect(rebuild.pukaoVisible).toBe(false);
    expect(rebuild.cutY).toBeGreaterThan(0);

    const dropStart = moaiTransit(0.92);
    const dropEnd = moaiTransit(0.96);
    expect(dropStart.pukaoVisible).toBe(true);
    expect(dropStart.pukaoLift).toBe(5);
    expect(dropEnd.pukaoLift).toBe(0.5);

    expect(moaiTransit(0.98)).toMatchObject({ phase: 'corner', cutY: MOAI_TRANSIT_ROWS, pukaoLift: 0, sy: 0.94 });
    expect(moaiTransit(0.99)).toMatchObject({ phase: 'corner', cutY: MOAI_TRANSIT_ROWS, pukaoLift: 0, sy: 1.02 });
    expect(moaiTransit(0.998)).toMatchObject({ phase: 'corner', cutY: MOAI_TRANSIT_ROWS, pukaoLift: 0, sy: 1 });
  });
});
