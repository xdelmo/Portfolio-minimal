import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, readlinkSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..');

test('CLAUDE.md stays under 14000 bytes, as every session loads it', () => {
  const size = statSync(join(root, 'CLAUDE.md')).size;
  assert.ok(size < 14000, `CLAUDE.md is ${size} bytes: move detail to the docs it lists under "Read before you change"`);
});

test('the closed change table of the v2 spec does not grow', () => {
  const spec = readFileSync(join(root, 'docs/superpowers/specs/2026-10-03-portfolio-v2-design.md'), 'utf8');
  const rows = spec.slice(spec.indexOf('## 17.')).match(/^\| 20\d\d-/gm).length;
  assert.equal(rows, 191, 'section 17 is closed: move the new row to docs/superpowers/changes/<issue>.md');
});

test('AGENTS.md is a relative symlink to CLAUDE.md', () => {
  const agents = join(root, 'AGENTS.md');
  assert.ok(lstatSync(agents).isSymbolicLink(), 'AGENTS.md must be a symlink, not a copy');
  assert.equal(readlinkSync(agents), 'CLAUDE.md');
});

for (const doc of ['CLAUDE.md', 'docs/architecture.md', 'docs/markup.md', 'docs/content.md', 'docs/ci.md']) test(`every file path ${doc} cites exists or is git-ignored`, () => {
  const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n');
  const cited = [...readFileSync(join(root, doc), 'utf8').matchAll(/`([\w./-]+\/[\w.-]+\.[a-z]{2,5})`/g)].map((m) => m[1]);
  const missing = [...new Set(cited)].filter(
    (p) =>
      !tracked.some((f) => f === p || f.endsWith(`/${p}`)) &&
      spawnSync('git', ['check-ignore', '-q', p], { cwd: root }).status !== 0,
  );
  const untracked = missing.filter((p) => existsSync(join(root, p)));
  assert.deepEqual(untracked, [], `${doc} cites files git does not track yet, run \`git add\`: ${untracked.join(', ')}`);
  assert.deepEqual(missing, [], `${doc} cites files that do not exist: ${missing.join(', ')}`);
});
