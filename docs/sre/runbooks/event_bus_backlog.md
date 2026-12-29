# Runbook: event_bus_backlog

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `event_bus_backlog` | Service: event-bus | Signal: saturation | Severity: ticket | Kind: backlog | Owner: SRE

## Impact
Messages of event-bus wait longer than ten minutes to be delivered. Detection at a total outage: 1200 seconds.

## Diagnosis
1. Open the dashboard tile 'event-bus saturation' to see how old the oldest message is.
2. Check the error tile for the failing deliveries and the endpoint that receives the messages.
3. Check whether the receiving service is slow or down in its own tiles.

## Mitigation
1. If the receiving service is down, follow its runbook.
2. If messages fail, check the dead-letter topic and open a ticket for the Developer.
3. Tell the product owner when messages are delayed for users.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
