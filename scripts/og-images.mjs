/* global document, Image */
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { buildBlog, readSources } from './blog.mjs';
import { placeCoverArt, validateCoverPalette } from './og-art.mjs';
import { OG_PALETTE, PIXELS } from './og-palette.mjs';
import { CONTENT_EN } from '../src/app/content/content.en.ts';
import { CONTENT_IT } from '../src/app/content/content.it.ts';
import { voices } from '../src/app/content/voices.ts';
import { isoShadow, shadowCells } from '../src/app/voxel/iso.ts';
import { MOAI_BOUNDS, MOAI_FRAME, moaiVoxels } from '../src/app/voxel/moai.model.ts';
import { CLOUD_CELL, cloudDepth, hash, layout, tone } from '../src/app/pixel-field/field.ts';

const W = 1200;
const H = 630;
const BG = '#121212';
const FG = 'rgb(255 255 255 / 0.87)';
const MUTED = '#aaaaaa';
const CLOUD_ALPHA = 0.78;
const b64 = (path) => readFileSync(path).toString('base64');
const SANS = b64('node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wdth-normal.woff2');
const SERIF = b64('node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2');
const MOAI = b64('public/images/moai.png');
const voxels = moaiVoxels();
const SHADOW = `<svg class="shadow" viewBox="0 0 288 655" fill="rgb(0 0 0 / 0.5)"><path d="${isoShadow(shadowCells(voxels, MOAI_BOUNDS.minY), voxels, 16, MOAI_FRAME)}"/></svg>`;
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function cloud(boxes, seed) {
  const l = layout(W, H);
  const shift = Math.floor(hash(seed) * 4096);
  let rects = '';
  for (let row = 0; row < l.rows; row++) {
    for (let col = 0; col < l.cols; col++) {
      const depth = cloudDepth(col, row, l, boxes, shift);
      if (depth <= 0) continue;
      const shade = hash(((col - shift) * 37 + row * 67 + 3) & 0xffff);
      rects += `<rect x="${String(l.x0 + col * CLOUD_CELL)}" y="${String(l.y0 + row * CLOUD_CELL)}" width="${String(CLOUD_CELL)}" height="${String(CLOUD_CELL)}" fill="${PIXELS[tone(depth, shade, col, row)]}"/>`;
    }
  }
  return `<svg width="${String(W)}" height="${String(H)}" shape-rendering="crispEdges" opacity="${String(CLOUD_ALPHA)}">${rects}</svg>`;
}

async function loadCover(page, coverPath, cache) {
  if (cache.has(coverPath)) return cache.get(coverPath);
  const coverB64 = b64(coverPath);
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
  }, coverB64);
  const data = new Uint8ClampedArray(decoded.data);
  validateCoverPalette(data, decoded.width, decoded.height, coverPath, OG_PALETTE);
  const cover = { width: decoded.width, height: decoded.height, data, b64: coverB64 };
  cache.set(coverPath, cover);
  return cover;
}

const BLOG = buildBlog(await readSources(), CONTENT_EN.projects.map((p) => p.slug));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
const coverCache = new Map();

