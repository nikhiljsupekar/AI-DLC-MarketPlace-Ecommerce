# Incident Response Plan: E-commerce Marketplace

Discovery lineage: step 6 of 10 | Upstream: detection and recovery plan, SLO catalogue, operations readiness report, DevOps's runbook | Date: 2026-11-16

How incidents are declared, run, measured and learned from. The severities use the user's MTTD and MTTR targets; the metrics are defined by timestamps so that every incident is measured the same way; the numbers are computed from the incident records by `compute_incident_metrics.py` and drills are never counted as incidents.

On-call responder: repository owner as a single responder (Proposed, rota not supplied)
Notification channel: email and chat
Incident records: 0 production incidents, 0 drills, 0 models

## Severities
| Severity | Meaning | Detection target | Restore target | Who is told |
|---|---|---|---|---|
| SEV1 | A critical journey is down or the page burn-rate alarm of an availability SLO fired | 5 minutes | 30 minutes | repository owner as a single responder (Proposed, rota not supplied) by email and chat; the product owner at once |
| SEV2 | A critical journey is slower than its objective or the slow page burn-rate alarm fired | 5 minutes | twice the restore target of SEV1 | repository owner as a single responder (Proposed, rota not supplied) by email and chat |
| SEV3 | A ticket alarm fired and no user is affected yet | one working day | the next sprint or the weekly SLO review | repository owner as a single responder (Proposed, rota not supplied) by email |

## Roles
| Role | Does | Who |
|---|---|---|
| Incident commander | Decides, assigns the others and keeps the time; does not type commands | repository owner as a single responder (Proposed, rota not supplied) |
| Operations lead | Diagnoses and applies the mitigation of the runbook | the first responder of repository owner as a single responder (Proposed, rota not supplied) |
| Communications lead | Posts a status update every 30 minutes in the channel and tells the product owner | a second person of repository owner as a single responder (Proposed, rota not supplied) |
| Scribe | Writes the timeline and the incident record in docs/sre/incidents | a second person of repository owner as a single responder (Proposed, rota not supplied) |

## Communication
1. The incident commander opens the channel named in the notification setup and posts the severity, the affected journey and who holds each role.
2. The communications lead posts a status update every 30 minutes during a SEV1 and every hour during a SEV2, even when nothing changed.
3. The product owner is told at once of a SEV1 and decides what users are told.

## Measurements
| Metric | Starts at | Ends at | Source |
|---|---|---|---|
| MTTD (time to detect) | started_at: the first moment users were affected (from the metrics, not from the page) | detected_at: the first notification of a page policy, read from the alert history table | alert history table (BigQuery) |
| MTTA (time to acknowledge) | detected_at | acknowledged_at: a person acknowledged the page | the paging tool or the chat channel |
| MTTR (time to restore) | started_at | restored_at: the objective was met again (the incident of the policy closed) | alert history table (BigQuery) |
| Failed deployment recovery time | deployed_at: the deployment that caused the incident finished | restored_at | the release record and the alert history table |

## Incident records
Each incident or drill is one file in `docs/sre/incidents/` named INC-<number>.json with the fields id, kind, severity, service, cause, started_at, detected_at, acknowledged_at, restored_at (and deployed_at when a deployment caused it, run_url and run_by for a drill). `compute_incident_metrics.py` reads them.

Mean time to detect (incidents): none
Mean time to restore (incidents): none
Mean time to detect (drills): none

## Postmortems
1. Every SEV1 and SEV2 gets a blameless postmortem within five working days: what happened, the timeline, why detection and recovery took as long as they did, what went well and the actions with owners and dates.
2. A postmortem looks at systems, tools and processes and names no person as the cause.
3. Every action becomes a ticket or a plan entry; the weekly SLO review checks that they are done.

## Review cadence
| Review | When | Owner | Looks at |
|---|---|---|---|
| SLO review | every week | the on-call responder | the budget left for each SLO, the alarms that fired and the tickets open |
| Postmortem review | within five working days of each SEV1 or SEV2 | the incident commander | the timeline, the causes without blame and the actions with owners |
| Alarm tuning | two weeks after launch and every quarter | the SRE | the thresholds and anomaly bands against the real traffic (gap SG4) |
| Drill | before launch and every six months | the SRE | whether a failing probe raises the alarm, notifies someone and is acknowledged |
