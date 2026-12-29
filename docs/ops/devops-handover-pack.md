# DevOps Handover Pack: E-commerce Marketplace

Discovery lineage: step 8 of 8 | Upstream: every DevOps deliverable | Date: 2026-11-16 | Version: 1.0

From: DevOps. To: Site Reliability Engineer.

## Read in this order
| # | Artifact | Path | Contract item | Lineage |
|---|---|---|---|---|
| 1 | Deployment readiness report | `docs/ops/deployment-readiness.md` | C1 | Derived from the Technical Manager's pack, the plan, the manifests and the workflows |
| 2 | Pipeline design | `docs/ops/pipeline-design.md` | C2 | Derived from the Technical Manager's pack, the plan, the manifests and the workflows |
| 3 | Delivery pipelines | `.github/workflows/*.yml` | C3 | Derived from the Technical Manager's pack, the plan, the manifests and the workflows |
| 4 | Environment configuration | `docs/ops/environment-config.md` | C4 | Derived from the Technical Manager's pack, the plan, the manifests and the workflows |
| 5 | Pipeline evidence | `docs/ops/results/*.json` | C5 | Derived from the Technical Manager's pack, the plan, the manifests and the workflows |
| 6 | Release record | `docs/ops/release-record.md` | C6 | Derived from the Technical Manager's pack, the plan, the manifests and the workflows |
| 7 | Runbook | `docs/ops/runbook.md` | C7 | Derived from the Technical Manager's pack, the plan, the manifests and the workflows |
| 8 | DevOps validation report | `docs/ops/devops-validation-report.md` | C8 | Derived from the Technical Manager's pack, the plan, the manifests and the workflows |

## Definition of Ready check (contract C1 to C9)
| Item | Acceptance criterion | Result |
|---|---|---|
| C1 deployment readiness report | Gates, blockers and prerequisites equal the Technical Manager's pack and the repository; the user's answers recorded | Pass |
| C2 pipeline design | A stage matrix per service computed from the plan, manifests and workflows; changes and findings listed | Pass |
| C3 delivery pipelines | One workflow per service passing the stage, gate, approval, concurrency, credential and rollback rules | Pass |
| C4 environment configuration | Computed from the workflows; every name defined; production has a reviewer | Pass |
| C5 pipeline evidence | Real local runs and pipeline runs on valid environments; dry runs labelled | Pass |
| C6 release record | Equal to the evidence; agrees with the Developer's deployment record | Pass |
| C7 runbook | Every procedure present; names only what exists | Pass |
| C8 devops validation report | Generated; Overall PASS | Pass |
| C9 devops handover pack | Artifacts listed; the pipeline map, release record and rollback equal the repository and the evidence | Pass |

Validation result: Overall PASS, from `docs/ops/devops-validation-report.md`

## Release record
| Environment | Status | Services deployed | Reason |
|---|---|---|---|
| dev | Not deployed | 0 of 18 | no deployment run is recorded; deployment is done by the pipelines |
| test | Not deployed | 0 of 18 | no deployment run is recorded; deployment is done by the pipelines |
| perf | Not deployed | 0 of 18 | no deployment run is recorded; deployment is done by the pipelines |
| stage | Not deployed | 0 of 18 | no deployment run is recorded; deployment is done by the pipelines |
| prod | Not deployed | 0 of 18 | no deployment run is recorded; deployment is done by the pipelines |

