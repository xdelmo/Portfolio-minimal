import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export function keepTraces(from, to, { max = 20, now = new Date() } = {}) {
  if (!existsSync(from)) return [];
  const stamp = now.toISOString().slice(0, 19).replaceAll(':', '-');
  const kept = [];
  for (const test of readdirSync(from)) {
    const trace = join(from, test, 'trace.zip');
    if (!existsSync(trace)) continue;
    mkdirSync(to, { recursive: true });
    const copy = join(to, `${stamp}_${test}.zip`);
    copyFileSync(trace, copy);
    kept.push(copy);
  }
  if (existsSync(to)) {
    const old = readdirSync(to).filter((name) => name.endsWith('.zip')).sort().slice(0, -max);
    for (const name of old) rmSync(join(to, name));
  }
  return kept.filter((copy) => existsSync(copy));
}

export default function keepTracesAfterRun(config) {
  const kept = keepTraces(config.projects[0].outputDir, join(import.meta.dirname, '..', 'test-traces'));
  if (kept.length) console.error(`\nTraces kept (npx playwright show-trace <file>):\n${kept.map((copy) => `  ${copy}`).join('\n')}`);
}
