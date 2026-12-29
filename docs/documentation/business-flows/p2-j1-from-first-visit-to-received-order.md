# Business Flow P2-J1 From first visit to received order: E-commerce Marketplace

Discovery lineage: step 2 of 10 | Upstream: the Product Manager's journeys and requirements, the QA cases, the Architect's container diagrams | Date: 2026-10-15

One document for a journey of the product, computed from its sources by `build_business_flows.py`. Notes below the tables are written by people and are kept.

Journey: P2-J1 From first visit to received order
Persona: P2
Trigger: a customer wants to buy something.
Outcome: the customer has ordered, paid for and tracked a product from a seller.
Stories: 12, acceptance criteria: 12

## Steps
| Step | User action | System response | Stories |
|---|---|---|---|
| none | none | none | none |

## Stories and acceptance criteria
| Story | Title | Priority | Given | When | Then |
|---|---|---|---|---|---|
| US-P2-01 | Browse by category | Must | published products exist | I choose a category | I see its products with image, title, price and seller name, in pages |
| US-P2-02 | Search by keyword | Must | published products exist | I enter a keyword and search | I see products whose title or description match, or a message that nothing matched with suggestions to broaden the search |
| US-P2-03 | Filter and sort results | Should | I have a list of results | I apply a price range and a sort order | the list shows only matching products in the chosen order |
| US-P2-04 | View a product page | Must | a published product | I open its page | I see all photos, description, price, availability and the seller's name |
| US-P2-05 | See seller reputation | Should | a seller has rated orders | I view their product or profile | I see the average rating and count of ratings |
| US-P2-06 | Add to cart | Must | a product is in stock | I add it to the cart | the cart shows it grouped by seller with quantity, price and total, and when the requested quantity exceeds stock I am told the maximum available |
| US-P2-07 | Create an account and sign in | Must | I do not have an account | I register with an email and password and verify the email | I can sign in and my cart is kept |
| US-P2-08 | Check out and pay | Must | I have items in my cart and am signed in | I confirm the address and pay | the order is created, payment is taken once, stock is reduced and I see a confirmation with an order number |
| US-P2-09 | Track an order | Must | I have placed an order | I open my orders | I see each order's status (paid, shipped, delivered, cancelled) and the tracking reference once shipped |
| US-P2-10 | Request a cancellation or return | Should | I have an order that is not delivered or is within the return period | I submit a request with a reason | it is sent to the seller and I see its status |
| US-P2-11 | Rate a purchase | Should | my order is delivered | I submit a rating from 1 to 5 with an optional comment | it is saved once per order and shown on the product and the seller |
| US-P2-12 | Save products to a wishlist | Could | I am signed in | I choose Save on a product | it appears in my wishlist until I remove it |

## Services and operations
| Service | Container | Cloud service | Operations used |
|---|---|---|---|
| account-and-seller-service | Account and Seller Service | Cloud Run functions | createAccount, confirmEmailVerification, getAccount, deleteAccount |
| storefront-web | Storefront Web | Cloud Run and Cloud CDN | listCategories, listProducts, getProduct, createCart, createAccount, getCart, listOrders, createRequest, createRating, listRequests, getOrder, getPayment |
| discovery-service | Discovery Service | Cloud Run | listProducts, getProduct |
| reputation-service | Reputation Service | Cloud Run functions | getReputation, createRating |
| ordering-service | Ordering Service | Cloud Run | createCart, getCart, createCartItem, updateCartItem, deleteCartItem, createOrder, listOrders, getOrder |
| payment-service | Payment Service | Cloud Run functions and Secret Manager | getPayment, confirmPayment, createOrder |
| returns-and-disputes-service | Returns and Disputes Service | Cloud Run functions | createRequest, listRequests, getRequest |
| identity-service | Identity Service | Identity Platform | createAccount |
| inventory-service | Inventory Service | Cloud Run functions | none |
| api-entry | API Entry | API Gateway | none |
| event-bus | Event Bus | Pub/Sub | none |
| image-store | Image Store | Cloud Storage | none |
| marketplace-store | Marketplace Store | Firestore | none |
| notification-service | Notification Service | Cloud Run functions and Cloud Tasks | none |
| settlement-service | Settlement Service | Cloud Run functions | none |
| audit-and-insight-service | Audit and Insight Service | Cloud Run functions, Cloud Logging and Cloud Scheduler | none |
| catalogue-service | Catalogue Service | Cloud Run functions | none |

