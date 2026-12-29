# Observability Design: E-commerce Marketplace

Discovery lineage: step 5 of 10 | Upstream: golden signal coverage, SLO catalogue, the infrastructure of the services, the QA Engineer's synthetic monitoring | Date: 2026-11-16

What the SRE added to the infrastructure, which files of other roles changed and why, which alarms of the earlier roles can never fire or tell anyone, and what the real terraform tool says about every folder. The tables are computed from the repository and the evidence file; only the changes to other roles' files are written by hand.

Coverage before the SRE's code: 15 of 72 signal cells covered, 3 not applicable, 54 gaps
Coverage now: 69 of 72 signal cells covered, 3 not applicable, 0 gaps
Alarms written by the SRE: 162 alert policies (pages 36, tickets 126)
Terraform validation: 21 of 21 folders valid with Terraform v1.16.5

## What the SRE added
| File | Purpose | Resources |
|---|---|---|
| infra/observability/module/alarms.tf | the alert policies of the four signals and the burn-rate policies of every solution | 162 |
| infra/observability/module/dashboard.tf | the operations dashboard with one tile for each signal of each solution | 1 |
| infra/observability/module/main.tf | the provider, the project number and the locals that name each service | 1 |
| infra/observability/module/notifications.tf | the pages, tickets and alert history topics, the email and topic notification channels and the BigQuery table that keeps every notification | 14 |
| infra/observability/module/outputs.tf | the topics, the dashboard and the alert history table | 0 |
| infra/observability/module/queries.tf | log-based metrics of the error logs of each service | 13 |
| infra/observability/module/slos.tf | a custom service and the availability and latency SLOs of every solution | 52 |
| infra/observability/module/variables.tf | the inputs of the module | 0 |
| infra/observability/environments/stage | the stage root: providers, backend, variables and the values | 1 module |
| infra/observability/environments/prod | the prod root: providers, backend, variables and the values | 1 module |
| .github/workflows/observability.yml | validates and applies the observability to each environment, production after stage | 3 jobs |

## Alarms by service
| Service | Signal | Alarms | Severity |
|---|---|---|---|
| api-entry | latency | 1 | 1 ticket |
| api-entry | traffic | 1 | 1 ticket |
| api-entry | errors | 4 | 2 page, 2 ticket |
| event-bus | latency | 1 | 1 ticket |
| event-bus | traffic | 1 | 1 ticket |
| event-bus | errors | 4 | 2 page, 2 ticket |
| event-bus | saturation | 1 | 1 ticket |
| identity-service | latency | 1 | 1 ticket |
| identity-service | traffic | 1 | 1 ticket |
| identity-service | errors | 4 | 2 page, 2 ticket |
| identity-service | saturation | 1 | 1 ticket |
| image-store | latency | 1 | 1 ticket |
| image-store | traffic | 1 | 1 ticket |
| image-store | errors | 4 | 2 page, 2 ticket |
| marketplace-store | latency | 1 | 1 ticket |
| marketplace-store | traffic | 1 | 1 ticket |
| marketplace-store | errors | 4 | 2 page, 2 ticket |
| account-and-seller-service | latency | 1 | 1 ticket |
| account-and-seller-service | traffic | 1 | 1 ticket |
| account-and-seller-service | errors | 4 | 2 page, 2 ticket |
| account-and-seller-service | saturation | 4 | 4 ticket |
| audit-and-insight-service | latency | 1 | 1 ticket |
| audit-and-insight-service | traffic | 1 | 1 ticket |
| audit-and-insight-service | errors | 4 | 2 page, 2 ticket |
| audit-and-insight-service | saturation | 4 | 4 ticket |
| catalogue-service | latency | 1 | 1 ticket |
| catalogue-service | traffic | 1 | 1 ticket |
| catalogue-service | errors | 4 | 2 page, 2 ticket |
| catalogue-service | saturation | 4 | 4 ticket |
| discovery-service | latency | 1 | 1 ticket |
| discovery-service | traffic | 1 | 1 ticket |
| discovery-service | errors | 4 | 2 page, 2 ticket |
| discovery-service | saturation | 4 | 4 ticket |
| inventory-service | latency | 1 | 1 ticket |
| inventory-service | traffic | 1 | 1 ticket |
| inventory-service | errors | 4 | 2 page, 2 ticket |
| inventory-service | saturation | 4 | 4 ticket |
| notification-service | latency | 1 | 1 ticket |
| notification-service | traffic | 1 | 1 ticket |
| notification-service | errors | 4 | 2 page, 2 ticket |
| notification-service | saturation | 4 | 4 ticket |
| ordering-service | latency | 1 | 1 ticket |
| ordering-service | traffic | 1 | 1 ticket |
| ordering-service | errors | 4 | 2 page, 2 ticket |
| ordering-service | saturation | 4 | 4 ticket |
| payment-service | latency | 1 | 1 ticket |
| payment-service | traffic | 1 | 1 ticket |
| payment-service | errors | 4 | 2 page, 2 ticket |
| payment-service | saturation | 4 | 4 ticket |
| reputation-service | latency | 1 | 1 ticket |
| reputation-service | traffic | 1 | 1 ticket |
| reputation-service | errors | 4 | 2 page, 2 ticket |
| reputation-service | saturation | 4 | 4 ticket |
| returns-and-disputes-service | latency | 1 | 1 ticket |
| returns-and-disputes-service | traffic | 1 | 1 ticket |
| returns-and-disputes-service | errors | 4 | 2 page, 2 ticket |
| returns-and-disputes-service | saturation | 4 | 4 ticket |
| settlement-service | latency | 1 | 1 ticket |
| settlement-service | traffic | 1 | 1 ticket |
| settlement-service | errors | 4 | 2 page, 2 ticket |
| settlement-service | saturation | 4 | 4 ticket |
| console-web | latency | 1 | 1 ticket |
| console-web | traffic | 1 | 1 ticket |
| console-web | errors | 4 | 2 page, 2 ticket |
| console-web | saturation | 4 | 4 ticket |
| storefront-web | latency | 1 | 1 ticket |
| storefront-web | traffic | 1 | 1 ticket |
| storefront-web | errors | 4 | 2 page, 2 ticket |
| storefront-web | saturation | 4 | 4 ticket |

