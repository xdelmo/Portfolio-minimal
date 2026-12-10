import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MIN_RUNS = 2;

export function firstFailures(report) {
  const out = [];
  const walk = (suite, path) => {
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests ?? []) {
        const first = t.results?.[0];
        if (first && first.status !== 'passed' && first.status !== 'skipped') {
          out.push({ file: spec.file, title: [...path, spec.title].join(' › '), project: t.projectName });
        }
      }
    }
    for (const child of suite.suites ?? []) walk(child, [...path, child.title]);
  };
  for (const suite of report.suites ?? []) walk(suite, []);
  return out;
}

export function tally(records, changedByRun, minRuns = MIN_RUNS) {
  const groups = new Map();
  for (const r of records) {
    if (changedByRun.get(r.run)?.includes(`e2e/${r.file}`)) continue;
    const key = `${r.file} › ${r.title}`;
    const g = groups.get(key) ?? { key, runs: new Set(), projects: new Set() };
    g.runs.add(r.run);
    g.projects.add(r.project);
    groups.set(key, g);
  }
  return [...groups.values()]
    .filter((g) => g.runs.size >= minRuns)
    .map((g) => ({ key: g.key, runs: [...g.runs].sort(), projects: [...g.projects].sort() }))
    .sort((a, b) => b.runs.length - a.runs.length || a.key.localeCompare(b.key));
}

export const issueTitle = (key) => `e2e: unstable test ${key}`;

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

function readArtifacts(dir) {
  const records = [];
  const visit = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, entry.name);
      if (entry.isDirectory()) visit(p);
      else if (entry.name === 'first-failures.json') {
        const { run, failures } = JSON.parse(readFileSync(p, 'utf8'));
        for (const f of failures) records.push({ ...f, run: String(run) });
      }
    }
  };
  visit(dir);
  return records;
}

function changedFiles(repo, run) {
  const pr = gh('api', `repos/${repo}/actions/runs/${run}`, '--jq', '.pull_requests[0].number // empty').trim();
  if (!pr) return [];
  return gh('api', '--paginate', `repos/${repo}/pulls/${pr}/files`, '--jq', '.[].filename').split('\n').filter(Boolean);
}

function scan(repo, days) {
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  const runs = JSON.parse(gh('run', 'list', '-R', repo, '--workflow', 'ci.yml', '--created', `>=${since}`, '--limit', '500', '--json', 'databaseId'));
  const dir = mkdtempSync(join(tmpdir(), 'flaky-'));
  for (const { databaseId } of runs) {
    try {
      execFileSync('gh', ['run', 'download', String(databaseId), '-R', repo, '-p', 'first-failures-*', '-D', join(dir, String(databaseId))], { stdio: 'ignore' });
    } catch {
      continue;
    }
  }
  const records = readArtifacts(dir);
  const changedByRun = new Map([...new Set(records.map((r) => r.run))].map((run) => [run, changedFiles(repo, run)]));
  const found = tally(records, changedByRun);
  console.log(`flaky: ${runs.length} runs since ${since}, ${records.length} first-attempt failures, ${found.length} unstable tests`);
  const open = JSON.parse(gh('issue', 'list', '-R', repo, '--state', 'open', '--limit', '200', '--json', 'number,title'));
  for (const f of found) {
    const title = issueTitle(f.key);
    const links = f.runs.map((run) => `- https://github.com/${repo}/actions/runs/${run}`).join('\n');
    const body = `Failed on its first attempt in ${f.runs.length} CI runs since ${since} (${f.projects.join(', ')}), in pull requests that do not change its spec:\n\n${links}\n\nFound by \`flaky-scan.yml\`. A run whose job failed keeps the trace in its \`reports-*\` artifact.`;
    const existing = open.find((i) => i.title === title);
    if (existing) gh('issue', 'comment', String(existing.number), '-R', repo, '--body', body);
    else gh('issue', 'create', '-R', repo, '--title', title, '--body', body);
    console.log(`flaky: ${existing ? `commented on #${existing.number}` : 'opened'} ${title}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === 'extract') {
    if (!existsSync(a)) process.exit(0);
    writeFileSync(b, JSON.stringify({ run: process.env['GITHUB_RUN_ID'] ?? 'local', failures: firstFailures(JSON.parse(readFileSync(a, 'utf8'))) }));
  } else if (cmd === 'scan') {
    scan(process.env['GITHUB_REPOSITORY'] ?? 'xdelmo/Portfolio-minimal', Number(a ?? 7));
  } else {
    console.error('usage: flaky.mjs extract <report.json> <out.json> | scan [days]');
    process.exit(1);
  }
}
