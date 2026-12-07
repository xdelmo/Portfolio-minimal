import assert from 'node:assert/strict';
import { lstatSync, readlinkSync, statSync } from 'node:fs';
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
