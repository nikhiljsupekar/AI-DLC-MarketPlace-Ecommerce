# Persona Design: P2 Customer

Discovery lineage: step 4 of 9 | Upstream: domain-model.md, architecture-choices.md, security-baseline.md, journeys, UX artifacts | Date: 2026-10-08

Cloud: GCP. Style: Serverless. Stories: US-P2-01, US-P2-02, US-P2-03, US-P2-04, US-P2-05, US-P2-06, US-P2-07, US-P2-08, US-P2-09, US-P2-10, US-P2-11, US-P2-12.

Assumptions and dependencies: all of the Product Manager's decisions D1 to D13 are Proposed, so the recommended options are used as defaults. D1 (niche or general) is kept flexible by holding categories and their extra listing fields as data (ADR-0004); D5 (hosted checkout of one provider) is kept flexible by confining the provider to the Payment Service (ADR-0004). The primary database Firestore is derived and not yet confirmed by the user (open decision OD-1, ADR-0003).

## Business architecture
| Capability | Value | Stories |
|---|---|---|
| Browse and search products | A customer finds products across many sellers in one place | US-P2-01, US-P2-02, US-P2-03 |
| Judge a product and a seller | A customer decides with photos, price, availability and reputation | US-P2-04, US-P2-05 |
| Order from several sellers in one visit | One cart, one checkout, one payment | US-P2-06, US-P2-08 |
| Keep an account | Orders and the cart are kept for the customer | US-P2-07 |
| Follow an order | The customer knows where the order is | US-P2-09 |
| Ask to cancel or return, and rate | The customer is not stuck with the wrong item and helps other buyers | US-P2-10, US-P2-11 |
| Save products for later (deferred) | The customer can come back to products found | US-P2-12 |

Bounded contexts served: BC-1 Accounts and Access, BC-4 Discovery, BC-5 Inventory, BC-6 Ordering, BC-7 Payment, BC-9 Returns and Disputes, BC-10 Reputation, BC-11 Notification.

## Process architecture
| Step | Actor | Action | Component | Story |
|---|---|---|---|---|
| 1 | Customer | Chooses a category or enters a keyword | Storefront Web | US-P2-01 |
| 2 | Discovery Service | Returns the matching products in a page of 24 | Discovery Service | US-P2-02 |
| 3 | Customer | Applies a price range and a sort order | Discovery Service | US-P2-03 |
| 4 | Customer | Opens a product and sees photos, price, availability and seller reputation | Discovery Service | US-P2-04 |
| 5 | Customer | Sees the seller's average rating and number of ratings on the product and seller page | Reputation Service | US-P2-05 |
| 6 | Customer | Adds a quantity within availability to the cart; sees it grouped by seller | Ordering Service | US-P2-06 |
| 7 | Customer | Registers, verifies the email address and signs in | Identity Service | US-P2-07 |
| 8 | Customer | Confirms the delivery address; Payment Service starts the hosted payment | Payment Service | US-P2-08 |
| 9 | Payment Service | Receives the signed confirmation once; Ordering Service creates the order and reduces stock | Ordering Service | US-P2-08 |
| 10 | Customer | Opens orders and sees the status and tracking reference | Ordering Service | US-P2-09 |
| 11 | Customer | Submits a cancellation or return request with a reason | Returns and Disputes Service | US-P2-10 |
| 12 | Customer | Rates a delivered order from 1 to 5 | Reputation Service | US-P2-11 |

