import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deadLinks, externalLinks } from './external-links.mjs';

const BASE = 'https://site.example';
const answer = (body, status = 200) => new globalThis.Response(body, { status });
const site = (links, others) => async (url) => {
  if (url === `${BASE}/sitemap.xml`) return answer(`<loc>${BASE}/en/</loc><loc>${BASE}/it/</loc>`);
  if (url.startsWith(`${BASE}/`)) return answer(links.map((l) => `<a class="x" href="${l}">x</a>`).join(''));
  return others(url);
};

test('only links to other sites count, with their entities decoded', () => {
  const html = `<link href="https://fonts.example/a"><a href="/en/">a</a><a href="${BASE}/x">b</a><a target="_blank" href="https://o.example/?a=1&amp;b=2">c</a>`;
  assert.deepEqual(externalLinks(html, 'site.example'), ['https://o.example/?a=1&b=2']);
});

test('a missing domain, a 404 and a server error are dead; a refusal to bots is not', async () => {
  const links = ['https://gone.example/', 'https://missing.example/', 'https://broken.example/', 'https://refuses.example/', 'https://fine.example/'];
  const status = { missing: 404, broken: 503, refuses: 999, fine: 200 };
  const { checked, dead } = await deadLinks(BASE, site(links, async (url) => {
    const name = url.slice(8).split('.')[0];
    if (name === 'gone') throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } });
    return name === 'refuses' ? { status: status[name] } : answer('', status[name]);
  }), async () => {});
  assert.equal(checked, 5);
  assert.deepEqual(dead.map((d) => d.problem), ['ENOTFOUND', 'status 404', 'status 503']);
  assert.deepEqual(dead[0].on, ['/en/', '/it/']);
});

test('a link that answers at the second try is alive', async () => {
  let tries = 0;
  const { dead } = await deadLinks(BASE, site(['https://slow.example/'], async () => answer('', ++tries === 1 ? 502 : 200)), async () => {});
  assert.deepEqual(dead, []);
});

test('a site without pages is an error, not a pass', async () => {
  await assert.rejects(deadLinks(BASE, async () => answer('<urlset/>')), /no pages/);
});
