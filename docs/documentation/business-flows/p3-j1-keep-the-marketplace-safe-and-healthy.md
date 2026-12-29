# Business Flow P3-J1 Keep the marketplace safe and healthy: E-commerce Marketplace

Discovery lineage: step 2 of 10 | Upstream: the Product Manager's journeys and requirements, the QA cases, the Architect's container diagrams | Date: 2026-10-15

One document for a journey of the product, computed from its sources by `build_business_flows.py`. Notes below the tables are written by people and are kept.

Journey: P3-J1 Keep the marketplace safe and healthy
Persona: P3
Trigger: a seller applies, a listing is reported or the operator reviews trade.
Outcome: only approved sellers trade, rule-breaking listings are removed and disputes are settled.
Stories: 5, acceptance criteria: 5

## Steps
| Step | User action | System response | Stories |
|---|---|---|---|
| none | none | none | none |

## Stories and acceptance criteria
| Story | Title | Priority | Given | When | Then |
|---|---|---|---|---|---|
| US-P3-01 | Set categories and commission | Must | I am signed in as operator | I add a category or set a commission percentage | new listings can use the category and new orders are charged the commission shown in the seller payout statement |
| US-P3-02 | Approve or reject a seller application | Must | a seller application is pending | I approve or reject it with a reason | the seller is notified and only approved sellers can publish listings |
| US-P3-03 | Remove a rule-breaking listing | Must | a listing has been reported or found in review | I remove it with a reason | it disappears from browse and search, the seller is told why, and the action is logged |
| US-P3-04 | Settle a dispute | Should | a customer and a seller disagree on an order | I review the order history and decide to refund or reject | both are notified and the refund is made if decided |
| US-P3-05 | View trade dashboard | Should | orders have been placed | I open the dashboard for a period | I see counts of completed orders, active sellers, new listings, repeat customers and open disputes |

## Services and operations
| Service | Container | Cloud service | Operations used |
|---|---|---|---|
| account-and-seller-service | Account and Seller Service | Cloud Run functions | getSellerApplication, listSellerApplications, createSellerApplicationDecision |
| catalogue-service | Catalogue Service | Cloud Run functions | listCategories, createCategory, listListings, createListingRemoval |
| ordering-service | Ordering Service | Cloud Run | getOrder |
| settlement-service | Settlement Service | Cloud Run functions | listCommissions, createCommission |
| returns-and-disputes-service | Returns and Disputes Service | Cloud Run functions | listDisputes, getDispute, createDisputeDecision |
| notification-service | Notification Service | Cloud Run functions and Cloud Tasks | listNotifications |
| audit-and-insight-service | Audit and Insight Service | Cloud Run functions, Cloud Logging and Cloud Scheduler | listAuditEntries, getTradeFigures |
| console-web | Console Web | Cloud Run | listCategories, getOrder, getSellerApplication, listListings, getTradeFigures, listCommissions |
| discovery-service | Discovery Service | Cloud Run | none |
| payment-service | Payment Service | Cloud Run functions and Secret Manager | none |
| api-entry | API Entry | API Gateway | none |
| event-bus | Event Bus | Pub/Sub | none |
| image-store | Image Store | Cloud Storage | none |
| inventory-service | Inventory Service | Cloud Run functions | none |
| marketplace-store | Marketplace Store | Firestore | none |
| identity-service | Identity Service | Identity Platform | none |
| reputation-service | Reputation Service | Cloud Run functions | none |

## Requirements
| Requirement | Statement | Target |
|---|---|---|
| FR-43 | US-P3-01 | Must |
| FR-44 | US-P3-01 | Must |
| FR-45 | US-P3-01 | Must |
| FR-46 | US-P3-02 | Must |
| FR-47 | US-P3-02 | Must |
| FR-48 | US-P3-02 | Must |
| FR-49 | US-P3-03 | Must |
| FR-50 | US-P3-03 | Must |
| FR-51 | US-P3-03 | Must |
| FR-52 | US-P3-04 | Should |
| FR-53 | US-P3-04 | Should |
| FR-54 | US-P3-05 | Should |
| NFR-5 | The product shall meet WCAG 2.2 Level AA on every graphical surface | 0 failures in contrast, keyboard and target-size checks |
| NFR-9 | The system shall deny access to seller and operator functions for accounts without that role | 0 successful access attempts in the authorisation test set of 30 cases |
| NFR-16 | The system shall retain the log of operator decisions | 12 months |
| NFR-17 | The system shall deliver order and application notifications | within 5 minutes for 95% of notifications |

## Cases that prove it
| Case |
|---|
| TC-02-157 |
| TC-02-158 |
| TC-02-35 |
| TC-02-36 |
| TC-02-37 |
| TC-02-38 |
| TC-02-40 |
| TC-02-42 |
| TC-02-45 |
| TC-02-48 |
| TC-02-49 |
| TC-02-52 |
| TC-02-55 |
| TC-02-58 |
| TC-02-61 |

## Notes
Reading hint: this flow describes the intended behaviour from the Product Manager's journeys and the QA Architect's cases. Nothing is deployed and no acceptance criterion is Verified (docs/qe/requirements-validation.md); the decisions D1 to D13 are Proposed, so read rules such as approval time, payout date and commission as defaults, not as decided.
