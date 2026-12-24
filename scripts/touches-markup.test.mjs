import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '..');
const touches = (...files) => spawnSync('sh', ['scripts/touches-markup.sh'], { cwd: root, input: `${files.join('\n')}\n` }).status === 0;

test('a template, inline or in its own file, and the copy ask for the whole suite', () => {
  assert.ok(touches('README.md', 'src/app/pages/home/home.html'));
  assert.ok(touches('src/app/layout/pixel-arrow.ts'));
  assert.ok(touches('src/app/content/content.it.ts'));
  assert.ok(touches('src/locale/messages.it.xlf'));
});

test('logic, unit tests, scripts and deleted files do not', () => {
  assert.ok(!touches('src/app/pixel-field/field.ts', 'src/app/pages/home/home.spec.ts', 'scripts/ship.sh', 'src/app/gone.ts'));
});
