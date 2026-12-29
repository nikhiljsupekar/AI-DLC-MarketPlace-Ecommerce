# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: journey-nfr-drills.spec.mjs >> TC-01-70 TC-02-163 TC-03-177 TC-04-204 After a restore drill the data lost is at most 24 hours and the time to service at most 4 hours
- Location: tests\journey-nfr-drills.spec.mjs:14:1

# Error details

```
Error: RESTORE_DRILL_REPORT: the path of the report of the restore drill in this environment (no drill report exists yet)

expect(received).toBeTruthy()

Received: undefined
```

# Test source

```ts
  1  | // Non-functional end-to-end cases that need a drill on the environment itself: the restore drill and the alarm drill. A drill is performed by DevOps and the SRE
  2  | // with the privileges of the environment, never from a browser test; the drill leaves a report (JSON) and these tests read it and assert the measured outcome.
  3  | // RESTORE_DRILL_REPORT and ALARM_DRILL_REPORT are the paths of the reports. Every test name starts with the QA case ids it certifies.
  4  | import fs from 'node:fs';
  5  | import { expect, test } from '@playwright/test';
  6  | 
  7  | function drillReport(variable, what) {
  8  |   const file = process.env[variable];
> 9  |   expect(file, `${variable}: the path of the report of the ${what} drill in this environment (no drill report exists yet)`).toBeTruthy();
     |                                                                                                                             ^ Error: RESTORE_DRILL_REPORT: the path of the report of the restore drill in this environment (no drill report exists yet)
  10 |   expect(fs.existsSync(file), `the ${what} drill report ${file} exists`).toBe(true);
  11 |   return JSON.parse(fs.readFileSync(file, 'utf8'));
  12 | }
  13 | 
  14 | test('TC-01-70 TC-02-163 TC-03-177 TC-04-204 After a restore drill the data lost is at most 24 hours and the time to service at most 4 hours', async () => {
  15 |   const report = drillReport('RESTORE_DRILL_REPORT', 'restore');
  16 |   expect(report.environment).toBe(process.env.TARGET_ENV);
  17 |   expect(report.synthetic_data_restored, 'the synthetic data destroyed before the restore is back').toBe(true);
  18 |   expect(report.data_lost_hours, 'recovery point').toBeLessThanOrEqual(24);
  19 |   expect(report.time_to_service_hours, 'recovery time').toBeLessThanOrEqual(4);
  20 | });
  21 | 
  22 | test('TC-03-178 When more than 2% of order attempts fail the on-call responder is alerted within 5 minutes', async () => {
  23 |   const report = drillReport('ALARM_DRILL_REPORT', 'alarm');
  24 |   expect(report.environment).toBe(process.env.TARGET_ENV);
  25 |   expect(report.failed_order_attempt_percent, 'the drill failed more than 2% of the synthetic order attempts').toBeGreaterThan(2);
  26 |   expect(report.minutes_until_responder_alerted, 'time until the responder is alerted').toBeLessThanOrEqual(5);
  27 | });
  28 | 
```