## Infrastructure architecture
| Component | Cloud service | Purpose | Scaling | Failure mode | Observability |
|---|---|---|---|---|---|
| Storefront Web | Cloud Run and Cloud CDN | Serves the customer storefront screens built from the design system and caches product photos and static files at the edge | Scales per request and to zero when idle; sized for 500 concurrent users (D9) | Cold start adds delay to the first request; an unavailable instance shows the error state with a retry | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| API Entry | API Gateway | Is the one public entry for the storefront and the console: routes calls, checks tokens, applies rate limits and quotas | Managed by the provider; scales with requests | If unavailable every call fails and the screens show the error state; calls over the quota are refused with a retry-after hint | Request, error and refusal counts in Cloud Monitoring; access logs in Cloud Logging |
| Identity Service | Identity Platform | Registers accounts, verifies email addresses, signs people in, holds salted password hashes and requires a second factor for operators | Managed by the provider | If unavailable sign-in and registration fail while signed-in sessions carry on until their token expires | Sign-in and failure counts in Cloud Monitoring; audit logs in Cloud Audit Logs |
| Account and Seller Service | Cloud Run functions | Records seller applications and the operator's decisions, grants roles, and deletes personal data on request | Scales per request and to zero when idle | A function error fails the request; the caller can retry and no partial decision is kept | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Discovery Service | Cloud Run | Keeps read-only product documents up to date from listing events and answers browse, search, filter, sort and product-page requests on the server | Scales per request; sized for 500 concurrent users and a catalogue of 50000 listings | If the product documents lag, customers see slightly old data for seconds; if it fails the storefront shows the error state | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Inventory Service | Cloud Run functions | Holds stock levels and reservations and prevents selling more units than exist | Scales per request; contention is limited to one document per listing | A transaction conflict is retried; if retries run out the caller is told the item could not be reserved | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Ordering Service | Cloud Run | Holds the cart, creates orders from it, splits them into seller orders, records shipments and shows order status | Scales per request; sized so an order is confirmed within 5 seconds for 95% of orders (NFR-3) | If a step fails after reserving stock the reservation is released and the customer sees the error state with the cart intact | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Payment Service | Cloud Run functions and Secret Manager | Is the only part that knows the payment provider: starts a hosted payment, accepts the confirmation once and issues refunds | Scales per request and to zero when idle | If the provider is unavailable the customer is told payment cannot start and the cart stays; a lost confirmation is repaired by asking the provider for the outcome | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Returns and Disputes Service | Cloud Run functions | Handles requests to cancel or return, the seller's answer, disputes settled by the operator and, in future, support-agent cases | Scales per request and to zero when idle | A function error fails the request; a case keeps its last saved state and no refund is asked twice | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Reputation Service | Cloud Run functions | Stores ratings and derives each seller's and product's average rating and count | Scales per request and to zero when idle | A function error fails the request; the average is recomputed from stored ratings on the next rating | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Notification Service | Cloud Run functions and Cloud Tasks | Turns events into messages to sellers, customers and the operator and records the delivery outcome | Scales with the number of events; Cloud Tasks smooths bursts | If delivery fails it is retried with back-off for up to 5 minutes and then marked failed; the event it tells about is never blocked | Delivery time and failure counts in Cloud Monitoring; alert if the 95th percentile exceeds 5 minutes |
| Event Bus | Pub/Sub | Carries domain events between services so they stay decoupled | Managed by the provider; scales with message volume | Delivery is at least once; undeliverable messages go to a dead-letter topic and raise an alert | Backlog age and dead-letter counts in Cloud Monitoring |
| Marketplace Store | Firestore | Holds the documents of every context, each owned by one service | Serverless; scales with operations | Contention on one document is retried; unavailable store fails writes and the services return a failure | Read, write and latency metrics in Cloud Monitoring |
| Image Store | Cloud Storage | Holds product photos uploaded by sellers, served through the edge cache | Serverless; scales with storage and requests | Unavailable store shows a placeholder image; uploads fail with a retry message | Request and error metrics in Cloud Monitoring |

### Environments
| Environment | Purpose | Data |
|---|---|---|
| development | Build and try changes by each developer | Synthetic data only |
| stage | Run load, security, restore and alarm tests before release (NFR-1 to NFR-3, NFR-11, NFR-15) | Synthetic data only, volume of 50000 listings |
| production | Serve real users | Real data, encrypted at rest |

