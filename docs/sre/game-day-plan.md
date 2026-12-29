# Game Day Plan: E-commerce Marketplace

Discovery lineage: step 7 of 10 | Upstream: detection and recovery plan, alarm runbooks, incident response plan, the QA Engineer's environment record | Date: 2026-11-16

How to prove that the alarms fire, that people are told and that recovery works, safely. The model of the alarms below runs on this machine and is labelled a model: it is not a drill and never counts as evidence from an environment. The experiments change stage first, by a reversible IAM change or by load, with an alert policy as the stop condition; a drill counts only when a result file names the run, who ran it, the alarm and whether it notified.

Environment: stage first; production only after the same experiment passed in stage and the user agreed
Experiments: 22
Drills: 0 of 3 done
Notification channel: email and chat

## Experiments
| ID | Service | Fault | Fault action | Duration | Blast radius | Stop condition | Expected alarm | Expected detection |
|---|---|---|---|---|---|---|---|---|
| G-1 | account-and-seller-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of account-and-seller-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the account-and-seller-service service in stage only | `event_bus_slo_page_fast` | `account_and_seller_service_slo_page_fast` | 292 seconds |
| G-2 | account-and-seller-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of account-and-seller-service against the stage address at three times its rate | 10 minutes | the account-and-seller-service service in stage only | `event_bus_slo_page_fast` | `account_and_seller_service_latency_p95` | 480 seconds |
| G-3 | audit-and-insight-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of audit-and-insight-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the audit-and-insight-service service in stage only | `marketplace_store_slo_page_fast` | `audit_and_insight_service_slo_page_fast` | 292 seconds |
| G-4 | audit-and-insight-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of audit-and-insight-service against the stage address at three times its rate | 10 minutes | the audit-and-insight-service service in stage only | `marketplace_store_slo_page_fast` | `audit_and_insight_service_latency_p95` | 480 seconds |
| G-5 | catalogue-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of catalogue-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the catalogue-service service in stage only | `event_bus_slo_page_fast` | `catalogue_service_slo_page_fast` | 292 seconds |
| G-6 | catalogue-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of catalogue-service against the stage address at three times its rate | 10 minutes | the catalogue-service service in stage only | `event_bus_slo_page_fast` | `catalogue_service_latency_p95` | 480 seconds |
| G-7 | discovery-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of discovery-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the discovery-service service in stage only | `marketplace_store_slo_page_fast` | `discovery_service_slo_page_fast` | 292 seconds |
| G-8 | discovery-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of discovery-service against the stage address at three times its rate | 10 minutes | the discovery-service service in stage only | `marketplace_store_slo_page_fast` | `discovery_service_latency_p95` | 480 seconds |
| G-9 | inventory-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of inventory-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the inventory-service service in stage only | `marketplace_store_slo_page_fast` | `inventory_service_slo_page_fast` | 292 seconds |
| G-10 | inventory-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of inventory-service against the stage address at three times its rate | 10 minutes | the inventory-service service in stage only | `marketplace_store_slo_page_fast` | `inventory_service_latency_p95` | 480 seconds |
| G-11 | notification-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of notification-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the notification-service service in stage only | `marketplace_store_slo_page_fast` | `notification_service_slo_page_fast` | 292 seconds |
| G-12 | notification-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of notification-service against the stage address at three times its rate | 10 minutes | the notification-service service in stage only | `marketplace_store_slo_page_fast` | `notification_service_latency_p95` | 480 seconds |
| G-13 | ordering-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of ordering-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the ordering-service service in stage only | `event_bus_slo_page_fast` | `ordering_service_slo_page_fast` | 292 seconds |
| G-14 | ordering-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of ordering-service against the stage address at three times its rate | 10 minutes | the ordering-service service in stage only | `event_bus_slo_page_fast` | `ordering_service_latency_p95` | 480 seconds |
| G-15 | payment-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of payment-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the payment-service service in stage only | `event_bus_slo_page_fast` | `payment_service_slo_page_fast` | 292 seconds |
| G-16 | payment-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of payment-service against the stage address at three times its rate | 10 minutes | the payment-service service in stage only | `event_bus_slo_page_fast` | `payment_service_latency_p95` | 480 seconds |
| G-17 | reputation-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of reputation-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the reputation-service service in stage only | `event_bus_slo_page_fast` | `reputation_service_slo_page_fast` | 292 seconds |
| G-18 | reputation-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of reputation-service against the stage address at three times its rate | 10 minutes | the reputation-service service in stage only | `event_bus_slo_page_fast` | `reputation_service_latency_p95` | 480 seconds |
| G-19 | returns-and-disputes-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of returns-and-disputes-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the returns-and-disputes-service service in stage only | `event_bus_slo_page_fast` | `returns_and_disputes_service_slo_page_fast` | 292 seconds |
| G-20 | returns-and-disputes-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of returns-and-disputes-service against the stage address at three times its rate | 10 minutes | the returns-and-disputes-service service in stage only | `event_bus_slo_page_fast` | `returns_and_disputes_service_latency_p95` | 480 seconds |
| G-21 | settlement-service | every request that reads or writes the database fails with a server error for 10 minutes | remove the database role of the runtime service account of settlement-service in stage (gcloud projects remove-iam-policy-binding) and restore it with the next pipeline run | 10 minutes | the settlement-service service in stage only | `event_bus_slo_page_fast` | `settlement_service_slo_page_fast` | 292 seconds |
| G-22 | settlement-service | demand at three times the performance test rate for 10 minutes | run the Developer's JMeter plan of settlement-service against the stage address at three times its rate | 10 minutes | the settlement-service service in stage only | `event_bus_slo_page_fast` | `settlement_service_latency_p95` | 480 seconds |

