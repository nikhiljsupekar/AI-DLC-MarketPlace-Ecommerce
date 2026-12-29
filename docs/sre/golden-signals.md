# Golden Signal Coverage: E-commerce Marketplace

Discovery lineage: step 4 of 10 | Upstream: service and journey catalogue, SLO catalogue, the infrastructure of the services, the synthetic monitoring | Date: 2026-11-16

For every solution planned for production and each of latency, traffic, errors and saturation: is there an alert policy that reads the metric the service publishes, with labels and a resource type the metric has, and that tells someone? Computed from the Terraform files by `build_golden_signals.py` against the metric catalogue below (the metric lists of Google Cloud Monitoring); a signal is Not applicable only where Google Cloud publishes no metric for it, and the reason says so. A policy that pins a label the metric does not have is reported as a finding because it can never fire.

Coverage: 69 of 72 signal cells covered, 3 not applicable, 0 gaps
Before the SRE's code: 15 of 72 signal cells covered, 3 not applicable, 54 gaps
Alert policies: 179 policies; 0 policies with a finding

## Coverage
| Service | Signal | Status | Evidence | Dashboard |
|---|---|---|---|---|
| api-entry | latency | Covered | `api_entry_api_latency` | Yes |
| api-entry | traffic | Covered | `api_entry_api_traffic_absent` | Yes |
| api-entry | errors | Covered | `errors`, `api_entry_api_error_rate`, `api_entry_slo_page_fast`, `api_entry_slo_page_slow`, `api_entry_slo_ticket` | Yes |
| api-entry | saturation | Not applicable | API Gateway publishes no utilisation metric; the capacity behind it is the instance limit and the concurrency of the Cloud Run service it calls, so the saturation signal is measured on that service | n/a |
| event-bus | latency | Covered | `event_bus_latency` | Yes |
| event-bus | traffic | Covered | `event_bus_traffic_absent` | Yes |
| event-bus | errors | Covered | `event_bus_error_rate`, `event_bus_slo_page_fast`, `event_bus_slo_page_slow`, `event_bus_slo_ticket` | Yes |
| event-bus | saturation | Covered | `dead_letter`, `event_bus_backlog` | Yes |
| identity-service | latency | Covered | `identity_service_signin_latency` | Yes |
| identity-service | traffic | Covered | `identity_service_traffic_absent` | Yes |
| identity-service | errors | Covered | `identity_service_error_rate`, `identity_service_slo_page_fast`, `identity_service_slo_page_slow`, `identity_service_slo_ticket` | Yes |
| identity-service | saturation | Covered | `identity_service_signin_quota` | Yes |
| image-store | latency | Covered | `image_store_lb_latency` | Yes |
| image-store | traffic | Covered | `image_store_traffic_absent` | Yes |
| image-store | errors | Covered | `image_store_error_rate`, `image_store_slo_page_fast`, `image_store_slo_page_slow`, `image_store_slo_ticket` | Yes |
| image-store | saturation | Not applicable | the capacity of Google's global load balancer and of Cloud CDN is managed by Google and no metric of the forwarding rule says how full it is | n/a |
| marketplace-store | latency | Covered | `marketplace_store_latency_p99` | Yes |
| marketplace-store | traffic | Covered | `marketplace_store_traffic_absent` | Yes |
| marketplace-store | errors | Covered | `marketplace_store_error_rate`, `marketplace_store_slo_page_fast`, `marketplace_store_slo_page_slow`, `marketplace_store_slo_ticket` | Yes |
| marketplace-store | saturation | Not applicable | Firestore in Native mode scales by itself and publishes no utilisation metric; exhausted capacity and contention come back as error codes, which the errors signal covers | n/a |
| account-and-seller-service | latency | Covered | `account_and_seller_service_latency_p95` | Yes |
| account-and-seller-service | traffic | Covered | `account_and_seller_service_traffic_absent` | Yes |
| account-and-seller-service | errors | Covered | `errors`, `account_and_seller_service_error_rate`, `account_and_seller_service_slo_page_fast`, `account_and_seller_service_slo_page_slow`, `account_and_seller_service_slo_ticket` | Yes |
| account-and-seller-service | saturation | Covered | `account_and_seller_service_cpu`, `account_and_seller_service_memory`, `account_and_seller_service_concurrency`, `account_and_seller_service_instances` | Yes |
| audit-and-insight-service | latency | Covered | `audit_and_insight_service_latency_p95` | Yes |
| audit-and-insight-service | traffic | Covered | `audit_and_insight_service_traffic_absent` | Yes |
| audit-and-insight-service | errors | Covered | `errors`, `audit_and_insight_service_error_rate`, `audit_and_insight_service_slo_page_fast`, `audit_and_insight_service_slo_page_slow`, `audit_and_insight_service_slo_ticket` | Yes |
| audit-and-insight-service | saturation | Covered | `audit_and_insight_service_cpu`, `audit_and_insight_service_memory`, `audit_and_insight_service_concurrency`, `audit_and_insight_service_instances` | Yes |
| catalogue-service | latency | Covered | `catalogue_service_latency_p95` | Yes |
| catalogue-service | traffic | Covered | `catalogue_service_traffic_absent` | Yes |
| catalogue-service | errors | Covered | `errors`, `catalogue_service_error_rate`, `catalogue_service_slo_page_fast`, `catalogue_service_slo_page_slow`, `catalogue_service_slo_ticket` | Yes |
| catalogue-service | saturation | Covered | `catalogue_service_cpu`, `catalogue_service_memory`, `catalogue_service_concurrency`, `catalogue_service_instances` | Yes |
| discovery-service | latency | Covered | `discovery_service_latency_p95` | Yes |
| discovery-service | traffic | Covered | `discovery_service_traffic_absent` | Yes |
| discovery-service | errors | Covered | `errors`, `discovery_service_error_rate`, `discovery_service_slo_page_fast`, `discovery_service_slo_page_slow`, `discovery_service_slo_ticket` | Yes |
| discovery-service | saturation | Covered | `discovery_service_cpu`, `discovery_service_memory`, `discovery_service_concurrency`, `discovery_service_instances` | Yes |
| inventory-service | latency | Covered | `inventory_service_latency_p95` | Yes |
| inventory-service | traffic | Covered | `inventory_service_traffic_absent` | Yes |
| inventory-service | errors | Covered | `errors`, `inventory_service_error_rate`, `inventory_service_slo_page_fast`, `inventory_service_slo_page_slow`, `inventory_service_slo_ticket` | Yes |
| inventory-service | saturation | Covered | `inventory_service_cpu`, `inventory_service_memory`, `inventory_service_concurrency`, `inventory_service_instances` | Yes |
| notification-service | latency | Covered | `notification_service_latency_p95` | Yes |
| notification-service | traffic | Covered | `notification_service_traffic_absent` | Yes |
| notification-service | errors | Covered | `errors`, `notification_service_error_rate`, `notification_service_slo_page_fast`, `notification_service_slo_page_slow`, `notification_service_slo_ticket` | Yes |
| notification-service | saturation | Covered | `notification_service_cpu`, `notification_service_memory`, `notification_service_concurrency`, `notification_service_instances` | Yes |
| ordering-service | latency | Covered | `ordering_service_latency_p95` | Yes |
| ordering-service | traffic | Covered | `ordering_service_traffic_absent` | Yes |
| ordering-service | errors | Covered | `ordering_service_error_rate`, `ordering_service_slo_page_fast`, `ordering_service_slo_page_slow`, `ordering_service_slo_ticket`, `errors` | Yes |
| ordering-service | saturation | Covered | `ordering_service_cpu`, `ordering_service_memory`, `ordering_service_concurrency`, `ordering_service_instances` | Yes |
| payment-service | latency | Covered | `payment_service_latency_p95` | Yes |
| payment-service | traffic | Covered | `payment_service_traffic_absent` | Yes |
| payment-service | errors | Covered | `payment_service_error_rate`, `payment_service_slo_page_fast`, `payment_service_slo_page_slow`, `payment_service_slo_ticket`, `errors` | Yes |
| payment-service | saturation | Covered | `payment_service_cpu`, `payment_service_memory`, `payment_service_concurrency`, `payment_service_instances` | Yes |
| reputation-service | latency | Covered | `reputation_service_latency_p95` | Yes |
| reputation-service | traffic | Covered | `reputation_service_traffic_absent` | Yes |
| reputation-service | errors | Covered | `reputation_service_error_rate`, `reputation_service_slo_page_fast`, `reputation_service_slo_page_slow`, `reputation_service_slo_ticket`, `errors` | Yes |
| reputation-service | saturation | Covered | `reputation_service_cpu`, `reputation_service_memory`, `reputation_service_concurrency`, `reputation_service_instances` | Yes |
| returns-and-disputes-service | latency | Covered | `returns_and_disputes_service_latency_p95` | Yes |
| returns-and-disputes-service | traffic | Covered | `returns_and_disputes_service_traffic_absent` | Yes |
| returns-and-disputes-service | errors | Covered | `returns_and_disputes_service_error_rate`, `returns_and_disputes_service_slo_page_fast`, `returns_and_disputes_service_slo_page_slow`, `returns_and_disputes_service_slo_ticket`, `errors` | Yes |
| returns-and-disputes-service | saturation | Covered | `returns_and_disputes_service_cpu`, `returns_and_disputes_service_memory`, `returns_and_disputes_service_concurrency`, `returns_and_disputes_service_instances` | Yes |
| settlement-service | latency | Covered | `settlement_service_latency_p95` | Yes |
| settlement-service | traffic | Covered | `settlement_service_traffic_absent` | Yes |
| settlement-service | errors | Covered | `settlement_service_error_rate`, `settlement_service_slo_page_fast`, `settlement_service_slo_page_slow`, `settlement_service_slo_ticket`, `errors` | Yes |
| settlement-service | saturation | Covered | `settlement_service_cpu`, `settlement_service_memory`, `settlement_service_concurrency`, `settlement_service_instances` | Yes |
| console-web | latency | Covered | `console_web_latency_p95` | Yes |
| console-web | traffic | Covered | `console_web_traffic_absent` | Yes |
| console-web | errors | Covered | `errors`, `console_web_error_rate`, `console_web_slo_page_fast`, `console_web_slo_page_slow`, `console_web_slo_ticket` | Yes |
| console-web | saturation | Covered | `console_web_cpu`, `console_web_memory`, `console_web_concurrency`, `console_web_instances` | Yes |
| storefront-web | latency | Covered | `storefront_web_latency_p95` | Yes |
| storefront-web | traffic | Covered | `storefront_web_traffic_absent` | Yes |
| storefront-web | errors | Covered | `storefront_web_error_rate`, `storefront_web_slo_page_fast`, `storefront_web_slo_page_slow`, `storefront_web_slo_ticket`, `errors` | Yes |
| storefront-web | saturation | Covered | `storefront_web_cpu`, `storefront_web_memory`, `storefront_web_concurrency`, `storefront_web_instances` | Yes |

