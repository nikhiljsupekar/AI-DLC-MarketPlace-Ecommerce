# Runbook: synthetic_monitoring_failed_or_missing

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `synthetic_monitoring_failed_or_missing` | Service: synthetic-monitoring | Signal: errors | Severity: page | Kind: canary_failure | Owner: QA Engineer

## Impact
A synthetic probe failed or stopped running: the product may be broken for users. Detection at a total outage: 540 seconds.

## Diagnosis
1. Open the failing execution of the probe job in the Cloud Run jobs page and read its log.
2. Check the dashboard tiles of every service of the journey for the same minute.
3. Run `qa-synthetic.yml` by hand for the environment to see whether it still fails.

## Mitigation
1. Follow the diagnosis to find the failing service and the page runbook of its policy.
2. If a release finished shortly before, roll back that service with `rollback-prod` as in `docs/ops/runbook.md`.
3. Start the incident record in `docs/sre/incidents/` and announce it.

## Escalation
1. The page goes to repository owner as a single responder (Proposed, rota not supplied); acknowledge it at once (the acknowledgement time is recorded in the incident record).
2. If nobody acknowledges within 15 minutes the page is repeated to the product owner.
3. If users are affected for longer than the MTTR target, declare an incident and use the roles of `docs/sre/incident-response.md`.
