# Runbook: identity_service_signin_quota

Discovery lineage: step 6 of 10 | Upstream: observability infrastructure, golden signal coverage, DevOps's runbook | Date: 2026-11-16

Alarm: `identity_service_signin_quota` | Service: identity-service | Signal: saturation | Severity: ticket | Kind: quota | Owner: SRE

## Impact
Sign-ins of identity-service exceed the free daily quota of Identity Platform; they are billed from here. Detection at a total outage: 360 seconds.

## Diagnosis
1. Open the dashboard tile 'identity-service saturation'.
2. Compare with the traffic tile.
3. Look for a client that signs in again and again.

## Mitigation
1. Look for a client that signs in again and again and ask its owner to stop.
2. If the load is real, move the project to a paid tier of Identity Platform.
3. Tell the product owner the cost may rise.

## Escalation
1. The ticket goes to repository owner as a single responder (Proposed, rota not supplied); take it within one working day.
2. If the same ticket opens three times in a week, raise it at the weekly SLO review.
3. If users start to be affected, the burn-rate page alarm fires; follow its runbook.
