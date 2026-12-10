import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OG_PALETTE, PIXELS } from './og-palette.mjs';
import {
  detectCellSize,
  downsampleAndSnap,
  findSubjectBounds,
  hexToRgb,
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

test('placeCoverArt gives every cover the same box, centred on the text and clear of the moai', () => {
  const square = placeCoverArt({ coverWidth: 22, coverHeight: 22, textCenterY: 315 });
  const fine = placeCoverArt({ coverWidth: 44, coverHeight: 44, textCenterY: 315 });
  assert.deepEqual(square, fine);
  assert.equal(square.width, 288);
  assert.equal(square.y + square.height / 2, 315);

  const wide = placeCoverArt({ coverWidth: 21, coverHeight: 13, textCenterY: 300 });
  assert.equal(wide.width, 288);
  assert.equal(wide.x + wide.width, square.x + square.width);
  assert.equal(Math.round(wide.y + wide.height / 2), 300);

  const moaiLeft = 1200 - 32 - (160 * 288) / 655;
  assert.ok(square.x + square.width <= moaiLeft - 16);
  assert.ok(square.x - (64 + 640) >= 80);
});
