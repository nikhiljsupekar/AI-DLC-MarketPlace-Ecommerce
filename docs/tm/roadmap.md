# Roadmap and Timeline: E-commerce Marketplace

Discovery lineage: step 5 of 10 | Upstream: gap and fix plan, deployment record, environment record, pipelines, the user's dates and capacity | Date: 2026-10-16

What comes next and when the product can reach stage and production. The Start and Finish columns, the targets, the critical path and the next steps are computed by `check_roadmap.py --write` from the efforts and dependencies on working days (Monday to Friday) with the start date and the capacity per owner role that the user gave; one owner does one milestone at a time. The effort of a fix milestone is the sum of the estimates of the plan entries it covers; the other efforts are assumptions of the Technical Manager (gap TG2).

## Milestones
| ID | Milestone | Owner | Effort days | Depends on | Covers | Gate | Marks | Start | Finish |
|---|---|---|---|---|---|---|---|---|---|
| M20 | User prerequisites: sign in to gcloud, confirm Terraform works, decide the project layout for dev, test and perf (one project today), approve the plan | User | 1 | none | none | none | none | 2026-11-16 | 2026-11-16 |
| M2 | Close the fixes owned by DevOps that block test | DevOps | 5 | none | GP-12 | none | none | 2026-11-16 | 2026-11-20 |
| M3 | Close the fixes owned by API Architect that block test | API Architect | 3 | none | GP-14 | none | none | 2026-11-16 | 2026-11-18 |
| M4 | Close the fixes owned by User that block stage | User | 5 | none | GP-2, GP-4 | none | none | 2026-11-17 | 2026-11-23 |
| M1 | Close the fixes owned by Developer that block test | Developer | 26 | M2, M20 | GP-1, GP-6, GP-7, GP-8, GP-11 | none | none | 2026-11-23 | 2026-12-28 |
| M8 | Close the fixes owned by API Architect that block stage | API Architect | 4 | none | GP-15, GP-25 | none | none | 2026-11-19 | 2026-11-24 |
| M9 | Close the fixes owned by UI/UX Designer that block stage | UI/UX Designer | 4 | none | GP-19 | none | none | 2026-11-16 | 2026-11-19 |
| M10 | Close the fixes owned by User that block production | User | 7 | none | GP-3, GP-5 | none | none | 2026-11-24 | 2026-12-02 |
| M6 | Close the fixes owned by System Architect that block stage | System Architect | 9 | M1 | GP-10, GP-17 | none | none | 2026-12-29 | 2027-01-08 |
| M11 | Close the fixes owned by System Architect that block production | System Architect | 3 | none | GP-18 | none | none | 2027-01-11 | 2027-01-13 |
| M7 | Close the fixes owned by DevOps that block stage | DevOps | 8 | M1 | GP-13 | none | none | 2026-12-29 | 2027-01-07 |
| M5 | Close the fixes owned by Developer that block stage | Developer | 18 | M1, M7 | GP-9, GP-16, GP-22, GP-24 | none | none | 2027-01-08 | 2027-02-02 |
| M12 | Deploy dev, test and perf and run the Developer's integration and performance tests | Developer | 3 | M1, M2, M3 | none | S3, S6 | test | 2027-02-03 | 2027-02-05 |
| M13 | Run the QA Engineer's contract certification and journeys on Test | QA Engineer | 3 | M12 | none | S4, S5 | none | 2027-02-08 | 2027-02-10 |
| M14 | Review the gates and decide go or no-go for stage | Technical Manager | 1 | M13, M4, M5, M6, M7, M8, M9 | none | S1, S2, S7, S8, S9 | none | 2027-02-11 | 2027-02-11 |
| M15 | Deploy stage with the stage pipeline | DevOps | 2 | M14 | none | P1 | stage | 2027-02-12 | 2027-02-15 |
| M16 | Run the staging journeys and probes and the alarm drill | QA Engineer | 3 | M15 | none | P2, P3, P4 | none | 2027-02-16 | 2027-02-18 |
| M17 | Approve the production release | User | 1 | M16, M10, M11 | none | P1, P2, P3, P4 | approval | 2027-02-19 | 2027-02-19 |
| M18 | Deploy production with the production pipeline | DevOps | 2 | M17 | none | none | production | 2027-02-22 | 2027-02-23 |
| M19 | Run the production probes and watch the alarm | QA Engineer | 1 | M18 | none | none | none | 2027-02-24 | 2027-02-24 |

## Targets
| Step | Computed date | Target date | Status | Difference |
|---|---|---|---|---|
| Stage ready | 2027-02-15 | none | No target | none |
| Production ready | 2027-02-23 | none | No target | none |

## Critical path
M2 -> M1 -> M12 -> M13 -> M14 -> M15 -> M16 -> M17 -> M18 -> M19

## What is next
| Order | Entry | Summary | Owner | Severity | Blocks | Estimate days | Ready now |
|---|---|---|---|---|---|---|---|
| 1 | GP-6 | Allow the browser origins of the two frontends to call the API (CORS) in the API infrastructure and the handlers | Developer | High | test | 3 | Yes |
| 2 | GP-1 | Deploy dev, test and perf into the one GCP project so integration, contract and performance evidence exists on real environments | Developer | High | test | 8 | No |
| 3 | GP-8 | Fix the journeys that fail against the local stand-ins (75 failed cases) so no recorded run has a failed case | Developer | High | test | 6 | No |
| 4 | GP-7 | Fix the three UI defects: registration toggle submits an empty form, reason dialogs take no focus, console tables overflow at 360 and 768 px | Developer | Medium | test | 5 | Yes |
| 5 | GP-12 | Validate the Terraform with a plan and run the 18 pipelines once with their variables and short-lived credentials configured | DevOps | Medium | test | 5 | Yes |
| 6 | GP-14 | Add the internal service-to-service routes to the OpenAPI documents or document them as a separate internal contract | API Architect | Medium | test | 3 | Yes |
| 7 | GP-11 | Run the integration tests of both frontends that were written but never run | Developer | Medium | test | 4 | No |
| 8 | GP-25 | Make confirmPayment accept an Idempotency-Key or document its idempotency rule in the OpenAPI document | API Architect | High | stage | 2 | Yes |
