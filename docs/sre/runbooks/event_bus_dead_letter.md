# Runbook: event_bus_dead_letter

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `event_bus_dead_letter` | Service: event-bus | Signal: errors | Severity: ticket | Kind: other | Owner: Developer

## Impact
The alert policy event_bus_dead_letter fired. Detection at a total outage: 300 seconds.

## Diagnosis
1. Open the dashboard of the service.
2. Read the documentation of the alert policy.
3. Check the release record.

## Mitigation
1. Follow the diagnosis.
2. Roll back with `rollback-prod` as in `docs/ops/runbook.md` if a release is the likely cause.
3. Open a ticket.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
