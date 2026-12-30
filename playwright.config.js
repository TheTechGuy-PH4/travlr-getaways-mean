'use strict';
const { defineConfig } = require('@playwright/test');
const port = Number(process.env.TEST_HTTP_PORT || 34261);
module.exports = defineConfig({
  testDir: './test/browser', timeout: 45000, workers: 1, fullyParallel: false,
  retries: 0, reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${port}`, viewport: { width: 1440, height: 1000 },
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: process.env.PLAYWRIGHT_LOCAL_SANDBOX === '1' ? ['--no-sandbox', '--disable-dev-shm-usage'] : [] }
  },
  webServer: { command: 'node test/browser-server.js', url: `http://127.0.0.1:${port}/health`, reuseExistingServer: false, timeout: 120000 }
});
