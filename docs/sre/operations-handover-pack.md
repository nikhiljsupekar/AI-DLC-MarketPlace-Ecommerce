# Operations Handover Pack: E-commerce Marketplace

Discovery lineage: step 10 of 10 | Upstream: every SRE deliverable | Date: 2026-11-16 | Version: 1.0

From: Site Reliability Engineer. To: Operations (on-call engineers and the product owner), and the user who decides to go live.

## Read in this order
| # | Artifact | Path | Contract item | Lineage |
|---|---|---|---|---|
| 1 | operations readiness report | `docs/sre/operations-readiness.md` | C1 | Derived from the repository, the evidence and the earlier roles' documents |
| 2 | service and journey catalogue | `docs/sre/service-catalogue.md` | C2 | Derived from the repository, the evidence and the earlier roles' documents |
| 3 | slo catalogue | `docs/sre/slo-catalogue.md` | C3 | Derived from the repository, the evidence and the earlier roles' documents |
| 4 | golden signal coverage | `docs/sre/golden-signals.md` | C4 | Derived from the repository, the evidence and the earlier roles' documents |
| 5 | observability design | `docs/sre/observability-design.md` | C5 | Derived from the repository, the evidence and the earlier roles' documents |
| 6 | observability infrastructure | `infra/observability/**/*.tf` | C6 | Derived from the repository, the evidence and the earlier roles' documents |
| 7 | detection and recovery plan | `docs/sre/detection-recovery-plan.md` | C7 | Derived from the repository, the evidence and the earlier roles' documents |
| 8 | alert runbooks | `docs/sre/runbooks/*.md` | C8 | Derived from the repository, the evidence and the earlier roles' documents |
| 9 | incident response plan | `docs/sre/incident-response.md` | C9 | Derived from the repository, the evidence and the earlier roles' documents |
| 10 | rehearsal evidence | `docs/sre/results/*.json` | C10 | Derived from the repository, the evidence and the earlier roles' documents |
| 11 | game day plan | `docs/sre/game-day-plan.md` | C11 | Derived from the repository, the evidence and the earlier roles' documents |
| 12 | production readiness review | `docs/sre/production-readiness-review.md` | C12 | Derived from the repository, the evidence and the earlier roles' documents |
| 13 | sre validation report | `docs/sre/sre-validation-report.md` | C13 | Derived from the repository, the evidence and the earlier roles' documents |

## Definition of Ready check (contract C1 to C14)
| Item | Acceptance criterion | Result |
|---|---|---|
| C1 operations readiness report | Release state equals DevOps's record; every ledger item has a disposition; the seven answers are recorded | Pass |
| C2 service and journey catalogue | Equal to the plan, the infrastructure and the journeys | Pass |
| C3 slo catalogue | Targets traceable; budgets, burn rates and detection times recomputed | Pass |
| C4 golden signal coverage | All four signals of every solution covered by alarms that can fire and notify, or not applicable with the catalogue's reason | Pass |
| C5 observability design | Changes listed with reasons; findings; terraform validate current and valid | Pass |
| C6 observability infrastructure | Alarms with actions on the right topic; burn-rate thresholds equal the SLOs; pipeline checked | Pass |
| C7 detection and recovery plan | Every alarm timed; every solution within the MTTD target | Pass |
| C8 alert runbooks | A runbook for every alarm that tells someone | Pass |
| C9 incident response plan | Severities, roles, definitions and cadence equal the answers; records valid | Pass |
| C10 rehearsal evidence | Files labelled model or drill; a drill with a run, a person and an alarm | Pass |
| C11 game day plan | Experiments with stop conditions; drills; model | Pass |
| C12 production readiness review | Gates computed; verdict equal; owners for gaps | Pass |
| C13 sre validation report | Generated; Overall PASS | Pass |
| C14 operations handover pack | Artifacts listed; the verdict, signals, gaps and cadence equal the computed documents | Pass (checked by check_operations_pack.py) |

Validation result: Overall PASS, from `docs/sre/sre-validation-report.md`