## Changes to other roles' files
| File | Owner of the file | Change | Reason |
|---|---|---|---|
| none | none | none | none |

## Findings in the earlier alarms
| Alarm | Service | Finding | Replaced by |
|---|---|---|---|
| none | none | none | none |

## Terraform validation
| Folder | Result | Errors | Warnings |
|---|---|---|---|
| infra/observability/environments/stage | valid | 0 | 0 |
| infra/observability/environments/prod | valid | 0 | 0 |
| infra/api-entry/environments/prod | valid | 0 | 0 |
| infra/event-bus/environments/prod | valid | 0 | 0 |
| infra/identity-service/environments/prod | valid | 0 | 0 |
| infra/image-store/environments/prod | valid | 0 | 0 |
| infra/marketplace-store/environments/prod | valid | 0 | 0 |
| infra/account-and-seller-service/environments/prod | valid | 0 | 0 |
| infra/audit-and-insight-service/environments/prod | valid | 0 | 0 |
| infra/catalogue-service/environments/prod | valid | 0 | 0 |
| infra/discovery-service/environments/prod | valid | 0 | 0 |
| infra/inventory-service/environments/prod | valid | 0 | 0 |
| infra/notification-service/environments/prod | valid | 0 | 0 |
| infra/ordering-service/environments/prod | valid | 0 | 0 |
| infra/payment-service/environments/prod | valid | 0 | 0 |
| infra/reputation-service/environments/prod | valid | 0 | 0 |
| infra/returns-and-disputes-service/environments/prod | valid | 0 | 0 |
| infra/settlement-service/environments/prod | valid | 0 | 0 |
| infra/console-web/environments/prod | valid | 0 | 0 |
| infra/storefront-web/environments/prod | valid | 0 | 0 |
| infra/synthetic-monitoring/environments/prod | valid | 0 | 0 |

## Not covered by the validation
- Whether an apply succeeds and whether the account has the quotas: terraform validate reads the configuration only (gap SG3).
- Whether the alarms fire and notify on a real environment: only a drill shows it (gap SG1).
- Whether the thresholds fit the real traffic: they are starting values (gap SG4).
