import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OG_PALETTE, PIXELS } from './og-palette.mjs';
import {
  detectCellSize,
  downsampleAndSnap,
  findSubjectBounds,
  hexToRgb,
  integerFitScale,
  nearestPaletteColor,
  placeCoverArt,
  sampleBgColor,
  validateCoverPalette,
} from './og-art.mjs';

function makeGridImage(grid, paletteMap, cellSize, bgHex = '#1d1d1c') {
  const rows = grid.length;
  const cols = grid[0].length;
  const width = cols * cellSize;
  const height = rows * cellSize;
  const data = new Uint8ClampedArray(width * height * 4);
  const bg = bgHex ? [...hexToRgb(bgHex), 255] : [0, 0, 0, 0];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c];
      const rgba = ch === '.' ? bg : [...hexToRgb(paletteMap[ch]), 255];
      for (let dy = 0; dy < cellSize; dy++) {
        for (let dx = 0; dx < cellSize; dx++) {
          const i = ((r * cellSize + dy) * width + (c * cellSize + dx)) * 4;
          data[i] = rgba[0];
          data[i + 1] = rgba[1];
          data[i + 2] = rgba[2];
          data[i + 3] = rgba[3];
        }
      }
    }
  }
  return { data, width, height };
}

test('OG_PALETTE extends PIXELS with highlights and accent, with unique lowercase hexes', () => {
  assert.equal(PIXELS.length, 6);
  assert.equal(OG_PALETTE.length, 13);
  assert.deepEqual(OG_PALETTE.slice(0, 6), PIXELS);
  for (const hex of ['#f2f2f2', '#bdbdb6', '#a3a39d', '#85857f', '#0058b8']) {
    assert.ok(OG_PALETTE.includes(hex), `${hex} missing from OG_PALETTE`);
  }
  assert.equal(new Set(OG_PALETTE).size, OG_PALETTE.length);
  for (const hex of OG_PALETTE) {
    assert.match(hex, /^#[0-9a-f]{6}$/);
  }
});

test('nearestPaletteColor snaps exact and noisy RGB colours to the nearest OG_PALETTE entry', () => {
  for (const hex of OG_PALETTE) {
    assert.equal(nearestPaletteColor(hexToRgb(hex)), hex);
  }
  assert.equal(nearestPaletteColor([1, 101, 211]), '#0066d4');
  assert.equal(nearestPaletteColor([250, 180, 138]), '#f0a982');
  assert.equal(nearestPaletteColor([241, 241, 239]), '#f2f2f2');
  assert.equal(nearestPaletteColor([0, 89, 185]), '#0058b8');
});

test('integerFitScale returns the largest integer scale fitting inside maxWidth x maxHeight', () => {
  assert.equal(integerFitScale(23, 22, 384, 400), 16);
  assert.equal(integerFitScale(16, 16, 384, 400), 24);
  assert.equal(integerFitScale(32, 32, 384, 400), 12);
  assert.equal(integerFitScale(400, 100, 384, 400), 1);
  assert.equal(integerFitScale(0, 10, 384, 400), 0);
});

test('detectCellSize detects cell sizes on clean and slightly noisy pixel grids', () => {
  const pattern = [
    'AB.A',
    '.BAA',
    'BA.B',
    'A..B',
  ];
  const map = { A: '#0066d4', B: '#f0a982' };

  const g8 = makeGridImage(pattern, map, 8);
  assert.equal(detectCellSize(g8.data, g8.width, g8.height), 8);

  const g14 = makeGridImage(pattern, map, 14);
  for (let y = 0; y < g14.height; y++) {
    const i = (y * g14.width + 14) * 4;
    g14.data[i] = Math.min(255, g14.data[i] + 20);
  }
  assert.equal(detectCellSize(g14.data, g14.width, g14.height), 14);

  const g1 = makeGridImage(pattern, map, 1);
  assert.equal(detectCellSize(g1.data, g1.width, g1.height), 1);
});

test('downsampleAndSnap crops, makes background transparent, and snaps to OG_PALETTE', () => {
  const padded = [
    '......',
    '.AB.A.',
    '..BAA.',
    '.BA.B.',
    '......',
  ];
  const map = { A: '#0165d3', B: '#ffb88f' };
  const { data, width, height } = makeGridImage(padded, map, 10, '#1d1d1c');
  const bg = sampleBgColor(data, width, height);
  assert.deepEqual(bg, [29, 29, 28]);

  const bounds = findSubjectBounds(data, width, height, bg);
  assert.deepEqual(bounds, { minX: 10, minY: 10, maxX: 49, maxY: 39 });

  const out = downsampleAndSnap(data, width, height);
  assert.equal(out.width, 4);
  assert.equal(out.height, 3);
  assert.equal(out.cellSize, 10);
  assert.equal(out.data[3], 255);
  assert.equal(out.data[(0 * 4 + 2) * 4 + 3], 0);
  assert.doesNotThrow(() => validateCoverPalette(out.data, out.width, out.height, 'test.png'));
});

test('validateCoverPalette throws with file name and hex colour on off-palette opaque pixels', () => {
  const ok = new Uint8ClampedArray([
    ...hexToRgb('#0066d4'), 255,
    0, 0, 0, 0,
  ]);
  assert.doesNotThrow(() => validateCoverPalette(ok, 2, 1, 'cover.png'));

  const bad = new Uint8ClampedArray([
    ...hexToRgb('#0066d4'), 255,
    0x12, 0xab, 0x34, 255,
  ]);
  assert.throws(
    () => validateCoverPalette(bad, 2, 1, 'blog/x/cover.png'),
    /blog\/x\/cover\.png.*#12ab34/,
  );
});

test('placeCoverArt keeps 80px gap and avoids overlapping the moai', () => {
  const sparsePixels = new Uint8ClampedArray(23 * 22 * 4);
  for (let r = 0; r < 14; r++) {
    for (let c = 0; c < 23; c++) {
      sparsePixels[(r * 23 + c) * 4 + 3] = 255;
    }
  }
  const sparse = placeCoverArt({
    coverWidth: 23,
    coverHeight: 22,
    textRight: 680,
    textCenterY: 315,
    opaquePixels: sparsePixels,
  });
  assert.deepEqual(sparse, { x: 784, y: 139, scale: 16 });

  const dense = placeCoverArt({
    coverWidth: 23,
    coverHeight: 22,
    textRight: 680,
    textCenterY: 315,
  });
  assert.ok(dense.x - 680 >= 80, `gap ${dense.x - 680} < 80`);
  const moaiLeft = 1200 - 32 - (160 * 288) / 655;
  const moaiTop = 630 - 32 - 160;
  const overlapsMoai =
    dense.x + 23 * dense.scale > moaiLeft - 16 && dense.y + 22 * dense.scale > moaiTop - 16;
  assert.equal(overlapsMoai, false);

  const wideText = placeCoverArt({
    coverWidth: 23,
    coverHeight: 22,
    textRight: 720,
    textCenterY: 315,
    opaquePixels: sparsePixels,
  });
  assert.ok(wideText.x - 720 >= 80);
  assert.ok(wideText.scale < 16);
});
