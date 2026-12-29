# Production Readiness Review: E-commerce Marketplace

Discovery lineage: step 8 of 10 | Upstream: operations readiness report, SLO catalogue, golden signal coverage, observability design, detection and recovery plan, runbooks, incident response plan, rehearsal evidence, the release record | Date: 2026-11-16

The verdict that operations and the user rely on. Every gate is computed from the evidence by `build_production_review.py` and recomputed by the checker; a gate that needs an environment accepts only evidence from an environment (a drill, a deployment), never a model or a plan. Nobody can write the verdict: the checker compares it with the gates.

Verdict: Not ready (10 of 14 gates met)
User decision: pending

## Gates
| Gate | Condition | Evidence needed | Status | Reason |
|---|---|---|---|---|
| PG-1 | The handover of DevOps and the earlier roles is complete: every item addressed to the SRE has a disposition that points at something that exists | repository | Met | no problem in the ledger, the choices and DevOps's pack |
| PG-2 | The catalogue of solutions and journeys equals the plan and the infrastructure | repository | Met | equal to the plan and the infrastructure |
| PG-3 | Every critical solution has an availability SLO that is not looser than a requirement, with an error budget policy | repository | Met | 18 availability SLOs for 18 solutions |
| PG-4 | All four golden signals of every solution planned for production are covered by alert policies that can fire and notify, with a dashboard tile each | repository | Met | every signal covered or not applicable, each with a widget |
| PG-5 | Burn-rate policies (page and ticket) exist for every availability SLO and the observability code passes its checks | repository | Met | the observability code passes its checks |
| PG-6 | Every alarm that tells someone has a runbook that names only what exists | repository | Met | a runbook for every alarm that tells someone |
| PG-7 | Every solution is detected within the MTTD target at a total outage, computed from the alarm settings | repository | Not met | identity-service: the fastest page detects a total outage in 1972 seconds, above the MTTD target of 5 minutes |
| PG-8 | Every solution has a rollback job and the incident response plan names roles, severities, the MTTD, MTTA and MTTR definitions and the review cadence | repository | Met | 18 rollback jobs and a complete incident plan |
| PG-9 | Distributed tracing (Cloud Trace) is enabled for every service | repository | Met | active tracing on every function |
| PG-10 | A drill on stage or production showed that a failing probe raises the alarm and notifies a person | environment | Not met | no drill on an environment is recorded; the model is not a drill |
| PG-11 | The alarm model shows that every modelled alarm fires within its bound | repository | Met | every modelled alarm fires within its bound |
| PG-12 | terraform validate with the real tool passes for every folder and is current | repository | Met | valid in every folder and current |
| PG-13 | Stage is deployed through the pipelines and its observability is applied | environment | Not met | stage is not deployed: no deployment run is recorded; deployment is done by the pipelines |
| PG-14 | Production is deployed through the pipelines with approval and its probes pass | environment | Not met | production is not deployed: no deployment run is recorded; deployment is done by the pipelines |

## Gaps
| Gate | Owner | Blocks | What to do |
|---|---|---|---|
| PG-7 | SRE | production | Shorten the windows or the evaluation of the slow alarms |
| PG-10 | SRE, User | production | After stage is deployed, make a probe fail on purpose and record the drill with record_drill.py |
| PG-13 | DevOps, User | production | Deploy stage through the pipelines and apply the observability with .github/workflows/observability.yml |
| PG-14 | DevOps, User | production | Deploy production after the approval and watch the probes |

## Not covered by the gates
- Whether the alarms fire and notify on a real environment: only a drill shows it (gate PG-10, gap SG1).
- Whether an apply succeeds and whether the project has the quotas: terraform validate reads the configuration only (gap SG3).
- Whether the thresholds fit the real traffic: they are starting values (gap SG4).
- How fast people really respond and recover: MTTA and MTTR from incidents are undefined until an incident or a drill happens (gap SG7).
- Cost and capacity of the project, and whether a paging service is wired (gap SG6).
