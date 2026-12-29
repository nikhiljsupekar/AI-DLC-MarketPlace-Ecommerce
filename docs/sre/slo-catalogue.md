# SLO Catalogue: E-commerce Marketplace

Discovery lineage: step 3 of 10 | Upstream: service and journey catalogue, operations readiness report, the requirements, the performance targets of the services | Date: 2026-11-16

The promises operations defends. An SLI is a ratio of good events to total events measured with the metrics Google Cloud publishes; an SLO is a target for it over 30 days; the error budget is what the target allows to go wrong. Targets come from the requirements and the user's answers; the budgets, the burn rates, the windows and the detection times are computed by `build_slo_catalogue.py` and recomputed by the checker.

Window: 30 days
Availability target: 99.9%
SLOs: 34 (18 availability, 16 latency)

## SLOs
| ID | Service | SLI | Good events | Total events | Target | Window | Source | Error budget |
|---|---|---|---|---|---|---|---|---|
| SLO-1 | api-entry | availability | apigateway.googleapis.com/proxy/request_count minus response_code_class 5xx (API Gateway) | apigateway.googleapis.com/proxy/request_count (API Gateway) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-2 | api-entry | latency | serviceruntime.googleapis.com/api/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | requirement P2-NFR-2 | 5% of requests may be slower |
| SLO-3 | event-bus | availability | pubsub.googleapis.com/subscription/push_request_count with a success response_class (Pub/Sub subscription) | pubsub.googleapis.com/subscription/push_request_count (Pub/Sub subscription) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-4 | identity-service | availability | serviceruntime.googleapis.com/api/request_count of identitytoolkit.googleapis.com minus response_code_class 5xx (consumed API) | serviceruntime.googleapis.com/api/request_count of identitytoolkit.googleapis.com (consumed API) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-5 | image-store | availability | loadbalancing.googleapis.com/https/request_count minus response_code_class 500 (HTTPS load balancer) | loadbalancing.googleapis.com/https/request_count (HTTPS load balancer) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-6 | image-store | latency | loadbalancing.googleapis.com/https/total_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 250 ms | 30 days | 25% of the limit of requirement P2-NFR-2 allotted to this part of the request path (an assumption) | 5% of requests may be slower |
| SLO-7 | marketplace-store | availability | firestore.googleapis.com/api/request_count with a success response_code (Firestore database) | firestore.googleapis.com/api/request_count (Firestore database) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-8 | marketplace-store | latency | firestore.googleapis.com/api/request_latencies p99 (Google Cloud metric of the service) | all requests of the period | p99 of requests within 100 ms | 30 days | 10% of the limit of requirement P2-NFR-2 allotted to this part of the request path (an assumption) | 1% of requests may be slower |
| SLO-9 | account-and-seller-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-10 | account-and-seller-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/account-and-seller-service/service.json | 5% of requests may be slower |
| SLO-11 | audit-and-insight-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-12 | audit-and-insight-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/audit-and-insight-service/service.json | 5% of requests may be slower |
| SLO-13 | catalogue-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-14 | catalogue-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/catalogue-service/service.json | 5% of requests may be slower |
| SLO-15 | discovery-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-16 | discovery-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/discovery-service/service.json | 5% of requests may be slower |
| SLO-17 | inventory-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-18 | inventory-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/inventory-service/service.json | 5% of requests may be slower |
| SLO-19 | notification-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-20 | notification-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/notification-service/service.json | 5% of requests may be slower |
| SLO-21 | ordering-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-22 | ordering-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/ordering-service/service.json | 5% of requests may be slower |
| SLO-23 | payment-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-24 | payment-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/payment-service/service.json | 5% of requests may be slower |
| SLO-25 | reputation-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-26 | reputation-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/reputation-service/service.json | 5% of requests may be slower |
| SLO-27 | returns-and-disputes-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-28 | returns-and-disputes-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/returns-and-disputes-service/service.json | 5% of requests may be slower |
| SLO-29 | settlement-service | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-30 | settlement-service | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | the performance target NFR-2 of backend/settlement-service/service.json | 5% of requests may be slower |
| SLO-31 | console-web | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-32 | console-web | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | requirement P2-NFR-2 | 5% of requests may be slower |
| SLO-33 | storefront-web | availability | run.googleapis.com/request_count minus response_code_class 5xx (Cloud Run revision) | run.googleapis.com/request_count (Cloud Run revision) | 99.9% of events are good | 30 days | the user's answer | 43.2 minutes of total outage per 30 days |
| SLO-34 | storefront-web | latency | run.googleapis.com/request_latencies p95 (Google Cloud metric of the service) | all requests of the period | p95 of requests within 1000 ms | 30 days | requirement P2-NFR-2 | 5% of requests may be slower |

