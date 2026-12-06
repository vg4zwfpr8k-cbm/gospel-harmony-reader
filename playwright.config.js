// playwright.config.js - end-to-end tests (ARCHITECTURE §10). Uses the installed Microsoft Edge
// (no browser download) and the repo's own static server on a fixed local port.
import { defineConfig } from '@playwright/test';

const VIEWPORTS = [
  { name: 'vp-390x844', width: 390, height: 844, hasTouch: true },
  { name: 'vp-768x1024', width: 768, height: 1024, hasTouch: true },
  { name: 'vp-1024x768', width: 1024, height: 768 },
  { name: 'vp-1440x900', width: 1440, height: 900 },
  { name: 'vp-1920x1080', width: 1920, height: 1080 },
];

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results/artifacts',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 2,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:8765',
    channel: 'msedge',
    headless: true,
    serviceWorkers: 'block', // the offline spec turns the service worker on for itself
    locale: 'en-US',
    trace: 'off',
  },
  webServer: {
    command: 'powershell -ExecutionPolicy Bypass -File scripts/preview.ps1 -Port 8765 -LocalOnly',
    url: 'http://localhost:8765/index.html',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'main', testIgnore: /layout\.spec\.js/, use: { viewport: { width: 1440, height: 900 } } },
    ...VIEWPORTS.map((v) => ({
      name: v.name,
      testMatch: /layout\.spec\.js/,
      use: { viewport: { width: v.width, height: v.height }, hasTouch: Boolean(v.hasTouch) },
    })),
  ],
});