## Drills
| ID | Drill | Proves | Status | Evidence |
|---|---|---|---|---|
| D-1 | Make the stage probe fail on purpose, as in the QA Engineer's alarm drill (defect D-06) | a failing probe raises the failure policy and the pages topic notifies a person | Not run | none |
| D-2 | Confirm every subscriber of the pages and tickets topics accepted the subscription | the people who must be told can be reached | Not run | none |
| D-3 | Page the on-call responder and record when they acknowledge | the acknowledgement time (MTTA) is measured | Not run | none |

## Model of the alarms (labelled model, not a drill)
| Alarm | Scenario | Detects within | Bound | Verdict |
|---|---|---|---|---|
| `account_and_seller_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `account_and_seller_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `account_and_seller_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `account_and_seller_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `account_and_seller_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `account_and_seller_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `account_and_seller_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `account_and_seller_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `account_and_seller_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `account_and_seller_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `api_entry_api_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `api_entry_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `api_entry_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `api_entry_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `api_entry_api_latency` | slowdown to three times the limit | 2161 seconds | 2280 seconds | Detects within the bound |
| `api_entry_api_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `audit_and_insight_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `audit_and_insight_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `audit_and_insight_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `audit_and_insight_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `audit_and_insight_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `audit_and_insight_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `audit_and_insight_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `audit_and_insight_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `audit_and_insight_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `audit_and_insight_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `catalogue_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `catalogue_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `catalogue_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `catalogue_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `catalogue_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `catalogue_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `catalogue_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `catalogue_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `catalogue_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `catalogue_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `console_web_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `console_web_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `console_web_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `console_web_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `console_web_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `console_web_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `console_web_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `console_web_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `console_web_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `console_web_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `discovery_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `discovery_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `discovery_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `discovery_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `discovery_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `discovery_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `discovery_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `discovery_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `discovery_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `discovery_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `event_bus_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `event_bus_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `event_bus_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `event_bus_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `event_bus_latency` | slowdown to three times the limit | 601 seconds | 720 seconds | Detects within the bound |
| `event_bus_backlog` | the receiver stops | 1069 seconds | 1200 seconds | Detects within the bound |
| `event_bus_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `identity_service_error_rate` | total outage | 2149 seconds | 2280 seconds | Detects within the bound |
| `identity_service_slo_page_fast` | total outage | 1969 seconds | 1972 seconds | Detects within the bound |
| `identity_service_slo_page_slow` | total outage | 2041 seconds | 2050 seconds | Detects within the bound |
| `identity_service_slo_ticket` | total outage | 2173 seconds | 2179 seconds | Detects within the bound |
| `identity_service_signin_latency` | slowdown to three times the limit | 2161 seconds | 2280 seconds | Detects within the bound |
| `identity_service_signin_quota` | demand above the limit | 229 seconds | 360 seconds | Detects within the bound |
| `identity_service_traffic_absent` | traffic stops | 2509 seconds | 2580 seconds | Detects within the bound |
| `image_store_error_rate` | total outage | 565 seconds | 690 seconds | Detects within the bound |
| `image_store_slo_page_fast` | total outage | 380 seconds | 382 seconds | Detects within the bound |
| `image_store_slo_page_slow` | total outage | 457 seconds | 460 seconds | Detects within the bound |
| `image_store_slo_ticket` | total outage | 589 seconds | 589 seconds | Detects within the bound |
| `image_store_lb_latency` | slowdown to three times the limit | 565 seconds | 690 seconds | Detects within the bound |
| `image_store_traffic_absent` | traffic stops | 925 seconds | 990 seconds | Detects within the bound |
| `inventory_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `inventory_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `inventory_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `inventory_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `inventory_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `inventory_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `inventory_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `inventory_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `inventory_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `inventory_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `marketplace_store_error_rate` | total outage | 589 seconds | 720 seconds | Detects within the bound |
| `marketplace_store_slo_page_fast` | total outage | 409 seconds | 412 seconds | Detects within the bound |
| `marketplace_store_slo_page_slow` | total outage | 481 seconds | 490 seconds | Detects within the bound |
| `marketplace_store_slo_ticket` | total outage | 613 seconds | 619 seconds | Detects within the bound |
| `marketplace_store_latency_p99` | slowdown to three times the limit | 601 seconds | 720 seconds | Detects within the bound |
| `marketplace_store_traffic_absent` | traffic stops | 949 seconds | 1020 seconds | Detects within the bound |
| `notification_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `notification_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `notification_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `notification_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `notification_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `notification_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `notification_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `notification_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `notification_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `notification_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `ordering_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `ordering_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `ordering_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `ordering_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `ordering_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `ordering_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `ordering_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `ordering_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `ordering_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `ordering_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `payment_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `payment_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `payment_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `payment_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `payment_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `payment_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `payment_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `payment_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `payment_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `payment_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `reputation_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `reputation_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `reputation_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `reputation_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `reputation_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `reputation_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `reputation_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `reputation_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `reputation_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `reputation_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `returns_and_disputes_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `returns_and_disputes_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `returns_and_disputes_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `returns_and_disputes_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `returns_and_disputes_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `returns_and_disputes_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `returns_and_disputes_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `returns_and_disputes_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `returns_and_disputes_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `returns_and_disputes_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `settlement_service_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `settlement_service_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `settlement_service_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `settlement_service_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `settlement_service_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `settlement_service_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `settlement_service_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `settlement_service_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `settlement_service_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `settlement_service_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `storefront_web_error_rate` | total outage | 469 seconds | 600 seconds | Detects within the bound |
| `storefront_web_slo_page_fast` | total outage | 289 seconds | 292 seconds | Detects within the bound |
| `storefront_web_slo_page_slow` | total outage | 361 seconds | 370 seconds | Detects within the bound |
| `storefront_web_slo_ticket` | total outage | 493 seconds | 499 seconds | Detects within the bound |
| `storefront_web_latency_p95` | slowdown to three times the limit | 361 seconds | 480 seconds | Detects within the bound |
| `storefront_web_concurrency` | demand above the limit | 349 seconds | 480 seconds | Detects within the bound |
| `storefront_web_cpu` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `storefront_web_instances` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `storefront_web_memory` | demand above the limit | 469 seconds | 600 seconds | Detects within the bound |
| `storefront_web_traffic_absent` | traffic stops | 829 seconds | 900 seconds | Detects within the bound |
| `account_and_seller_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `api_entry_errors` | total outage | 1921 seconds | 2220 seconds | Detects within the bound |
| `audit_and_insight_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `catalogue_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `console_web_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `discovery_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `event_bus_dead_letter` | not modelled: the policy needs the real metric history | not modelled | 300 seconds | Not modelled |
| `inventory_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `notification_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `ordering_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `payment_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `reputation_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `returns_and_disputes_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `settlement_service_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `storefront_web_errors` | total outage | 241 seconds | 540 seconds | Detects within the bound |
| `synthetic_monitoring_availability` | a probe fails | 661 seconds | 86640 seconds | Detects within the bound |
| `synthetic_monitoring_failed_or_missing` | a probe fails | 229 seconds | 540 seconds | Detects within the bound |

## Safety
1. Never start an experiment in production before the same experiment passed in stage and the user agreed in writing.
2. Every experiment names a stop condition: an alert policy that must not fire; if it fires the person running the experiment stops it and restores the change.
3. Every experiment has a duration, a single target and a person present who can stop it and who knows the rollback job of DevOps.
4. Only reversible faults are planned: a removed role binding that the pipeline restores, or load from the Developer's performance plan; resources without such a fault (the database, the identity provider and the CDN) are proven by the drill D-1 and by their own alert policies during normal operation.
5. A result file is written after each run with `record_drill.py`; a run that did not happen is never recorded.
