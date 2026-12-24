import { defineConfig, devices } from '@playwright/test';
import { release } from 'node:os';

// Playwright's WebKit build for macOS 14 (Darwin 23) is frozen and no longer speaks the current protocol, and on
// the Linux PC (Ubuntu 26.04, not a platform Playwright supports) WebKit launches but canvas animations never
// advance. WebKit projects run in CI, on macOS >= 15 and inside CI's image (scripts/e2e-webkit.sh sets PW_WEBKIT).
const webkitAvailable =
  !!process.env['CI'] || !!process.env['PW_WEBKIT'] || (process.platform === 'darwin' && Number(release().split('.')[0]) >= 24);

const CHROMIUM_ONLY = [/\/(links|repos|manifest|privacy|fixtures)\.spec\.ts$/];
const MOBILE_ONLY = [/\/touch\.spec\.ts$/];
const DESKTOP_ONLY = [/\/idle\.spec\.ts$/];
const CHROMIUM_GPU = process.platform === 'darwin' && !process.env['CI'] ? { launchOptions: { args: ['--use-angle=metal'] } } : {};
const QUARANTINE = process.env['QUARANTINE'] === '1';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env['CI'],
  grep: QUARANTINE ? /@quarantine/ : undefined,
  grepInvert: QUARANTINE ? undefined : /@quarantine/,
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['json', { outputFile: 'e2e-results.json' }]] : 'list',
  globalTeardown: process.env['CI'] ? undefined : './scripts/keep-traces.mjs',
  use: { baseURL: 'http://localhost:4300', trace: 'retain-on-failure' },
  webServer: {
    command: 'npx http-server dist/portfolio/browser -p 4300 -s -c-1',
    url: 'http://localhost:4300/en/',
    // Never reuse a server already on the port: one from another worktree or session serves a different build (issue
    // #218). Playwright fails at once instead.
    reuseExistingServer: false,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...CHROMIUM_GPU }, testIgnore: MOBILE_ONLY },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: [...CHROMIUM_ONLY, ...MOBILE_ONLY] },
    { name: 'android', use: { ...devices['Pixel 7'], ...CHROMIUM_GPU }, testIgnore: [...CHROMIUM_ONLY, ...DESKTOP_ONLY] },
    ...(webkitAvailable
      ? [
          {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
            testIgnore: [...CHROMIUM_ONLY, ...MOBILE_ONLY],
            expect: { timeout: 15_000 },
            timeout: 90_000,
          },
          {
            name: 'iphone',
            use: { ...devices['iPhone 15'] },
            testIgnore: [...CHROMIUM_ONLY, ...DESKTOP_ONLY],
            expect: { timeout: 15_000 },
            timeout: 90_000,
          },
        ]
      : []),
  ],
});