## Burn-rate alerts
| SLO | Severity | Long window | Short window | Burn rate | Budget consumed | Error ratio threshold | Detection at a total outage |
|---|---|---|---|---|---|---|---|
| SLO-1 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-1 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-1 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-3 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-3 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-3 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-4 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 1972 seconds |
| SLO-4 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 2050 seconds |
| SLO-4 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 2179 seconds |
| SLO-5 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 382 seconds |
| SLO-5 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 460 seconds |
| SLO-5 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 589 seconds |
| SLO-7 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 412 seconds |
| SLO-7 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 490 seconds |
| SLO-7 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 619 seconds |
| SLO-9 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-9 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-9 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-11 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-11 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-11 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-13 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-13 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-13 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-15 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-15 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-15 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-17 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-17 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-17 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-19 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-19 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-19 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-21 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-21 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-21 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-23 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-23 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-23 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-25 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-25 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-25 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-27 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-27 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-27 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-29 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-29 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-29 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-31 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-31 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-31 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |
| SLO-33 | Page | 1 hour | 5 minutes | 14.4 | 2% | 1.44% | 292 seconds |
| SLO-33 | Page | 6 hours | 30 minutes | 6 | 5% | 0.6% | 370 seconds |
| SLO-33 | Ticket | 24 hours | 2 hours | 3 | 10% | 0.3% | 499 seconds |

## Latency allocation
| Service | Percentile | Limit ms | Basis |
|---|---|---|---|
| api-entry | p95 | 1000 | requirement P2-NFR-2 |
| image-store | p95 | 250 | 25% of the limit of requirement P2-NFR-2 allotted to this part of the request path (an assumption) |
| marketplace-store | p99 | 100 | 10% of the limit of requirement P2-NFR-2 allotted to this part of the request path (an assumption) |
| account-and-seller-service | p95 | 1000 | the performance target NFR-2 of backend/account-and-seller-service/service.json |
| audit-and-insight-service | p95 | 1000 | the performance target NFR-2 of backend/audit-and-insight-service/service.json |
| catalogue-service | p95 | 1000 | the performance target NFR-2 of backend/catalogue-service/service.json |
| discovery-service | p95 | 1000 | the performance target NFR-2 of backend/discovery-service/service.json |
| inventory-service | p95 | 1000 | the performance target NFR-2 of backend/inventory-service/service.json |
| notification-service | p95 | 1000 | the performance target NFR-2 of backend/notification-service/service.json |
| ordering-service | p95 | 1000 | the performance target NFR-2 of backend/ordering-service/service.json |
| payment-service | p95 | 1000 | the performance target NFR-2 of backend/payment-service/service.json |
| reputation-service | p95 | 1000 | the performance target NFR-2 of backend/reputation-service/service.json |
| returns-and-disputes-service | p95 | 1000 | the performance target NFR-2 of backend/returns-and-disputes-service/service.json |
| settlement-service | p95 | 1000 | the performance target NFR-2 of backend/settlement-service/service.json |
| console-web | p95 | 1000 | requirement P2-NFR-2 |
| storefront-web | p95 | 1000 | requirement P2-NFR-2 |

## Error budget policy
Policy: freeze releases when the budget is spent
What it means: When the error budget of an SLO is spent, only reliability fixes and rollbacks are released until the budget has recovered; the on-call responder announces the freeze and the product owner may lift it with a written reason.
Decided by: repository owner as a single responder (Proposed, rota not supplied) with the product owner
Review: every week the SLOs, the budget left and the alarms that fired are reviewed; every incident gets a blameless postmortem

## Assumptions
Metric delay: per metric, from the Google Cloud metric lists: the sampling period plus the time the data is not yet visible (Cloud Run and API Gateway 180 seconds, Cloud Load Balancing 270, Firestore 300, consumed APIs 1860)
Alarm evaluation interval: 60 seconds
The detection time at a total outage is the long window times the burn rate times the share of events the target allows to fail, plus the metric delay and one evaluation interval; a drill on an environment replaces these two assumptions with measurements.