## Data architecture
| Entity | Context | Store | Access pattern | Retention | Classification | Backup |
|---|---|---|---|---|---|---|
| Account | BC-1 | Identity Platform and Firestore | Read by account id at sign-in; written at registration, verification and role grant | Until a verified deletion request, then removed within 30 days (NFR-12) | Personal | Firestore scheduled backups and point-in-time recovery; identity records can be exported |
| Product document | BC-4 | Firestore | Read by category, keyword tokens, price, rating and sort key in pages of 24; written from listing events | Rebuilt from listing documents; deleted when the listing is unpublished or removed | Public | Not backed up separately; can be rebuilt from listings |
| Stock level | BC-5 | Firestore | Read and changed by listing id inside a transaction | Kept with the listing | Internal | Firestore scheduled backups and point-in-time recovery |
| Cart | BC-6 | Firestore | Read and written by customer id | Kept 90 days after the last change (assumption) | Personal | Firestore scheduled backups |
| Order | BC-6 | Firestore | Read by order number, customer and seller; written once at creation, status changed afterwards | Kept while the account exists plus 12 months (assumption pending legal review D6) | Personal (delivery address encrypted with SC-5) | Firestore scheduled backups and point-in-time recovery (RPO 24 hours, NFR-11) |
| Payment record | BC-7 | Firestore | Written once per order reference; read by order; holds only the provider's reference and outcome, never card data (NFR-8) | Kept with the order | Financial reference, no card data | Firestore scheduled backups and point-in-time recovery |
| Case | BC-9 | Firestore | Read by order, seller, status and age; written by customer, seller and operator | Kept with the order | Personal | Firestore scheduled backups and point-in-time recovery |
| Rating | BC-10 | Firestore | Written once per delivered order; read by seller and product to compute averages | Kept while the product or seller exists | Personal (author) and public (score) | Firestore scheduled backups and point-in-time recovery |
| Notification | BC-11 | Firestore | Written once per event and recipient; read by recipient for troubleshooting | 90 days (assumption) | Personal | Not backed up; can be rebuilt from events |
| Wishlist | BC-4 | Firestore | Read and written by customer id (deferred story US-P2-12, no screen) | Until the customer removes the item | Personal | Firestore scheduled backups |
| Photo file | BC-3 | Cloud Storage | Written once through a signed upload link; read through the edge cache by photo id | Kept with the listing; deleted 30 days after the listing is deleted | Public once the listing is published | Object versioning; recoverable within the 4-hour recovery time (NFR-11) |

Test data: synthetic accounts, listings, orders and stock created by a seed routine in the development and stage environments (50000 listings in stage); never copied from production.

## C4 model

### Level 1: System context
```mermaid
C4Context
  title Customer context
  Person(p, "Customer", "Browses, searches, orders and pays for products from many sellers")
  System(sys, "E-commerce Marketplace", "Two-sided marketplace of approved sellers and customers, run by an operator")
  System_Ext(prov, "Payment provider hosted page", "Takes card details so the marketplace never holds them")
  Rel(p, sys, "Uses")
  Rel(sys, prov, "Starts a hosted payment and receives the confirmation")
```

### Level 2: Containers
```mermaid
C4Container
  title E-commerce Marketplace containers on GCP, serverless: Customer
  Person(p, "Customer", "Browses, searches, orders and pays for products from many sellers")
  Container(sfw, "Storefront Web", "Cloud Run and Cloud CDN", "Serves the storefront screens SCR-01 to SCR-09")
  Container(gw, "API Entry", "API Gateway", "Single public entry that checks and routes every call")
  Container(idp, "Identity Service", "Identity Platform", "Registers, signs in and verifies accounts")
  Container(acc, "Account and Seller Service", "Cloud Run functions", "Holds accounts' roles, seller applications and decisions")
  Container(dis, "Discovery Service", "Cloud Run", "Serves browse, search, filter, sort and product pages from read-only product documents")
  Container(inv, "Inventory Service", "Cloud Run functions", "Keeps the truth about units that can be sold")
  Container(ord, "Ordering Service", "Cloud Run", "Holds carts, orders, seller orders, shipments and order status")
  Container(pay, "Payment Service", "Cloud Run functions and Secret Manager", "Takes each payment once through the provider's hosted page")
  Container(ret, "Returns and Disputes Service", "Cloud Run functions", "Handles cancellation and return requests and disputes")
  Container(rep, "Reputation Service", "Cloud Run functions", "Stores ratings and derives seller and product reputation")
  Container(not, "Notification Service", "Cloud Run functions and Cloud Tasks", "Tells people about events within 5 minutes")
  ContainerQueue(bus, "Event Bus", "Pub/Sub", "Carries domain events between services")
  ContainerDb(db, "Marketplace Store", "Firestore", "Holds accounts, listings, orders and all other documents")
  ContainerDb(img, "Image Store", "Cloud Storage", "Holds product photos")
  System_Ext(prov, "Payment provider hosted page", "External: card entry and confirmation")
  Rel(p, sfw, "Uses")
  Rel(sfw, gw, "Calls with the session token")
  Rel(gw, idp, "Verifies the token")
  Rel(gw, acc, "Routes account and seller calls")
  Rel(gw, dis, "Routes browse and search calls")
  Rel(gw, ord, "Routes cart and order calls")
  Rel(gw, ret, "Routes request and dispute calls")
  Rel(gw, rep, "Routes rating calls")
  Rel(sfw, idp, "Signs in and registers")
  Rel(ord, inv, "Reserves and sells stock")
  Rel(ord, pay, "Starts a payment")
  Rel(ret, pay, "Asks for a refund")
  Rel(ret, ord, "Reads order status")
  Rel(rep, ord, "Checks the order is delivered")
  Rel(acc, bus, "Publishes application events")
  Rel(ord, bus, "Publishes order events")
  Rel(pay, bus, "Publishes payment events")
  Rel(ret, bus, "Publishes case events")
  Rel(rep, bus, "Publishes rating events")
  Rel(bus, dis, "Delivers listing, stock and rating events")
  Rel(bus, not, "Delivers events to notify")
  Rel(acc, db, "Reads and writes")
  Rel(dis, db, "Reads and writes")
  Rel(inv, db, "Reads and writes")
  Rel(ord, db, "Reads and writes")
  Rel(pay, db, "Reads and writes")
  Rel(ret, db, "Reads and writes")
  Rel(rep, db, "Reads and writes")
  Rel(not, db, "Reads and writes")
  Rel(sfw, img, "Loads photos through the edge cache")
  Rel(pay, prov, "Starts a hosted payment and receives the signed confirmation")
  Rel(p, prov, "Enters card details on the hosted page")
```

