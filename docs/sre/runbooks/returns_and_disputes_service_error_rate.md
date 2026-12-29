# Runbook: returns_and_disputes_service_error_rate

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `returns_and_disputes_service_error_rate` | Service: returns-and-disputes-service | Signal: errors | Severity: ticket | Kind: error_rate | Owner: SRE

## Impact
At least 1% of the requests of returns-and-disputes-service fail with a server error. Detection at a total outage: 600 seconds.

## Diagnosis
1. Open the dashboard tile 'returns-and-disputes-service errors'.
2. Open Logs Explorer with the filter of the log-based metric 'sre_<env>_returns_and_disputes_service_error_logs' and read the most frequent message.
3. Check the error tiles of the services that returns-and-disputes-service calls.

## Mitigation
1. If a release finished shortly before, roll back with `rollback-prod` as in `docs/ops/runbook.md`.
2. Otherwise open a ticket for the Developer with the most frequent message.
3. Watch the burn-rate policies: they page if users are affected.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
