# Implementation Plan: E-commerce Marketplace

Discovery lineage: step 3 of 12 | Upstream: technology choices, architecture readiness report, persona designs, API surface, OpenAPI documents, QA cases | Date: 2026-10-14

Cloud: GCP. Style: Serverless. IaC: Terraform. CI: GitHub Actions. Serverless language: nodejs. Frontend: react.

Services are derived from the architecture by `build_plan.py`. Build order: infrastructure-only first, then the backend services, then the frontend.

## Services
| Order | Service | Container | Kind | Language | Runtime | Folder | Infra | Pipeline | Cloud service | Operations |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | api-entry | API Entry | infrastructure only | terraform | not applicable | `infra/api-entry` | `infra/api-entry` | `.github/workflows/api-entry.yml` | API Gateway | none |
| 2 | event-bus | Event Bus | infrastructure only | terraform | not applicable | `infra/event-bus` | `infra/event-bus` | `.github/workflows/event-bus.yml` | Pub/Sub | none |
| 3 | identity-service | Identity Service | infrastructure only | terraform | not applicable | `infra/identity-service` | `infra/identity-service` | `.github/workflows/identity-service.yml` | Identity Platform | none |
| 4 | image-store | Image Store | infrastructure only | terraform | not applicable | `infra/image-store` | `infra/image-store` | `.github/workflows/image-store.yml` | Cloud Storage | none |
| 5 | marketplace-store | Marketplace Store | infrastructure only | terraform | not applicable | `infra/marketplace-store` | `infra/marketplace-store` | `.github/workflows/marketplace-store.yml` | Firestore | none |
| 6 | account-and-seller-service | Account and Seller Service | serverless function | nodejs | nodejs24 | `backend/account-and-seller-service` | `infra/account-and-seller-service` | `.github/workflows/account-and-seller-service.yml` | Cloud Run functions | createAccount, confirmEmailVerification, getAccount, deleteAccount, createSellerApplication, getSellerApplication, listSellerApplications, createSellerApplicationDecision |
| 7 | audit-and-insight-service | Audit and Insight Service | serverless function | nodejs | nodejs24 | `backend/audit-and-insight-service` | `infra/audit-and-insight-service` | `.github/workflows/audit-and-insight-service.yml` | Cloud Run functions, Cloud Logging and Cloud Scheduler | listAuditEntries, getTradeFigures |
| 8 | catalogue-service | Catalogue Service | serverless function | nodejs | nodejs24 | `backend/catalogue-service` | `infra/catalogue-service` | `.github/workflows/catalogue-service.yml` | Cloud Run functions | listCategories, createCategory, createListing, listListings, getListing, updateListing, createListingPhoto, publishListing, unpublishListing, createListingRemoval |
| 9 | discovery-service | Discovery Service | serverless function | nodejs | nodejs24 | `backend/discovery-service` | `infra/discovery-service` | `.github/workflows/discovery-service.yml` | Cloud Run | listProducts, getProduct |
| 10 | inventory-service | Inventory Service | serverless function | nodejs | nodejs24 | `backend/inventory-service` | `infra/inventory-service` | `.github/workflows/inventory-service.yml` | Cloud Run functions | getStock, updateStock |
| 11 | notification-service | Notification Service | serverless function | nodejs | nodejs24 | `backend/notification-service` | `infra/notification-service` | `.github/workflows/notification-service.yml` | Cloud Run functions and Cloud Tasks | listNotifications |
| 12 | ordering-service | Ordering Service | serverless function | nodejs | nodejs24 | `backend/ordering-service` | `infra/ordering-service` | `.github/workflows/ordering-service.yml` | Cloud Run | createCart, getCart, createCartItem, updateCartItem, deleteCartItem, createOrder, listOrders, getOrder, listSellerOrders, getSellerOrder, createShipment |
| 13 | payment-service | Payment Service | serverless function | nodejs | nodejs24 | `backend/payment-service` | `infra/payment-service` | `.github/workflows/payment-service.yml` | Cloud Run functions and Secret Manager | getPayment, confirmPayment |
| 14 | reputation-service | Reputation Service | serverless function | nodejs | nodejs24 | `backend/reputation-service` | `infra/reputation-service` | `.github/workflows/reputation-service.yml` | Cloud Run functions | getReputation, createRating |
| 15 | returns-and-disputes-service | Returns and Disputes Service | serverless function | nodejs | nodejs24 | `backend/returns-and-disputes-service` | `infra/returns-and-disputes-service` | `.github/workflows/returns-and-disputes-service.yml` | Cloud Run functions | createRequest, listRequests, getRequest, createRequestDecision, listDisputes, getDispute, createDisputeDecision |
| 16 | settlement-service | Settlement Service | serverless function | nodejs | nodejs24 | `backend/settlement-service` | `infra/settlement-service` | `.github/workflows/settlement-service.yml` | Cloud Run functions | getFeePreview, listCommissions, createCommission, listPayoutStatements, getPayoutStatement |
| 17 | console-web | Console Web | frontend application | react | static assets built with Node.js 24 | `frontend/console-web` | `infra/console-web` | `.github/workflows/console-web.yml` | Cloud Run | none |
| 18 | storefront-web | Storefront Web | frontend application | react | static assets built with Node.js 24 | `frontend/storefront-web` | `infra/storefront-web` | `.github/workflows/storefront-web.yml` | Cloud Run and Cloud CDN | none |

## Environments
| Environment | Deployed by | Purpose |
|---|---|---|
| dev | Developer | First deployment after unit tests; quick feedback |
| test | Developer | Integration tests run here from local and from the pipeline |
| perf | Developer | Performance tests with JMeter run here from local |
| stage | DevOps | Release candidate checks; deployed by DevOps |
| prod | DevOps | Live service; deployed by DevOps |