### Level 3: Components
```mermaid
C4Component
  title Ordering Service components
  Container_Boundary(ordb, "Ordering Service") {
    Component(cart, "Cart keeper", "Function", "Keeps the signed-in customer's cart grouped by seller within availability")
    Component(start, "Checkout starter", "Function", "Snapshots prices, reads the commission rate, reserves stock and asks for a payment")
    Component(outcome, "Payment outcome handler", "Function", "Creates the order once when payment is confirmed, or releases the reservations")
    Component(split, "Order splitter", "Function", "Splits an order into one seller order per seller")
    Component(status, "Status keeper", "Function", "Moves orders through paid, shipped, delivered and cancelled")
  }
  Rel(cart, start, "Cart confirmed")
  Rel(start, outcome, "Payment result")
  Rel(outcome, split, "Order created")
  Rel(split, status, "Seller orders ready")
```

### Level 4: Code (algorithms)
#### Algorithm: Storefront Web
Inputs: the address requested, the customer's session token if signed in, and what the customer types or chooses.
Outputs: the screens of the design system with their loading, empty, error and default states.
1. Resolve the address to a storefront screen (SCR-01 to SCR-09); if the screen needs a signed-in customer and there is no valid session, send the customer to sign in and bring them back after.
2. Ask the API Entry for the data the screen needs, passing the session token; show the loading state while waiting.
3. Render the data with the components and tokens of the design system, in the light theme by default, with prices from one currency setting (D4) and category names taken from data (D1).
4. At checkout, show the order summary and send the customer to the payment provider's hosted page; on return, read the order status from the Ordering Service, never trust the return address alone, and show the confirmation with the order number.
5. Show the empty state when the data set is empty and the error state when a request fails.
Failure handling: On a failed request show the error state with what happened and a retry control, and keep what the customer typed.

#### Algorithm: API Entry
Inputs: a call with a path, a token and a body.
Outputs: the response of the service the call was routed to, or a refusal.
1. Accept the call only over an encrypted connection of TLS 1.2 or higher.
2. Apply the rate limit and quota of the caller; refuse the call with a retry-after hint when exceeded.
3. Ask the Identity Service to verify the token and read the role from its signed claims; calls to public screens data skip this step.
4. Refuse the call if the route needs a role the caller does not hold.
5. Route the call to the service that owns the route and return its response.
Failure handling: On an unknown route return not found; on an invalid token return not signed in; on a service failure return a failure the screen can show, never internal detail.

