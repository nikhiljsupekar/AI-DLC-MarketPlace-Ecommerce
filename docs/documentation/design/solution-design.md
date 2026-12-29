# System Design: E-commerce Marketplace

Discovery lineage: step 3 of 10 | Upstream: the plan, the manifests and the infrastructure of the services, the Architect's documents | Date: 2026-10-15

The system as built, computed from the repository by `build_system_design.py` and set beside the architecture; every difference is listed as drift. Notes below the tables are kept.

Containers: 18
Databases: Image Store, Marketplace Store
Drift: 0 difference(s) from the architecture

## Containers
| Container | Service | Kind | Cloud service | Language | Runtime | Operations | Calls |
|---|---|---|---|---|---|---|---|
| API Entry | api-entry | infrastructure only | API Gateway | terraform | not applicable | none | Account and Seller Service, Audit and Insight Service, Catalogue Service, Discovery Service, Identity Service, Ordering Service, Reputation Service, Returns and Disputes Service, Settlement Service |
| Event Bus | event-bus | infrastructure only | Pub/Sub | terraform | not applicable | none | Audit and Insight Service, Discovery Service, Notification Service, Settlement Service |
| Identity Service | identity-service | infrastructure only | Identity Platform | terraform | not applicable | none | none |
| Image Store | image-store | infrastructure only | Cloud Storage | terraform | not applicable | none | none |
| Marketplace Store | marketplace-store | infrastructure only | Firestore | terraform | not applicable | none | none |
| Account and Seller Service | account-and-seller-service | serverless function | Cloud Run functions | nodejs | nodejs24 | createAccount, confirmEmailVerification, getAccount, deleteAccount, createSellerApplication, getSellerApplication, listSellerApplications, createSellerApplicationDecision | Event Bus, Marketplace Store |
| Audit and Insight Service | audit-and-insight-service | serverless function | Cloud Run functions, Cloud Logging and Cloud Scheduler | nodejs | nodejs24 | listAuditEntries, getTradeFigures | Marketplace Store |
| Catalogue Service | catalogue-service | serverless function | Cloud Run functions | nodejs | nodejs24 | listCategories, createCategory, createListing, listListings, getListing, updateListing, createListingPhoto, publishListing, unpublishListing, createListingRemoval | Event Bus, Image Store, Inventory Service, Marketplace Store |
| Discovery Service | discovery-service | serverless function | Cloud Run | nodejs | nodejs24 | listProducts, getProduct | Marketplace Store |
| Inventory Service | inventory-service | serverless function | Cloud Run functions | nodejs | nodejs24 | getStock, updateStock | Marketplace Store |
| Notification Service | notification-service | serverless function | Cloud Run functions and Cloud Tasks | nodejs | nodejs24 | listNotifications | Marketplace Store |
| Ordering Service | ordering-service | serverless function | Cloud Run | nodejs | nodejs24 | createCart, getCart, createCartItem, updateCartItem, deleteCartItem, createOrder, listOrders, getOrder, listSellerOrders, getSellerOrder, createShipment | Event Bus, Inventory Service, Marketplace Store, Payment Service, Settlement Service |
| Payment Service | payment-service | serverless function | Cloud Run functions and Secret Manager | nodejs | nodejs24 | getPayment, confirmPayment | Event Bus, Marketplace Store |
| Reputation Service | reputation-service | serverless function | Cloud Run functions | nodejs | nodejs24 | getReputation, createRating | Event Bus, Marketplace Store, Ordering Service |
| Returns and Disputes Service | returns-and-disputes-service | serverless function | Cloud Run functions | nodejs | nodejs24 | createRequest, listRequests, getRequest, createRequestDecision, listDisputes, getDispute, createDisputeDecision | Event Bus, Marketplace Store, Ordering Service, Payment Service |
| Settlement Service | settlement-service | serverless function | Cloud Run functions | nodejs | nodejs24 | getFeePreview, listCommissions, createCommission, listPayoutStatements, getPayoutStatement | Event Bus, Marketplace Store |
| Console Web | console-web | frontend application | Cloud Run | react | static assets built with Node.js 24 | none | API Entry, Identity Service, Image Store |
| Storefront Web | storefront-web | frontend application | Cloud Run and Cloud CDN | react | static assets built with Node.js 24 | none | API Entry, Identity Service, Image Store |