## Alarm findings
| Alarm | Service | Finding | Fix |
|---|---|---|---|
| none | none | none | none |

## Not applicable
| Resource type | Signal | Reason |
|---|---|---|
| API Gateway gateway | saturation | API Gateway publishes no utilisation metric; the capacity behind it is the instance limit and the concurrency of the Cloud Run service it calls, so the saturation signal is measured on that service |
| Firestore database | saturation | Firestore in Native mode scales by itself and publishes no utilisation metric; exhausted capacity and contention come back as error codes, which the errors signal covers |
| Cloud Load Balancing with Cloud CDN | saturation | the capacity of Google's global load balancer and of Cloud CDN is managed by Google and no metric of the forwarding rule says how full it is |
| Cloud Storage bucket | latency | Cloud Monitoring publishes no request latency metric for a Cloud Storage bucket; the latency of reading an object is seen only from outside, by a probe |
| Cloud Storage bucket | saturation | Cloud Storage scales without a customer-visible limit and publishes no utilisation metric of a bucket |

## Metric catalogue
| Resource type | Metric | Signal | Fixed labels | Delay | Source |
|---|---|---|---|---|---|
| Cloud Run service | run.googleapis.com/request_latencies | latency | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Cloud Run service | run.googleapis.com/request_count | traffic | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Cloud Run service | run.googleapis.com/request_count | errors | response_code_class = 5xx | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Cloud Run service | run.googleapis.com/container/cpu/utilizations | saturation | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Cloud Run service | run.googleapis.com/container/memory/utilizations | saturation | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Cloud Run service | run.googleapis.com/container/max_request_concurrencies | saturation | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Cloud Run service | run.googleapis.com/container/instance_count | saturation | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| API Gateway gateway | serviceruntime.googleapis.com/api/request_latencies | latency | none | 1860 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_a_b |
| API Gateway gateway | apigateway.googleapis.com/proxy/request_count | traffic | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_a_b |
| API Gateway gateway | apigateway.googleapis.com/proxy/request_count | errors | response_code_class = 5xx | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_a_b |
| API Gateway gateway | serviceruntime.googleapis.com/api/request_count | traffic | none | 1860 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_a_b |
| API Gateway gateway | serviceruntime.googleapis.com/api/request_count | errors | response_code_class = 5xx | 1860 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_a_b |
| Firestore database | firestore.googleapis.com/api/request_latencies | latency | none | 300 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_d_h |
| Firestore database | firestore.googleapis.com/api/request_count | traffic | none | 300 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_d_h |
| Firestore database | firestore.googleapis.com/api/request_count | errors | response_code = !success | 300 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_d_h |
| Cloud Load Balancing with Cloud CDN | loadbalancing.googleapis.com/https/total_latencies | latency | none | 270 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_i_o |
| Cloud Load Balancing with Cloud CDN | loadbalancing.googleapis.com/https/request_count | traffic | none | 270 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_i_o |
| Cloud Load Balancing with Cloud CDN | loadbalancing.googleapis.com/https/request_count | errors | response_code_class = 500 | 270 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_i_o |
| Identity Platform | serviceruntime.googleapis.com/api/request_latencies | latency | service = identitytoolkit.googleapis.com | 1860 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_i_o |
| Identity Platform | serviceruntime.googleapis.com/api/request_count | traffic | service = identitytoolkit.googleapis.com | 1860 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_i_o |
| Identity Platform | serviceruntime.googleapis.com/api/request_count | errors | service = identitytoolkit.googleapis.com; response_code_class = 5xx | 1860 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_i_o |
| Identity Platform | identitytoolkit.googleapis.com/quota/free_daily_signin/exceeded | saturation | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_i_o |
| Cloud Storage bucket | storage.googleapis.com/api/request_count | traffic | none | 270 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Cloud Storage bucket | storage.googleapis.com/api/request_count | errors | response_code = !success | 270 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Pub/Sub subscription | pubsub.googleapis.com/subscription/push_request_latencies | latency | none | 300 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Pub/Sub subscription | pubsub.googleapis.com/subscription/push_request_count | traffic | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Pub/Sub subscription | pubsub.googleapis.com/subscription/push_request_count | errors | response_class = !success | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Pub/Sub subscription | pubsub.googleapis.com/subscription/oldest_unacked_message_age | saturation | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
| Pub/Sub subscription | pubsub.googleapis.com/subscription/num_undelivered_messages | saturation | none | 180 seconds | https://docs.cloud.google.com/monitoring/api/metrics_gcp_p_z |
