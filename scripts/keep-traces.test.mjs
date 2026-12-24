import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { keepTraces } from './keep-traces.mjs';

test('traces outlive the next run, and only the newest stay', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'traces-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const from = join(root, 'test-results');
  const to = join(root, 'test-traces');
  const run = (name, day) => {
    rmSync(from, { recursive: true, force: true });
    mkdirSync(join(from, name), { recursive: true });
    mkdirSync(join(from, 'no-trace'));
    writeFileSync(join(from, name, 'trace.zip'), name);
    return keepTraces(from, to, { max: 2, now: new Date(`2026-12-${day}T10:00:00Z`) });
  };
  assert.deepEqual(run('menu', 20), [join(to, '2026-12-20T10-00-00_menu.zip')]);
  run('card', 21);
  run('hero', 22);
  assert.deepEqual(readdirSync(to).sort(), ['2026-12-21T10-00-00_card.zip', '2026-12-22T10-00-00_hero.zip']);
  assert.deepEqual(keepTraces(join(root, 'missing'), to), []);
});
