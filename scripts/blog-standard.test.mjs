import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSources, parseArticle } from './blog.mjs';
import { proseLines } from './typography.test.mjs';

const STOCK = /\b(furthermore|unequivocally|seamless(ly)?|leverag(e|es|ing)|cutting-edge|game-chang(er|ing)|delve|in today’s world|senza soluzione di continuità|all’avanguardia|nel mondo di oggi|punta di diamante)\b/i;
const MAX = { title: 70, description: 180 };

const withoutComments = (code) => code.replace(/(^|\s)(\/\/|#) .*$/gm, '').replace(/[ \t]+$/gm, '');
const codeBlocks = (body) => [...body.matchAll(/^```(.*)\n([\s\S]*?)^```$/gm)].map((m) => `${m[1]}\n${withoutComments(m[2])}`);
const headings = (body) => proseLines(body).filter(([, l]) => /^#{1,6} /.test(l)).map(([, l]) => l.match(/^#+/)[0].length);

export function problems(slug, files) {
  const found = [];
  const posts = Object.fromEntries(['en', 'it'].map((l) => [l, parseArticle(files[l], `${slug}/${l}.md`)]));
  for (const [locale, { meta, body }] of Object.entries(posts)) {
    const where = `${slug}/${locale}.md`;
    for (const [key, max] of Object.entries(MAX)) if (meta[key].length > max) found.push(`${where}: ${key} is longer than ${max} characters`);
    if (meta.updated && meta.updated < meta.date) found.push(`${where}: updated is before date`);
    if (/^(#|```|[-*|>] )/.test(body)) found.push(`${where}: open with a paragraph that gives the answer`);
    if (headings(body).includes(1)) found.push(`${where}: the title is the only h1`);
    for (const [, line] of proseLines(body)) {
      const stock = STOCK.exec(line);
      if (stock) found.push(`${where}: stock phrase "${stock[0]}"`);
    }
  }
  if (headings(posts.en.body).join() !== headings(posts.it.body).join()) found.push(`${slug}: the headings differ between en.md and it.md`);
  if (codeBlocks(posts.en.body).join('\0') !== codeBlocks(posts.it.body).join('\0')) found.push(`${slug}: the code blocks differ between en.md and it.md`);
  return found;
}

test('every post follows the blog-post standard (issue #948)', async () => {
  const found = Object.entries(await readSources()).flatMap(([slug, files]) => problems(slug, files));
  assert.deepEqual(found, [], 'see .claude/skills/blog-post/SKILL.md');
});

test('the standard catches what it claims to', () => {
  const post = (body, extra = '') => `---\ntitle: T\ndescription: D\ndate: 2026-01-02\n${extra}---\n${body}`;
  const good = 'Answer.\n\n## A\n\n```js\nx = 1; // one\n```\n';
  assert.deepEqual(problems('p', { en: post(good), it: post(good.replace('one', 'uno')) }), []);
  const bad = (en, it = en) => problems('p', { en, it }).length;
  assert.equal(bad(post(good), post(good.replace('x = 1', 'x = 2'))), 1);
  assert.equal(bad(post(good), post(`${good}\n## B\n`)), 1);
  assert.equal(bad(post('# T\n')), 4);
  assert.equal(bad(post('It works seamlessly.')), 2);
  assert.equal(bad(post('A.', 'updated: 2025-01-01\n')), 2);
  assert.equal(bad(post('A.').replace('title: T', `title: ${'T'.repeat(71)}`)), 2);
});