## Infrastructure
| Service | Terraform resources of the module | Environments |
|---|---|---|
| api-entry | google_api_gateway_api x1, google_api_gateway_api_config x1, google_api_gateway_gateway x1, google_logging_project_bucket_config x1, google_monitoring_alert_policy x1, google_service_account x1 | dev, perf, prod, stage, test |
| event-bus | google_logging_project_bucket_config x1, google_monitoring_alert_policy x1, google_pubsub_subscription x1, google_pubsub_topic x2, google_pubsub_topic_iam_member x1 | dev, perf, prod, stage, test |
| identity-service | google_identity_platform_config x1, google_logging_project_bucket_config x1 | dev, perf, prod, stage, test |
| image-store | google_compute_backend_bucket x1, google_logging_project_bucket_config x1, google_storage_bucket x1, google_storage_bucket_iam_member x1 | dev, perf, prod, stage, test |
| marketplace-store | google_firestore_database x1, google_firestore_field x1, google_firestore_index x1, google_logging_project_bucket_config x1 | dev, perf, prod, stage, test |
| account-and-seller-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_kms_crypto_key x1, google_kms_crypto_key_iam_member x1, google_kms_key_ring x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x1, google_pubsub_topic x1, google_service_account x1 | dev, perf, prod, stage, test |
| audit-and-insight-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_logging_project_bucket_config x2, google_logging_project_sink x2, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x2, google_pubsub_subscription_iam_member x1, google_pubsub_topic x1, google_service_account x1 | dev, perf, prod, stage, test |
| catalogue-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x1, google_pubsub_topic x1, google_service_account x1, google_service_account_iam_member x1, google_storage_bucket_iam_member x1 | dev, perf, prod, stage, test |
| discovery-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x1, google_pubsub_subscription_iam_member x1, google_service_account x1 | dev, perf, prod, stage, test |
| inventory-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x2, google_pubsub_subscription_iam_member x1, google_pubsub_topic x1, google_service_account x1 | dev, perf, prod, stage, test |
| notification-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_cloud_tasks_queue x1, google_cloud_tasks_queue_iam_member x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x2, google_pubsub_subscription_iam_member x1, google_pubsub_topic x1, google_service_account x1 | dev, perf, prod, stage, test |
| ordering-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_kms_crypto_key x1, google_kms_crypto_key_iam_member x1, google_kms_key_ring x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x2, google_pubsub_subscription_iam_member x1, google_pubsub_topic x1, google_service_account x1 | dev, perf, prod, stage, test |
| payment-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x2, google_pubsub_subscription_iam_member x1, google_pubsub_topic x1, google_secret_manager_secret x2, google_secret_manager_secret_iam_member x2, google_service_account x1 | dev, perf, prod, stage, test |
| reputation-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x1, google_pubsub_topic x1, google_service_account x1 | dev, perf, prod, stage, test |
| returns-and-disputes-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x1, google_pubsub_topic x1, google_service_account x1 | dev, perf, prod, stage, test |
| settlement-service | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x2, google_cloud_scheduler_job x1, google_logging_project_bucket_config x1, google_logging_project_sink x1, google_monitoring_alert_policy x1, google_project_iam_member x1, google_pubsub_subscription x2, google_pubsub_subscription_iam_member x1, google_pubsub_topic x1, google_service_account x1 | dev, perf, prod, stage, test |
| console-web | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x1, google_compute_backend_service x1, google_compute_global_forwarding_rule x2, google_compute_managed_ssl_certificate x1, google_compute_region_network_endpoint_group x1, google_compute_ssl_policy x1, google_compute_target_http_proxy x1, google_compute_target_https_proxy x1, google_compute_url_map x2, google_logging_project_bucket_config x1, google_monitoring_alert_policy x1, google_service_account x1, google_storage_bucket x1 | dev, perf, prod, stage, test |
| storefront-web | google_cloud_run_v2_service x1, google_cloud_run_v2_service_iam_member x1, google_compute_backend_service x1, google_compute_global_forwarding_rule x2, google_compute_managed_ssl_certificate x1, google_compute_region_network_endpoint_group x1, google_compute_ssl_policy x1, google_compute_target_http_proxy x1, google_compute_target_https_proxy x1, google_compute_url_map x2, google_logging_project_bucket_config x1, google_monitoring_alert_policy x1, google_service_account x1, google_storage_bucket x1 | dev, perf, prod, stage, test |

