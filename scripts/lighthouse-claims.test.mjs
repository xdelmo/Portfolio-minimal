import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..');
const CLAIM = /(?:≥|at least|almeno|minimo di|threshold of|performance at|performance mobile a)\s+(\d+(?:\.\d+)?)/g;

function claims(text) {
  return text
    .split('\n')
    .filter((line) => /lighthouse/i.test(line))
    .flatMap((line) => [...line.matchAll(CLAIM)].map((m) => Number(m[1])))
    .map((n) => (n <= 1 ? Math.round(n * 100) : n))
    .filter((n) => n <= 100);
}

test('reads a threshold written as a score or as a fraction', () => {
  assert.deepEqual(claims('Lighthouse mobile ≥ 0.95\nLighthouse, almeno 90 su 100\nat least 50 people'), [95, 90]);
});

test('every Lighthouse performance threshold in the texts is the one lighthouserc.json enforces', () => {
  const enforced = JSON.parse(readFileSync(join(root, 'lighthouserc.json'), 'utf8')).ci.assert.assertions['categories:performance'][1].minScore * 100;
  const files = execFileSync('git', ['ls-files', 'src/app/content', 'handbook', '.claude/skills/edm-style', 'CLAUDE.md', ':(glob)docs/*.md', 'PRODUCT.md', 'DESIGN.md', 'README.md'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((file) => /\.(md|ts)$/.test(file));
  const found = files.flatMap((file) => claims(readFileSync(join(root, file), 'utf8')).map((score) => ({ file, score })));
  for (const locale of ['en', 'it']) {
    assert.ok(found.some(({ file }) => file.endsWith(`content.${locale}.ts`)), `no threshold read in content.${locale}.ts`);
    assert.ok(found.some(({ file }) => file.endsWith(`inside-angular-portfolio/${locale}.md`)), `no threshold read in the ${locale} article`);
  }
  assert.deepEqual(found.filter(({ score }) => score !== enforced), [], `lighthouserc.json enforces ${enforced}`);
});