#### Algorithm: Identity Service
Inputs: a registration, a sign-in, an email verification or a token to check.
Outputs: a verified account, a token with role claims, or a verdict on a token.
1. For a registration, create the account with the email address and a salted hash of the password, and send a verification message; refuse a second account for the same email address.
2. Refuse sign-in until the email address is verified.
3. For a sign-in, check the credentials; for an operator also check the second factor; issue a token with an expiry time and signed role claims.
4. For a token check, verify the signature and expiry and return the claims.
Failure handling: If the managed service is unavailable return a rejection that tells the person to retry later; never fall back to unverified access.

#### Algorithm: Account and Seller Service
Inputs: a seller application, an operator decision with a reason, or a deletion request.
Outputs: an application with its status, a role grant, or a deletion record.
1. For an application, check name, contact details, payout details and acceptance of the terms; store the application as pending with the payout details encrypted, and return the expected approval time.
2. For a decision, check the caller is an operator and the reason has at least 10 characters; move the application from pending to approved or rejected only once.
3. On approval grant the seller role to the account; publish an application-decided event carrying the decision and reason.
4. For a verified deletion request, remove or anonymise the person's personal data within 30 days and keep an audit record that it was done.
Failure handling: On a store error roll back the change and return a failure; a decision is never half applied.

#### Algorithm: Discovery Service
Inputs: a listing event, or a request with a category or keyword, filters, sort order and page.
Outputs: an updated product document, or a page of 24 products with the total count, or one product page.
1. On a listing event create, change or delete the product document, adding normalised tokens of the title and description; copy availability and rating figures from their events.
2. For a category request, select the published products of the category, newest first, and return the requested page of 24 products, each with image, title, price and seller name, with the total.
3. For a keyword request, normalise the keyword into tokens, match them against the product tokens, then apply price range, category and rating filters and the chosen sort, all on the server.
4. For a product page, return all photos, description, price, availability, the seller's name and the seller's rating.
5. When nothing matches, return an empty result with suggestions to broaden the search.
Failure handling: If the query exceeds its time limit return a failure the screen can show, never a partial page; a missed event is repaired by a rebuild from the listing documents.

#### Algorithm: Inventory Service
Inputs: a stock change from a seller, or a reserve, release or sell request for an order.
Outputs: the new stock level and availability, or a refusal naming the maximum available.
1. For a stock change, check the value is not negative, store it as the new stock and publish a stock-changed event so that Discovery shows the new availability at once.
2. For a reserve request, in one transaction read the stock level, check stock minus reserved units covers the quantity, and add the reservation; otherwise refuse with the maximum available.
3. For a release request (payment failed or expired) remove the reservation in one transaction.
4. For a sell request (payment confirmed) turn the reservation into a sale and reduce the stock; publish a stock-changed event.
Failure handling: On a transaction conflict retry up to 3 times with a short back-off, then refuse; never accept a reservation that is not stored.

#### Algorithm: Ordering Service
Inputs: a cart change, a checkout confirmation with a delivery address, a payment outcome, a shipment from a seller or a delivery event.
Outputs: the cart, an order with its number and status, or the seller orders of a seller.
1. For a cart change, check the quantity against availability from the Inventory Service and keep lines grouped by seller with quantity, price and total; the cart belongs to the signed-in customer and survives sign-in.
2. At checkout, take a snapshot of prices, titles and sellers, read the current commission rate from the Settlement Service, reserve the stock of every line, and ask the Payment Service to start a payment for the total.
3. When the payment is confirmed, create the order with a unique number, split it into one seller order per seller carrying the items, quantities, prices and delivery address, mark it paid, turn reservations into sales, and publish an order-placed event; a repeated confirmation changes nothing.
4. When a seller enters a carrier and tracking reference on a paid seller order, set it to shipped and publish an order-shipped event; later events set delivered or cancelled.
5. Return carts, orders and seller orders only to their owner or the seller concerned, with the status and, once shipped, the tracking reference.
Failure handling: If payment fails or expires release the reservations and keep the cart; if the order cannot be saved after payment, mark the payment for repair and alert (NFR-15) rather than lose it.