## Verdict
Verdict: Not ready (10 of 14 gates met)
User decision: pending
Production state: no deployment run is recorded; deployment is done by the pipelines

## What is watched
Signals: 69 of 72 signal cells covered, 3 not applicable, 0 gaps
Alarms: 179 that tell someone (pages 37, tickets 142), each with a runbook
SLOs: 34 with the availability target 99.9%
Detection: the fastest page notices a total outage within the MTTD target of 5 minutes; the MTTR target is 30 minutes

## Who responds
On-call responder: repository owner as a single responder (Proposed, rota not supplied)
Notification channel: email and chat
Error budget policy: freeze releases when the budget is spent

## Open gaps
| Gate | Owner | Blocks | What to do |
|---|---|---|---|
| PG-7 | SRE | production | Shorten the windows or the evaluation of the slow alarms |
| PG-10 | SRE, User | production | After stage is deployed, make a probe fail on purpose and record the drill with record_drill.py |
| PG-13 | DevOps, User | production | Deploy stage through the pipelines and apply the observability with .github/workflows/observability.yml |
| PG-14 | DevOps, User | production | Deploy production after the approval and watch the probes |

## Not covered
- Whether the alarms fire and notify on a real environment: only a drill shows it (gate PG-10, gap SG1).
- Whether an apply succeeds and whether the project has the quotas: terraform validate reads the configuration only (gap SG3).
- Whether the thresholds fit the real traffic: they are starting values (gap SG4).
- How fast people really respond and recover: MTTA and MTTR from incidents are undefined until an incident or a drill happens (gap SG7).
- Cost and capacity of the project, and whether a paging service is wired (gap SG6).

## Review cadence
| Review | When | Owner | Looks at |
|---|---|---|---|
| SLO review | every week | the on-call responder | the budget left for each SLO, the alarms that fired and the tickets open |
| Postmortem review | within five working days of each SEV1 or SEV2 | the incident commander | the timeline, the causes without blame and the actions with owners |
| Alarm tuning | two weeks after launch and every quarter | the SRE | the thresholds and anomaly bands against the real traffic (gap SG4) |
| Drill | before launch and every six months | the SRE | whether a failing probe raises the alarm, notifies someone and is acknowledged |

## Questions for operations
| # | Question | Why it is needed |
|---|---|---|
| 1 | Who is on call for production from the first deployment, and is there a rota? The proposed default is the repository owner alone | the pages and the incident roles need a named person, and one responder cannot hold every role of an incident |
| 2 | Which real email addresses and chat workspace receive the pages and tickets topics? The values in the observability code are illustrative | alarms notify nobody real until the channels point at people |
| 3 | Is a paging service wanted, and which? Email and chat are not a pager | a page at night needs a service that wakes someone, the plan only names a Pub/Sub topic to subscribe to |
| 4 | Which faster page source do you want for identity-service, image-store and marketplace-store (a synthetic probe or a log-based page)? The user accepted the gap in docs/sre/accepted-gaps.md | their fastest page detects a total outage in 1972, 382 and 412 seconds against the 5 minute MTTD target, caused by metric delay |
| 5 | When do the project layout, the gcloud sign-in and the first deployment of stage happen, and who runs the stage drill (PG-10)? | PG-10, PG-13 and PG-14 accept only evidence from an environment, so the verdict stays Not ready until stage is deployed and a probe is failed on purpose |
| 6 | Do you accept or change the proposed defaults of the readiness report: availability 99.9 percent, alarms in stage and prod, MTTD 5 and MTTR 30 minutes, freeze releases when the budget is spent? | all of them were recorded as Proposed because no answer was given, and the SLOs, topics and severities depend on them |

## Change protocol
If a service, an SLO, an alarm, the on-call, the channel or a decision of the user changes, rerun the checks of every document in the order of the skills, regenerate the observability and the runbooks, run the terraform validation, the model and the validation report again, and add a row below.

| Date | Change | Reason |
|---|---|---|
| 2026-11-16 | First operations handover pack | the SRE chain ran to the end with nothing deployed |
