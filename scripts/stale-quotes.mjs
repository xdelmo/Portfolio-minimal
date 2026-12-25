import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = join(import.meta.dirname, '..');
const SOURCES = ['src/app/content/content.en.ts', 'src/app/content/content.it.ts', 'src/app/**/*.html', 'src/locale/messages.it.xlf'];
const DOCS = ['*.md', 'handbook/**/*.md', '.claude/skills/edm-style/SKILL.md'];
const TEXT = /'((?:[^'\\]|\\.)+)'|"((?:[^"\\]|\\.)+)"|>([^<>{}]+)</g;

const plain = (text) => text.replace(/\\(['"])/g, '$1').replace(/’/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

const texts = (line) =>
  [...line.matchAll(TEXT)].map((m) => plain(m[1] ?? m[2] ?? m[3])).filter((text) => text.length >= 8 && text.includes(' '));

export function staleQuotes(diff, source, docs) {
  const current = new Set(source.split('\n').flatMap(texts));
  const removed = diff.split('\n').filter((line) => line.startsWith('-') && !line.startsWith('---'));
  const gone = [...new Set(removed.flatMap(texts))].filter((text) => !current.has(text));
  return docs.flatMap(({ file, text }) =>
    text.split('\n').flatMap((line, i) => gone.filter((quote) => plain(line).includes(quote)).map((quote) => `${file}:${i + 1}: "${quote}"`)),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8 });
  const read = (specs) =>
    git('ls-files', '--', ...specs.map((spec) => `:(glob)${spec}`))
      .split('\n')
      .filter((file) => file && file !== 'AGENTS.md')
      .map((file) => ({ file, text: readFileSync(join(root, file), 'utf8') }));
  const base = git('merge-base', 'origin/devel', 'HEAD').trim();
  const diff = git('diff', '-U0', base, 'HEAD', '--', ...SOURCES.map((spec) => `:(glob)${spec}`));
  const stale = staleQuotes(diff, read(SOURCES).map(({ text }) => text).join('\n'), read(DOCS));
  if (stale.length) {
    console.error(`These docs still quote a text this branch removed:\n${stale.map((line) => `  ${line}`).join('\n')}`);
    process.exitCode = 1;
  }
}