#### Algorithm: Payment Service
Inputs: a request to start a payment for an order total, a signed confirmation from the provider, or a refund request.
Outputs: an address of the provider's hosted page, a recorded payment outcome, or a refund outcome.
1. To start a payment, ask the provider for a hosted payment session for the total and the order reference, store only the provider's reference and return the address of the hosted page.
2. On a confirmation, verify its signature with the secret held in Secret Manager; reject it if the signature is wrong.
3. Record the outcome once per order reference; a repeated confirmation returns the earlier result and creates no second payment.
4. For a refund, check the amount does not exceed the amount paid less earlier refunds, ask the provider to refund, and record the outcome.
5. Publish a payment-confirmed, payment-failed or refund-issued event; never store or log card data.
Failure handling: If the provider does not answer within the time limit mark the outcome unknown, ask the provider for the status later, and never take a second payment meanwhile.

#### Algorithm: Returns and Disputes Service
Inputs: a request with a reason, a seller's answer with a reason, an operator's dispute decision with a reason, or (future) an agent's reply or escalation.
Outputs: a case with its status and decision, or a refund request to the Payment Service.
1. For a request, ask the Ordering Service for the order status and delivery date and accept the request only if the order is not delivered or is within the return period (14 days, D7); send it to the seller and show the customer its status.
2. For the seller's answer, require a reason; record accept or decline once and close or keep the case.
3. For an operator's dispute decision, check the caller is an operator and the reason has at least 10 characters; record refund or rejection once.
4. When a refund is decided, or a seller accepts a cancellation or return request, ask the Payment Service for the refund and record its outcome; publish case events for notification and audit.
5. For a dispute, return the order history (order, payment, shipment and case events) for the operator to review before deciding.
6. (Future) For a support agent, list open cases oldest first with age, type and parties.
7. (Future) For an agent's reply, record it and notify both parties; refund up to the agent's limit through the Payment Service, block a refund above the limit and escalate it to the operator.
Failure handling: If the refund fails, keep the decision and mark the refund as pending repair; never reopen a closed case.

#### Algorithm: Reputation Service
Inputs: a rating of 1 to 5 with an optional comment for a delivered order.
Outputs: a stored rating and an updated average rating and count.
1. Ask the Ordering Service whether the order is delivered and belongs to the caller; refuse otherwise.
2. Refuse a second rating for the same order and a score that is not a whole number from 1 to 5.
3. Store the rating, update the seller's and product's average and count, and publish a rating-submitted event for Discovery.
Failure handling: If the update of the average fails, keep the rating and recompute the average from stored ratings.

#### Algorithm: Notification Service
Inputs: an event such as order paid, order shipped, application decided, listing removed or dispute decided.
Outputs: a message to the right recipient and a recorded delivery outcome.
1. Pick the recipients of the event (for example the seller whose product was paid for, the customer whose order was shipped, or both parties of a decided dispute) from the event itself.
2. Create one notification per event and recipient, so a repeated event sends nothing twice.
3. Build the message from a template with the reason or reference carried in the event, and hand it to the delivery channel through Cloud Tasks.
4. Record delivered or failed; retry failures with back-off until 5 minutes have passed.
Failure handling: On repeated failure mark the notification failed and raise an alert; screens never depend on notifications.

