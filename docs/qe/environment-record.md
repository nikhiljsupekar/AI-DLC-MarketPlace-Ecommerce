# Environment Record: E-commerce Marketplace

Discovery lineage: step 8 of 11 | Upstream: QE test results, deployment record, infrastructure files, workflows | Date: 2026-10-15

What was run on which environment, what was only a dry run, and what the alarms are set to. An environment is Run only when a real result file from that environment exists and, for test, the deployment record says it is deployed. Nothing is deployed anywhere (Developer gaps G-01 to G-03, DevOps for stage and prod), so no environment was run; the user decided to continue without deployment and approved no cloud action, so nothing was applied.

## Environments
| Environment | Status | Real evidence | Dry runs | Approved by | Note |
|---|---|---|---|---|---|
| test | Not run: the test environment is not deployed (deployment record: Not deployed, gap G-02); defect D-03 | none | account-and-seller-service-contract-local-stand-in.json, audit-and-insight-service-contract-local-stand-in.json, catalogue-service-contract-local-stand-in.json, discovery-service-contract-local-stand-in.json, e2e-journey-local-stand-in.json, inventory-service-contract-local-stand-in.json, notification-service-contract-local-stand-in.json, ordering-service-contract-local-stand-in.json, payment-service-contract-local-stand-in.json, reputation-service-contract-local-stand-in.json, returns-and-disputes-service-contract-local-stand-in.json, settlement-service-contract-local-stand-in.json | none | Contract exchanges and journeys ran only against the Developer's local stand-ins and are labelled local-stand-in; they are not evidence from test. The replay ran on local (docs/qe/results/e2e-replay-local.json: 48 of 49 passed; the failing replay is D-08) |
| stage | Not run: the stage environment is not deployed (DevOps responsibility); defect D-11 | none | e2e-journey-local-stand-in.json, synthetic-probe-local-stand-in.json | none | The journeys and probes of the staging cases ran only as dry runs against the stand-ins. Stage is DevOps's |
| prod | Not run: the prod environment is not deployed (DevOps responsibility); defect D-12 | none | synthetic-probe-local-stand-in.json | none | No production run was made and none was approved; a first production probe needs the user's approval. Prod is DevOps's |

## Alarm drill
| Environment | Drill | Result | Evidence |
|---|---|---|---|
| stage | Not run: stage is not deployed, so the alarms of infra/synthetic-monitoring have never fired (defect D-13 names the alarm drill) | none | none |

## Alarm settings
| Environment | Setting | Value | Reason |
|---|---|---|---|
| prod | alarm_evaluation_periods | 2 | Two schedule periods without a finished run before the missing-run alert fires, so one late run does not page (assumption) |
| prod | alarm_period_seconds | 300 | One schedule period: a failed run is seen in the next alignment window (assumption the SRE tunes) |
| prod | availability_target_percent | 99.5 | The availability requirement NFR-4: 99.5 percent per calendar month |
| prod | schedule_minutes | 5 | Every 5 minutes in production, as the QA Architect's synthetic monitoring guide says (the strategy frequency) |
| prod | timeout_seconds | 300 | Five minutes, far above the read-only probes of production, so a slow run fails instead of overlapping the next (assumption) |
| stage | alarm_evaluation_periods | 2 | Two schedule periods without a finished run before the missing-run alert fires, so one late run does not page (assumption) |
| stage | alarm_period_seconds | 900 | One schedule period: a failed run is seen in the next alignment window (assumption the SRE tunes) |
| stage | availability_target_percent | 99.5 | The availability requirement NFR-4: 99.5 percent (also used in staging) |
| stage | schedule_minutes | 15 | Every 15 minutes in staging, as the QA Architect's synthetic monitoring guide says |
| stage | timeout_seconds | 300 | Five minutes for the longest staging probe (order and cancel) with room for the payment double (assumption) |

## Variables and secrets
| Name | Kind | Used by | Provided by |
|---|---|---|---|
| E2E_CONFIRMATION_CODE | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_NEW_PASSWORD | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_AGENT | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_APPLICANT | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_APPLICANT_B | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_APPLICANT_C | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_APPLICANT_D | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_CUSTOMER | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_CUSTOMER_B | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_CUSTOMER_POOL | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_EXPIRED | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_OPERATOR | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_SELLER | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| E2E_TOKEN_SELLER_B | secret | qa-e2e | QA Architect/QA Engineer with DevOps (a synthetic person of the environment, token from its secret store) |
| PAYMENT_SIGNING_SECRET | secret | qa-e2e | DevOps (signing secret of the payment double of the environment, from its secret store) |
| SYNTHETIC_TOKEN | secret | qa-synthetic | SRE and DevOps (the synthetic accounts of the environment, from its secret store) |
| ALARM_DRILL_REPORT | variable | qa-e2e | DevOps and the SRE (path of the report they leave after the alarm drill) |
| API_BASE_URL | variable | qa-e2e, qa-synthetic | DevOps (address of the API gateway) |
| CONSOLE_URL | variable | qa-e2e, qa-synthetic | DevOps (address of the console) |
| GCP_ARTIFACT_REGISTRY | variable | qa-synthetic | DevOps (Artifact Registry repository of the environment) |
| GCP_PROJECT_ID | variable | qa-synthetic | DevOps (Google Cloud project of the environment) |
| GCP_REGION | variable | qa-synthetic | DevOps |
| GCP_SERVICE_ACCOUNT | variable | qa-synthetic | DevOps (service account that the workflow impersonates) |
| GCP_WORKLOAD_IDENTITY_PROVIDER | variable | qa-synthetic | DevOps (workload identity federation of the environment; no key) |
| IDENTITY_BASE_URL | variable | qa-synthetic | DevOps (address of the sign-in service) |
| RESTORE_DRILL_REPORT | variable | qa-e2e | DevOps and the SRE (path of the report they leave after the restore drill) |
| WEB_URL | variable | qa-e2e, qa-synthetic | DevOps (address of the storefront of the environment) |

## Dry runs and what they showed
- Replay on local: 49 replay tests, 48 passed. The failure is RP-createAccount-2 (D-08), a real finding in the storefront; no backend is involved.
- Journeys against the stand-ins (local-stand-in): 66 tests carrying the 88 end-to-end cases, 18 passed, 48 failed. The 18 that passed compare screens with the API, check accessibility of the seller and storefront screens, the scope guard and single-user timings; they are progress only. Failures are explained in D-16, D-09 and D-10.
- Probes against the stand-ins (local-stand-in): 14 probes, 7 passed (eight synthetic cases), 7 failed because the stand-ins hold no products, backups or alert hook (D-16 explains the same limit for journeys).
- Contract exchanges against the stand-ins: 11 services, see docs/qe/contract-certification.md; nothing is Certified (D-03).
- Not run anywhere: the restore drill, the alarm drill, the 500-user load ramp, the 50000-listing search run (NFR-2), HTTPS checks, the cases that need a deployed event bus.
