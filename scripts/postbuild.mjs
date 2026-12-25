import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, sep } from 'node:path';
import { URL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { buildBlog, readSources } from './blog.mjs';
import { CONTENT_EN } from '../src/app/content/content.en.ts';
import { CONTENT_IT } from '../src/app/content/content.it.ts';
import { PUBLIC_REPOS } from '../src/app/content/public-repos.generated.ts';
import { onlyPublic } from '../src/app/content/public-repos.ts';
import { withScriptsAfterPaint } from './after-paint.mjs';
import { INDEXNOW_KEY } from './indexnow.mjs';
import { geoFiles } from './geo-files.mjs';
import { INITIAL_JS_BUDGET, SW_KILL_SWITCH, fontPreloads, initialScripts, staticImports, withFontPreload } from './postbuild-helpers.mjs';
import { HASHED_FILE, contentSecurityPolicy, headersFile, inlineScriptHashes } from './security-headers.mjs';
import { extractLastmod, missingGeo, extractOgImage, extractSeoLinks, redirectsFile, robotsTxt, sitemapXml } from './seo-files.mjs';

const ROOT = 'dist/portfolio/browser';
const SITE_URL = 'https://www.emanueledelmonte.it';

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((e) => e.isFile() && e.name === 'index.html')
    .map((e) => join(e.parentPath ?? e.path, e.name));
}

const pages = [];
const htmls = [];
// the initial JavaScript is measured on the home as Angular wrote it, before its scripts wait for the first paint
let homeHtml = '';
for (const locale of ['en', 'it']) {
  // the latin subset covers every glyph of both languages
  const font = (await readdir(join(ROOT, locale, 'media'))).find((name) => /^instrument-sans-latin-wdth-normal-.*\.woff2$/.test(name));
  if (!font) throw new Error(`postbuild: latin font not found in ${locale}/media`);
  const serif = (await readdir(join(ROOT, locale, 'media'))).find((name) => /^instrument-serif-latin-400-italic-.*\.woff2$/.test(name));
  if (!serif) throw new Error(`postbuild: serif font not found in ${locale}/media`);
  for (const file of await htmlFiles(join(ROOT, locale))) {
    const built = await readFile(file, 'utf8');
    if (file === join(ROOT, 'en', 'index.html')) homeHtml = built;
    const html = withScriptsAfterPaint(fontPreloads(built, { sans: `media/${font}`, serif: `media/${serif}` }).reduce(withFontPreload, built));
    await writeFile(file, html);
    htmls.push(html);
    const og = extractOgImage(html);
    if (og) {
      await readFile(join(ROOT, new URL(og).pathname)).catch(() => {
        throw new Error(`postbuild: ${og} is missing, run npm run og:images`);
      });
    }
    const links = extractSeoLinks(html);
    if (links) pages.push({ ...links, lastmod: extractLastmod(html) });
  }
}
// Angular's client-side shell is only for a server that renders on demand: published, it is a page with no title,
// canonical or h1 that a crawler could index (issue #180)
for (const locale of ['en', 'it']) await rm(join(ROOT, locale, 'index.csr.html'), { force: true });
pages.sort((a, b) => a.canonical.localeCompare(b.canonical));

if (pages.length === 0) throw new Error('postbuild: no indexable pages found, is the build output where expected?');

const isPublic = (url) => PUBLIC_REPOS.includes(url);
const blog = buildBlog(await readSources(), CONTENT_EN.projects.map((p) => p.slug));
const geo = geoFiles({ en: onlyPublic(CONTENT_EN, isPublic), it: onlyPublic(CONTENT_IT, isPublic) }, blog);
// the repositories this build links: .github/workflows/repos.yml compares them with GitHub's answer every day
await writeFile(join(ROOT, 'repos.json'), `${JSON.stringify(PUBLIC_REPOS)}\n`);
for (const file of geo) {
  await mkdir(dirname(join(ROOT, file.path)), { recursive: true });
  await writeFile(join(ROOT, file.path), file.body);
}
console.log(`postbuild: ${String(geo.length)} Markdown and llms files`);
const noGeo = missingGeo(pages, geo);
if (noGeo.length) throw new Error(`postbuild: pages without a Markdown copy or a line in llms.txt: ${noGeo.join(', ')}`);

await writeFile(join(ROOT, 'sitemap.xml'), sitemapXml(pages));
await writeFile(join(ROOT, 'robots.txt'), robotsTxt(SITE_URL));
await writeFile(join(ROOT, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
await writeFile(join(ROOT, 'sw.js'), SW_KILL_SWITCH);
const licenses = [
  'dist/portfolio/3rdpartylicenses.txt',
  'node_modules/@fontsource-variable/instrument-sans/LICENSE',
  'node_modules/@fontsource/instrument-serif/LICENSE',
];
await writeFile(join(ROOT, 'licenses.txt'), (await Promise.all(licenses.map((file) => readFile(file, 'utf8')))).join(`\n${'-'.repeat(80)}\n`));
await writeFile(join(ROOT, '_redirects'), redirectsFile(pages));
const hashes = inlineScriptHashes(htmls);
const hashed = (await readdir(ROOT, { recursive: true })).map((path) => path.split(sep).join('/')).filter((path) => HASHED_FILE.test(path)).sort();
await writeFile(join(ROOT, '_headers'), headersFile(contentSecurityPolicy(hashes), hashed));
console.log(`postbuild: sitemap.xml with ${pages.length} pages, robots.txt, _redirects, _headers (${hashes.length} inline script hashes, ${hashed.length} hashed files cached)`);

const seen = new Set();
const queue = initialScripts(homeHtml);
let initialBytes = 0;
while (queue.length) {
  const file = queue.shift();
  if (seen.has(file)) continue;
  seen.add(file);
  const buf = await readFile(join(ROOT, 'en', file));
  initialBytes += gzipSync(buf).length;
  for (const dep of staticImports(buf.toString('utf8'))) {
    if (!seen.has(dep)) queue.push(dep);
  }
}
console.log(`postbuild: initial JavaScript ${(initialBytes / 1024).toFixed(1)} KB gzip (budget ${String(INITIAL_JS_BUDGET / 1024)} KB)`);
if (initialBytes > INITIAL_JS_BUDGET) throw new Error('postbuild: initial JavaScript is over budget');
