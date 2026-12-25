import { argv, exit } from 'node:process';
import { URL } from 'node:url';

const HEADERS = { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' };
const isDead = (status) => status === 404 || status === 410 || (status >= 500 && status < 600);

export function externalLinks(html, host) {
  return [...html.matchAll(/<a\b[^>]*?\shref="(https?:\/\/[^"]+)"/g)]
    .map((m) => m[1].replaceAll('&amp;', '&'))
    .filter((href) => new URL(href).host !== host);
}

async function problemOf(url, fetchImpl, wait) {
  let problem;
  for (let tries = 0; tries < 3; tries++) {
    if (tries) await wait(5000);
    try {
      const { status } = await fetchImpl(url, { headers: HEADERS, signal: globalThis.AbortSignal.timeout(20_000) });
      if (!isDead(status)) return null;
      problem = `status ${String(status)}`;
    } catch (error) {
      problem = String(error.cause?.code ?? error.message);
    }
  }
  return problem;
}

export async function deadLinks(base, fetchImpl = globalThis.fetch, wait = (ms) => new Promise((resolve) => globalThis.setTimeout(resolve, ms))) {
  const text = async (url) => {
    const res = await fetchImpl(url);
    if (!res.ok) throw new Error(`${url} answered ${String(res.status)}`);
    return res.text();
  };
  const pages = [...(await text(new URL('/sitemap.xml', base).href)).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!pages.length) throw new Error('the sitemap lists no pages');
  const seen = new Map();
  for (const page of pages) {
    for (const url of externalLinks(await text(page), new URL(page).host)) {
      seen.set(url, [...new Set([...(seen.get(url) ?? []), new URL(page).pathname])]);
    }
  }
  const rows = await Promise.all([...seen].map(async ([url, on]) => ({ url, on, problem: await problemOf(url, fetchImpl, wait) })));
  return { checked: rows.length, dead: rows.filter((r) => r.problem) };
}

if (import.meta.main) {
  const base = argv[2];
  if (!base) {
    console.error('Usage: node scripts/external-links.mjs <base-url>');
    exit(2);
  }
  const { checked, dead } = await deadLinks(base);
  for (const { url, on, problem } of dead) console.log(`FAIL ${url} — ${problem}, linked from ${on.slice(0, 3).join(', ')}${on.length > 3 ? ` and ${String(on.length - 3)} more pages` : ''}`);
  console.log(`${String(checked)} external links checked, ${String(dead.length)} dead`);
  exit(dead.length ? 1 : 0);
}
