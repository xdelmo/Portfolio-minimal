import { URL } from 'node:url';

export const INDEXNOW_KEY = 'de9f642274b4fea2b2bbc63239feecc2';

export function indexNowBody(sitemap, key = INDEXNOW_KEY) {
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!urlList.length) throw new Error('indexnow: the sitemap lists no URLs');
  const { origin, host } = new URL(urlList[0]);
  return { host, key, keyLocation: `${origin}/${key}.txt`, urlList };
}

export async function submitIndexNow(sitemap, send = globalThis.fetch) {
  const body = indexNowBody(sitemap);
  const res = await send('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  return { count: body.urlList.length, status: res.status };
}
