import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSources, parseArticle } from './blog.mjs';
import { proseLines } from './typography.test.mjs';

const STOCK = /\b(furthermore|unequivocally|seamless(ly)?|leverag(e|es|ing)|cutting-edge|game-chang(er|ing)|delve|in today’s world|senza soluzione di continuità|all’avanguardia|nel mondo di oggi|punta di diamante)\b/i;
const MAX = { title: 70, description: 180 };
const MAX_WORDS = 40;
const EVIDENCE = join(import.meta.dirname, '../docs/blog-evidence');
const EVIDENCE_SINCE = '2026-12-26';

const longSentences = (line) =>
  line.startsWith('|') ? [] : line.replace(/\]\([^)]*\)/g, ']').split(/(?<=[.!?:;])\s+/).filter((s) => s.split(/\s+/).length > MAX_WORDS);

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
      for (const long of longSentences(line)) found.push(`${where}: sentence over ${MAX_WORDS} words: "${long.slice(0, 60)}…"`);
    }
  }
  if (headings(posts.en.body).join() !== headings(posts.it.body).join()) found.push(`${slug}: the headings differ between en.md and it.md`);
  if (codeBlocks(posts.en.body).join('\0') !== codeBlocks(posts.it.body).join('\0')) found.push(`${slug}: the code blocks differ between en.md and it.md`);
  return found;
}

export function evidenceProblems(slug, changed, ledger) {
  if (ledger === undefined) return changed >= EVIDENCE_SINCE ? [`${slug}: no ledger in docs/blog-evidence/${slug}.md`] : [];
  const found = [];
  const checked = /^Checked: (\d{4}-\d{2}-\d{2}) at `[0-9a-f]{7,40}`$/m.exec(ledger);
  if (!checked) found.push(`${slug}: the ledger has no "Checked: YYYY-MM-DD at \`<commit>\`" line`);
  else if (checked[1] < changed) found.push(`${slug}: the post changed on ${changed}, after its ledger was checked on ${checked[1]}`);
  const rows = ledger.split('\n').filter((l) => l.startsWith('|')).slice(2).map((l) => l.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim()));
  if (!rows.length) found.push(`${slug}: the ledger has no rows`);
  for (const row of rows) {
    if (row.length !== 3 || !['verified', 'ask', 'cut'].includes(row[1]) || !row[2]) found.push(`${slug}: ledger row "${row[0]}" needs a claim, a state (verified, ask, cut) and its evidence`);
  }
  return found;
}

test('posts changed since the ledgers exist have one, and it is not older than the post (issue #950)', async () => {
  const sources = await readSources();
  const found = Object.entries(sources).flatMap(([slug, files]) => {
    const { meta } = parseArticle(files.en, slug);
    const file = join(EVIDENCE, `${slug}.md`);
    return evidenceProblems(slug, meta.updated ?? meta.date, existsSync(file) ? readFileSync(file, 'utf8') : undefined);
  });
  const orphans = (existsSync(EVIDENCE) ? readdirSync(EVIDENCE) : []).filter((f) => !(f.replace(/\.md$/, '') in sources));
  assert.deepEqual([...found, ...orphans.map((f) => `docs/blog-evidence/${f} has no post`)], [], 'see .claude/skills/blog-post/SKILL.md');
});

test('the ledger check catches a missing, stale or incomplete ledger', () => {
  const ledger = (date, row) => `# p\n\nChecked: ${date} at \`f554486\`\n\n| Claim | State | Evidence |\n| --- | --- | --- |\n${row}\n`;
  const good = '| A \\| B | verified | `a.mjs` |';
  assert.deepEqual(evidenceProblems('p', '2027-01-01', ledger('2027-01-01', good)), []);
  assert.deepEqual(evidenceProblems('p', '2026-12-25', undefined), []);
  assert.equal(evidenceProblems('p', '2027-01-01', undefined).length, 1);
  assert.equal(evidenceProblems('p', '2027-01-02', ledger('2027-01-01', good)).length, 1);
  assert.equal(evidenceProblems('p', '2027-01-01', ledger('2027-01-01', '| A | maybe | x |')).length, 1);
  assert.equal(evidenceProblems('p', '2027-01-01', ledger('2027-01-01', '| A | verified | |')).length, 1);
  assert.equal(evidenceProblems('p', '2027-01-01', ledger('2027-01-01', '')).length, 1);
  assert.equal(evidenceProblems('p', '2027-01-01', '# p').length, 2);
});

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
  assert.equal(bad(post(`${'word '.repeat(40)}end.`)), 2);
  assert.equal(bad(post('A.', 'updated: 2025-01-01\n')), 2);
  assert.equal(bad(post('A.').replace('title: T', `title: ${'T'.repeat(71)}`)), 2);
});
