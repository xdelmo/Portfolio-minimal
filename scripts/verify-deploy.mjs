// Checks a Netlify deploy against the redirect, 404, SEO/GEO and security header rules (spec §8, §9, §14).
// Usage: npm run verify:deploy -- https://deploy-preview-<n>--<site>.netlify.app
import { argv, exit } from 'node:process';
import { URL } from 'node:url';
import { INDEXNOW_KEY } from './indexnow.mjs';

const it = { 'accept-language': 'it-IT,it;q=0.9,en;q=0.8' };

export const CHECKS = [
  { name: '/ with it-IT goes to /it/', path: '/', headers: it, status: 302, location: '/it/' },
  { name: '/ with it-CH goes to /it/', path: '/', headers: { 'accept-language': 'it-CH' }, status: 302, location: '/it/' },
  { name: '/ with de-DE goes to /en/', path: '/', headers: { 'accept-language': 'de-DE,de;q=0.9' }, status: 302, location: '/en/' },
  { name: '/ with it-IT and nf_lang=en goes to /en/', path: '/', headers: { ...it, cookie: 'nf_lang=en' }, status: 302, location: '/en/' },
  { name: 'legacy /privacy goes to the Italian privacy page', path: '/privacy', status: 301, location: '/it/privacy/' },
  { name: 'third-party licenses', path: '/licenses.txt', status: 200, contains: 'SIL OPEN FONT LICENSE' },
  { name: 'Italian privacy page', path: '/it/privacy/', status: 200, contains: '<html lang="it"' },
  { name: 'legacy /blog/x goes to the Italian blog', path: '/blog/x', status: 301, location: '/it/blog/' },
  ...['/imprint', '/my-first-article'].map((path) => ({ name: `legacy ${path} goes to /it/`, path, status: 301, location: '/it/' })),
  { name: 'English home', path: '/en/', status: 200, contains: '<html lang="en"' },
  { name: 'Italian case study answers at its canonical URL, no trailing-slash redirect', path: '/it/work/apexflow', status: 200, contains: 'ApexFlow' },
  { name: 'wrong slug /en/work/apexflw is a 404', path: '/en/work/apexflw', status: 404, contains: 'A wild 404 appeared' },
  { name: 'wrong slug /it/work/apexflw is an Italian 404', path: '/it/work/apexflw', status: 404, contains: 'È apparso un 404 selvatico' },
  { name: 'unknown root URL with it-IT is an Italian 404', path: '/nope', headers: it, status: 404, contains: 'È apparso un 404 selvatico' },
  { name: "Angular's client-side shell is not published", path: '/en/index.csr.html', status: 404 },
  { name: 'sitemap.xml', path: '/sitemap.xml', status: 200, contains: '<urlset' },
  { name: 'robots.txt allows AI crawlers', path: '/robots.txt', status: 200, contains: 'ClaudeBot' },
  { name: "/sw.js retires the old Gatsby service worker (issue #289)", path: '/sw.js', status: 200, contains: 'unregister()' },
  { name: 'web app manifest (issue #355)', path: '/it/manifest.webmanifest', status: 200, contentType: 'application/manifest+json', contains: '"maskable"' },
  { name: 'llms.txt', path: '/llms.txt', status: 200, contains: '# Emanuele Del Monte' },
  { name: 'Atom feed of the Italian blog (issue #790)', path: '/it/feed.xml', status: 200, contentType: 'application/atom+xml', contains: '<entry>' },
  { name: 'IndexNow key file at the root (issue #790)', path: `/${INDEXNOW_KEY}.txt`, status: 200, contains: INDEXNOW_KEY },
  { name: 'index.md is served as Markdown', path: '/en/index.md', status: 200, contentType: 'text/markdown', contains: '# Emanuele Del Monte' },
  { name: 'og image for the Italian home', path: '/it/og/it-home.png', status: 200, contentType: 'image/png' },
  // issue #113: the _headers file postbuild writes
  {
    name: 'security headers on a page',
    path: '/en/',
    status: 200,
    headerHas: {
      'content-security-policy': "script-src 'self' 'sha256-",
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'strict-transport-security': 'max-age=',
    },
  },
  // issue #153: hashed build files are cached for a year; the name of main changes with every build, so read it from the page
  {
    name: 'a hashed script is cached for a year',
    pathFrom: { page: '/en/', pattern: /"(main-[\w-]{8}\.js)"/ },
    status: 200,
    headerHas: { 'cache-control': 'immutable' },
  },
];

/** The path a check asks for: its own, or one read from a page (`pathFrom`), resolved against that page. */
async function pathOf(base, fetchImpl, c) {
  if (!c.pathFrom) return new URL(c.path, base);
  const page = new URL(c.pathFrom.page, base);
  const found = (await (await fetchImpl(page)).text()).match(c.pathFrom.pattern);
  if (!found) throw new Error(`${c.pathFrom.page} has no ${String(c.pathFrom.pattern)}`);
  return new URL(found[1], page);
}

async function check(base, fetchImpl, c) {
  try {
    const res = await fetchImpl(await pathOf(base, fetchImpl, c), { redirect: 'manual', headers: c.headers ?? {} });
    const problems = [];
    if (res.status !== c.status) problems.push(`status ${String(res.status)}, expected ${String(c.status)}`);
    if (c.location) {
      const got = res.headers.get('location');
      if (!got || new URL(got, base).href !== new URL(c.location, base).href) problems.push(`location ${String(got)}, expected ${c.location}`);
    }
    if (c.contentType && !(res.headers.get('content-type') ?? '').startsWith(c.contentType)) problems.push(`content-type ${String(res.headers.get('content-type'))}`);
    for (const [header, part] of Object.entries(c.headerHas ?? {})) {
      if (!(res.headers.get(header) ?? '').includes(part)) problems.push(`${header} lacks "${part}"`);
    }
    if (c.contains && !(await res.text()).includes(c.contains)) problems.push(`body lacks "${c.contains}"`);
    return { name: c.name, ok: problems.length === 0, detail: problems.join('; ') };
  } catch (error) {
    return { name: c.name, ok: false, detail: String(error) };
  }
}

export async function runChecks(base, fetchImpl = globalThis.fetch, checks = CHECKS) {
  const rows = [];
  for (const c of checks) rows.push(await check(base, fetchImpl, c));
  return rows;
}

if (import.meta.main) {
  const base = argv[2];
  if (!base) {
    console.error('Usage: npm run verify:deploy -- <base-url>');
    exit(2);
  }
  const rows = await runChecks(base);
  for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
  exit(rows.every((r) => r.ok) ? 0 : 1);
}
