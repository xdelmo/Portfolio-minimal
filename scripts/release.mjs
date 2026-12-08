import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { PACKAGE_JSON, parseVersion } from './version.mjs';

export function incrementVersion(version, bumpType) {
  parseVersion({ version });
  const [major, minor, patch] = version.split('-')[0].split('.').map(Number);
  switch (bumpType) {
    case 'major':
      return `${major + 1}.0.0`;
    case 'minor':
      return `${major}.${minor + 1}.0`;
    case 'patch':
      return `${major}.${minor}.${patch + 1}`;
    default:
      throw new Error(`Unknown bump type: ${bumpType}`);
  }
}

export function isBreakingChange(message) {
  return (
    /^[a-z]+(\([^)]+\))?!:/.test(message) ||
    /^BREAKING[- ]CHANGE:/im.test(message)
  );
}

export function determineBumpType(commits, prTitle = '') {
  const allMessages = [...commits, prTitle].filter(Boolean);

  if (allMessages.some((msg) => isBreakingChange(msg))) {
    return 'major';
  }

  if (allMessages.some((msg) => /^feat(\([^)]+\))?:/i.test(msg))) {
    return 'minor';
  }

  return 'patch';
}

export function releaseCommitMessage(tag) {
  return `chore(release): ${tag}`;
}

function git(args, options = {}) {
  return execFileSync('git', args, { encoding: 'utf8', ...options }).trim();
}

function getLatestSemverTag(ref = 'master') {
  try {
    return execFileSync(
      'git',
      ['describe', '--tags', '--abbrev=0', '--match', 'v*', ref],
      { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] }
    ).trim();
  } catch {
    try {
      const allTags = execFileSync(
        'git',
        ['tag', '-l', 'v*', '--sort=-v:refname'],
        { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] }
      ).trim();
      return allTags ? allTags.split('\n')[0].trim() : '';
    } catch {
      return '';
    }
  }
}

async function main(argv = process.argv.slice(2)) {
  const dryRun = argv.includes('--dry-run');
  const prIndex = argv.indexOf('--pr-number');
  const prNumber = prIndex !== -1 ? argv[prIndex + 1] : null;
  const bumpIndex = argv.indexOf('--bump');
  const explicitBump = bumpIndex !== -1 ? argv[bumpIndex + 1] : null;

  const prevTag = getLatestSemverTag('HEAD');

  let commits = [];
  let prTitle = '';

  if (prNumber) {
    try {
      const prJson = execFileSync(
        'gh',
        ['pr', 'view', prNumber, '--json', 'title,commits'],
        { encoding: 'utf8' }
      );
      const prData = JSON.parse(prJson);
      prTitle = prData.title || '';
      if (Array.isArray(prData.commits)) {
        commits = prData.commits.map((c) => c.messageHeadline || '').filter(Boolean);
      }
    } catch {
      commits = [];
    }
  }

  if (commits.length === 0) {
    const gitLogArgs = prevTag
      ? ['log', `${prevTag}..HEAD`, '--oneline']
      : ['log', '-n', '20', '--oneline'];
    const rawLog = git(gitLogArgs);
    commits = rawLog
      ? rawLog
          .split('\n')
          .map((line) => line.replace(/^[a-f0-9]+\s+/, '').trim())
          .filter(Boolean)
      : [];
  }

  const currentVersion = parseVersion(readFileSync(PACKAGE_JSON, 'utf8'));
  const bumpType = explicitBump || determineBumpType(commits, prTitle);
  const newVersion = incrementVersion(currentVersion, bumpType);
  const nextTag = `v${newVersion}`;

  console.log(`Current version: ${currentVersion}`);
  console.log(`Detected bump:   ${bumpType}`);
  console.log(`Target version:  ${newVersion} (${nextTag})`);
  console.log(`Commits count:   ${commits.length}`);

  if (dryRun) {
    console.log('Dry run complete. No files changed, no tags created.');
    return { currentVersion, newVersion, nextTag, bumpType };
  }

  execFileSync('npm', ['version', newVersion, '--no-git-tag-version'], { shell: process.platform === 'win32' });

  execFileSync('git', ['add', PACKAGE_JSON, 'package-lock.json']);
  execFileSync('git', ['commit', '-m', releaseCommitMessage(nextTag)]);
  execFileSync('git', ['tag', '-a', nextTag, '-m', `Release ${nextTag}`]);

  const pushEnv = { ...process.env, ALLOW_PROTECTED_PUSH: '1' };
  execFileSync('git', ['push', 'origin', 'master'], { env: pushEnv });
  execFileSync('git', ['push', 'origin', nextTag], { env: pushEnv });

  const releaseArgs = ['release', 'create', nextTag, '--title', nextTag, '--generate-notes'];
  if (prevTag) releaseArgs.push('--notes-start-tag', prevTag);
  execFileSync('gh', releaseArgs);

  console.log(`Successfully published release ${nextTag} on package and GitHub!`);
  return { currentVersion, newVersion, nextTag, bumpType };
}

if (import.meta.main) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