## Non-functional requirements
| ID | Attribute | Requirement | Target | Verification | Source |
|---|---|---|---|---|---|
| P2-NFR-1 | Performance efficiency | The system shall display a category, search or product page after the request | within 2 seconds for 95% of requests at 500 concurrent users | Load test in the stage environment | PRD NFR-1 |
| P2-NFR-2 | Performance efficiency | The system shall return search results after the customer submits a keyword | within 1 second for 95% of searches on a catalogue of 50000 listings | Load test in the stage environment | PRD NFR-2 |
| P2-NFR-3 | Performance efficiency | The system shall confirm an order after the customer pays | within 5 seconds for 95% of orders | Load test in the stage environment | PRD NFR-3 |
| P2-NFR-4 | Reliability | The system shall be available for customers to browse and order | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 |
| P2-NFR-5 | Reliability | The system shall recover order and payment data after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 |
| P2-NFR-6 | Reliability | The system shall alert the on-call responder when order creation fails | within 5 minutes when more than 2% of order attempts fail | Alarm drill in the stage environment | PRD NFR-15 |
| P2-NFR-7 | Security | The system shall keep card numbers out of its own storage by using the payment provider's hosted entry | 0 card numbers stored or logged | Data inspection and log scan | PRD NFR-8 |
| P2-NFR-8 | Security | The system shall store customer passwords only as salted hashes | 0 passwords stored in readable form | Code review and data inspection | PRD NFR-7 |
| P2-NFR-9 | Security | The system shall encrypt every connection between the browser and the system | TLS 1.2 or higher on 100% of connections | Security scan of the stage environment | PRD NFR-6 |
| P2-NFR-10 | Security | The system shall prevent an order from exceeding the available stock | 0 oversold orders in a test of 100 simultaneous orders for the last unit | Concurrency test in the stage environment | PRD NFR-10 |
| P2-NFR-11 | Security | The system shall take a payment exactly once however often the confirmation is repeated | 0 duplicate payments in a test of 100 repeated confirmations | Replay test in the stage environment | FR-34; SC-18 |
| P2-NFR-12 | Security | The system shall delete a customer's personal data after a verified request | within 30 days of the request | Deletion test and audit record | PRD NFR-12 |
| P2-NFR-13 | Usability | The storefront shall meet WCAG 2.2 Level AA | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | PRD NFR-5 |
| P2-NFR-14 | Portability | The storefront shall display every page without horizontal scrolling in the supported browsers | widths from 360 px to 1920 px and 8 browser versions with 0 blocking defects | Responsive and cross-browser test run | PRD NFR-13, NFR-14 |
| P2-NFR-15 | Performance efficiency | The system shall deliver order notifications after the event | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | PRD NFR-17 |

## Security controls for this persona
- SC-2 for sign-in with a verified email address and salted password hashes; SC-3 so customers never reach seller or operator functions.
- SC-4, SC-5, SC-6 for data protection: stored data and delivery addresses are encrypted and every connection is TLS 1.2 or higher.
- SC-7 so card entry happens only on the provider's hosted page and no card number is stored or logged (NFR-8); SC-18 so a forged or repeated payment confirmation is rejected.
- SC-8 for deletion of a customer's personal data within 30 days.
- SC-9, SC-10 for the single public entry and rate limits against password guessing and listing scraping.
- SC-11, SC-13 for the platform audit history and the alert on failing order attempts; SC-14 for recovery of orders and payments.
- SC-15 for the provider's signing secret; SC-16 for dependency scans; SC-17 for validating every input; SC-19 for the stock transaction that stops overselling.

## Sequence diagrams
- Browse, search and pay for an order (rank 1): see [seq-01-customer-browse-and-pay.md](../sequences/seq-01-customer-browse-and-pay.md).

