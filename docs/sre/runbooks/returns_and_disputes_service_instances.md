# Runbook: returns_and_disputes_service_instances

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `returns_and_disputes_service_instances` | Service: returns-and-disputes-service | Signal: saturation | Severity: ticket | Kind: instances | Owner: SRE

## Impact
returns-and-disputes-service runs at 80% of its instance limit; more load will be rejected. Detection at a total outage: 600 seconds.

## Diagnosis
1. Open the dashboard tile 'returns-and-disputes-service saturation' and the traffic tile.
2. Check whether a retry loop of a caller multiplies the load.
3. Check the maximum instances in `docs/dev/implementation-plan.md`.

## Mitigation
1. Open a ticket for the Developer and DevOps to raise the maximum instances of returns-and-disputes-service through the pipeline.
2. If a caller retries in a loop, ask its owner to back off.
3. Tell the product owner users may see errors.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
