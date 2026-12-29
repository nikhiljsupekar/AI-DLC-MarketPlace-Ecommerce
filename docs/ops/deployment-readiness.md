# Deployment Readiness Report: E-commerce Marketplace

Discovery lineage: step 1 of 8 | Upstream: the Technical Manager's handover pack, gap and fix plan and roadmap, the Developer's and the QA Engineer's handovers | Date: 2026-11-15

What DevOps can deploy now and what blocks each environment. The verdicts, the gates and the blockers are read from the Technical Manager's pack and must equal it; the work owned by DevOps and the prerequisites are computed; only the 'Covered by' column of the DevOps work, the choices and the questions are written by DevOps, from the user's answers.

Stage readiness: Not ready (3 of 9 stage gates met)
Production readiness: Not ready (0 of 4 production gates met, and stage is not ready)

## Gates
| Gate | Condition | Status | Reason |
|---|---|---|---|
| S1 | Unit tests pass locally for every code service | Met | 13 of 13 services have a passing local unit run |
| S2 | The coverage gate (100% of lines and branches) passes for every code service in both roles' runs and the figures agree | Met | Developer 13 of 13, QA Engineer 13 of 13; figures agree |
| S3 | Integration tests pass on Test | Not met | 0 of 244 integration cases passed on Test |
| S4 | Every API operation is certified against the OpenAPI document and the UI | Not met | 0 of 52 operations certified |
| S5 | The end-to-end journeys of the test cases pass on Test | Not met | 0 of 59 Test journeys passed on Test |
| S6 | The performance targets are met on Perf | Not met | 0 of 11 targets met on Perf |
| S7 | No case failed in any recorded run | Not met | 75 failed case(s): RP-createAccount-2, TC-01-70, TC-01-74, TC-02-161, TC-02-163, TC-02-167, TC-02-168, TC-02-169, TC-02-170, TC-02-36, TC-02-37, TC-02-38, TC-02-42, TC-02-48, TC-02-49, TC-02-52, TC-02-55, TC-03-169, TC-03-170, TC-03-171, TC-03-172, TC-03-173, TC-03-174, TC-03-175, TC-03-177, TC-03-178, TC-03-181, TC-03-182, TC-03-183, TC-03-187, TC-03-188, TC-03-189, TC-03-38, TC-03-39, TC-03-42, TC-03-43, TC-03-44, TC-03-47, TC-03-48, TC-03-50, TC-03-53, TC-03-55, TC-03-56, TC-03-58, TC-03-61, TC-03-63, TC-03-66, TC-03-68, TC-03-82, TC-03-90, TC-03-92, TC-04-102, TC-04-199, TC-04-201, TC-04-202, TC-04-204, TC-04-206, TC-04-207, TC-04-210, TC-04-211, TC-04-51, TC-04-52, TC-04-56, TC-04-57, TC-04-58, TC-04-61, TC-04-62, TC-04-63, TC-04-66, TC-04-69, TC-04-75, TC-04-78, TC-04-81, TC-04-89, TC-04-92 |
| S8 | The Developer's and the QA Engineer's validation reports say Overall PASS | Met | Developer PASS, QA Engineer PASS |
| S9 | No High or Blocker defect of the QA Engineer is open | Not met | 7 open: D-01, D-03, D-11, D-12, D-13, D-15, D-18 |
| P1 | Stage is deployed by DevOps and the deployment record shows evidence | Not met | stage is not deployed |
| P2 | The end-to-end journeys of the staging cases pass on Stage | Not met | 0 of 29 staging journeys passed on Stage |
| P3 | The synthetic probes of the staging cases pass on Stage | Not met | 0 of 8 staging probes passed on Stage |
| P4 | The alarm drill was run in Stage and the alarm fired | Not met | not run (the record says why) |

