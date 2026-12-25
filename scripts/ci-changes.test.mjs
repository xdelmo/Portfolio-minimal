import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { classifyFile, computePlan, parseFileLines } from './ci-changes.mjs';

test('workflow_dispatch always runs full suite without e2eChanged', () => {
  assert.deepEqual(
    computePlan({ event: 'workflow_dispatch', files: [] }),
    { fullCheck: true, build: true, e2e: true, lhci: true, e2eChanged: false },
  );
  assert.deepEqual(
    computePlan({
      event: 'workflow_dispatch',
      files: [{ status: 'modified', filename: 'README.md' }],
    }),
    { fullCheck: true, build: true, e2e: true, lhci: true, e2eChanged: false },
  );
});

test('pull_request touching only docs, agent config, or non-CI workflows uses fast check', () => {
  const files = [
    'README.md',
    'CLAUDE.md',
    'AGENTS.md',
    'LICENSE',
    'docs/release.md',
    'handbook/guida/workflow.md',
    'mkdocs.yml',
    '.agents/skills.json',
    '.impeccable/design.json',
    '.vscode/settings.json',
    '.editorconfig',
    '.gitignore',
    '.gitattributes',
    'skills-lock.json',
    '.claude/settings.json',
    '.claude/skills/edm-style/SKILL.md',
    '.github/ISSUE_TEMPLATE/task.yml',
    '.github/dependabot.yml',
    '.github/workflows/docs.yml',
    '.github/workflows/triage.yml',
  ].map((filename) => ({ status: 'modified', filename }));

  for (const file of files) {
    assert.equal(classifyFile(file.filename), 'docs', file.filename);
  }
  assert.deepEqual(
    computePlan({ event: 'pull_request', files }),
    { fullCheck: false, build: false, e2e: false, lhci: false, e2eChanged: false },
  );
});

test('pull_request touching checkOnly files runs fullCheck without build, e2e, or lhci', () => {
  const files = [
    'eslint.config.cjs',
    '.githooks/pre-commit',
    '.claude/skills/component-split/inline-size.mjs',
    'scripts/after-paint.test.mjs',
    'scripts/ship.sh',
    'scripts/touches-markup.sh',
    'scripts/ci-failures.mjs',
    'scripts/look.mjs',
    'scripts/branch-name.mjs',
    'scripts/cleanup-branches.mjs',
    'scripts/handbook-check.mjs',
    'scripts/release.mjs',
    'scripts/verify-deploy.mjs',
    'scripts/ci-changes.mjs',
    'scripts/env-check.mjs',
  ].map((filename) => ({ status: 'modified', filename }));

  for (const file of files) {
    assert.equal(classifyFile(file.filename), 'checkOnly', file.filename);
  }
  assert.deepEqual(
    computePlan({ event: 'pull_request', files }),
    { fullCheck: true, build: false, e2e: false, lhci: false, e2eChanged: false },
  );
});

test('pull_request touching e2e files skips lhci and detects changed specs only when added or modified', () => {
  assert.deepEqual(
    computePlan({
      event: 'pull_request',
      files: [{ status: 'modified', filename: 'e2e/pages.spec.ts' }],
    }),
    { fullCheck: true, build: true, e2e: true, lhci: false, e2eChanged: true },
  );
  assert.deepEqual(
    computePlan({
      event: 'pull_request',
      files: [{ status: 'added', filename: 'e2e/new.spec.ts' }],
    }),
    { fullCheck: true, build: true, e2e: true, lhci: false, e2eChanged: true },
  );
  assert.deepEqual(
    computePlan({
      event: 'pull_request',
      files: [{ status: 'removed', filename: 'e2e/old.spec.ts' }],
    }),
    { fullCheck: true, build: true, e2e: true, lhci: false, e2eChanged: false },
  );
  assert.deepEqual(
    computePlan({
      event: 'pull_request',
      files: [
        { status: 'modified', filename: 'playwright.config.ts' },
        { status: 'modified', filename: 'scripts/e2e-changed.sh' },
      ],
    }),
    { fullCheck: true, build: true, e2e: true, lhci: false, e2eChanged: false },
  );
});