## Pipeline map
| Service | Jobs in order |
|---|---|
| api-entry | validate -> deploy-dev -> deploy-test -> deploy-perf -> deploy-stage -> deploy-prod -> rollback-prod -> record-good-prod |
| event-bus | validate -> deploy-dev -> deploy-test -> deploy-perf -> deploy-stage -> deploy-prod -> rollback-prod -> record-good-prod |
| identity-service | validate -> deploy-dev -> deploy-test -> deploy-perf -> deploy-stage -> deploy-prod -> rollback-prod -> record-good-prod |
| image-store | validate -> deploy-dev -> deploy-test -> deploy-perf -> deploy-stage -> deploy-prod -> rollback-prod -> record-good-prod |
| marketplace-store | validate -> deploy-dev -> deploy-test -> deploy-perf -> deploy-stage -> deploy-prod -> rollback-prod -> record-good-prod |
| account-and-seller-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| audit-and-insight-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| catalogue-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| discovery-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| inventory-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| notification-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| ordering-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| payment-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| reputation-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| returns-and-disputes-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| settlement-service | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| console-web | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |
| storefront-web | unit-test -> build -> deploy-dev -> integration-dev -> deploy-test -> e2e-test -> deploy-perf -> deploy-stage -> e2e-stage -> synthetic-stage -> deploy-prod -> synthetic-prod -> rollback-prod -> record-good-prod |

## Rollback
| Service | Rollback job | Runs when | Last good version |
|---|---|---|---|
| api-entry | rollback-prod | deploy-prod fails | LAST_GOOD_SHA of the prod environment |
| event-bus | rollback-prod | deploy-prod fails | LAST_GOOD_SHA of the prod environment |
| identity-service | rollback-prod | deploy-prod fails | LAST_GOOD_SHA of the prod environment |
| image-store | rollback-prod | deploy-prod fails | LAST_GOOD_SHA of the prod environment |
| marketplace-store | rollback-prod | deploy-prod fails | LAST_GOOD_SHA of the prod environment |
| account-and-seller-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| audit-and-insight-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| catalogue-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| discovery-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| inventory-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| notification-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| ordering-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| payment-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| reputation-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| returns-and-disputes-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| settlement-service | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| console-web | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |
| storefront-web | rollback-prod | synthetic-prod fails | LAST_GOOD_SHA of the prod environment |

## Approvals
Production approver: the repository owner (assumed default, GitHub user to be confirmed by the user)
Stage trigger: automatic after perf
Rollback policy: automatic on a failed production check

## Open items
| Item | Owner | Blocks | Status |
|---|---|---|---|
| GP-12 Validate the Terraform with a plan and run the 18 pipelines once with their variables and short-lived credentials configured | DevOps | test | Open: covered by `deploy-dev`, `deploy-test` (every deploy job validates and plans before it applies); the first real plan and the first run of the 18 pipelines need a cloud sign-in that does not exist (gap OG1); needs the environments to run |
| GP-13 Deploy stage and prod by DevOps, call the QA workflows after each deployment and run the alarm drill so the alarm fires | DevOps | stage | Open: covered by `deploy-stage`, `deploy-prod`, `rollback-prod`, `e2e-stage`, `synthetic-stage`, `synthetic-prod` are written; nothing is deployed and the alarm drill is not run because no cloud sign-in exists (gap OG2); needs the environments to run |
| The frontend module outputs the site bucket and the distribution id that the deployment needs | User, DevOps | deployment | Open: infra/<frontend>/module outputs |
| A cloud account, a repository with GitHub environments and a secret store | User, DevOps | stage and production | Open: none exists in this session; the deployment record says what is deployed |

## Questions for the next role
1. Which pipeline events (failed deployment, rollback, a failed production synthetic run) and which notification topics does the SRE want to be told about, and who is on call for production? The pipelines can only notify the people and topics named here, and the user's SRE entries are blank.
2. Who sets the variables and secrets of the five GitHub environments (docs/ops/environment-config.md) and when does the first deployment start? Nothing can be deployed until the GCP project, the gcloud sign-in and the repository exist, and none of them does yet.

## Change protocol
If a service, a suite, a gate, an environment, the approver or the rollback policy changes, rerun the checks of every document in the order of the skills, regenerate the pipelines, the configuration and the record, and add a row below. Tell the SRE through this pack.

| Date | Change | Reason |
|---|---|---|
| 2026-11-16 | First version of the handover | Created from the Technical Manager's handover; nothing deployed, deployment Not run until the user signs in to gcloud and settles the account |
