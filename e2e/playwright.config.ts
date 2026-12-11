import { defineConfig, devices } from '@playwright/test';
import { backendPort, backendReadinessURL } from './support/backend';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: 'http://127.0.0.1:5173',
    headless: true,
    trace: 'on',
    screenshot: 'on',
    video: 'on',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: [
        'mkdir -p e2e/.tmp',
        '(test -f e2e/.tmp/backend-venv/.installed || (python3 -m venv e2e/.tmp/backend-venv && e2e/.tmp/backend-venv/bin/python -m pip install -r backend/requirements.txt && touch e2e/.tmp/backend-venv/.installed))',
        `exec e2e/.tmp/backend-venv/bin/python -m uvicorn backend.api.main:app --host 127.0.0.1 --port ${backendPort}`,
      ].join(' && '),
      cwd: '..',
      url: backendReadinessURL,
      env: {
        ENVIRONMENT: 'test',
        EXPOSE_API_DOCS: 'true',
        TEST_DATABASE_URL: 'sqlite+aiosqlite:///../e2e/.tmp/fanmate-test.db',
      },
      reuseExistingServer: false,
      timeout: 180000,
    },
  ],
});
