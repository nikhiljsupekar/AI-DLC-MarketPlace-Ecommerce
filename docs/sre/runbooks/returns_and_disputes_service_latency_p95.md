# Runbook: returns_and_disputes_service_latency_p95

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `returns_and_disputes_service_latency_p95` | Service: returns-and-disputes-service | Signal: latency | Severity: ticket | Kind: latency | Owner: SRE

## Impact
Users wait longer than 80% of the latency limit of returns-and-disputes-service; the objective is at risk or already broken. Detection at a total outage: 480 seconds.

## Diagnosis
1. Open the dashboard tile 'returns-and-disputes-service latency' and the tile of every service that returns-and-disputes-service calls.
2. Open Cloud Trace for a slow request of returns-and-disputes-service to see which call takes the time.
3. Check whether the slow part is the service, its database or the identity provider by comparing their latency tiles.

## Mitigation
1. If a release of returns-and-disputes-service finished shortly before, roll back with `rollback-prod` as in `docs/ops/runbook.md`.
2. If a dependency is slow, say so in the status update and follow its runbook.
3. If load is the cause, raise the maximum instances or the concurrency through the Developer and DevOps; do not change it by hand in the console.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