## Scaling and reliability settings
Every value is a Terraform variable of the service's module, set in each environment's tfvars.

| Service | Environment | Setting | Value | Reason |
|---|---|---|---|---|
| api-entry | dev | quota_requests_per_minute | 600 | Assumption: rate limit and quota at the entry (API conventions: 429 with Retry-After); 6000 per minute covers 500 concurrent users with headroom, small in dev and test |
| api-entry | test | quota_requests_per_minute | 600 | Assumption: rate limit and quota at the entry (API conventions: 429 with Retry-After); 6000 per minute covers 500 concurrent users with headroom, small in dev and test |
| api-entry | perf | quota_requests_per_minute | 6000 | Assumption: rate limit and quota at the entry (API conventions: 429 with Retry-After); 6000 per minute covers 500 concurrent users with headroom, small in dev and test |
| api-entry | stage | quota_requests_per_minute | 6000 | Assumption: rate limit and quota at the entry (API conventions: 429 with Retry-After); 6000 per minute covers 500 concurrent users with headroom, small in dev and test |
| api-entry | prod | quota_requests_per_minute | 6000 | Assumption: rate limit and quota at the entry (API conventions: 429 with Retry-After); 6000 per minute covers 500 concurrent users with headroom, small in dev and test |
| api-entry | dev | burst_requests_per_second | 10 | Assumption: burst limit of 100 per second in perf, stage and prod, 10 in dev and test |
| api-entry | test | burst_requests_per_second | 10 | Assumption: burst limit of 100 per second in perf, stage and prod, 10 in dev and test |
| api-entry | perf | burst_requests_per_second | 100 | Assumption: burst limit of 100 per second in perf, stage and prod, 10 in dev and test |
| api-entry | stage | burst_requests_per_second | 100 | Assumption: burst limit of 100 per second in perf, stage and prod, 10 in dev and test |
| api-entry | prod | burst_requests_per_second | 100 | Assumption: burst limit of 100 per second in perf, stage and prod, 10 in dev and test |
| api-entry | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| api-entry | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| api-entry | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| api-entry | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| api-entry | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| api-entry | dev | alarm_error_threshold | 50 | Assumption: 5xx responses per 5 minutes before the alarm fires |
| api-entry | test | alarm_error_threshold | 20 | Assumption: 5xx responses per 5 minutes before the alarm fires |
| api-entry | perf | alarm_error_threshold | 20 | Assumption: 5xx responses per 5 minutes before the alarm fires |
| api-entry | stage | alarm_error_threshold | 5 | Assumption: 5xx responses per 5 minutes before the alarm fires |
| api-entry | prod | alarm_error_threshold | 5 | Assumption: 5xx responses per 5 minutes before the alarm fires |
| event-bus | dev | message_retention_days | 1 | Assumption: Pub/Sub retains unacknowledged messages; 7 days (the maximum) in perf, stage and prod to repair after an outage |
| event-bus | test | message_retention_days | 1 | Assumption: Pub/Sub retains unacknowledged messages; 7 days (the maximum) in perf, stage and prod to repair after an outage |
| event-bus | perf | message_retention_days | 7 | Assumption: Pub/Sub retains unacknowledged messages; 7 days (the maximum) in perf, stage and prod to repair after an outage |
| event-bus | stage | message_retention_days | 7 | Assumption: Pub/Sub retains unacknowledged messages; 7 days (the maximum) in perf, stage and prod to repair after an outage |
| event-bus | prod | message_retention_days | 7 | Assumption: Pub/Sub retains unacknowledged messages; 7 days (the maximum) in perf, stage and prod to repair after an outage |
| event-bus | dev | max_delivery_attempts | 5 | Architecture: undeliverable messages go to a dead-letter topic; 5 attempts is the minimum Pub/Sub allows (assumption) |
| event-bus | test | max_delivery_attempts | 5 | Architecture: undeliverable messages go to a dead-letter topic; 5 attempts is the minimum Pub/Sub allows (assumption) |
| event-bus | perf | max_delivery_attempts | 5 | Architecture: undeliverable messages go to a dead-letter topic; 5 attempts is the minimum Pub/Sub allows (assumption) |
| event-bus | stage | max_delivery_attempts | 5 | Architecture: undeliverable messages go to a dead-letter topic; 5 attempts is the minimum Pub/Sub allows (assumption) |
| event-bus | prod | max_delivery_attempts | 5 | Architecture: undeliverable messages go to a dead-letter topic; 5 attempts is the minimum Pub/Sub allows (assumption) |
| event-bus | dev | dead_letter_alarm_threshold | 1 | Architecture: dead-letter counts raise an alert; one message is enough |
| event-bus | test | dead_letter_alarm_threshold | 1 | Architecture: dead-letter counts raise an alert; one message is enough |
| event-bus | perf | dead_letter_alarm_threshold | 1 | Architecture: dead-letter counts raise an alert; one message is enough |
| event-bus | stage | dead_letter_alarm_threshold | 1 | Architecture: dead-letter counts raise an alert; one message is enough |
| event-bus | prod | dead_letter_alarm_threshold | 1 | Architecture: dead-letter counts raise an alert; one message is enough |
| event-bus | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| event-bus | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| event-bus | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| event-bus | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| event-bus | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| identity-service | dev | access_token_minutes | 60 | Assumption: signed-in sessions carry on until the token expires (architecture); one hour is the Identity Platform default |
| identity-service | test | access_token_minutes | 60 | Assumption: signed-in sessions carry on until the token expires (architecture); one hour is the Identity Platform default |
| identity-service | perf | access_token_minutes | 60 | Assumption: signed-in sessions carry on until the token expires (architecture); one hour is the Identity Platform default |
| identity-service | stage | access_token_minutes | 60 | Assumption: signed-in sessions carry on until the token expires (architecture); one hour is the Identity Platform default |
| identity-service | prod | access_token_minutes | 60 | Assumption: signed-in sessions carry on until the token expires (architecture); one hour is the Identity Platform default |
| identity-service | dev | password_min_length | 12 | Security baseline: salted password hashes and strong passwords; 12 characters assumed, same in all environments |
| identity-service | test | password_min_length | 12 | Security baseline: salted password hashes and strong passwords; 12 characters assumed, same in all environments |
| identity-service | perf | password_min_length | 12 | Security baseline: salted password hashes and strong passwords; 12 characters assumed, same in all environments |
| identity-service | stage | password_min_length | 12 | Security baseline: salted password hashes and strong passwords; 12 characters assumed, same in all environments |
| identity-service | prod | password_min_length | 12 | Security baseline: salted password hashes and strong passwords; 12 characters assumed, same in all environments |
| identity-service | dev | operator_second_factor_required | 1 | Architecture: a second factor is required for operators (1 means required) |
| identity-service | test | operator_second_factor_required | 1 | Architecture: a second factor is required for operators (1 means required) |
| identity-service | perf | operator_second_factor_required | 1 | Architecture: a second factor is required for operators (1 means required) |
| identity-service | stage | operator_second_factor_required | 1 | Architecture: a second factor is required for operators (1 means required) |
| identity-service | prod | operator_second_factor_required | 1 | Architecture: a second factor is required for operators (1 means required) |
| identity-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| identity-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| identity-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| identity-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| identity-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| image-store | dev | max_photo_mb | 5 | RF-05 assumption: 5 MB per photo |
| image-store | test | max_photo_mb | 5 | RF-05 assumption: 5 MB per photo |
| image-store | perf | max_photo_mb | 5 | RF-05 assumption: 5 MB per photo |
| image-store | stage | max_photo_mb | 5 | RF-05 assumption: 5 MB per photo |
| image-store | prod | max_photo_mb | 5 | RF-05 assumption: 5 MB per photo |
| image-store | dev | max_photos_per_listing | 8 | RF-05 assumption: at most 8 photos per listing |
| image-store | test | max_photos_per_listing | 8 | RF-05 assumption: at most 8 photos per listing |
| image-store | perf | max_photos_per_listing | 8 | RF-05 assumption: at most 8 photos per listing |
| image-store | stage | max_photos_per_listing | 8 | RF-05 assumption: at most 8 photos per listing |
| image-store | prod | max_photos_per_listing | 8 | RF-05 assumption: at most 8 photos per listing |
| image-store | dev | cache_ttl_seconds | 60 | Assumption: photos served through the edge cache; one day in perf, stage and prod, short in dev and test so changes show |
| image-store | test | cache_ttl_seconds | 60 | Assumption: photos served through the edge cache; one day in perf, stage and prod, short in dev and test so changes show |
| image-store | perf | cache_ttl_seconds | 86400 | Assumption: photos served through the edge cache; one day in perf, stage and prod, short in dev and test so changes show |
| image-store | stage | cache_ttl_seconds | 86400 | Assumption: photos served through the edge cache; one day in perf, stage and prod, short in dev and test so changes show |
| image-store | prod | cache_ttl_seconds | 86400 | Assumption: photos served through the edge cache; one day in perf, stage and prod, short in dev and test so changes show |
| image-store | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| image-store | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| image-store | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| image-store | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| image-store | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| marketplace-store | dev | point_in_time_recovery_days | 0 | Assumption: Firestore point-in-time recovery costs by storage; 7 days (the maximum) in stage and prod only |
| marketplace-store | test | point_in_time_recovery_days | 0 | Assumption: Firestore point-in-time recovery costs by storage; 7 days (the maximum) in stage and prod only |
| marketplace-store | perf | point_in_time_recovery_days | 0 | Assumption: Firestore point-in-time recovery costs by storage; 7 days (the maximum) in stage and prod only |
| marketplace-store | stage | point_in_time_recovery_days | 7 | Assumption: Firestore point-in-time recovery costs by storage; 7 days (the maximum) in stage and prod only |
| marketplace-store | prod | point_in_time_recovery_days | 7 | Assumption: Firestore point-in-time recovery costs by storage; 7 days (the maximum) in stage and prod only |
| marketplace-store | dev | transaction_max_retries | 5 | Architecture: contention on one document is retried; RF-06 and RF-07 assumption of 5 retries |
| marketplace-store | test | transaction_max_retries | 5 | Architecture: contention on one document is retried; RF-06 and RF-07 assumption of 5 retries |
| marketplace-store | perf | transaction_max_retries | 5 | Architecture: contention on one document is retried; RF-06 and RF-07 assumption of 5 retries |
| marketplace-store | stage | transaction_max_retries | 5 | Architecture: contention on one document is retried; RF-06 and RF-07 assumption of 5 retries |
| marketplace-store | prod | transaction_max_retries | 5 | Architecture: contention on one document is retried; RF-06 and RF-07 assumption of 5 retries |
| marketplace-store | dev | audit_retention_days | 365 | Security baseline: operator actions are audited for 12 months; the same number in every environment so the retention is tested everywhere |
| marketplace-store | test | audit_retention_days | 365 | Security baseline: operator actions are audited for 12 months; the same number in every environment so the retention is tested everywhere |
| marketplace-store | perf | audit_retention_days | 365 | Security baseline: operator actions are audited for 12 months; the same number in every environment so the retention is tested everywhere |
| marketplace-store | stage | audit_retention_days | 365 | Security baseline: operator actions are audited for 12 months; the same number in every environment so the retention is tested everywhere |
| marketplace-store | prod | audit_retention_days | 365 | Security baseline: operator actions are audited for 12 months; the same number in every environment so the retention is tested everywhere |
| marketplace-store | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| marketplace-store | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| marketplace-store | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| marketplace-store | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| marketplace-store | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| account-and-seller-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| account-and-seller-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| account-and-seller-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| account-and-seller-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| account-and-seller-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| account-and-seller-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-01 |
| account-and-seller-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-01 |
| account-and-seller-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-01 |
| account-and-seller-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-01 |
| account-and-seller-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-01 |
| account-and-seller-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| account-and-seller-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| account-and-seller-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| account-and-seller-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| account-and-seller-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| account-and-seller-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| account-and-seller-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| account-and-seller-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| account-and-seller-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| account-and-seller-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| account-and-seller-service | dev | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| account-and-seller-service | test | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| account-and-seller-service | perf | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| account-and-seller-service | stage | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| account-and-seller-service | prod | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| account-and-seller-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| account-and-seller-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| account-and-seller-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| account-and-seller-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| account-and-seller-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| account-and-seller-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| account-and-seller-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| account-and-seller-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| account-and-seller-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| account-and-seller-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| audit-and-insight-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| audit-and-insight-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| audit-and-insight-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| audit-and-insight-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| audit-and-insight-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| audit-and-insight-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-02 |
| audit-and-insight-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-02 |
| audit-and-insight-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-02 |
| audit-and-insight-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-02 |
| audit-and-insight-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-02 |
| audit-and-insight-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| audit-and-insight-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| audit-and-insight-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| audit-and-insight-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| audit-and-insight-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| audit-and-insight-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| audit-and-insight-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| audit-and-insight-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| audit-and-insight-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| audit-and-insight-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| audit-and-insight-service | dev | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| audit-and-insight-service | test | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| audit-and-insight-service | perf | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| audit-and-insight-service | stage | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| audit-and-insight-service | prod | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| audit-and-insight-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| audit-and-insight-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| audit-and-insight-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| audit-and-insight-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| audit-and-insight-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| audit-and-insight-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| audit-and-insight-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| audit-and-insight-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| audit-and-insight-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| audit-and-insight-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| audit-and-insight-service | dev | audit_retention_days | 365 | Security baseline: operator decisions are kept for 12 months (365 days); an operator action is refused when its audit entry cannot be written |
| audit-and-insight-service | test | audit_retention_days | 365 | Security baseline: operator decisions are kept for 12 months (365 days); an operator action is refused when its audit entry cannot be written |
| audit-and-insight-service | perf | audit_retention_days | 365 | Security baseline: operator decisions are kept for 12 months (365 days); an operator action is refused when its audit entry cannot be written |
| audit-and-insight-service | stage | audit_retention_days | 365 | Security baseline: operator decisions are kept for 12 months (365 days); an operator action is refused when its audit entry cannot be written |
| audit-and-insight-service | prod | audit_retention_days | 365 | Security baseline: operator decisions are kept for 12 months (365 days); an operator action is refused when its audit entry cannot be written |
| audit-and-insight-service | dev | figure_refresh_minutes | 60 | RF-02 assumption: scheduled figure refresh once an hour |
| audit-and-insight-service | test | figure_refresh_minutes | 60 | RF-02 assumption: scheduled figure refresh once an hour |
| audit-and-insight-service | perf | figure_refresh_minutes | 60 | RF-02 assumption: scheduled figure refresh once an hour |
| audit-and-insight-service | stage | figure_refresh_minutes | 60 | RF-02 assumption: scheduled figure refresh once an hour |
| audit-and-insight-service | prod | figure_refresh_minutes | 60 | RF-02 assumption: scheduled figure refresh once an hour |
| catalogue-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| catalogue-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| catalogue-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| catalogue-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| catalogue-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| catalogue-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-03 (may rise to 20 if the perf run needs it) |
| catalogue-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-03 (may rise to 20 if the perf run needs it) |
| catalogue-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-03 (may rise to 20 if the perf run needs it) |
| catalogue-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-03 (may rise to 20 if the perf run needs it) |
| catalogue-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-03 (may rise to 20 if the perf run needs it) |
| catalogue-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| catalogue-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| catalogue-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| catalogue-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| catalogue-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| catalogue-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| catalogue-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| catalogue-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| catalogue-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| catalogue-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| catalogue-service | dev | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| catalogue-service | test | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| catalogue-service | perf | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| catalogue-service | stage | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| catalogue-service | prod | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| catalogue-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| catalogue-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| catalogue-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| catalogue-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| catalogue-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| catalogue-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| catalogue-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| catalogue-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| catalogue-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| catalogue-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| discovery-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| discovery-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| discovery-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| discovery-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| discovery-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| discovery-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront read path is sized to 20 for 500 concurrent users and 50000 listings (NFR-2, D9) |
| discovery-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront read path is sized to 20 for 500 concurrent users and 50000 listings (NFR-2, D9) |
| discovery-service | perf | max_instances | 20 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront read path is sized to 20 for 500 concurrent users and 50000 listings (NFR-2, D9) |
| discovery-service | stage | max_instances | 20 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront read path is sized to 20 for 500 concurrent users and 50000 listings (NFR-2, D9) |
| discovery-service | prod | max_instances | 20 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront read path is sized to 20 for 500 concurrent users and 50000 listings (NFR-2, D9) |
| discovery-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| discovery-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| discovery-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| discovery-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| discovery-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| discovery-service | dev | timeout_seconds | 10 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| discovery-service | test | timeout_seconds | 10 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| discovery-service | perf | timeout_seconds | 10 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| discovery-service | stage | timeout_seconds | 10 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| discovery-service | prod | timeout_seconds | 10 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| discovery-service | dev | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| discovery-service | test | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| discovery-service | perf | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| discovery-service | stage | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| discovery-service | prod | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| discovery-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| discovery-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| discovery-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| discovery-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| discovery-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| discovery-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| discovery-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| discovery-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| discovery-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| discovery-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| discovery-service | dev | search_result_page_size | 24 | Assumption: default page size for cursor pagination (API conventions), one number in all environments |
| discovery-service | test | search_result_page_size | 24 | Assumption: default page size for cursor pagination (API conventions), one number in all environments |
| discovery-service | perf | search_result_page_size | 24 | Assumption: default page size for cursor pagination (API conventions), one number in all environments |
| discovery-service | stage | search_result_page_size | 24 | Assumption: default page size for cursor pagination (API conventions), one number in all environments |
| discovery-service | prod | search_result_page_size | 24 | Assumption: default page size for cursor pagination (API conventions), one number in all environments |
| inventory-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| inventory-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| inventory-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| inventory-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| inventory-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| inventory-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-06 |
| inventory-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-06 |
| inventory-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-06 |
| inventory-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-06 |
| inventory-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-06 |
| inventory-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| inventory-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| inventory-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| inventory-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| inventory-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| inventory-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| inventory-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| inventory-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| inventory-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| inventory-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| inventory-service | dev | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| inventory-service | test | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| inventory-service | perf | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| inventory-service | stage | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| inventory-service | prod | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| inventory-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| inventory-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| inventory-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| inventory-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| inventory-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| inventory-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| inventory-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| inventory-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| inventory-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| inventory-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| inventory-service | dev | transaction_max_retries | 5 | RF-06 assumption: stock writes retried at most 5 times on conflict |
| inventory-service | test | transaction_max_retries | 5 | RF-06 assumption: stock writes retried at most 5 times on conflict |
| inventory-service | perf | transaction_max_retries | 5 | RF-06 assumption: stock writes retried at most 5 times on conflict |
| inventory-service | stage | transaction_max_retries | 5 | RF-06 assumption: stock writes retried at most 5 times on conflict |
| inventory-service | prod | transaction_max_retries | 5 | RF-06 assumption: stock writes retried at most 5 times on conflict |
| notification-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| notification-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| notification-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| notification-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| notification-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| notification-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-08 |
| notification-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-08 |
| notification-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-08 |
| notification-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-08 |
| notification-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-08 |
| notification-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| notification-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| notification-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| notification-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| notification-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| notification-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| notification-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| notification-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| notification-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| notification-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| notification-service | dev | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| notification-service | test | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| notification-service | perf | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| notification-service | stage | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| notification-service | prod | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| notification-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| notification-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| notification-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| notification-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| notification-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| notification-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| notification-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| notification-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| notification-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| notification-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| notification-service | dev | tasks_dispatches_per_second | 1 | RF-08 assumption: Cloud Tasks queue 10 dispatches per second in perf, stage and prod, 1 in dev and test |
| notification-service | test | tasks_dispatches_per_second | 1 | RF-08 assumption: Cloud Tasks queue 10 dispatches per second in perf, stage and prod, 1 in dev and test |
| notification-service | perf | tasks_dispatches_per_second | 10 | RF-08 assumption: Cloud Tasks queue 10 dispatches per second in perf, stage and prod, 1 in dev and test |
| notification-service | stage | tasks_dispatches_per_second | 10 | RF-08 assumption: Cloud Tasks queue 10 dispatches per second in perf, stage and prod, 1 in dev and test |
| notification-service | prod | tasks_dispatches_per_second | 10 | RF-08 assumption: Cloud Tasks queue 10 dispatches per second in perf, stage and prod, 1 in dev and test |
| notification-service | dev | tasks_max_concurrent | 1 | RF-08 assumption: 5 concurrent dispatches in perf, stage and prod, 1 in dev and test |
| notification-service | test | tasks_max_concurrent | 1 | RF-08 assumption: 5 concurrent dispatches in perf, stage and prod, 1 in dev and test |
| notification-service | perf | tasks_max_concurrent | 5 | RF-08 assumption: 5 concurrent dispatches in perf, stage and prod, 1 in dev and test |
| notification-service | stage | tasks_max_concurrent | 5 | RF-08 assumption: 5 concurrent dispatches in perf, stage and prod, 1 in dev and test |
| notification-service | prod | tasks_max_concurrent | 5 | RF-08 assumption: 5 concurrent dispatches in perf, stage and prod, 1 in dev and test |
| notification-service | dev | retry_window_minutes | 5 | Architecture: delivery retried with back-off for up to 5 minutes, then marked failed |
| notification-service | test | retry_window_minutes | 5 | Architecture: delivery retried with back-off for up to 5 minutes, then marked failed |
| notification-service | perf | retry_window_minutes | 5 | Architecture: delivery retried with back-off for up to 5 minutes, then marked failed |
| notification-service | stage | retry_window_minutes | 5 | Architecture: delivery retried with back-off for up to 5 minutes, then marked failed |
| notification-service | prod | retry_window_minutes | 5 | Architecture: delivery retried with back-off for up to 5 minutes, then marked failed |
| ordering-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| ordering-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| ordering-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| ordering-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| ordering-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| ordering-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront write path is sized to 20 for 500 concurrent users (D9) |
| ordering-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront write path is sized to 20 for 500 concurrent users (D9) |
| ordering-service | perf | max_instances | 20 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront write path is sized to 20 for 500 concurrent users (D9) |
| ordering-service | stage | max_instances | 20 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront write path is sized to 20 for 500 concurrent users (D9) |
| ordering-service | prod | max_instances | 20 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; the storefront write path is sized to 20 for 500 concurrent users (D9) |
| ordering-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| ordering-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| ordering-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| ordering-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| ordering-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| ordering-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| ordering-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| ordering-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| ordering-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| ordering-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| ordering-service | dev | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| ordering-service | test | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| ordering-service | perf | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| ordering-service | stage | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| ordering-service | prod | memory_mb | 512 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| ordering-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| ordering-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| ordering-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| ordering-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| ordering-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| ordering-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| ordering-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| ordering-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| ordering-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| ordering-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| ordering-service | dev | order_confirmation_target_seconds | 5 | NFR-3: an order is confirmed within 5 seconds for 95% of orders once payment is confirmed |
| ordering-service | test | order_confirmation_target_seconds | 5 | NFR-3: an order is confirmed within 5 seconds for 95% of orders once payment is confirmed |
| ordering-service | perf | order_confirmation_target_seconds | 5 | NFR-3: an order is confirmed within 5 seconds for 95% of orders once payment is confirmed |
| ordering-service | stage | order_confirmation_target_seconds | 5 | NFR-3: an order is confirmed within 5 seconds for 95% of orders once payment is confirmed |
| ordering-service | prod | order_confirmation_target_seconds | 5 | NFR-3: an order is confirmed within 5 seconds for 95% of orders once payment is confirmed |
| payment-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| payment-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| payment-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| payment-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| payment-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| payment-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-09 |
| payment-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-09 |
| payment-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-09 |
| payment-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-09 |
| payment-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-09 |
| payment-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| payment-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| payment-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| payment-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| payment-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| payment-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| payment-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| payment-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| payment-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| payment-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| payment-service | dev | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| payment-service | test | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| payment-service | perf | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| payment-service | stage | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| payment-service | prod | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| payment-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| payment-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| payment-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| payment-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| payment-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| payment-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| payment-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| payment-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| payment-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| payment-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| payment-service | dev | confirmation_dedup_hours | 24 | RF-09 assumption: a confirmation is accepted once, duplicates inside 24 hours are ignored |
| payment-service | test | confirmation_dedup_hours | 24 | RF-09 assumption: a confirmation is accepted once, duplicates inside 24 hours are ignored |
| payment-service | perf | confirmation_dedup_hours | 24 | RF-09 assumption: a confirmation is accepted once, duplicates inside 24 hours are ignored |
| payment-service | stage | confirmation_dedup_hours | 24 | RF-09 assumption: a confirmation is accepted once, duplicates inside 24 hours are ignored |
| payment-service | prod | confirmation_dedup_hours | 24 | RF-09 assumption: a confirmation is accepted once, duplicates inside 24 hours are ignored |
| reputation-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| reputation-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| reputation-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| reputation-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| reputation-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| reputation-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-10 |
| reputation-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-10 |
| reputation-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-10 |
| reputation-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-10 |
| reputation-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-10 |
| reputation-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| reputation-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| reputation-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| reputation-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| reputation-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| reputation-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| reputation-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| reputation-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| reputation-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| reputation-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| reputation-service | dev | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| reputation-service | test | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| reputation-service | perf | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| reputation-service | stage | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| reputation-service | prod | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| reputation-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| reputation-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| reputation-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| reputation-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| reputation-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| reputation-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| reputation-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| reputation-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| reputation-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| reputation-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| returns-and-disputes-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| returns-and-disputes-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| returns-and-disputes-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| returns-and-disputes-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| returns-and-disputes-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| returns-and-disputes-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-11 |
| returns-and-disputes-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-11 |
| returns-and-disputes-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-11 |
| returns-and-disputes-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-11 |
| returns-and-disputes-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-11 |
| returns-and-disputes-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| returns-and-disputes-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| returns-and-disputes-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| returns-and-disputes-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| returns-and-disputes-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| returns-and-disputes-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| returns-and-disputes-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| returns-and-disputes-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| returns-and-disputes-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| returns-and-disputes-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| returns-and-disputes-service | dev | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| returns-and-disputes-service | test | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| returns-and-disputes-service | perf | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| returns-and-disputes-service | stage | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| returns-and-disputes-service | prod | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| returns-and-disputes-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| returns-and-disputes-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| returns-and-disputes-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| returns-and-disputes-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| returns-and-disputes-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| returns-and-disputes-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| returns-and-disputes-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| returns-and-disputes-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| returns-and-disputes-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| returns-and-disputes-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| settlement-service | dev | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| settlement-service | test | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| settlement-service | perf | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| settlement-service | stage | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| settlement-service | prod | min_instances | 0 | Serverless pay-as-usage-grows choice (architecture choices): scale to zero when idle; cold start accepted for the pilot, raise in prod if p95 is missed (assumption) |
| settlement-service | dev | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-12 |
| settlement-service | test | max_instances | 2 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-12 |
| settlement-service | perf | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-12 |
| settlement-service | stage | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-12 |
| settlement-service | prod | max_instances | 10 | Readiness assumption: max instances 2 in dev and test, 10 in perf, stage and prod; caps cost and carries the pilot load of 500 concurrent users (D9) at concurrency 80; RF-12 |
| settlement-service | dev | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| settlement-service | test | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| settlement-service | perf | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| settlement-service | stage | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| settlement-service | prod | concurrency | 80 | Cloud Run default request concurrency of 80 per instance; one number in all environments so the perf result predicts prod |
| settlement-service | dev | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| settlement-service | test | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| settlement-service | perf | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| settlement-service | stage | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| settlement-service | prod | timeout_seconds | 30 | Safety limit well above the response targets of the PRD NFRs (1 second search, 5 seconds order confirmation); Cloud Run allows up to 3600 |
| settlement-service | dev | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| settlement-service | test | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| settlement-service | perf | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| settlement-service | stage | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| settlement-service | prod | memory_mb | 256 | Assumption: enough for Node.js 24 and the Firestore client; revisit after the perf run |
| settlement-service | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| settlement-service | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| settlement-service | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| settlement-service | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| settlement-service | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| settlement-service | dev | alarm_error_threshold | 50 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| settlement-service | test | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| settlement-service | perf | alarm_error_threshold | 20 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| settlement-service | stage | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| settlement-service | prod | alarm_error_threshold | 5 | Assumption: errors per 5 minutes before the alarm fires; loose in dev, tight in stage and prod (the security baseline asks for alarms) |
| console-web | dev | min_instances | 0 | Pay as usage grows: scale to zero; far fewer users than the storefront |
| console-web | test | min_instances | 0 | Pay as usage grows: scale to zero; far fewer users than the storefront |
| console-web | perf | min_instances | 0 | Pay as usage grows: scale to zero; far fewer users than the storefront |
| console-web | stage | min_instances | 0 | Pay as usage grows: scale to zero; far fewer users than the storefront |
| console-web | prod | min_instances | 0 | Pay as usage grows: scale to zero; far fewer users than the storefront |
| console-web | dev | max_instances | 1 | RF-04 assumption: 1 in dev and test, 3 in perf, stage and prod |
| console-web | test | max_instances | 1 | RF-04 assumption: 1 in dev and test, 3 in perf, stage and prod |
| console-web | perf | max_instances | 3 | RF-04 assumption: 1 in dev and test, 3 in perf, stage and prod |
| console-web | stage | max_instances | 3 | RF-04 assumption: 1 in dev and test, 3 in perf, stage and prod |
| console-web | prod | max_instances | 3 | RF-04 assumption: 1 in dev and test, 3 in perf, stage and prod |
| console-web | dev | concurrency | 80 | Cloud Run default of 80 requests per instance |
| console-web | test | concurrency | 80 | Cloud Run default of 80 requests per instance |
| console-web | perf | concurrency | 80 | Cloud Run default of 80 requests per instance |
| console-web | stage | concurrency | 80 | Cloud Run default of 80 requests per instance |
| console-web | prod | concurrency | 80 | Cloud Run default of 80 requests per instance |
| console-web | dev | memory_mb | 256 | Assumption: serving static assets needs little memory |
| console-web | test | memory_mb | 256 | Assumption: serving static assets needs little memory |
| console-web | perf | memory_mb | 256 | Assumption: serving static assets needs little memory |
| console-web | stage | memory_mb | 256 | Assumption: serving static assets needs little memory |
| console-web | prod | memory_mb | 256 | Assumption: serving static assets needs little memory |
| console-web | dev | cache_ttl_seconds | 0 | Assumption: hashed static files cached one hour; none in dev and test |
| console-web | test | cache_ttl_seconds | 0 | Assumption: hashed static files cached one hour; none in dev and test |
| console-web | perf | cache_ttl_seconds | 3600 | Assumption: hashed static files cached one hour; none in dev and test |
| console-web | stage | cache_ttl_seconds | 3600 | Assumption: hashed static files cached one hour; none in dev and test |
| console-web | prod | cache_ttl_seconds | 3600 | Assumption: hashed static files cached one hour; none in dev and test |
| console-web | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| console-web | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| console-web | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| console-web | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| console-web | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| storefront-web | dev | min_instances | 0 | Pay as usage grows: scale to zero; cold start accepted for the pilot |
| storefront-web | test | min_instances | 0 | Pay as usage grows: scale to zero; cold start accepted for the pilot |
| storefront-web | perf | min_instances | 0 | Pay as usage grows: scale to zero; cold start accepted for the pilot |
| storefront-web | stage | min_instances | 0 | Pay as usage grows: scale to zero; cold start accepted for the pilot |
| storefront-web | prod | min_instances | 0 | Pay as usage grows: scale to zero; cold start accepted for the pilot |
| storefront-web | dev | max_instances | 2 | Assumption: serving static assets at 500 concurrent users (D9) at concurrency 80 needs about 7 instances; 10 with headroom |
| storefront-web | test | max_instances | 2 | Assumption: serving static assets at 500 concurrent users (D9) at concurrency 80 needs about 7 instances; 10 with headroom |
| storefront-web | perf | max_instances | 10 | Assumption: serving static assets at 500 concurrent users (D9) at concurrency 80 needs about 7 instances; 10 with headroom |
| storefront-web | stage | max_instances | 10 | Assumption: serving static assets at 500 concurrent users (D9) at concurrency 80 needs about 7 instances; 10 with headroom |
| storefront-web | prod | max_instances | 10 | Assumption: serving static assets at 500 concurrent users (D9) at concurrency 80 needs about 7 instances; 10 with headroom |
| storefront-web | dev | concurrency | 80 | Cloud Run default of 80 requests per instance |
| storefront-web | test | concurrency | 80 | Cloud Run default of 80 requests per instance |
| storefront-web | perf | concurrency | 80 | Cloud Run default of 80 requests per instance |
| storefront-web | stage | concurrency | 80 | Cloud Run default of 80 requests per instance |
| storefront-web | prod | concurrency | 80 | Cloud Run default of 80 requests per instance |
| storefront-web | dev | memory_mb | 256 | Assumption: serving static assets needs little memory |
| storefront-web | test | memory_mb | 256 | Assumption: serving static assets needs little memory |
| storefront-web | perf | memory_mb | 256 | Assumption: serving static assets needs little memory |
| storefront-web | stage | memory_mb | 256 | Assumption: serving static assets needs little memory |
| storefront-web | prod | memory_mb | 256 | Assumption: serving static assets needs little memory |
| storefront-web | dev | cache_ttl_seconds | 0 | Architecture: Cloud CDN caches static files and photos at the edge; one day in perf, stage and prod, none in dev and test |
| storefront-web | test | cache_ttl_seconds | 0 | Architecture: Cloud CDN caches static files and photos at the edge; one day in perf, stage and prod, none in dev and test |
| storefront-web | perf | cache_ttl_seconds | 86400 | Architecture: Cloud CDN caches static files and photos at the edge; one day in perf, stage and prod, none in dev and test |
| storefront-web | stage | cache_ttl_seconds | 86400 | Architecture: Cloud CDN caches static files and photos at the edge; one day in perf, stage and prod, none in dev and test |
| storefront-web | prod | cache_ttl_seconds | 86400 | Architecture: Cloud CDN caches static files and photos at the edge; one day in perf, stage and prod, none in dev and test |
| storefront-web | dev | log_retention_days | 7 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| storefront-web | test | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| storefront-web | perf | log_retention_days | 14 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| storefront-web | stage | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |
| storefront-web | prod | log_retention_days | 30 | Assumption: short in dev, 30 days from stage on; the architecture gives no figure except the 12-month audit record, held in the audit store |

