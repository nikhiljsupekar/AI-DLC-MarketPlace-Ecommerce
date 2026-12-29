# Runbook: returns_and_disputes_service_slo_page_slow

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `returns_and_disputes_service_slo_page_slow` | Service: returns-and-disputes-service | Signal: errors | Severity: page | Kind: burn_slow | Owner: SRE

## Impact
Users are getting errors fast enough to spend 5% of the monthly error budget in six hours. Detection at a total outage: 370 seconds.

## Diagnosis
1. Open the dashboard tile 'returns-and-disputes-service errors' and compare the last six hours with the previous day.
2. Open Logs Explorer with the filter of the log-based metric 'sre_<env>_returns_and_disputes_service_error_logs' and group the messages to find the most frequent.
3. Check the last release of returns-and-disputes-service in `docs/ops/release-record.md`.

## Mitigation
1. If a release of returns-and-disputes-service finished within the last six hours, roll back with `rollback-prod` as in `docs/ops/runbook.md`.
2. Otherwise fix the most frequent error as a priority item and tell the product owner the budget used.
3. Record the cause for the weekly SLO review.

## Escalation
1. The page goes to repository owner as a single responder (Proposed, rota not supplied); acknowledge it at once (the acknowledgement time is recorded in the incident record).
2. If nobody acknowledges within 15 minutes the page is repeated to the product owner.
3. If users are affected for longer than the MTTR target, declare an incident and use the roles of `docs/sre/incident-response.md`.
