# Business Flow P4-J1 Resolve a customer or seller case: E-commerce Marketplace

Discovery lineage: step 2 of 10 | Upstream: the Product Manager's journeys and requirements, the QA cases, the Architect's container diagrams | Date: 2026-10-15

One document for a journey of the product, computed from its sources by `build_business_flows.py`. Notes below the tables are written by people and are kept.

Journey: P4-J1 Resolve a customer or seller case
Persona: P4
Trigger: a case is opened by a customer or seller.
Outcome: the case is answered or resolved within the agreed time.
Stories: 2, acceptance criteria: 2

## Steps
| Step | User action | System response | Stories |
|---|---|---|---|
| none | none | none | none |

## Stories and acceptance criteria
| Story | Title | Priority | Given | When | Then |
|---|---|---|---|---|---|
| US-P4-01 | View the case queue | Could | cases are open | I open the queue | I see each case with age, type and parties, oldest first |
| US-P4-02 | Resolve or escalate a case | Could | I have opened a case | I reply, refund up to my limit or escalate | the decision is recorded, both parties are notified and a refund above my limit is blocked |

## Services and operations
| Service | Container | Cloud service | Operations used |
|---|---|---|---|
| returns-and-disputes-service | Returns and Disputes Service | Cloud Run functions | none |
| console-web | Console Web | Cloud Run | none |
| api-entry | API Entry | API Gateway | none |
| audit-and-insight-service | Audit and Insight Service | Cloud Run functions, Cloud Logging and Cloud Scheduler | none |
| event-bus | Event Bus | Pub/Sub | none |
| inventory-service | Inventory Service | Cloud Run functions | none |
| marketplace-store | Marketplace Store | Firestore | none |
| notification-service | Notification Service | Cloud Run functions and Cloud Tasks | none |
| ordering-service | Ordering Service | Cloud Run | none |
| payment-service | Payment Service | Cloud Run functions and Secret Manager | none |
| settlement-service | Settlement Service | Cloud Run functions | none |
| identity-service | Identity Service | Identity Platform | none |
| image-store | Image Store | Cloud Storage | none |
| account-and-seller-service | Account and Seller Service | Cloud Run functions | none |
| catalogue-service | Catalogue Service | Cloud Run functions | none |
| discovery-service | Discovery Service | Cloud Run | none |
| reputation-service | Reputation Service | Cloud Run functions | none |

## Requirements
| Requirement | Statement | Target |
|---|---|---|
| none | none | none |

## Cases that prove it
| Case |
|---|
| TC-01-02 |
| TC-01-67 |

## Notes
Reading hint: this flow describes the intended behaviour from the Product Manager's journeys and the QA Architect's cases. Nothing is deployed and no acceptance criterion is Verified (docs/qe/requirements-validation.md); the decisions D1 to D13 are Proposed, so read rules such as approval time, payout date and commission as defaults, not as decided.
