// Configuration comes from the environment (see helpers/env.mjs). The journeys drive the deployed applications of the environment under test;
// the replay serves the recorded API responses to the same applications and needs no backend.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: Number(process.env.TEST_TIMEOUT_MS ?? 120_000),
  expect: { timeout: 7_000 },
  retries: 0,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: process.env.BASE_URL, trace: 'retain-on-failure' },
  projects: [
    { name: 'journey', testMatch: /journey-.*\.spec\.mjs/ },
    { name: 'replay', testMatch: /replay-.*\.spec\.mjs/ },
  ],
});