## Security baseline
| ID | Control | Layer | Provider service |
|---|---|---|---|
| SC-1 | Require multi-factor sign-in for every human administrator of the cloud project and grant each function its own least-privilege service account, never a primary role | Identity | Cloud IAM |
| SC-2 | Authenticate customers, sellers and operators with a managed identity service: email verified before first sign-in, passwords held only as salted hashes by the service, operator accounts require a second factor (NFR-7) | Identity | Identity Platform |
| SC-3 | Check the role of the caller on every request to a seller or operator function, on the server, from signed claims (NFR-9) | Identity | Identity Platform |
| SC-4 | Encrypt stored data at rest with the provider's default encryption | Data protection | Firestore |
| SC-5 | Encrypt seller payout details and delivery addresses with a key we control, so a leak of stored data alone does not reveal them | Data protection | Cloud Key Management Service |
| SC-6 | Accept only encrypted connections, TLS 1.2 or higher, on every public address (NFR-6) | Data protection | Cloud Run |
| SC-7 | Keep card numbers out of storage and logs: card entry only on the payment provider's hosted page, log fields are allow-listed (NFR-8) | Data protection | Cloud Logging |
| SC-8 | Delete a customer's personal data within 30 days of a verified request, on a schedule that checks for due requests (NFR-12) | Data protection | Cloud Scheduler |
| SC-9 | Expose only the storefront and the console through one public entry; internal functions accept calls only from named service accounts and data stores have no public access | Network | API Gateway |
| SC-10 | Limit request rates and set quotas per caller at the entry to blunt guessing of passwords and scraping of listings | Network | API Gateway |
| SC-11 | Keep the platform's audit history of changes to accounts and resources | Logging | Cloud Audit Logs |
| SC-12 | Record every operator decision (approve, reject, remove, settle, change commission) with operator, subject, reason of at least 10 characters and time, and keep it for 12 months (NFR-16) | Logging | Cloud Logging |
| SC-13 | Alert the on-call responder when more than 2% of order attempts fail within 5 minutes (NFR-15) | Logging | Cloud Monitoring |
| SC-14 | Keep scheduled backups and point-in-time recovery of the database, recovery point 24 hours and recovery time 4 hours (NFR-11) | Backup | Firestore |
| SC-15 | Keep the payment provider's signing secret and other secrets out of code and configuration files | Secrets | Secret Manager |
| SC-16 | Scan code, dependencies and container images for known vulnerabilities in every build and review the findings before release | Vulnerability management | Security Command Center |
| SC-17 | Validate every input at the entry and again in the function that uses it; build queries from parameters and escape output | Application | Cloud Run |
| SC-18 | Accept a payment confirmation only when its signature is valid and treat repeated notifications as one, so payment is taken exactly once and cannot be forged | Application | Secret Manager |
| SC-19 | Reserve stock inside one transaction so an order never exceeds the available stock (NFR-10) | Application | Firestore |