for (const [locale, c] of [['en', CONTENT_EN], ['it', CONTENT_IT]]) {
  const [method, voice] = voices(c.hero.headline, c.hero.voice);
  const byline = escape(`${c.person.name}, ${c.person.role}`);
  const cards = [
    ['home', `${escape(method)} <em>${escape(voice)}</em>`],
    ...c.projects.map((p) => [p.slug, escape(p.title)]),
    ['blog', 'Blog'],
    ...BLOG[locale].map((a) => [`blog-${a.slug}`, escape(a.title), `src/app/content/blog/${a.slug}/cover.png`]),
  ];
  for (const [key, title, coverPath] of cards) {
    if (coverPath && existsSync(coverPath)) {
      const cover = await loadCover(page, coverPath, coverCache);
      await page.setContent(`<style>
        @font-face { font-family: 'Instrument Sans'; src: url(data:font/woff2;base64,${SANS}) format('woff2'); font-weight: 400 700; font-stretch: 75% 100%; }
        body { margin: 0; width: ${String(W)}px; height: ${String(H)}px; overflow: hidden; background: ${BG}; color: ${FG}; font-family: 'Instrument Sans'; }
        svg, img { position: absolute; }
        .moai, .shadow { right: 32px; bottom: 32px; height: 160px; width: ${String((160 * 288) / 655)}px; }
        .cover { image-rendering: pixelated; }
        main { position: absolute; top: 0; bottom: 0; left: 64px; display: flex; flex-direction: column; justify-content: center; }
        h1 { margin: 0; max-width: 640px; font-size: 56px; line-height: 1.08; font-weight: 600; font-variation-settings: 'wdth' 100; letter-spacing: -0.01em; text-wrap: balance; }
        p { margin: 32px 0 0; max-width: 640px; font-size: 24px; line-height: 1.3; letter-spacing: 0.01em; color: ${MUTED}; text-wrap: balance; }
      </style>
      ${SHADOW}<img class="moai" alt="" src="data:image/png;base64,${MOAI}"><main><h1>${title}</h1><p>${byline}</p></main>`);
      await page.evaluate('document.fonts.ready.then(() => true)');
      const { textRight, textCenterY } = await page.evaluate(() => {
        const h1 = document.querySelector('h1');
        for (let size = 56; size > 48 && h1.getBoundingClientRect().height > size * 1.08 * 2 + 1; size -= 8) {
          h1.style.fontSize = `${String(size - 8)}px`;
        }
        const rects = [...document.querySelectorAll('h1, p')].flatMap((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return [...range.getClientRects()];
        });
        const h1Rect = h1.getBoundingClientRect();
        const pRect = document.querySelector('p').getBoundingClientRect();
        return {
          textRight: Math.max(...rects.map((r) => r.right)),
          textCenterY: (h1Rect.top + pRect.bottom) / 2,
        };
      });
      const { x, y, scale } = placeCoverArt({
        coverWidth: cover.width,
        coverHeight: cover.height,
        textRight,
        textCenterY,
        opaquePixels: cover.data,
      });
      await page.evaluate(({ b64Src, left, top, width, height }) => {
        const img = document.createElement('img');
        img.className = 'cover';
        img.alt = '';
        img.src = `data:image/png;base64,${b64Src}`;
        img.style.left = `${String(left)}px`;
        img.style.top = `${String(top)}px`;
        img.style.width = `${String(width)}px`;
        img.style.height = `${String(height)}px`;
        document.body.appendChild(img);
      }, { b64Src: cover.b64, left: x, top: y, width: cover.width * scale, height: cover.height * scale });
      await page.screenshot({ path: `public/og/${locale}-${key}.png` });
      continue;
    }

    await page.setContent(`<style>
      @font-face { font-family: 'Instrument Sans'; src: url(data:font/woff2;base64,${SANS}) format('woff2'); font-weight: 400 700; font-stretch: 75% 100%; }
      @font-face { font-family: 'Instrument Serif'; src: url(data:font/woff2;base64,${SERIF}) format('woff2'); font-style: italic; }
      body { margin: 0; width: ${String(W)}px; height: ${String(H)}px; overflow: hidden; background: ${BG}; color: ${FG}; font-family: 'Instrument Sans'; }
      svg, img { position: absolute; }
      img, .shadow { right: 32px; bottom: 32px; height: 160px; width: ${String((160 * 288) / 655)}px; }
      main { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
      h1 { margin: 0; max-width: 600px; font-size: 72px; line-height: 1.08; font-weight: 600; font-variation-settings: 'wdth' 100; letter-spacing: -0.01em; text-wrap: balance; }
      em { font-family: 'Instrument Serif'; font-weight: 400; font-size: 1.14em; line-height: 0.9; }
      p { margin: 32px 0 0; max-width: 560px; font-size: 32px; line-height: 1.3; letter-spacing: 0.01em; color: ${MUTED}; text-wrap: balance; }
    </style>
    ${SHADOW}<img alt="" src="data:image/png;base64,${MOAI}"><main><h1>${title}</h1><p>${byline}</p></main>`);
    await page.evaluate('document.fonts.ready.then(() => true)');
    const boxes = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      for (let size = 72; size > 48 && h1.getBoundingClientRect().height > size * 1.08 * 3 + 1; size -= 8) h1.style.fontSize = `${String(size - 8)}px`;
      return [...document.querySelectorAll('h1, p')].flatMap((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()].map((r) => ({ x: r.x, y: r.y, w: r.width, h: r.height }));
      });
    });
    await page.evaluate((svg) => document.body.insertAdjacentHTML('afterbegin', svg), cloud(boxes, [...key].reduce((n, ch) => n * 31 + ch.charCodeAt(0), 7) & 0xffff));
    await page.screenshot({ path: `public/og/${locale}-${key}.png` });
  }
}
await browser.close();
console.log('public/og: done');
