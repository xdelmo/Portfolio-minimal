// Unit tests for scripts/release.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  determineBumpType,
  incrementVersion,
  isBreakingChange,
  releaseCommitMessage,
} from './release.mjs';

test('incrementVersion handles patch, minor and major', () => {
  assert.equal(incrementVersion('2.1.0', 'patch'), '2.1.1');
  assert.equal(incrementVersion('2.1.0', 'minor'), '2.2.0');
  assert.equal(incrementVersion('2.1.0', 'major'), '3.0.0');
  assert.throws(() => incrementVersion('2.1.0', 'other'), /Unknown bump type/);
  assert.throws(() => incrementVersion('invalid', 'patch'), /Invalid or missing version/);
});

test('isBreakingChange detects exclamation marks and BREAKING CHANGE footer', () => {
  assert.equal(isBreakingChange('feat!: breaking overhaul'), true);
  assert.equal(isBreakingChange('fix(api)!: remove old endpoint'), true);
  assert.equal(
    isBreakingChange('refactor: rewrite data\n\nBREAKING CHANGE: removed deprecated method'),
    true
  );
  assert.equal(
    isBreakingChange('chore: cleanup\n\nBREAKING-CHANGE: changes config format'),
    true
  );
  assert.equal(isBreakingChange('feat: normal feature'), false);
  assert.equal(isBreakingChange('fix: simple bugfix'), false);
});

test('determineBumpType chooses highest severity from commits and PR title', () => {
  // Only patch commits
  assert.equal(determineBumpType(['fix: fix typo', 'chore: update deps']), 'patch');

  // One feat commit promotes to minor
  assert.equal(
    determineBumpType(['fix: bug', 'feat: add dark mode toggle', 'docs: update readme']),
    'minor'
  );

  // PR title feat promotes to minor even if commits are fix
  assert.equal(determineBumpType(['fix: bug'], 'feat: support multiple languages'), 'minor');

  // Breaking change promotes to major even with feat and fix
  assert.equal(
    determineBumpType(['feat: add new API', 'fix!: break backward compatibility']),
    'major'
  );
  assert.equal(
    determineBumpType(['feat: something'], 'refactor!: breaking overhaul (#100)'),
    'major'
  );
});

test('releaseCommitMessage never asks Netlify to skip the deploy (issue #386)', () => {
  const message = releaseCommitMessage('v2.3.1');
  assert.equal(message, 'chore(release): v2.3.1');
  assert.doesNotMatch(message, /\[(skip|ci skip|no ci)[^\]]*\]/i);
});
