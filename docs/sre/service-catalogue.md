# Service and Journey Catalogue: E-commerce Marketplace

Discovery lineage: step 2 of 10 | Upstream: operations readiness report, the plan and the infrastructure of the services, the Product Manager's journeys, the QA cases, the Architect's container diagrams | Date: 2026-11-16

Every solution planned for production and every journey that crosses them. Computed from the repository by `build_service_catalogue.py` and recomputed by the checker: a solution is a service of the plan that has a production folder; a journey is Critical when one of its stories is a Must; a service is Critical when a critical journey crosses it (directly or through what it calls).

Solutions: 18 planned for production, 18 critical
Journeys: 4, 3 critical

## Services
| Service | Kind | Cloud services | Google Cloud resources | Tier | Depends on | Journeys | Production folder |
|---|---|---|---|---|---|---|---|
| api-entry | infrastructure only | API Gateway | API Gateway gateway | Critical | account-and-seller-service, audit-and-insight-service, catalogue-service, discovery-service, identity-service, ordering-service, reputation-service, returns-and-disputes-service, settlement-service | P1-J1, P2-J1, P3-J1, P4-J1 | infra/api-entry/environments/prod |
| event-bus | infrastructure only | Pub/Sub | Pub/Sub subscription | Critical | audit-and-insight-service, discovery-service, notification-service, settlement-service | P1-J1, P2-J1, P3-J1, P4-J1 | infra/event-bus/environments/prod |
| identity-service | infrastructure only | Identity Platform | Identity Platform | Critical | none | P1-J1, P2-J1, P3-J1, P4-J1 | infra/identity-service/environments/prod |
| image-store | infrastructure only | Cloud Storage | Cloud Load Balancing with Cloud CDN | Critical | none | P1-J1, P2-J1, P3-J1, P4-J1 | infra/image-store/environments/prod |
| marketplace-store | infrastructure only | Firestore | Firestore database | Critical | none | P1-J1, P2-J1, P3-J1, P4-J1 | infra/marketplace-store/environments/prod |
| account-and-seller-service | serverless function | Cloud Run functions | Cloud Run service | Critical | event-bus, marketplace-store | P1-J1, P2-J1, P3-J1, P4-J1 | infra/account-and-seller-service/environments/prod |
| audit-and-insight-service | serverless function | Cloud Run functions, Cloud Logging and Cloud Scheduler | Cloud Run service | Critical | marketplace-store | P1-J1, P2-J1, P3-J1, P4-J1 | infra/audit-and-insight-service/environments/prod |
| catalogue-service | serverless function | Cloud Run functions | Cloud Run service | Critical | event-bus, image-store, inventory-service, marketplace-store | P1-J1, P2-J1, P3-J1, P4-J1 | infra/catalogue-service/environments/prod |
| discovery-service | serverless function | Cloud Run | Cloud Run service | Critical | marketplace-store | P1-J1, P2-J1, P3-J1, P4-J1 | infra/discovery-service/environments/prod |
| inventory-service | serverless function | Cloud Run functions | Cloud Run service | Critical | marketplace-store | P1-J1, P2-J1, P3-J1, P4-J1 | infra/inventory-service/environments/prod |
| notification-service | serverless function | Cloud Run functions and Cloud Tasks | Cloud Run service | Critical | marketplace-store | P1-J1, P2-J1, P3-J1, P4-J1 | infra/notification-service/environments/prod |
| ordering-service | serverless function | Cloud Run | Cloud Run service | Critical | event-bus, inventory-service, marketplace-store, payment-service, settlement-service | P1-J1, P2-J1, P3-J1, P4-J1 | infra/ordering-service/environments/prod |
| payment-service | serverless function | Cloud Run functions and Secret Manager | Cloud Run service | Critical | event-bus, marketplace-store | P1-J1, P2-J1, P3-J1, P4-J1 | infra/payment-service/environments/prod |
| reputation-service | serverless function | Cloud Run functions | Cloud Run service | Critical | event-bus, marketplace-store, ordering-service | P1-J1, P2-J1, P3-J1, P4-J1 | infra/reputation-service/environments/prod |
| returns-and-disputes-service | serverless function | Cloud Run functions | Cloud Run service | Critical | event-bus, marketplace-store, ordering-service, payment-service | P1-J1, P2-J1, P3-J1, P4-J1 | infra/returns-and-disputes-service/environments/prod |
| settlement-service | serverless function | Cloud Run functions | Cloud Run service | Critical | event-bus, marketplace-store | P1-J1, P2-J1, P3-J1, P4-J1 | infra/settlement-service/environments/prod |
| console-web | frontend application | Cloud Run | Cloud Run service | Critical | api-entry, identity-service, image-store | P1-J1, P3-J1, P4-J1 | infra/console-web/environments/prod |
| storefront-web | frontend application | Cloud Run and Cloud CDN | Cloud Run service | Critical | api-entry, identity-service, image-store | P2-J1 | infra/storefront-web/environments/prod |

## Journeys
| Journey | Persona | Stories | Priority | Services crossed | Probes in production |
|---|---|---|---|---|---|
| P1-J1 From sign-up to shipped order | P1 | US-P1-01, US-P1-02, US-P1-03, US-P1-04, US-P1-05, US-P1-06, US-P1-07, US-P1-08, US-P1-09, US-P1-10, US-P1-11, US-P1-12 | Critical | account-and-seller-service, catalogue-service, inventory-service, ordering-service, settlement-service, returns-and-disputes-service, notification-service, console-web, image-store, event-bus, api-entry, audit-and-insight-service, discovery-service, identity-service, marketplace-store, payment-service, reputation-service | TC-01-67, TC-01-69, TC-02-157, TC-02-162, TC-03-170, TC-04-198, TC-04-203 |
| P2-J1 From first visit to received order | P2 | US-P2-01, US-P2-02, US-P2-03, US-P2-04, US-P2-05, US-P2-06, US-P2-07, US-P2-08, US-P2-09, US-P2-10, US-P2-11, US-P2-12 | Critical | account-and-seller-service, storefront-web, discovery-service, reputation-service, ordering-service, payment-service, returns-and-disputes-service, identity-service, inventory-service, api-entry, event-bus, image-store, marketplace-store, notification-service, settlement-service, audit-and-insight-service, catalogue-service | TC-03-169, TC-03-170, TC-03-171, TC-03-176 |
| P3-J1 Keep the marketplace safe and healthy | P3 | US-P3-01, US-P3-02, US-P3-03, US-P3-04, US-P3-05 | Critical | account-and-seller-service, catalogue-service, ordering-service, settlement-service, returns-and-disputes-service, notification-service, audit-and-insight-service, console-web, discovery-service, payment-service, api-entry, event-bus, image-store, inventory-service, marketplace-store, identity-service, reputation-service | TC-01-67, TC-01-69, TC-02-157, TC-02-162, TC-03-170, TC-04-198, TC-04-203 |
| P4-J1 Resolve a customer or seller case | P4 | US-P4-01, US-P4-02 | Supporting | returns-and-disputes-service, console-web, api-entry, audit-and-insight-service, event-bus, inventory-service, marketplace-store, notification-service, ordering-service, payment-service, settlement-service, identity-service, image-store, account-and-seller-service, catalogue-service, discovery-service, reputation-service | TC-01-67, TC-01-69, TC-02-157, TC-02-162, TC-03-170, TC-04-198, TC-04-203 |