## Requirements
| Requirement | Statement | Target |
|---|---|---|
| FR-20 | US-P2-01 | Must |
| FR-21 | US-P2-02 | Must |
| FR-22 | US-P2-02 | Must |
| FR-23 | US-P2-03 | Should |
| FR-24 | US-P2-03 | Should |
| FR-25 | US-P2-04 | Must |
| FR-26 | US-P2-05 | Should |
| FR-27 | US-P2-06 | Must |
| FR-28 | US-P2-06 | Must |
| FR-29 | US-P2-06 | Must |
| FR-30 | US-P2-07 | Must |
| FR-31 | US-P2-07 | Must |
| FR-32 | US-P2-07 | Must |
| FR-33 | US-P2-08 | Must |
| FR-34 | US-P2-08 | Must |
| FR-35 | US-P2-08 | Must |
| FR-36 | US-P2-08 | Must |
| FR-37 | US-P2-09 | Must |
| FR-38 | US-P2-09 | Must |
| FR-39 | US-P2-10 | Should |
| FR-40 | US-P2-10 | Should |
| FR-41 | US-P2-11 | Should |
| FR-42 | US-P2-11 | Should |
| NFR-1 | The system shall display a category, search or product page after the request | within 2 seconds for 95% of requests at 500 concurrent users |
| NFR-2 | The system shall return search results after the customer submits a keyword | within 1 second for 95% of searches on a catalogue of 50000 listings |
| NFR-3 | The system shall confirm an order after the customer pays | within 5 seconds for 95% of orders |
| NFR-4 | The system shall be available for customers to browse and order | 99.5% per calendar month |
| NFR-5 | The product shall meet WCAG 2.2 Level AA on every graphical surface | 0 failures in contrast, keyboard and target-size checks |
| NFR-6 | The system shall encrypt all traffic between the browser and the system | TLS 1.2 or higher on 100% of connections |
| NFR-7 | The system shall store customer passwords only as salted hashes | 0 passwords stored in readable form |
| NFR-8 | The system shall keep card numbers out of its own storage by using the payment provider's hosted entry | 0 card numbers stored or logged |
| NFR-10 | The system shall prevent an order from exceeding the available stock | 0 oversold orders in a test of 100 simultaneous orders for the last unit |
| NFR-11 | The system shall recover data after a failure within the recovery limits | recovery point of 24 hours and recovery time of 4 hours |
| NFR-12 | The system shall delete a customer's personal data after a verified deletion request | within 30 days of the request |
| NFR-13 | The system shall support the current and previous major version of Chrome, Edge, Firefox and Safari | 8 browser versions with 0 blocking defects |
| NFR-14 | The system shall display every page without horizontal scrolling | widths from 360 px to 1920 px |
| NFR-15 | The system shall alert the on-call responder when the error rate of order creation exceeds the limit | within 5 minutes when more than 2% of order attempts fail |

## Cases that prove it
| Case |
|---|
| TC-03-169 |
| TC-03-170 |
| TC-03-171 |
| TC-03-172 |
| TC-03-38 |
| TC-03-39 |
| TC-03-42 |
| TC-03-43 |
| TC-03-44 |
| TC-03-47 |
| TC-03-48 |
| TC-03-50 |
| TC-03-53 |
| TC-03-55 |
| TC-03-56 |
| TC-03-58 |
| TC-03-61 |
| TC-03-63 |
| TC-03-65 |
| TC-03-66 |
| TC-03-67 |
| TC-03-68 |
| TC-03-70 |
| TC-03-82 |
| TC-03-90 |
| TC-03-92 |

## Notes
Reading hint: this flow describes the intended behaviour from the Product Manager's journeys and the QA Architect's cases. Nothing is deployed and no acceptance criterion is Verified (docs/qe/requirements-validation.md); the decisions D1 to D13 are Proposed, so read rules such as approval time, payout date and commission as defaults, not as decided.
