# Business Flow P1-J1 From sign-up to shipped order: E-commerce Marketplace

Discovery lineage: step 2 of 10 | Upstream: the Product Manager's journeys and requirements, the QA cases, the Architect's container diagrams | Date: 2026-10-15

One document for a journey of the product, computed from its sources by `build_business_flows.py`. Notes below the tables are written by people and are kept.

Journey: P1-J1 From sign-up to shipped order
Persona: P1
Trigger: a seller wants to reach buyers and registers.
Outcome: the seller has approved, published products and has shipped and been paid for an order.
Stories: 12, acceptance criteria: 12

## Steps
| Step | User action | System response | Stories |
|---|---|---|---|
| none | none | none | none |

## Stories and acceptance criteria
| Story | Title | Priority | Given | When | Then |
|---|---|---|---|---|---|
| US-P1-01 | Register as a seller | Must | I have no seller account | I submit my name, contact details, payout details and agree to the seller terms | my application is recorded as pending and I am told how long approval takes |
| US-P1-02 | Create a product listing | Must | I am an approved seller | I fill the required listing fields and save | the listing is stored as a draft and I see which fields are still missing before publication |
| US-P1-03 | Add product photos | Must | I have a draft listing | I upload up to 8 images of an accepted type and size | the images are attached and shown in the listing preview |
| US-P1-04 | Publish or unpublish a listing | Must | I have a complete draft listing | I choose Publish | the listing appears in browse and search, and when I choose Unpublish it no longer appears but its past orders remain |
| US-P1-05 | Update price and stock | Must | I have a published listing | I change the price or stock quantity and save | customers see the new values immediately and a listing with zero stock cannot be ordered |
| US-P1-06 | See new orders | Must | a customer has paid for my product | the order is confirmed | I receive a notification and the order appears in my order list with items, quantity, price and delivery address |
| US-P1-07 | Mark an order shipped | Must | I have a paid order | I mark it shipped and enter a carrier and tracking reference | the order status becomes shipped and the customer is notified |
| US-P1-08 | Respond to a cancellation or return request | Should | a customer has raised a request on my order | I accept or decline with a reason | the decision is recorded, the customer is notified and an accepted request triggers a refund |
| US-P1-09 | View payout statement | Should | I have completed orders | I open the payout statement for a period | I see each order, the commission taken, the amount due and the payout date |
| US-P1-10 | Upload listings in bulk | Could | I have a file in the supplied template | I upload it | valid rows become draft listings and invalid rows are reported with the row number and reason |
| US-P1-11 | See fees before publishing | Should | I am editing a listing with a price | I view the price section | I see the commission rate and the net amount I would receive per sale |
| US-P1-12 | See listing performance | Could | I have published listings | I open my listing overview for a period | I see views, orders and revenue per listing |

## Services and operations
| Service | Container | Cloud service | Operations used |
|---|---|---|---|
| account-and-seller-service | Account and Seller Service | Cloud Run functions | createAccount, getAccount, createSellerApplication, getSellerApplication |
| catalogue-service | Catalogue Service | Cloud Run functions | listCategories, createListing, listListings, getListing, updateListing, createListingPhoto, publishListing, unpublishListing |
| inventory-service | Inventory Service | Cloud Run functions | getStock, updateStock |
| ordering-service | Ordering Service | Cloud Run | listSellerOrders, getSellerOrder, createShipment |
| settlement-service | Settlement Service | Cloud Run functions | getFeePreview, listCommissions, listPayoutStatements, getPayoutStatement |
| returns-and-disputes-service | Returns and Disputes Service | Cloud Run functions | listRequests, getRequest, createRequestDecision |
| notification-service | Notification Service | Cloud Run functions and Cloud Tasks | listNotifications |
| console-web | Console Web | Cloud Run | listCategories, createAccount, listRequests, createSellerApplication, listListings, listSellerOrders, getSellerOrder, listPayoutStatements, getSellerApplication, getListing, updateListing |
| image-store | Image Store | Cloud Storage | createListingPhoto |
| event-bus | Event Bus | Pub/Sub | none |
| api-entry | API Entry | API Gateway | none |
| audit-and-insight-service | Audit and Insight Service | Cloud Run functions, Cloud Logging and Cloud Scheduler | none |
| discovery-service | Discovery Service | Cloud Run | none |
| identity-service | Identity Service | Identity Platform | none |
| marketplace-store | Marketplace Store | Firestore | none |
| payment-service | Payment Service | Cloud Run functions and Secret Manager | none |
| reputation-service | Reputation Service | Cloud Run functions | none |

## Requirements
| Requirement | Statement | Target |
|---|---|---|
| FR-1 | US-P1-01 | Must |
| FR-2 | US-P1-01 | Must |
| FR-3 | US-P1-02 | Must |
| FR-4 | US-P1-02 | Must |
| FR-5 | US-P1-03 | Must |
| FR-6 | US-P1-03 | Must |
| FR-7 | US-P1-04 | Must |
| FR-8 | US-P1-04 | Must |
| FR-9 | US-P1-04 | Must |
| FR-10 | US-P1-05 | Must |
| FR-11 | US-P1-05 | Must |
| FR-12 | US-P1-06 | Must |
| FR-13 | US-P1-06 | Must |
| FR-14 | US-P1-07 | Must |
| FR-15 | US-P1-07 | Must |
| FR-16 | US-P1-08 | Should |
| FR-17 | US-P1-08 | Should |
| FR-18 | US-P1-09 | Should |
| FR-19 | US-P1-11 | Should |
| NFR-5 | The product shall meet WCAG 2.2 Level AA on every graphical surface | 0 failures in contrast, keyboard and target-size checks |
| NFR-6 | The system shall encrypt all traffic between the browser and the system | TLS 1.2 or higher on 100% of connections |
| NFR-9 | The system shall deny access to seller and operator functions for accounts without that role | 0 successful access attempts in the authorisation test set of 30 cases |
| NFR-10 | The system shall prevent an order from exceeding the available stock | 0 oversold orders in a test of 100 simultaneous orders for the last unit |
| NFR-11 | The system shall recover data after a failure within the recovery limits | recovery point of 24 hours and recovery time of 4 hours |
| NFR-13 | The system shall support the current and previous major version of Chrome, Edge, Firefox and Safari | 8 browser versions with 0 blocking defects |
| NFR-14 | The system shall display every page without horizontal scrolling | widths from 360 px to 1920 px |
| NFR-17 | The system shall deliver order and application notifications | within 5 minutes for 95% of notifications |
| NFR-18 | The system shall store listing images | up to 5 MB per image and 8 images per listing |

## Cases that prove it
| Case |
|---|
| TC-04-102 |
| TC-04-111 |
| TC-04-198 |
| TC-04-199 |
| TC-04-49 |
| TC-04-50 |
| TC-04-51 |
| TC-04-52 |
| TC-04-54 |
| TC-04-56 |
| TC-04-57 |
| TC-04-58 |
| TC-04-61 |
| TC-04-62 |
| TC-04-63 |
| TC-04-66 |
| TC-04-69 |
| TC-04-72 |
| TC-04-75 |
| TC-04-78 |
| TC-04-81 |
| TC-04-83 |
| TC-04-84 |
| TC-04-89 |
| TC-04-92 |

## Notes
Reading hint: this flow describes the intended behaviour from the Product Manager's journeys and the QA Architect's cases. Nothing is deployed and no acceptance criterion is Verified (docs/qe/requirements-validation.md); the decisions D1 to D13 are Proposed, so read rules such as approval time, payout date and commission as defaults, not as decided.