## Non-functional requirements
| ID | Attribute | Requirement | Target | Verification | Source | Persona |
|---|---|---|---|---|---|---|
| P1-NFR-1 | Performance efficiency | The system shall display the console pages and save a listing change after the request | within 2 seconds for 95% of requests at 500 concurrent users | Load test in the stage environment | PRD NFR-1 | P1 |
| P1-NFR-2 | Performance efficiency | The system shall show a saved price or stock change to customers after the seller saves it | within 5 seconds for 95% of changes (assumption: the story says immediately) | Timed test from save to product page in the stage environment | US-P1-05; assumption | P1 |
| P1-NFR-3 | Performance efficiency | The system shall deliver the new-order notification to the seller after payment is confirmed | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | PRD NFR-17 | P1 |
| P1-NFR-4 | Reliability | The system shall keep the console available to sellers | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 | P1 |
| P1-NFR-5 | Reliability | The system shall recover seller, listing and order data after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 | P1 |
| P1-NFR-6 | Security | The system shall deny seller functions to accounts without an approved seller role and operator functions to sellers | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | PRD NFR-9 | P1 |
| P1-NFR-7 | Security | The system shall encrypt every connection between the browser and the system | TLS 1.2 or higher on 100% of connections | Security scan of the stage environment | PRD NFR-6 | P1 |
| P1-NFR-8 | Security | The system shall never oversell a listing when a seller lowers stock while customers order | 0 oversold orders in a test of 100 simultaneous orders for the last unit | Concurrency test in the stage environment | PRD NFR-10 | P1 |
| P1-NFR-9 | Functional suitability | The system shall accept listing photos within the stated limits | up to 5 MB per image and 8 images per listing | Upload test with boundary files | PRD NFR-18 | P1 |
| P1-NFR-10 | Usability | The console shall meet WCAG 2.2 Level AA | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | PRD NFR-5 | P1 |
| P1-NFR-11 | Portability | The console shall display every page without horizontal scrolling in the supported browsers | widths from 360 px to 1920 px and 8 browser versions with 0 blocking defects | Responsive and cross-browser test run | PRD NFR-13, NFR-14 | P1 |
| P2-NFR-1 | Performance efficiency | The system shall display a category, search or product page after the request | within 2 seconds for 95% of requests at 500 concurrent users | Load test in the stage environment | PRD NFR-1 | P2 |
| P2-NFR-2 | Performance efficiency | The system shall return search results after the customer submits a keyword | within 1 second for 95% of searches on a catalogue of 50000 listings | Load test in the stage environment | PRD NFR-2 | P2 |
| P2-NFR-3 | Performance efficiency | The system shall confirm an order after the customer pays | within 5 seconds for 95% of orders | Load test in the stage environment | PRD NFR-3 | P2 |
| P2-NFR-4 | Reliability | The system shall be available for customers to browse and order | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 | P2 |
| P2-NFR-5 | Reliability | The system shall recover order and payment data after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 | P2 |
| P2-NFR-6 | Reliability | The system shall alert the on-call responder when order creation fails | within 5 minutes when more than 2% of order attempts fail | Alarm drill in the stage environment | PRD NFR-15 | P2 |
| P2-NFR-7 | Security | The system shall keep card numbers out of its own storage by using the payment provider's hosted entry | 0 card numbers stored or logged | Data inspection and log scan | PRD NFR-8 | P2 |
| P2-NFR-8 | Security | The system shall store customer passwords only as salted hashes | 0 passwords stored in readable form | Code review and data inspection | PRD NFR-7 | P2 |
| P2-NFR-9 | Security | The system shall encrypt every connection between the browser and the system | TLS 1.2 or higher on 100% of connections | Security scan of the stage environment | PRD NFR-6 | P2 |
| P2-NFR-10 | Security | The system shall prevent an order from exceeding the available stock | 0 oversold orders in a test of 100 simultaneous orders for the last unit | Concurrency test in the stage environment | PRD NFR-10 | P2 |
| P2-NFR-11 | Security | The system shall take a payment exactly once however often the confirmation is repeated | 0 duplicate payments in a test of 100 repeated confirmations | Replay test in the stage environment | FR-34; SC-18 | P2 |
| P2-NFR-12 | Security | The system shall delete a customer's personal data after a verified request | within 30 days of the request | Deletion test and audit record | PRD NFR-12 | P2 |
| P2-NFR-13 | Usability | The storefront shall meet WCAG 2.2 Level AA | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | PRD NFR-5 | P2 |
| P2-NFR-14 | Portability | The storefront shall display every page without horizontal scrolling in the supported browsers | widths from 360 px to 1920 px and 8 browser versions with 0 blocking defects | Responsive and cross-browser test run | PRD NFR-13, NFR-14 | P2 |
| P2-NFR-15 | Performance efficiency | The system shall deliver order notifications after the event | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | PRD NFR-17 | P2 |
| P3-NFR-1 | Performance efficiency | The system shall display the console pages and apply an operator action after the request | within 2 seconds for 95% of requests | Load test in the stage environment | PRD NFR-1 | P3 |
| P3-NFR-2 | Performance efficiency | The system shall show the dashboard figures for a chosen period of up to 12 months | within 3 seconds for 95% of requests (assumption) | Load test with 12 months of synthetic counters in the stage environment | US-P3-05; assumption | P3 |
| P3-NFR-3 | Performance efficiency | The system shall deliver the decision notification to the seller after an application decision | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | PRD NFR-17 | P3 |
| P3-NFR-4 | Reliability | The system shall keep the console available to the operator | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 | P3 |
| P3-NFR-5 | Reliability | The system shall recover decisions and audit entries after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 | P3 |
| P3-NFR-6 | Security | The system shall deny operator functions to accounts without the operator role and require a second factor to sign in | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | PRD NFR-9; SC-2 | P3 |
| P3-NFR-7 | Security | The system shall refuse an operator action without a reason | 100% of actions without a reason of at least 10 characters refused | Automated test of each of the 5 operator actions | PRD NFR-16; SC-12 | P3 |
| P3-NFR-8 | Security | The system shall retain the log of operator decisions | 12 months | Retention configuration check | PRD NFR-16 | P3 |
| P3-NFR-9 | Security | The system shall refuse every change or deletion of an audit entry inside the retention period | 0 changed or deleted entries in a test of 100 attempts | Automated test in the stage environment | SC-12 | P3 |
| P3-NFR-10 | Usability | The console shall meet WCAG 2.2 Level AA, including the reason dialogs | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | PRD NFR-5 | P3 |
| P3-NFR-11 | Portability | The console shall display every page without horizontal scrolling in the supported browsers | widths from 360 px to 1920 px and 8 browser versions with 0 blocking defects | Responsive and cross-browser test run | PRD NFR-13, NFR-14 | P3 |
| P4-NFR-1 | Performance efficiency | The system shall display the case queue after the agent opens it | within 2 seconds for 95% of requests (assumption: same as the console) | Load test in the stage environment with 100 open cases | PRD NFR-1; assumption | P4 |
| P4-NFR-2 | Reliability | The system shall keep the case queue available to agents | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 | P4 |
| P4-NFR-3 | Reliability | The system shall recover cases after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 | P4 |
| P4-NFR-4 | Security | The system shall block a refund above the agent's limit | 100% of refunds above the limit blocked in a test of 20 cases | Automated test in the stage environment | US-P4-02 | P4 |
| P4-NFR-5 | Security | The system shall deny agent functions to accounts without the support-agent role | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | PRD NFR-9 | P4 |
| P4-NFR-6 | Security | The system shall retain the log of agent and operator decisions | 12 months | Retention configuration check | PRD NFR-16 | P4 |

