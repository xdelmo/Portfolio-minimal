import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';

export function summarize(report) {
  const tests = new Map();
  const walk = (suite) => {
    for (const child of suite.suites ?? []) walk(child);
    for (const spec of suite.specs ?? []) {
      for (const { projectName, results } of spec.tests) {
        const name = `[${projectName}] ${spec.file}:${spec.line} ${spec.title}`;
        const entry = tests.get(name) ?? { name, outcomes: {}, seconds: [], error: undefined };
        tests.set(name, entry);
        for (const { status, duration, errors } of results) {
          entry.outcomes[status] = (entry.outcomes[status] ?? 0) + 1;
          entry.seconds.push(duration / 1000);
          entry.error ??= errors?.[0]?.message && stripVTControlCharacters(errors[0].message).split('\n').slice(0, 5).join('\n');
        }
      }
    }
  };
  walk(report);
  return [...tests.values()].map(({ seconds, ...entry }) => {
    const sorted = seconds.sort((a, b) => a - b);
    return { ...entry, min: sorted[0], median: sorted[Math.floor(sorted.length / 2)], max: sorted.at(-1) };
  });
}

if (import.meta.main) {
  const [times, ...args] = process.argv.slice(2);
  if (!/^[1-9]\d*$/.test(times ?? '') || args.length === 0) {
    console.error('usage: npm run e2e:repeat -- <times> <playwright arguments>, e.g. 20 e2e/menu.spec.ts --project=android');
    process.exit(2);
  }
  const cli = join(import.meta.dirname, '..', 'node_modules', '@playwright', 'test', 'cli.js');
  const run = spawnSync(process.execPath, [cli, 'test', ...args, `--repeat-each=${times}`, '--reporter=json'], {
    encoding: 'utf8',
    maxBuffer: 2 ** 29,
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  if (run.error) throw run.error;
  const report = JSON.parse(run.stdout.slice(run.stdout.indexOf('{')));
  for (const { message } of report.errors) console.error(stripVTControlCharacters(message));
  for (const { name, outcomes, min, median, max, error } of summarize(report)) {
    const counts = Object.entries(outcomes).map(([status, count]) => `${count} ${status}`);
    console.log(`${name}\n  ${counts.join(', ')}; seconds ${[min, median, max].map((s) => s.toFixed(1)).join(' / ')} (min / median / max)`);
    if (error) console.log(error.replace(/^/gm, '    '));
  }
  process.exit(run.status ?? 1);
}
