# Runbook: synthetic_monitoring_availability

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `synthetic_monitoring_availability` | Service: synthetic-monitoring | Signal: errors | Severity: ticket | Kind: canary_availability | Owner: QA Engineer

## Impact
The probes succeeded less often over a day than the availability target. Detection at a total outage: 86640 seconds.

## Diagnosis
1. Open the executions of the probe job for the day in the Cloud Run jobs page.
2. Count the failed executions and read the one that failed first.
3. Compare with the error budget in `docs/sre/slo-catalogue.md`.

## Mitigation
1. Follow the runbook of the probe failure policy for each failed execution.
2. Compare the day with the error budget and tell the product owner.
3. Apply the error budget policy when the budget is spent.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