## Test ownership
Unit cases run locally; integration cases run against Test. An infrastructure-only artifact is tested through the service that depends on it.

| Service | Unit cases | Integration cases | Artifacts tested |
|---|---|---|---|
| api-entry | 0 | 0 |  |
| event-bus | 0 | 0 |  |
| identity-service | 0 | 0 |  |
| image-store | 0 | 0 |  |
| marketplace-store | 0 | 0 |  |
| account-and-seller-service | 18 | 37 | API Entry, Account and Seller Service, Event Bus, Identity Service, Image Store, Marketplace Store |
| audit-and-insight-service | 15 | 15 | API Entry, Audit and Insight Service, Event Bus, Image Store, Marketplace Store |
| catalogue-service | 17 | 44 | API Entry, Catalogue Service, Event Bus, Image Store, Marketplace Store |
| discovery-service | 20 | 13 | API Entry, Discovery Service, Marketplace Store |
| inventory-service | 20 | 9 | Inventory Service |
| notification-service | 20 | 11 | API Entry, Event Bus, Notification Service |
| ordering-service | 24 | 35 | API Entry, Event Bus, Ordering Service |
| payment-service | 24 | 11 | Payment Service |
| reputation-service | 5 | 7 | API Entry, Event Bus, Reputation Service |
| returns-and-disputes-service | 34 | 27 | API Entry, Returns and Disputes Service |
| settlement-service | 22 | 19 | API Entry, Settlement Service |
| console-web | 56 | 14 | API Entry, Console Web, Identity Service |
| storefront-web | 19 | 2 | Storefront Web |

