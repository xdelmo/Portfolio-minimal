import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { onSuccess } from '../netlify/plugins/indexnow/index.js';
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

async function withContext(context, fn) {
  const previous = process.env.CONTEXT;
  if (context === undefined) delete process.env.CONTEXT;
  else process.env.CONTEXT = context;
  try {
    await fn();
  } finally {
    if (previous === undefined) delete process.env.CONTEXT;
    else process.env.CONTEXT = previous;
  }
}

test('onSuccess skips sending on non-production deploys', async () => {
  let called = false;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    called = true;
    return { status: 202 };
  };
  const dir = mkdtempSync(join(tmpdir(), 'indexnow-'));
  try {
    writeFileSync(join(dir, 'sitemap.xml'), sitemap);
    await withContext('deploy-preview', () => onSuccess({ constants: { PUBLISH_DIR: dir } }));
    assert.equal(called, false);
  } finally {
    globalThis.fetch = originalFetch;
    rmSync(dir, { recursive: true, force: true });
  }
});

test('onSuccess does not throw when sitemap.xml is missing in production', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'indexnow-'));
  try {
    await assert.doesNotReject(() => withContext('production', () => onSuccess({ constants: { PUBLISH_DIR: dir } })));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('onSuccess sends sitemap URLs on production deploys', async () => {
  let sentBody;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    sentBody = JSON.parse(init.body);
    return { status: 202 };
  };
  const dir = mkdtempSync(join(tmpdir(), 'indexnow-'));
  try {
    writeFileSync(join(dir, 'sitemap.xml'), sitemap);
    await withContext('production', () => onSuccess({ constants: { PUBLISH_DIR: dir } }));
    assert.deepEqual(sentBody.urlList, ['https://www.example.com/en/', 'https://www.example.com/it/blog/x']);
  } finally {
    globalThis.fetch = originalFetch;
    rmSync(dir, { recursive: true, force: true });
  }
});
