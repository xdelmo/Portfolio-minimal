import { spawnSync } from 'node:child_process';
import { stripVTControlCharacters } from 'node:util';

const BLOCK = /^\s+\d+\) \[/;
const USEFUL = /^\s+\d+\) \[|^\s*(Error(?! Context)|Locator|Expected|Received|Timeout)\b|^\s*> +\d+ \||"(id|message|html|target)":/;

export function failureLines(log) {
  const lines = log
    .split(/\r?\n/)
    .map((line) => stripVTControlCharacters(line).replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z ?/, ''));
  const first = lines.findIndex((line) => BLOCK.test(line));
  if (first !== -1) return [...new Set(lines.slice(first).filter((line) => USEFUL.test(line)))].map((line) => line.slice(0, 240));
  const error = lines.findIndex((line) => line.startsWith('##[error]'));
  if (error === -1) return lines.slice(-25);
  const last = lines.findLastIndex((line) => line.startsWith('##[error]'));
  return lines.slice(Math.max(0, error - 25), Math.min(last + 1, error + 40)).map((line) => line.slice(0, 240));
}

function gh(...args) {
  return spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

function jobLog(job) {
  const path = `repos/{owner}/{repo}/actions/jobs/${job}/logs`;
  const plain = gh('api', path);
  return plain.status === 0 ? plain : gh('api', '--allow-escape-sequences', path);
}

export function parseFailedChecks(tsv) {
  return tsv
    .split(/\r?\n/)
    .map((line) => line.split('\t'))
    .filter((cols) => cols.length >= 4 && (cols[1] === 'fail' || cols[1] === 'cancel'))
    .map(([name, , , link]) => ({ name, bucket: 'fail', link }));
}

function loadFailedChecks(args) {
  const jsonAnswer = gh('pr', 'checks', ...args, '--json', 'name,bucket,link');
  if (jsonAnswer.stdout.trim()) {
    return JSON.parse(jsonAnswer.stdout).filter((check) => check.bucket === 'fail');
  }
  if (!/unknown flag: --json/.test(jsonAnswer.stderr)) {
    console.error(jsonAnswer.stderr);
    process.exit(1);
  }
  const tsvAnswer = gh('pr', 'checks', ...args);
  if (!tsvAnswer.stdout.trim()) {
    console.error(tsvAnswer.stderr);
    process.exit(1);
  }
  return parseFailedChecks(tsvAnswer.stdout);
}

if (import.meta.main) {
  const failed = loadFailedChecks(process.argv.slice(2));
  for (const { name, link } of failed) {
    console.log(`\n=== ${name}\n${link}`);
    const job = /\/job\/(\d+)/.exec(link)?.[1];
    if (!job) continue;
    const log = jobLog(job);
    console.log(log.status === 0 ? failureLines(log.stdout).join('\n') : log.stderr);
  }
  if (!failed.length) console.log('ci-failures: no failed check');
}