## Assumptions
| Readiness finding | Assumption |
|---|---|
| RF-01 | Account and Seller Service: max_instances 2/2/10/10/10 and concurrency 80 (settings table); the System Architect is asked to confirm |
| RF-02 | Audit and Insight Service: same Cloud Run limits as RF-01 plus figure_refresh_minutes 60; the System Architect is asked to confirm |
| RF-03 | Catalogue Service: max_instances 2/2/10/10/10, may rise to 20 if the perf run needs it; the System Architect is asked to confirm |
| RF-04 | Console Web: max_instances 1/1/3/3/3 and concurrency 80; the System Architect is asked to confirm |
| RF-05 | Image Store: max_photo_mb 5 and max_photos_per_listing 8 in all environments; the System Architect is asked to confirm |
| RF-06 | Inventory Service: max_instances 2/2/10/10/10 and transaction_max_retries 5; the System Architect is asked to confirm |
| RF-07 | Marketplace Store: Firestore on-demand capacity (no provisioned limit), transaction_max_retries 5, point_in_time_recovery_days 7 in stage and prod; the System Architect is asked to confirm |
| RF-08 | Notification Service: Cloud Tasks 10 dispatches per second and 5 concurrent in perf, stage and prod, 1 and 1 in dev and test; the System Architect is asked to confirm |
| RF-09 | Payment Service: Cloud Run limits as RF-01; confirmations are idempotent (dedup 24 hours); the System Architect is asked to confirm |
| RF-10 | Reputation Service: Cloud Run limits as RF-01; the System Architect is asked to confirm |
| RF-11 | Returns and Disputes Service: Cloud Run limits as RF-01; the System Architect is asked to confirm |
| RF-12 | Settlement Service: Cloud Run limits as RF-01; the System Architect is asked to confirm |
| RF-13 | Bulk upload (US-P1-10, Could, no requirement, no screen) stays out of release 1: no operation or screen is built; a scope-guard test confirms its absence; the Product Manager is asked to answer |
| RF-14 | Listing performance (US-P1-12) stays out of release 1: the only part built is getTradeFigures from the API surface; the Product Manager is asked to answer |
| RF-15 | Wishlist (US-P2-12) stays out of release 1: no operation or screen is built; a scope-guard test confirms its absence; the Product Manager is asked to answer |
| RF-16 | All five environments are built; dev and test small (max instances 2), perf and stage sized like prod; test is the integration environment and perf the load environment; the System Architect is asked to confirm |
