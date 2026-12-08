import { chromium } from 'playwright';
import { isoBounds, isoFaces, isoShadow, isoSvg, shadowCells } from '../src/app/voxel/iso.ts';
import { MOAI_BOUNDS, MOAI_FRAME, moaiVoxels } from '../src/app/voxel/moai.model.ts';
import { PHONE_GAZE, isPupil } from '../src/app/voxel/motion.ts';
import { NUTELLA_FRAME, nutellaVoxels } from '../src/app/voxel/nutella.model.ts';

const MOAI_UNIT = 16;
const NUTELLA_SIZE = 256;

const SHADOWS = {
  light: 'rgb(29 29 28 / 0.16)',
  dark: 'rgb(0 0 0 / 0.5)',
};

const MOAI_PALETTES = {
  moai: { stone: '#a3a39d', stoneDark: '#85857f', stoneLight: '#bdbdb6', eye: '#0066d4', eyeWhite: '#f2f2f2', pukao: '#ffc9a8', moss: '#bdbdb6' },
  'moai-dark': { stone: '#7d7d78', stoneDark: '#62625e', stoneLight: '#9a9a94', eye: '#0066d4', eyeWhite: '#d9d9d4', pukao: '#f0a982', moss: '#9a9a94' },
};

const NUTELLA_PALETTES = {
  nutella: { cream: '#e9d3ad', white: '#f3eee6', tan: '#d6a468', saddle: '#4a4643', ear: '#f0d9cf', black: '#16120f' },
  'nutella-dark': { cream: '#d4bf9c', white: '#ddd8d0', tan: '#c2945d', saddle: '#45413e', ear: '#dbc5bc', black: '#16120f' },
};

function buildRenders() {
  const renders = [];

  const moai = moaiVoxels();
  const eyes = moai.filter((v) => v.color === 'eye');
  const open = moai.map((v) => (v.color === 'eye' && !isPupil(eyes, v, PHONE_GAZE) ? { ...v, color: 'eyeWhite' } : v));
  const moaiShadow = shadowCells(moai, MOAI_BOUNDS.minY);
  for (const [name, palette] of Object.entries(MOAI_PALETTES)) {
    const fill = name.endsWith('-dark') ? SHADOWS.dark : SHADOWS.light;
    const shadow = `<path fill="${fill}" d="${isoShadow(moaiShadow, moai, MOAI_UNIT, MOAI_FRAME)}"/>`;
    renders.push({
      name,
      svg: isoSvg(open, palette, MOAI_UNIT, MOAI_FRAME).replace(/(<svg[^>]*>)/, `$1${shadow}`),
    });
  }

  const nutella = nutellaVoxels();
  const bounds = isoBounds(isoFaces(nutella));
  const side = Math.max(bounds.width, bounds.height) * NUTELLA_FRAME;
  const unit = NUTELLA_SIZE / side;
  const ox = Math.round(((side - bounds.width) / 2) * unit * 10) / 10;
  const oy = Math.round(((side - bounds.height) / 2) * unit * 10) / 10;
  const nutellaShadow = shadowCells(nutella, 4);
  for (const [name, palette] of Object.entries(NUTELLA_PALETTES)) {
    const fill = name.endsWith('-dark') ? SHADOWS.dark : SHADOWS.light;
    const shadow = `<path fill="${fill}" d="${isoShadow(nutellaShadow, nutella, unit, 1)}"/>`;
    const inner = isoSvg(nutella, palette, unit, 1)
      .replace('<svg ', `<svg x="${String(ox)}" y="${String(oy)}" overflow="visible" `)
      .replace(/(<svg[^>]*>)/, `$1${shadow}`);
    renders.push({
      name,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${String(NUTELLA_SIZE)}" height="${String(NUTELLA_SIZE)}" viewBox="0 0 ${String(NUTELLA_SIZE)} ${String(NUTELLA_SIZE)}">${inner}</svg>`,
    });
  }

  return renders;
}

if (import.meta.main) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  for (const { name, svg } of buildRenders()) {
    await page.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
    const figure = page.locator('svg').first();
    await figure.screenshot({ path: `public/images/${name}.png`, omitBackground: true });
    const box = await figure.boundingBox();
    console.log(`public/images/${name}.png: ${String(box?.width)} × ${String(box?.height)} CSS px (2x pixels)`);
  }
  await browser.close();
}
