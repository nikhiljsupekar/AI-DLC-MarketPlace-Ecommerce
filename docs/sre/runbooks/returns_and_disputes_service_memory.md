# Runbook: returns_and_disputes_service_memory

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `returns_and_disputes_service_memory` | Service: returns-and-disputes-service | Signal: saturation | Severity: ticket | Kind: utilization | Owner: SRE

## Impact
The instances of returns-and-disputes-service use more than 80% of their CPU or memory; more load will slow or fail requests. Detection at a total outage: 600 seconds.

## Diagnosis
1. Open the dashboard tile 'returns-and-disputes-service saturation'.
2. Compare the traffic tile with the same hour last week to see if this is expected load.
3. Check the CPU and memory settings in `docs/dev/implementation-plan.md`.

## Mitigation
1. Open a ticket for the Developer and DevOps to raise the CPU or memory of returns-and-disputes-service through the pipeline.
2. If it follows a release, roll back with `rollback-prod` as in `docs/ops/runbook.md`.
3. Watch the latency policy.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
