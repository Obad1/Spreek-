import { defineConfig, devices } from '@playwright/test';

const hostedUrl = process.env.SPREEK_HOSTED_URL;
const hostedCommit = process.env.SPREEK_EXPECTED_COMMIT;
if (hostedUrl && !/^[a-f0-9]{40,64}$/.test(hostedCommit ?? '')) {
  throw new Error('Hosted verification requires the full expected Git commit.');
}

const chromiumLaunch = {
  executablePath: process.env.SPREEK_CHROMIUM_PATH,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
};

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: hostedUrl ? '**/hosted-release.test.ts' : undefined,
  testIgnore: hostedUrl ? undefined : '**/hosted-release.test.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: 'html',
  use: {
    baseURL: hostedUrl ?? 'http://127.0.0.1:4173',
    viewport: { width: 390, height: 844 }, // smartphone
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, launchOptions: chromiumLaunch } },
    ...(process.env.SPREEK_MOBILE_TESTS === '1' ? [
      { name: 'android-chrome-emulated', grep: /@mobile/, use: { ...devices['Pixel 7'], launchOptions: chromiumLaunch } },
      { name: 'iphone-webkit-emulated', grep: /@mobile/, use: { ...devices['iPhone 13'], browserName: 'webkit' as const } },
    ] : []),
  ],
  webServer: hostedUrl ? undefined : {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
