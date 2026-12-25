import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, devices } from '@playwright/test';

const [path = '/en/', selector] = process.argv.slice(2);
const PORT = 4310;
const root = join(import.meta.dirname, '..');
const slug = `${path} ${selector ?? ''}`.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
const name = `test-results/look-${slug}.jpg`;
const out = join(root, name);
const VIEWS = [
  { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
  { viewport: { width: 1280, height: 800 } },
].flatMap((view) => ['light', 'dark'].map((colorScheme) => ({ ...view, colorScheme })));

if (!existsSync(join(root, 'dist/portfolio/browser/en/index.html'))) {
  console.error('look: no build found, run `npm run build` first');
  process.exit(1);
}

const server = spawn(process.execPath, [join(root, 'node_modules/http-server/bin/http-server'), join(root, 'dist/portfolio/browser'), '-p', String(PORT), '-s', '-c-1']);
const browser = await chromium.launch();

async function shoot(view) {
  const context = await browser.newContext(view);
  await context.addInitScript(() => {
    globalThis.sessionStorage.setItem('intro', '1');
    globalThis.sessionStorage.setItem('smooth-scroll', 'off');
    globalThis.localStorage.setItem('moai-waved', '1');
  });
  const page = await context.newPage();
  const response = await page.goto(`http://localhost:${PORT}${path}`);
  if (!response.ok()) throw new Error(`${path} answers ${response.status()} in this build: check the path, or run \`npm run build\` again`);
  await page.waitForFunction(() => !globalThis.document.querySelector('[data-motion="pending"]'));
  if (selector) await page.locator(selector).first().evaluate((el) => {
    const { top, height } = el.getBoundingClientRect();
    const room = globalThis.innerHeight - 80;
    globalThis.scrollTo({ top: globalThis.scrollY + top - 80 - Math.max(0, (room - height) / 2), behavior: 'instant' });
  });
  await page.waitForTimeout(2500);
  const image = await page.screenshot({ type: 'jpeg', quality: 85 });
  await context.close();
  return `<img src="data:image/jpeg;base64,${image.toString('base64')}">`;
}

try {
  for (let tries = 0; !(await globalThis.fetch(`http://localhost:${PORT}/en/`).catch(() => null))?.ok; tries++) {
    if (tries === 50 || server.exitCode !== null) throw new Error(`the server did not start on port ${PORT}`);
    await new Promise((resolve) => globalThis.setTimeout(resolve, 200));
  }
  const images = await Promise.all(VIEWS.map(shoot));
  const sheet = await browser.newPage({ viewport: { width: 1426, height: 400 } });
  const [phoneLight, phoneDark, ...desktop] = images;
  await sheet.setContent(`<style>body{margin:8px;display:flex;gap:8px;background:#888}body>img{height:808px}div{display:grid;gap:8px}div img{width:640px;display:block}</style>${phoneLight}${phoneDark}<div>${desktop.join('')}</div>`);
  await sheet.waitForFunction(() => [...globalThis.document.images].every((img) => img.complete));
  mkdirSync(join(root, 'test-results'), { recursive: true });
  await sheet.screenshot({ path: out, type: 'jpeg', quality: 85, fullPage: true });
  console.log(`look: ${name} (phone light, phone dark, desktop light, desktop dark)`);
} catch (error) {
  console.error(`look: ${error.message}`);
  process.exitCode = 1;
} finally {
  await browser.close();
  server.kill();
}