## Blockers
| Entry | Summary | Owner | Blocks | Severity | Estimate days |
|---|---|---|---|---|---|
| GP-1 | Deploy dev, test and perf into the one GCP project so integration, contract and performance evidence exists on real environments | Developer | test | High | 8 |
| GP-2 | Confirm or change the open decisions: Firestore OD-1, PM decisions D1 to D13, API conventions AD-1 to AD-3 and the business defaults | User | stage | Medium | 3 |
| GP-3 | Choose the payment provider and embed or redirect (D5) so the Payment Service can be wired to a real provider | User | production | Medium | 3 |
| GP-4 | Choose an email service so confirmation codes and notifications are delivered | User | stage | Medium | 2 |
| GP-5 | Answer the product questions: scope of bulk upload, listing performance and wishlist, approval time, immediately, payout date, return eligibility and agent refund limit | User | production | Medium | 4 |
| GP-6 | Allow the browser origins of the two frontends to call the API (CORS) in the API infrastructure and the handlers | Developer | test | High | 3 |
| GP-7 | Fix the three UI defects: registration toggle submits an empty form, reason dialogs take no focus, console tables overflow at 360 and 768 px | Developer | test | Medium | 5 |
| GP-8 | Fix the journeys that fail against the local stand-ins (75 failed cases) so no recorded run has a failed case | Developer | test | High | 6 |
| GP-9 | Install JMeter and run the 11 performance plans, locally as a dry run first and then on perf, until every target is met | Developer | stage | High | 5 |
| GP-10 | Prove or reject NFR-2 search under 1 second on 50000 listings with the staged load test run 3 times | System Architect | stage | Medium | 5 |
| GP-11 | Run the integration tests of both frontends that were written but never run | Developer | test | Medium | 4 |
| GP-12 | Validate the Terraform with a plan and run the 18 pipelines once with their variables and short-lived credentials configured | DevOps | test | Medium | 5 |
| GP-13 | Deploy stage and prod by DevOps, call the QA workflows after each deployment and run the alarm drill so the alarm fires | DevOps | stage | High | 8 |
| GP-14 | Add the internal service-to-service routes to the OpenAPI documents or document them as a separate internal contract | API Architect | test | Medium | 3 |
| GP-15 | Add the category extra fields to the OpenAPI listing schema and store them in the Catalogue Service | API Architect | stage | Medium | 2 |
| GP-16 | Wire the Identity Platform blocking function that adds role claims and blocks sign-in before email verification | Developer | stage | Medium | 4 |
| GP-17 | Add a producer of the order-delivered event so an order can become delivered and ratings and returns can start | System Architect | stage | Medium | 4 |
| GP-18 | Replace the public-read photo bucket with signed or proxied access to satisfy security control SC-9 | System Architect | production | Medium | 3 |
| GP-19 | Add a console sign-in screen and a second-factor screen for operators to the screen inventory and mockups | UI/UX Designer | stage | Medium | 4 |
| GP-22 | Resolve the roll-up of requirements that stay Partially met or Not met until real environment evidence exists | Developer | stage | High | 5 |
| GP-24 | Write structured JSON log lines and enable distributed tracing in every backend service | Developer | stage | Medium | 4 |
| GP-25 | Make confirmPayment accept an Idempotency-Key or document its idempotency rule in the OpenAPI document | API Architect | stage | High | 2 |

## DevOps work
| Entry | Summary | Blocks | Estimate days | Covered by |
|---|---|---|---|---|
| GP-12 | Validate the Terraform with a plan and run the 18 pipelines once with their variables and short-lived credentials configured | test | 5 | `deploy-dev`, `deploy-test` (every deploy job validates and plans before it applies); the first real plan and the first run of the 18 pipelines need a cloud sign-in that does not exist (gap OG1) |
| GP-13 | Deploy stage and prod by DevOps, call the QA workflows after each deployment and run the alarm drill so the alarm fires | stage | 8 | `deploy-stage`, `deploy-prod`, `rollback-prod`, `e2e-stage`, `synthetic-stage`, `synthetic-prod` are written; nothing is deployed and the alarm drill is not run because no cloud sign-in exists (gap OG2) |

## Prerequisites
| Prerequisite | Status | Evidence |
|---|---|---|
| An environment folder of infrastructure for every service and environment | Met | 18 services x 5 environments |
| Remote Terraform state for every environment | Met | backend.tf in every environment folder |
| The QA Engineer's reusable workflows qa-e2e.yml and qa-synthetic.yml | Met | .github/workflows |
| Unit, integration, build and coverage commands in every manifest | Met | service.json of every code service |
| The frontend module outputs the site bucket and the distribution id that the deployment needs | Not met | infra/<frontend>/module outputs |
| Terraform is installed where the pipelines are written | Met | terraform on the path |
| A cloud account, a repository with GitHub environments and a secret store | Not met | none exists in this session; the deployment record says what is deployed |

## Choices
Production approver: the repository owner (assumed default, GitHub user to be confirmed by the user)
Stage trigger: automatic after perf
Rollback policy: automatic on a failed production check
Release branch: main

## Questions asked
| # | Question | Options offered | Answer | Asked of | Date |
|---|---|---|---|---|---|
| 1 | Who approves a deployment to production (a person or a team of the repository)? | A GitHub user or team | the repository owner (assumed default, GitHub user to be confirmed by the user) | User (not answered; assumed default) | 2026-11-15 |
| 2 | Should stage deploy automatically after perf, or wait for an approval too? | automatic after perf (recommended); manual approval | automatic after perf | User (not answered; assumed default) | 2026-11-15 |
| 3 | When the production synthetic check fails, should the pipeline roll back by itself? | automatic on a failed production check (recommended); manual | automatic on a failed production check | User (not answered; assumed default) | 2026-11-15 |
| 4 | Which branch is the release branch? | A branch name, main by default | main | User (not answered; assumed default) | 2026-11-15 |
