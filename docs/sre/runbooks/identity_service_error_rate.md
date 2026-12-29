# Runbook: identity_service_error_rate

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `identity_service_error_rate` | Service: identity-service | Signal: errors | Severity: ticket | Kind: error_rate | Owner: SRE

## Impact
At least 1% of the requests of identity-service fail with a server error. Detection at a total outage: 2280 seconds.

## Diagnosis
1. Open the dashboard tile 'identity-service errors'.
2. Open the dashboard tiles of identity-service and of the services it calls for the same minute, and read the alert history table for related notifications.
3. Check the error tiles of the services that identity-service calls.

## Mitigation
1. If a release finished shortly before, roll back with `rollback-prod` as in `docs/ops/runbook.md`.
2. Otherwise open a ticket for the Developer with the most frequent message.
3. Watch the burn-rate policies: they page if users are affected.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
