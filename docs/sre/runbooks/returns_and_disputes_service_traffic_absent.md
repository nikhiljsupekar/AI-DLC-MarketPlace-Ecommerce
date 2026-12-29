# Runbook: returns_and_disputes_service_traffic_absent

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `returns_and_disputes_service_traffic_absent` | Service: returns-and-disputes-service | Signal: traffic | Severity: ticket | Kind: traffic_absent | Owner: SRE

## Impact
No request of returns-and-disputes-service was counted for ten minutes: demand stopped or requests no longer arrive. Detection at a total outage: 900 seconds.

## Diagnosis
1. Open the dashboard tile 'returns-and-disputes-service traffic' and compare with the same hour yesterday and last week.
2. Check the release record for a release that changed the callers or the routing.
3. Check the probes: if they pass, the change is demand, not an outage.

## Mitigation
1. If traffic dropped and the probes fail, treat it as an outage and follow the page runbooks.
2. If the probes pass, check the routing and the callers and warn the Developer.
3. If both are normal, note the change and close the ticket.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
