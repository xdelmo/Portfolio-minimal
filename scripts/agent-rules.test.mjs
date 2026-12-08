import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { lstatSync, readFileSync, readlinkSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..');

test('CLAUDE.md stays under the 24000 bytes agy reads', () => {
  const size = statSync(join(root, 'CLAUDE.md')).size;
  assert.ok(size < 24000, `CLAUDE.md is ${size} bytes: move detail to handbook/ or CODING_STANDARDS.md`);
});

test('AGENTS.md is a relative symlink to CLAUDE.md', () => {
  const agents = join(root, 'AGENTS.md');
  assert.ok(lstatSync(agents).isSymbolicLink(), 'AGENTS.md must be a symlink, not a copy');
  assert.equal(readlinkSync(agents), 'CLAUDE.md');
});

test('every file path CLAUDE.md cites exists or is git-ignored', () => {
  const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n');
  const cited = [...readFileSync(join(root, 'CLAUDE.md'), 'utf8').matchAll(/`([\w./-]+\/[\w.-]+\.[a-z]{2,5})`/g)].map((m) => m[1]);
  const missing = [...new Set(cited)].filter(
    (p) =>
      !tracked.some((f) => f === p || f.endsWith(`/${p}`)) &&
      spawnSync('git', ['check-ignore', '-q', p], { cwd: root }).status !== 0,
  );
  assert.deepEqual(missing, [], `CLAUDE.md cites files that do not exist: ${missing.join(', ')}`);
});
