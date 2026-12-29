# Runbook: returns_and_disputes_service_slo_ticket

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `returns_and_disputes_service_slo_ticket` | Service: returns-and-disputes-service | Signal: errors | Severity: ticket | Kind: burn_ticket | Owner: SRE

## Impact
A slow, steady error rate is spending 10% of the monthly error budget in a day. Detection at a total outage: 499 seconds.

## Diagnosis
1. Open the dashboard tile 'returns-and-disputes-service errors' for a day.
2. Open Logs Explorer with the filter of the log-based metric 'sre_<env>_returns_and_disputes_service_error_logs' and look for a message that appears every hour.
3. List the cause in the weekly SLO review.

## Mitigation
1. Open a ticket for the most frequent cause and give it an owner.
2. Report the budget used at the weekly SLO review.
3. Apply the error budget policy of `docs/sre/slo-catalogue.md` when the budget is spent.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