## Decisions
| Record | Title | Status |
|---|---|---|
| 0001-serverless-style.md | ADR 0001: Serverless style from the pay-as-usage-grows model | Accepted (the user's answer of 2026-10-08: "Pay as usage grows") |
| 0002-gcp-cloud.md | ADR 0002: GCP as the cloud | Accepted (the user's answer of 2026-10-08: "GCP") |
| 0003-firestore.md | ADR 0003: Firestore as the primary database | Proposed (derived on the user's instruction on 2026-10-08; asked on 2026-10-08 whether to accept it, the user answered "Not yet"; confirmation is open decision OD-1) |
| 0004-flexible-payment-and-categories.md | ADR 0004: Keep the payment provider and the category model replaceable | Proposed (Architect default, 2026-10-08; depends on Product Manager decisions D1 and D5, both Proposed) |
| 0005-keyword-search-over-tokens.md | ADR 0005: Keyword search over stored tokens for the pilot | Proposed (Architect default, 2026-10-08; to be tested against NFR-2 in the stage environment) |

## Drift from the architecture
| Item | The architecture says | As built |
|---|---|---|
| none | none | none |

## Notes
Reading hint: zero drift means the plan, the manifests and the Terraform name the same containers as the architecture; it does not mean the design is complete or deployed. Nothing is deployed. The Developer's gap register (docs/dev/gap-register.md) lists known design gaps the computation does not see: no CORS between the frontends and the API (G-28, defect D-01), internal routes missing from the OpenAPI documents (G-14, D-06), category extra fields not stored (G-15), Identity Platform function not wired (G-16), no producer of the order-delivered event (G-17), public photo bucket against security control SC-9 (G-18), no email service (G-19), no console sign-in or second-factor screen (G-20). Firestore is not confirmed (OD-1) and the payment provider is open (D5); region us-central1 is an assumption.