## Traceability
| Item | Component | Screens | Notes |
|---|---|---|---|
| US-P2-01 | Storefront Web, API Entry, Discovery Service, Marketplace Store, Image Store | SCR-01 | Category page with empty, loading and error states |
| US-P2-02 | Storefront Web, API Entry, Discovery Service, Marketplace Store | SCR-02 | Keyword search on the server; empty result gives suggestions |
| US-P2-03 | Storefront Web, API Entry, Discovery Service, Marketplace Store | SCR-02 | Price, category and rating filters and sort on the server |
| US-P2-04 | Storefront Web, API Entry, Discovery Service, Inventory Service, Image Store, Marketplace Store | SCR-03 | Product page with photos, availability and seller |
| US-P2-05 | Storefront Web, API Entry, Discovery Service, Reputation Service, Marketplace Store | SCR-03 | Seller average rating and count on the product page |
| US-P2-06 | Storefront Web, API Entry, Ordering Service, Inventory Service, Marketplace Store | SCR-04 | Cart grouped by seller; maximum available quantity shown when exceeded |
| US-P2-07 | Storefront Web, API Entry, Identity Service, Account and Seller Service, Ordering Service, Marketplace Store | SCR-05 | Register, verify email, sign in; cart is kept |
| US-P2-08 | Storefront Web, API Entry, Ordering Service, Inventory Service, Payment Service, Event Bus, Marketplace Store | SCR-06 | One-page checkout framing the provider's hosted payment (D5 Proposed) |
| US-P2-09 | Storefront Web, API Entry, Ordering Service, Marketplace Store | SCR-07 | Order list with status and tracking reference |
| US-P2-10 | Storefront Web, API Entry, Returns and Disputes Service, Ordering Service, Notification Service, Marketplace Store | SCR-08 | Request form and status |
| US-P2-11 | Storefront Web, API Entry, Reputation Service, Ordering Service, Event Bus, Marketplace Store | SCR-09 | Rating form, one per delivered order |
| US-P2-12 | Discovery Service, Marketplace Store | none | Deferred Could story, no screen and no written requirement (PRD gap G7); the Wishlist would be held by the Discovery Service |
| FR-20 | Storefront Web, API Entry, Discovery Service, Marketplace Store, Image Store | SCR-01 | Requirement of US-P2-01 |
| FR-21 | Storefront Web, API Entry, Discovery Service, Marketplace Store | SCR-02 | Requirement of US-P2-02 |
| FR-22 | Storefront Web, API Entry, Discovery Service, Marketplace Store | SCR-02 | Requirement of US-P2-02 |
| FR-23 | Storefront Web, API Entry, Discovery Service, Marketplace Store | SCR-02 | Requirement of US-P2-03 |
| FR-24 | Storefront Web, API Entry, Discovery Service, Marketplace Store | SCR-02 | Requirement of US-P2-03 |
| FR-25 | Storefront Web, API Entry, Discovery Service, Inventory Service, Image Store, Marketplace Store | SCR-03 | Requirement of US-P2-04 |
| FR-26 | Storefront Web, API Entry, Discovery Service, Reputation Service, Marketplace Store | SCR-03 | Requirement of US-P2-05 |
| FR-27 | Storefront Web, API Entry, Ordering Service, Inventory Service, Marketplace Store | SCR-04 | Requirement of US-P2-06 |
| FR-28 | Storefront Web, API Entry, Ordering Service, Inventory Service, Marketplace Store | SCR-04 | Requirement of US-P2-06 |
| FR-29 | Storefront Web, API Entry, Ordering Service, Inventory Service, Marketplace Store | SCR-04 | Requirement of US-P2-06 |
| FR-30 | Storefront Web, API Entry, Identity Service, Account and Seller Service, Ordering Service, Marketplace Store | SCR-05 | Requirement of US-P2-07 |
| FR-31 | Storefront Web, API Entry, Identity Service, Account and Seller Service, Ordering Service, Marketplace Store | SCR-05 | Requirement of US-P2-07 |
| FR-32 | Storefront Web, API Entry, Identity Service, Account and Seller Service, Ordering Service, Marketplace Store | SCR-05 | Requirement of US-P2-07 |
| FR-33 | Storefront Web, API Entry, Ordering Service, Inventory Service, Payment Service, Event Bus, Marketplace Store | SCR-06 | Requirement of US-P2-08 |
| FR-34 | Storefront Web, API Entry, Ordering Service, Inventory Service, Payment Service, Event Bus, Marketplace Store | SCR-06 | Requirement of US-P2-08 |
| FR-35 | Storefront Web, API Entry, Ordering Service, Inventory Service, Payment Service, Event Bus, Marketplace Store | SCR-06 | Requirement of US-P2-08 |
| FR-36 | Storefront Web, API Entry, Ordering Service, Inventory Service, Payment Service, Event Bus, Marketplace Store | SCR-06 | Requirement of US-P2-08 |
| FR-37 | Storefront Web, API Entry, Ordering Service, Marketplace Store | SCR-07 | Requirement of US-P2-09 |
| FR-38 | Storefront Web, API Entry, Ordering Service, Marketplace Store | SCR-07 | Requirement of US-P2-09 |
| FR-39 | Storefront Web, API Entry, Returns and Disputes Service, Ordering Service, Notification Service, Marketplace Store | SCR-08 | Requirement of US-P2-10 |
| FR-40 | Storefront Web, API Entry, Returns and Disputes Service, Ordering Service, Notification Service, Marketplace Store | SCR-08 | Requirement of US-P2-10 |
| FR-41 | Storefront Web, API Entry, Reputation Service, Ordering Service, Event Bus, Marketplace Store | SCR-09 | Requirement of US-P2-11 |
| FR-42 | Storefront Web, API Entry, Reputation Service, Ordering Service, Event Bus, Marketplace Store | SCR-09 | Requirement of US-P2-11 |
| FR-57 | Discovery Service, Marketplace Store | none | Requirement of US-P2-12 |
