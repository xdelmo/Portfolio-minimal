/* global document, Image */
import { Buffer } from 'node:buffer';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { OG_PALETTE } from './og-palette.mjs';

export const hexToRgb = (hex) => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
];

export const rgbToHex = (r, g, b) =>
  `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;

export const rgbDistance = (a, b) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export function nearestPaletteColor(rgb, palette = OG_PALETTE) {
  let best = palette[0];
  let bestDist = Infinity;
  for (const hex of palette) {
    const p = hexToRgb(hex);
    const d = (rgb[0] - p[0]) ** 2 + (rgb[1] - p[1]) ** 2 + (rgb[2] - p[2]) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = hex;
    }
  }
  return best.toLowerCase();
}

export function integerFitScale(width, height, maxWidth, maxHeight) {
  if (width <= 0 || height <= 0 || maxWidth <= 0 || maxHeight <= 0) return 0;
  return Math.max(1, Math.min(Math.floor(maxWidth / width), Math.floor(maxHeight / height)));
}

export function sampleBgColor(data, width, height) {
  const corners = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
  ];
  const samples = [];
  for (const [x, y] of corners) {
    const i = (y * width + x) * 4;
    if (data[i + 3] >= 128) samples.push([data[i], data[i + 1], data[i + 2]]);
  }
  if (samples.length === 0) return null;
  const median = (idx) => {
    const sorted = samples.map((s) => s[idx]).sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  };
  return [median(0), median(1), median(2)];
}

export function findSubjectBounds(data, width, height, bgColor = null, threshold = 40) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < 128) continue;
      if (bgColor && rgbDistance([data[i], data[i + 1], data[i + 2]], bgColor) <= threshold) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return maxX >= minX && maxY >= minY ? { minX, minY, maxX, maxY } : null;
}

export function detectCellSize(
  data,
  width,
  height,
  bounds = { minX: 0, minY: 0, maxX: width - 1, maxY: height - 1 },
  tolerance = 35,
) {
  const w = bounds.maxX - bounds.minX + 1;
  const h = bounds.maxY - bounds.minY + 1;
  const maxCell = Math.min(64, Math.floor(Math.min(w, h) / 2));
  if (maxCell < 2) return 1;

  const scores = [];
  for (let cell = 2; cell <= maxCell; cell++) {
    const cols = Math.round(w / cell);
    const rows = Math.round(h / cell);
    if (cols < 2 || rows < 2) continue;
    const margin = cell >= 6 ? 1 : 0;
    let total = 0;
    let match = 0;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const cx = bounds.minX + Math.min(w - 1, Math.floor((col + 0.5) * cell));
        const cy = bounds.minY + Math.min(h - 1, Math.floor((r + 0.5) * cell));
        const ci = (cy * width + cx) * 4;
        const centerOpaque = data[ci + 3] >= 128;
        const centerRgb = [data[ci], data[ci + 1], data[ci + 2]];
        const xStart = Math.max(bounds.minX, bounds.minX + col * cell + margin);
        const xEnd = Math.min(bounds.maxX, bounds.minX + (col + 1) * cell - 1 - margin);
        const yStart = Math.max(bounds.minY, bounds.minY + r * cell + margin);
        const yEnd = Math.min(bounds.maxY, bounds.minY + (r + 1) * cell - 1 - margin);
        for (let y = yStart; y <= yEnd; y++) {
          for (let x = xStart; x <= xEnd; x++) {
            total++;
            const pi = (y * width + x) * 4;
            const opaque = data[pi + 3] >= 128;
            if (opaque !== centerOpaque) continue;
            if (!opaque || rgbDistance([data[pi], data[pi + 1], data[pi + 2]], centerRgb) <= tolerance) {
              match++;
            }
          }
        }
      }
    }
    if (total > 0) scores.push({ cell, ratio: match / total });
  }

  if (scores.length === 0) return 1;
  const bestRatio = Math.max(...scores.map((s) => s.ratio));
  if (bestRatio < 0.85) return 1;
  let chosen = 1;
  for (const s of scores) {
    if (s.ratio >= bestRatio - 0.01 && s.cell > chosen) chosen = s.cell;
  }
  return chosen;
}

function trimTransparent(data, width, height) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return { width: 0, height: 0, data: new Uint8ClampedArray(0) };
  if (minX === 0 && minY === 0 && maxX === width - 1 && maxY === height - 1) return { width, height, data };
  const outW = maxX - minX + 1;
  const outH = maxY - minY + 1;
  const out = new Uint8ClampedArray(outW * outH * 4);
  for (let y = 0; y < outH; y++) {
    for (let x = 0; x < outW; x++) {
      const si = ((minY + y) * width + (minX + x)) * 4;
      const di = (y * outW + x) * 4;
      out[di] = data[si];
      out[di + 1] = data[si + 1];
      out[di + 2] = data[si + 2];
      out[di + 3] = data[si + 3];
    }
  }
  return { width: outW, height: outH, data: out };
}

export function downsampleAndSnap(data, width, height, { palette = OG_PALETTE, bgThreshold = 40, cellSize } = {}) {
  const bg = sampleBgColor(data, width, height);
  const bounds = findSubjectBounds(data, width, height, bg, bgThreshold);
  if (!bounds) throw new Error('og-art: no subject found in image');
  const detected = cellSize ?? detectCellSize(data, width, height, bounds);
  const w = bounds.maxX - bounds.minX + 1;
  const h = bounds.maxY - bounds.minY + 1;
  const cols = Math.max(1, Math.round(w / detected));
  const rows = Math.max(1, Math.round(h / detected));
  const cellW = w / cols;
  const cellH = h / rows;
  const raw = new Uint8ClampedArray(cols * rows * 4);

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const cx = bounds.minX + Math.min(w - 1, Math.floor((col + 0.5) * cellW));
      const cy = bounds.minY + Math.min(h - 1, Math.floor((r + 0.5) * cellH));
      const si = (cy * width + cx) * 4;
      const di = (r * cols + col) * 4;
      const rgb = [data[si], data[si + 1], data[si + 2]];
      if (data[si + 3] < 128 || (bg && rgbDistance(rgb, bg) <= bgThreshold)) {
        raw[di] = 0;
        raw[di + 1] = 0;
        raw[di + 2] = 0;
        raw[di + 3] = 0;
      } else {
        const [pr, pg, pb] = hexToRgb(nearestPaletteColor(rgb, palette));
        raw[di] = pr;
        raw[di + 1] = pg;
        raw[di + 2] = pb;
        raw[di + 3] = 255;
      }
    }
  }

  const trimmed = trimTransparent(raw, cols, rows);
  return { ...trimmed, cellSize: detected };
}

export function validateCoverPalette(data, width, height, file, palette = OG_PALETTE) {
  const allowed = new Set(palette.map((c) => c.toLowerCase()));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] === 0) continue;
      const hex = rgbToHex(data[i], data[i + 1], data[i + 2]);
      if (!allowed.has(hex)) {
        throw new Error(`${file}: colour ${hex} is not in OG_PALETTE`);
      }
    }
  }
}

function hitsBox(coverWidth, coverHeight, opaquePixels, cx, cy, scale, box) {
  if (!opaquePixels) {
    return cx < box.right && cx + coverWidth * scale > box.left && cy < box.bottom && cy + coverHeight * scale > box.top;
  }
  for (let row = 0; row < coverHeight; row++) {
    const py1 = cy + row * scale;
    const py2 = py1 + scale;
    if (py2 <= box.top || py1 >= box.bottom) continue;
    for (let col = 0; col < coverWidth; col++) {
      if (opaquePixels[(row * coverWidth + col) * 4 + 3] === 0) continue;
      const px1 = cx + col * scale;
      const px2 = px1 + scale;
      if (px2 > box.left && px1 < box.right) return true;
    }
  }
  return false;
}

export function placeCoverArt({
  coverWidth,
  coverHeight,
  textRight,
  textCenterY,
  cardWidth = 1200,
  cardHeight = 630,
  boxWidth = 384,
  boxHeight = 400,
  rightMargin = 48,
  minGap = 80,
  moaiBox = { x: 1200 - 32 - (160 * 288) / 655, y: 630 - 32 - 160, width: (160 * 288) / 655, height: 160 },
  moaiMargin = 16,
  opaquePixels = null,
}) {
  const paddedMoai = {
    left: moaiBox.x - moaiMargin,
    top: moaiBox.y - moaiMargin,
    right: moaiBox.x + moaiBox.width + moaiMargin,
    bottom: moaiBox.y + moaiBox.height + moaiMargin,
  };
  let scale = integerFitScale(coverWidth, coverHeight, boxWidth, boxHeight);

  while (scale > 1) {
    const w = coverWidth * scale;
    const h = coverHeight * scale;
    const defaultX = cardWidth - rightMargin - w;
    const defaultY = Math.max(24, Math.min(cardHeight - 24 - h, Math.round(textCenterY - h / 2)));

    if (defaultX - textRight < minGap) {
      scale--;
      continue;
    }

    if (!hitsBox(coverWidth, coverHeight, opaquePixels, defaultX, defaultY, scale, paddedMoai)) {
      return { x: defaultX, y: defaultY, scale };
    }

    for (let cx = defaultX - 1; cx >= Math.ceil(textRight + minGap); cx--) {
      if (!hitsBox(coverWidth, coverHeight, opaquePixels, cx, defaultY, scale, paddedMoai)) {
        return { x: cx, y: defaultY, scale };
      }
    }

    for (let cy = defaultY - 1; cy >= 24; cy--) {
      if (!hitsBox(coverWidth, coverHeight, opaquePixels, defaultX, cy, scale, paddedMoai)) {
        return { x: defaultX, y: cy, scale };
      }
    }

    scale--;
  }

  const w = coverWidth * scale;
  const h = coverHeight * scale;
  return {
    x: cardWidth - rightMargin - w,
    y: Math.max(24, Math.min(cardHeight - 24 - h, Math.round(textCenterY - h / 2))),
    scale,
  };
}

export async function processCoverImage(inputPath, outPath, cellSize) {
  const b64 = readFileSync(inputPath).toString('base64');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const decoded = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = `data:image/png;base64,${src}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const { data, width, height } = ctx.getImageData(0, 0, img.width, img.height);
      return { width, height, data: Array.from(data) };
    }, b64);

    const result = downsampleAndSnap(new Uint8ClampedArray(decoded.data), decoded.width, decoded.height, { cellSize });
    const pngB64 = await page.evaluate(({ width, height, pixels }) => {
      const c = document.createElement('canvas');
      c.width = width;
      c.height = height;
      const ctx = c.getContext('2d');
      const imgData = ctx.createImageData(width, height);
      imgData.data.set(pixels);
      ctx.putImageData(imgData, 0, 0);
      return c.toDataURL('image/png').replace(/^data:image\/png;base64,/, '');
    }, { width: result.width, height: result.height, pixels: Array.from(result.data) });

    writeFileSync(outPath, Buffer.from(pngB64, 'base64'));
    return result;
  } finally {
    await browser.close();
  }
}

if (import.meta.main) {
  const [inputPath, slug, cellArg] = process.argv.slice(2);
  const cell = cellArg === undefined ? undefined : Number(cellArg);
  if (!inputPath || !slug || (cell !== undefined && !(Number.isInteger(cell) && cell > 0))) {
    console.error('Usage: node scripts/og-art.mjs <input.png> <slug> [cell size in px]');
    process.exit(1);
  }
  const dir = join('src/app/content/blog', slug);
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) {
    console.error(`og-art: blog folder not found: ${dir}`);
    process.exit(1);
  }
  const outPath = join(dir, 'cover.png');
  const { width, height, cellSize } = await processCoverImage(inputPath, outPath, cell);
  console.log(`${outPath}: ${String(width)}x${String(height)} (cell ${String(cellSize)}px)`);
}
