# Runbook: returns_and_disputes_service_slo_page_fast

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `returns_and_disputes_service_slo_page_fast` | Service: returns-and-disputes-service | Signal: errors | Severity: page | Kind: burn_fast | Owner: SRE

## Impact
Users are getting errors fast enough to spend 2% of the monthly error budget in an hour. Detection at a total outage: 292 seconds.

## Diagnosis
1. Open the dashboard tile 'returns-and-disputes-service errors' and see which minute the errors began.
2. Open Logs Explorer with the filter of the log-based metric 'sre_<env>_returns_and_disputes_service_error_logs' for that minute and read the first error message and its trace.
3. Check whether a release of returns-and-disputes-service finished shortly before: read `docs/ops/release-record.md` and the last run of `.github/workflows/returns-and-disputes-service.yml`.

## Mitigation
1. If a release of returns-and-disputes-service finished before the errors began, roll back: run `.github/workflows/returns-and-disputes-service.yml` by hand on the commit in the variable LAST_GOOD_SHA of the prod environment (`rollback-prod`, described in `docs/ops/runbook.md` under Roll back).
2. If it is not a release, follow the most frequent message of the log-based metric; if a dependency fails, roll back or wait for it and say so in the status update.
3. Start the incident record in `docs/sre/incidents/` and announce it.

## Escalation
1. The page goes to repository owner as a single responder (Proposed, rota not supplied); acknowledge it at once (the acknowledgement time is recorded in the incident record).
2. If nobody acknowledges within 15 minutes the page is repeated to the product owner.
3. If users are affected for longer than the MTTR target, declare an incident and use the roles of `docs/sre/incident-response.md`.
