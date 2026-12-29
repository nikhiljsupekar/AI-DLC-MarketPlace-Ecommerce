# Runbook: account_and_seller_service_concurrency

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `account_and_seller_service_concurrency` | Service: account-and-seller-service | Signal: saturation | Severity: ticket | Kind: concurrency | Owner: SRE

## Impact
The busiest instance of account-and-seller-service serves 80% of the requests it is allowed at once; more load needs more instances. Detection at a total outage: 480 seconds.

## Diagnosis
1. Open the dashboard tile 'account-and-seller-service saturation' and the traffic tile.
2. Check whether a retry loop of a caller multiplies the load.
3. Check the concurrency and the maximum instances in `docs/dev/implementation-plan.md`.

## Mitigation
1. Open a ticket for the Developer and DevOps to raise the maximum instances or lower the concurrency of account-and-seller-service through the pipeline.
2. Check that no caller is retrying in a loop.
3. Watch the error-rate policy.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
