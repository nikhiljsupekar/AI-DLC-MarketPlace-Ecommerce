// BASE_URL: the storefront of the environment being probed. CONSOLE_URL: its console. API_BASE_URL: its API gateway. TARGET_ENV: stage, prod or local-stand-in.
// The synthetic accounts come from the secret store named by SYNTHETIC_SECRET_ID (SYNTHETIC_TOKEN only for local and pipeline runs, never written to a file).
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 120_000,
  expect: { timeout: 10_000 },
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: process.env.BASE_URL },
});
