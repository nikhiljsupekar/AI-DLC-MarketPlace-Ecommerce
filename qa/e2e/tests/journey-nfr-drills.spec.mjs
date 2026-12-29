// Non-functional end-to-end cases that need a drill on the environment itself: the restore drill and the alarm drill. A drill is performed by DevOps and the SRE
// with the privileges of the environment, never from a browser test; the drill leaves a report (JSON) and these tests read it and assert the measured outcome.
// RESTORE_DRILL_REPORT and ALARM_DRILL_REPORT are the paths of the reports. Every test name starts with the QA case ids it certifies.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';

function drillReport(variable, what) {
  const file = process.env[variable];
  expect(file, `${variable}: the path of the report of the ${what} drill in this environment (no drill report exists yet)`).toBeTruthy();
  expect(fs.existsSync(file), `the ${what} drill report ${file} exists`).toBe(true);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

test('TC-01-70 TC-02-163 TC-03-177 TC-04-204 After a restore drill the data lost is at most 24 hours and the time to service at most 4 hours', async () => {
  const report = drillReport('RESTORE_DRILL_REPORT', 'restore');
  expect(report.environment).toBe(process.env.TARGET_ENV);
  expect(report.synthetic_data_restored, 'the synthetic data destroyed before the restore is back').toBe(true);
  expect(report.data_lost_hours, 'recovery point').toBeLessThanOrEqual(24);
  expect(report.time_to_service_hours, 'recovery time').toBeLessThanOrEqual(4);
});

test('TC-03-178 When more than 2% of order attempts fail the on-call responder is alerted within 5 minutes', async () => {
  const report = drillReport('ALARM_DRILL_REPORT', 'alarm');
  expect(report.environment).toBe(process.env.TARGET_ENV);
  expect(report.failed_order_attempt_percent, 'the drill failed more than 2% of the synthetic order attempts').toBeGreaterThan(2);
  expect(report.minutes_until_responder_alerted, 'time until the responder is alerted').toBeLessThanOrEqual(5);
});
