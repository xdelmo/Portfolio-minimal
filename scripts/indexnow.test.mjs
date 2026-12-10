import assert from 'node:assert/strict';
import test from 'node:test';
import { INDEXNOW_KEY, indexNowBody, submitIndexNow } from './indexnow.mjs';

const sitemap = '<urlset><url><loc>https://www.example.com/en/</loc></url><url><loc>https://www.example.com/it/blog/x</loc></url></urlset>';

test('indexNowBody sends every sitemap URL with the key file at the root', () => {
  assert.deepEqual(indexNowBody(sitemap, 'k1'), {
    host: 'www.example.com',
    key: 'k1',
    keyLocation: 'https://www.example.com/k1.txt',
    urlList: ['https://www.example.com/en/', 'https://www.example.com/it/blog/x'],
  });
});

test('indexNowBody refuses an empty sitemap', () => {
  assert.throws(() => indexNowBody('<urlset></urlset>'), /no URLs/);
});

test('the key is 8 to 128 letters, digits or dashes', () => {
  assert.match(INDEXNOW_KEY, /^[a-zA-Z0-9-]{8,128}$/);
});

test('submitIndexNow posts the body as JSON to the IndexNow endpoint', async () => {
  let call;
  const result = await submitIndexNow(sitemap, async (url, init) => {
    call = { url, init };
    return { status: 202 };
  });
  assert.equal(call.url, 'https://api.indexnow.org/indexnow');
  assert.equal(JSON.parse(call.init.body).urlList.length, 2);
  assert.deepEqual(result, { count: 2, status: 202 });
});
