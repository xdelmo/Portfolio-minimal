/** Adds a font preload so the web font is ready at first paint (no swap, no layout shift). */
export function withFontPreload(html, href) {
  const link = `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`;
  if (html.includes(link)) return html;
  const at = html.indexOf('<link rel="stylesheet"');
  return at === -1 ? html.replace('</head>', `${link}</head>`) : html.slice(0, at) + link + html.slice(at);
}

/** The fonts a page preloads: the sans always, the serif only where a `.voice` span uses it. */
export function fontPreloads(html, { sans, serif }) {
  return /class="(?:[^"]*\s)?voice(?:\s[^"]*)?"/.test(html) ? [sans, serif] : [sans];
}

export const INITIAL_JS_BUDGET = 146 * 1024;

export function initialScripts(html) {
  const found = new Set();
  for (const [, src] of html.matchAll(/<script[^>]*\ssrc="([^"]+)"[^>]*type="module"/g)) found.add(src);
  for (const [, src] of html.matchAll(/<script[^>]*type="module"[^>]*\ssrc="([^"]+)"/g)) found.add(src);
  for (const [, href] of html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="([^"]+)"/g)) found.add(href);
  return [...found];
}

export function staticImports(js) {
  const found = new Set();
  let i = 0;
  while (i < js.length) {
    while (i < js.length && /[\s;]/.test(js[i])) i++;
    if (!js.startsWith('import', i) || !/[\s{*'"]/.test(js[i + 6] ?? '')) break;
    const semi = js.indexOf(';', i);
    const nl = js.indexOf('\n', i);
    const end =
      nl !== -1 && (semi === -1 || nl < semi) && /["']\s*$/.test(js.slice(i, nl))
        ? nl
        : semi === -1
          ? js.length
          : semi;
    const m = /["']\.\/([^"']+\.js)["']\s*$/.exec(js.slice(i, end));
    if (!m) break;
    found.add(m[1]);
    i = end + 1;
  }
  return [...found];
}

/**
 * Published as /sw.js (issue #289). The old Gatsby site registered a service worker there (gatsby-plugin-offline,
 * scope /) that kept answering / from its cache to past visitors; a 404 on /sw.js leaves it installed, so the browser's
 * next update check must find this one: it empties the caches, unregisters itself and reloads the open pages.
 */
export const SW_KILL_SWITCH = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
  })());
});
`;
