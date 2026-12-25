import { readFileSync } from 'node:fs';

const DOCS_PATTERNS = [
  /^[^/]+\.md$/,
  /^LICENSE$/,
  /^(docs|handbook|\.agents|\.impeccable|\.vscode)\//,
  /^mkdocs\.yml$/,
  /^\.(editorconfig|gitignore|gitattributes)$/,
  /^skills-lock\.json$/,
  /^\.claude\/(?!skills\/component-split\/)/,
  /^\.github\/ISSUE_TEMPLATE\//,
  /^\.github\/dependabot\.yml$/,
  /^\.github\/workflows\/(?!ci\.yml$).+\.ya?ml$/,
];

const CHECK_ONLY_PATTERNS = [
  /^eslint\.config\.cjs$/,
  /^\.githooks\//,
  /^\.claude\/skills\/component-split\//,
  /^scripts\/.*\.test\.mjs$/,
  /^scripts\/(ship\.sh|touches-markup\.sh|ci-failures\.mjs|look\.mjs|branch-name\.mjs|cleanup-branches\.mjs|handbook-check\.mjs|release\.mjs|verify-deploy\.mjs|ci-changes\.mjs|env-check\.mjs)$/,
];

const E2E_PATTERNS = [/^e2e\//, /^playwright\.config\.ts$/, /^scripts\/e2e-/];

const LHCI_PATTERNS = [/^lighthouserc\.json$/, /^scripts\/lhci\.sh$/];

export function classifyFile(filename) {
  if (DOCS_PATTERNS.some((re) => re.test(filename))) return 'docs';
  if (CHECK_ONLY_PATTERNS.some((re) => re.test(filename))) return 'checkOnly';
  if (E2E_PATTERNS.some((re) => re.test(filename))) return 'e2e';
  if (LHCI_PATTERNS.some((re) => re.test(filename))) return 'lhci';
  return 'app';
}

export function parseFileLines(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const tab = line.indexOf('\t');
      if (tab === -1) return { status: 'modified', filename: line };
      return { status: line.slice(0, tab), filename: line.slice(tab + 1) };
    });
}

export function computePlan({ event, files, truncated = false, base = '' }) {
  if (event === 'workflow_dispatch') {
    return { fullCheck: true, build: true, e2e: true, lhci: true, e2eChanged: false };
  }

  let hasApp = false;
  let hasCheckOnly = false;
  let hasE2e = false;
  let hasLhci = false;
  let hasChangedSpec = false;

  for (const file of files) {
    const kind = classifyFile(file.filename);
    if (kind === 'app') hasApp = true;
    else if (kind === 'checkOnly') hasCheckOnly = true;
    else if (kind === 'e2e') hasE2e = true;
    else if (kind === 'lhci') hasLhci = true;

    if (/^e2e\/.*\.spec\.ts$/.test(file.filename) && file.status !== 'removed') {
      hasChangedSpec = true;
    }
  }

  if (truncated || files.length === 0) {
    hasApp = true;
  }

  if (event === 'push') {
    const fullCheck = hasApp || hasCheckOnly || hasE2e || hasLhci;
    const build = hasApp || hasE2e || hasLhci;
    return { fullCheck, build, e2e: false, lhci: false, e2eChanged: false };
  }

  const fullCheck = hasApp || hasCheckOnly || hasE2e || hasLhci;
  const build = hasApp || hasE2e || hasLhci;
  const e2e = hasApp || hasE2e;
  const lhci = hasApp || hasLhci;
  return { fullCheck, build, e2e, lhci, e2eChanged: hasChangedSpec && base !== 'master' };
}

if (import.meta.main) {
  const files = parseFileLines(readFileSync(0, 'utf8'));
  const event = process.env.EVENT_NAME || 'pull_request';
  const truncated = process.argv.includes('--truncated');
  const plan = computePlan({ event, files, truncated, base: process.env.BASE_REF });
  const output = [
    `full_check=${String(plan.fullCheck)}`,
    `build=${String(plan.build)}`,
    `e2e=${String(plan.e2e)}`,
    `lhci=${String(plan.lhci)}`,
    `e2e_changed=${String(plan.e2eChanged)}`,
  ].join('\n');
  console.log(output);
}
