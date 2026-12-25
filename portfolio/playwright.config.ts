import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  use: { baseURL: 'http://localhost:4331' },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
  ],
  // Plain static server: `astro preview` can move itself to the background, which Playwright reads as a crash.
  webServer: { command: 'node tests/serve.mjs', url: 'http://localhost:4331', reuseExistingServer: false },
});
