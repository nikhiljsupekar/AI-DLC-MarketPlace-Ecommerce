// The probes that write data or read the operations of the environment run in STAGING only; production is never used for orders, listings or drills.
// Every test name starts with the synthetic case ids it carries.
import { test } from '@playwright/test';
import { probeBackupAge } from '../canary/probes.mjs';
import { probeOrderAlertPath, probeOrderAndCancel, probePublishAndRemove } from '../canary/probes-stage.mjs';

const stagingOnly = () => test.skip(process.env.TARGET_ENV === 'prod', 'staging only: this probe writes data or reads the backups of the staging environment');

test('TC-03-172 Probe places and cancels a synthetic order in staging', async ({ page }) => {
  stagingOnly();
  await probeOrderAndCancel(page);
});

test('TC-04-199 Probe publishes and unpublishes a synthetic listing in staging', async ({ page }) => {
  stagingOnly();
  await probePublishAndRemove(page);
});

test('TC-03-189 Ordering Service: alert the on-call responder when order creation fails (continuous probe)', async ({ page }) => {
  stagingOnly();
  await probeOrderAlertPath(page);
});

test('TC-01-74 TC-02-170 TC-03-188 TC-04-211 Marketplace Store: the latest backup is within the recovery point (continuous probe)', async () => {
  stagingOnly();
  await probeBackupAge();
});
