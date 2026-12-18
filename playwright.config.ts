import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:3100', browserName: 'chromium', headless: true, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  webServer: [
    { command: 'npm run start -- --hostname 127.0.0.1 --port 3100', url: 'http://127.0.0.1:3100', reuseExistingServer: false, timeout: 120_000, env: { GOFOR_EMAIL_PROVIDER: '', RESEND_API_KEY: '', GOFOR_QUOTE_FROM: '' } },
    { command: 'npm run media:review', url: 'http://127.0.0.1:4177', reuseExistingServer: !process.env.CI, timeout: 30_000 },
  ],
  projects: [{ name: 'chromium' }],
});