test('pull_request touching lhci files runs build and lhci without e2e', () => {
  assert.deepEqual(
    computePlan({
      event: 'pull_request',
      files: [
        { status: 'modified', filename: 'lighthouserc.json' },
        { status: 'modified', filename: 'scripts/lhci.sh' },
      ],
    }),
    { fullCheck: true, build: true, e2e: false, lhci: true, e2eChanged: false },
  );
});

test('pull_request touching app files or unknown files runs full suite', () => {
  const appFiles = [
    'src/app/app.ts',
    'src/app/content/blog/post/en.md',
    'public/og/home-en.png',
    'package.json',
    'package-lock.json',
    'angular.json',
    'tsconfig.json',
    'netlify.toml',
    '.nvmrc',
    'scripts/postbuild.mjs',
    '.github/workflows/ci.yml',
    'unknown-root-file.txt',
  ];

  for (const filename of appFiles) {
    assert.equal(classifyFile(filename), 'app', filename);
    assert.deepEqual(
      computePlan({
        event: 'pull_request',
        files: [{ status: 'modified', filename }],
      }),
      { fullCheck: true, build: true, e2e: true, lhci: true, e2eChanged: false },
      filename,
    );
  }
});

test('push runs check and build for code or release bumps, and fast check for docs-only', () => {
  assert.deepEqual(
    computePlan({
      event: 'push',
      files: [
        { status: 'modified', filename: 'package.json' },
        { status: 'modified', filename: 'package-lock.json' },
      ],
    }),
    { fullCheck: true, build: true, e2e: false, lhci: false, e2eChanged: false },
  );
  assert.deepEqual(
    computePlan({
      event: 'push',
      files: [{ status: 'modified', filename: 'scripts/ship.sh' }],
    }),
    { fullCheck: true, build: false, e2e: false, lhci: false, e2eChanged: false },
  );
  assert.deepEqual(
    computePlan({
      event: 'push',
      files: [{ status: 'modified', filename: 'README.md' }],
    }),
    { fullCheck: false, build: false, e2e: false, lhci: false, e2eChanged: false },
  );
});

test('truncated or empty file list fails safe to app changes', () => {
  assert.deepEqual(
    computePlan({
      event: 'pull_request',
      files: [{ status: 'modified', filename: 'README.md' }],
      truncated: true,
    }),
    { fullCheck: true, build: true, e2e: true, lhci: true, e2eChanged: false },
  );
  assert.deepEqual(
    computePlan({ event: 'pull_request', files: [] }),
    { fullCheck: true, build: true, e2e: true, lhci: true, e2eChanged: false },
  );
  assert.deepEqual(
    computePlan({
      event: 'push',
      files: [{ status: 'modified', filename: 'README.md' }],
      truncated: true,
    }),
    { fullCheck: true, build: true, e2e: false, lhci: false, e2eChanged: false },
  );
  assert.deepEqual(
    computePlan({ event: 'push', files: [] }),
    { fullCheck: true, build: true, e2e: false, lhci: false, e2eChanged: false },
  );
});

test('parseFileLines and CLI entrypoint output GitHub Action key=value pairs', () => {
  const parsed = parseFileLines('modified\tsrc/main.ts\r\nadded\te2e/pages.spec.ts\n\n');
  assert.deepEqual(parsed, [
    { status: 'modified', filename: 'src/main.ts' },
    { status: 'added', filename: 'e2e/pages.spec.ts' },
  ]);

  const res = spawnSync(process.execPath, ['scripts/ci-changes.mjs'], {
    input: 'modified\te2e/pages.spec.ts\n',
    env: { ...process.env, EVENT_NAME: 'pull_request' },
    encoding: 'utf8',
  });
  assert.equal(res.status, 0);
  assert.equal(
    res.stdout.trim(),
    ['full_check=true', 'build=true', 'e2e=true', 'lhci=false', 'e2e_changed=true'].join('\n'),
  );
});

test('the release pull request does not repeat the changed specs: the pull requests into devel did', () => {
  const files = [{ status: 'modified', filename: 'e2e/theme.spec.ts' }];
  assert.equal(computePlan({ event: 'pull_request', files, base: 'devel' }).e2eChanged, true);
  assert.equal(computePlan({ event: 'pull_request', files, base: 'master' }).e2eChanged, false);
  assert.equal(computePlan({ event: 'pull_request', files, base: 'master' }).e2e, true);
});
