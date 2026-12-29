# Persona Design: P1 Seller

Discovery lineage: step 4 of 9 | Upstream: domain-model.md, architecture-choices.md, security-baseline.md, journeys, UX artifacts | Date: 2026-10-08

Cloud: GCP. Style: Serverless. Stories: US-P1-01, US-P1-02, US-P1-03, US-P1-04, US-P1-05, US-P1-06, US-P1-07, US-P1-08, US-P1-09, US-P1-10, US-P1-11, US-P1-12.

Assumptions and dependencies: all of the Product Manager's decisions D1 to D13 are Proposed, so the recommended options are used as defaults. D1 (niche or general) is kept flexible by holding categories and their extra listing fields as data (ADR-0004); D5 (hosted checkout of one provider) is kept flexible by confining the provider to the Payment Service (ADR-0004). The primary database Firestore is derived and not yet confirmed by the user (open decision OD-1, ADR-0003).

## Business architecture
| Capability | Value | Stories |
|---|---|---|
| Apply to sell and be told the decision | A seller reaches buyers only after a visible, fair approval | US-P1-01 |
| Create, photograph, price, publish and unpublish listings | A product is in front of customers within one working session | US-P1-02, US-P1-03, US-P1-04, US-P1-10 |
| Keep price and stock current | Customers never order what the seller cannot supply | US-P1-05 |
| Fulfil orders | The seller knows what to ship and the customer knows it is on its way | US-P1-06, US-P1-07 |
| Settle cancellation and return requests | Problems are settled fairly and refunds follow decisions | US-P1-08 |
| Know fees and earnings | No surprise fees; the seller sees what is owed and when | US-P1-09, US-P1-11 |
| See how listings perform (deferred) | The seller can improve what does not sell | US-P1-12 |

Bounded contexts served: BC-1 Accounts and Access, BC-2 Seller Admission, BC-3 Catalogue, BC-5 Inventory, BC-6 Ordering (seller orders), BC-7 Payment (refund), BC-8 Settlement and Commission, BC-9 Returns and Disputes, BC-11 Notification, BC-12 Audit and Trade Insight (deferred listing performance).

## Process architecture
| Step | Actor | Action | Component | Story |
|---|---|---|---|---|
| 1 | Seller | Registers an account and submits the seller application | Console Web | US-P1-01 |
| 2 | Account and Seller Service | Stores the application as pending and returns the expected approval time | Account and Seller Service | US-P1-01 |
| 3 | Seller | Fills the listing details and saves a draft; sees missing fields | Catalogue Service | US-P1-02 |
| 4 | Seller | Uploads up to 8 photos through signed upload links | Image Store | US-P1-03 |
| 5 | Seller | Sees the commission and net amount for the price | Settlement Service | US-P1-11 |
| 6 | Seller | Publishes the listing, later unpublishes it | Catalogue Service | US-P1-04 |
| 7 | Discovery Service | Adds the product document when the listing is published and deletes it when the listing is unpublished, so it appears in or leaves browse and search | Discovery Service | US-P1-04 |
| 8 | Seller | Changes price or stock and saves | Inventory Service | US-P1-05 |
| 9 | Notification Service | Tells the seller a customer's payment is confirmed | Notification Service | US-P1-06 |
| 10 | Seller | Reviews the seller order with items and delivery address | Ordering Service | US-P1-06 |
| 11 | Seller | Enters carrier and tracking reference to mark shipped | Ordering Service | US-P1-07 |
| 12 | Seller | Accepts or declines a cancellation or return request with a reason | Returns and Disputes Service | US-P1-08 |
| 13 | Seller | Opens the payout statement for a period | Settlement Service | US-P1-09 |

## Infrastructure architecture
| Component | Cloud service | Purpose | Scaling | Failure mode | Observability |
|---|---|---|---|---|---|
| Console Web | Cloud Run | Serves the one console with role-based navigation for sellers and the operator, built from the design system | Scales per request and to zero when idle; the console has far fewer users than the storefront | Cold start adds delay; an unavailable instance shows the error state with a retry | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| API Entry | API Gateway | Is the one public entry for the storefront and the console: routes calls, checks tokens, applies rate limits and quotas | Managed by the provider; scales with requests | If unavailable every call fails and the screens show the error state; calls over the quota are refused with a retry-after hint | Request, error and refusal counts in Cloud Monitoring; access logs in Cloud Logging |
| Identity Service | Identity Platform | Registers accounts, verifies email addresses, signs people in, holds salted password hashes and requires a second factor for operators | Managed by the provider | If unavailable sign-in and registration fail while signed-in sessions carry on until their token expires | Sign-in and failure counts in Cloud Monitoring; audit logs in Cloud Audit Logs |
| Account and Seller Service | Cloud Run functions | Records seller applications and the operator's decisions, grants roles, and deletes personal data on request | Scales per request and to zero when idle | A function error fails the request; the caller can retry and no partial decision is kept | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Catalogue Service | Cloud Run functions | Lets approved sellers draft, photograph, price, publish and unpublish listings and lets the operator manage categories and remove listings | Scales per request and to zero when idle | A function error fails the request; the listing keeps its last saved state | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Inventory Service | Cloud Run functions | Holds stock levels and reservations and prevents selling more units than exist | Scales per request; contention is limited to one document per listing | A transaction conflict is retried; if retries run out the caller is told the item could not be reserved | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Discovery Service | Cloud Run | Keeps read-only product documents up to date from listing events and answers browse, search, filter, sort and product-page requests on the server | Scales per request; sized for 500 concurrent users and a catalogue of 50000 listings | If the product documents lag, customers see slightly old data for seconds; if it fails the storefront shows the error state | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Ordering Service | Cloud Run | Holds the cart, creates orders from it, splits them into seller orders, records shipments and shows order status | Scales per request; sized so an order is confirmed within 5 seconds for 95% of orders (NFR-3) | If a step fails after reserving stock the reservation is released and the customer sees the error state with the cart intact | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Payment Service | Cloud Run functions and Secret Manager | Is the only part that knows the payment provider: starts a hosted payment, accepts the confirmation once and issues refunds | Scales per request and to zero when idle | If the provider is unavailable the customer is told payment cannot start and the cart stays; a lost confirmation is repaired by asking the provider for the outcome | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Settlement Service | Cloud Run functions | Owns the commission rule, shows the fee preview and records what each seller is owed | Scales per request and to zero when idle | A function error fails the request; entries are written once so a retry does not duplicate them | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Returns and Disputes Service | Cloud Run functions | Handles requests to cancel or return, the seller's answer, disputes settled by the operator and, in future, support-agent cases | Scales per request and to zero when idle | A function error fails the request; a case keeps its last saved state and no refund is asked twice | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Notification Service | Cloud Run functions and Cloud Tasks | Turns events into messages to sellers, customers and the operator and records the delivery outcome | Scales with the number of events; Cloud Tasks smooths bursts | If delivery fails it is retried with back-off for up to 5 minutes and then marked failed; the event it tells about is never blocked | Delivery time and failure counts in Cloud Monitoring; alert if the 95th percentile exceeds 5 minutes |
| Event Bus | Pub/Sub | Carries domain events between services so they stay decoupled | Managed by the provider; scales with message volume | Delivery is at least once; undeliverable messages go to a dead-letter topic and raise an alert | Backlog age and dead-letter counts in Cloud Monitoring |
| Marketplace Store | Firestore | Holds the documents of every context, each owned by one service | Serverless; scales with operations | Contention on one document is retried; unavailable store fails writes and the services return a failure | Read, write and latency metrics in Cloud Monitoring |
| Image Store | Cloud Storage | Holds product photos uploaded by sellers, served through the edge cache | Serverless; scales with storage and requests | Unavailable store shows a placeholder image; uploads fail with a retry message | Request and error metrics in Cloud Monitoring |
| Audit and Insight Service | Cloud Run functions, Cloud Logging and Cloud Scheduler | Keeps the unchangeable record of operator decisions for 12 months and computes trade figures and listing performance | Scales with the number of events; a scheduled run refreshes figures | If an audit entry cannot be written the operator action is refused rather than done unrecorded | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |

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
| Seller application | BC-2 | Firestore | Written once by the applicant; read by the operator in a list of pending applications; status changed once by the operator | Kept while the seller account exists plus 12 months (assumption pending legal review D6) | Personal and financial (payout details encrypted with SC-5) | Firestore scheduled backups and point-in-time recovery |
| Listing | BC-3 | Firestore | Read and written by listing id and seller; read as a list by seller and status | Until the seller deletes it; removed listings kept 12 months for audit | Public once published | Firestore scheduled backups and point-in-time recovery |
| Category | BC-3 | Firestore | Read as a short list by every page; written by the operator | Kept while in use | Public | Firestore scheduled backups and point-in-time recovery |
| Product document | BC-4 | Firestore | Read by category, keyword tokens, price, rating and sort key in pages of 24; written from listing events | Rebuilt from listing documents; deleted when the listing is unpublished or removed | Public | Not backed up separately; can be rebuilt from listings |
| Photo file | BC-3 | Cloud Storage | Written once through a signed upload link; read through the edge cache by photo id | Kept with the listing; deleted 30 days after the listing is deleted | Public once the listing is published | Object versioning; recoverable within the 4-hour recovery time (NFR-11) |
| Stock level | BC-5 | Firestore | Read and changed by listing id inside a transaction | Kept with the listing | Internal | Firestore scheduled backups and point-in-time recovery |
| Seller order | BC-6 | Firestore | Read by seller and status in pages; status and shipment written by the seller | Kept with the order | Personal (delivery address encrypted with SC-5) | Firestore scheduled backups and point-in-time recovery (RPO 24 hours, NFR-11) |
| Payment record | BC-7 | Firestore | Written once per order reference; read by order; holds only the provider's reference and outcome, never card data (NFR-8) | Kept with the order | Financial reference, no card data | Firestore scheduled backups and point-in-time recovery |
| Commission schedule | BC-8 | Firestore | Current rate read at each checkout and fee preview; changes written by the operator with a reason | Every version kept | Internal | Firestore scheduled backups and point-in-time recovery |
| Settlement entry | BC-8 | Firestore | Written once per order; read by seller and period in pages | Kept while the seller account exists plus 12 months (assumption pending legal review D6) | Financial | Firestore scheduled backups and point-in-time recovery |
| Case | BC-9 | Firestore | Read by order, seller, status and age; written by customer, seller and operator | Kept with the order | Personal | Firestore scheduled backups and point-in-time recovery |
| Notification | BC-11 | Firestore | Written once per event and recipient; read by recipient for troubleshooting | 90 days (assumption) | Personal | Not backed up; can be rebuilt from events |

Test data: synthetic accounts, listings, orders and stock created by a seed routine in the development and stage environments (50000 listings in stage); never copied from production.

## C4 model

### Level 1: System context
```mermaid
C4Context
  title Seller context
  Person(p, "Seller", "Applies to sell, lists products, ships orders and checks payouts")
  System(sys, "E-commerce Marketplace", "Two-sided marketplace of approved sellers and customers, run by an operator")
  System_Ext(prov, "Payment provider hosted page", "Takes card details so the marketplace never holds them")
  Rel(p, sys, "Uses")
  Rel(sys, prov, "Starts a hosted payment and receives the confirmation")
```

### Level 2: Containers
```mermaid
C4Container
  title E-commerce Marketplace containers on GCP, serverless: Seller
  Person(p, "Seller", "Applies to sell, lists products, ships orders and checks payouts")
  Container(csw, "Console Web", "Cloud Run", "Serves the seller and operator console screens SCR-10 to SCR-22")
  Container(gw, "API Entry", "API Gateway", "Single public entry that checks and routes every call")
  Container(idp, "Identity Service", "Identity Platform", "Registers, signs in and verifies accounts")
  Container(acc, "Account and Seller Service", "Cloud Run functions", "Holds accounts' roles, seller applications and decisions")
  Container(cat, "Catalogue Service", "Cloud Run functions", "Manages listings, photos, categories and removals")
  Container(inv, "Inventory Service", "Cloud Run functions", "Keeps the truth about units that can be sold")
  Container(dis, "Discovery Service", "Cloud Run", "Serves browse, search, filter, sort and product pages from read-only product documents")
  Container(ord, "Ordering Service", "Cloud Run", "Holds carts, orders, seller orders, shipments and order status")
  Container(pay, "Payment Service", "Cloud Run functions and Secret Manager", "Takes each payment once through the provider's hosted page")
  Container(set, "Settlement Service", "Cloud Run functions", "Owns the commission rate, fee preview and payout statements")
  Container(ret, "Returns and Disputes Service", "Cloud Run functions", "Handles cancellation and return requests and disputes")
  Container(not, "Notification Service", "Cloud Run functions and Cloud Tasks", "Tells people about events within 5 minutes")
  ContainerQueue(bus, "Event Bus", "Pub/Sub", "Carries domain events between services")
  ContainerDb(db, "Marketplace Store", "Firestore", "Holds accounts, listings, orders and all other documents")
  ContainerDb(img, "Image Store", "Cloud Storage", "Holds product photos")
  Container(aud, "Audit and Insight Service", "Cloud Run functions, Cloud Logging and Cloud Scheduler", "Keeps the operator audit trail for 12 months and computes trade figures")
  System_Ext(prov, "Payment provider hosted page", "External: card entry and confirmation")
  Rel(p, csw, "Uses")
  Rel(csw, gw, "Calls with the session token")
  Rel(gw, idp, "Verifies the token")
  Rel(gw, acc, "Routes account and seller calls")
  Rel(gw, cat, "Routes listing calls")
  Rel(gw, dis, "Routes browse and search calls")
  Rel(gw, ord, "Routes cart and order calls")
  Rel(gw, set, "Routes fee and payout calls")
  Rel(gw, ret, "Routes request and dispute calls")
  Rel(gw, aud, "Routes figure requests")
  Rel(csw, idp, "Signs in with a second factor")
  Rel(cat, inv, "Sets stock")
  Rel(ord, inv, "Reserves and sells stock")
  Rel(ord, set, "Reads the commission rate")
  Rel(ord, pay, "Starts a payment")
  Rel(ret, pay, "Asks for a refund")
  Rel(ret, ord, "Reads order status")
  Rel(cat, bus, "Publishes listing events")
  Rel(acc, bus, "Publishes application events")
  Rel(ord, bus, "Publishes order events")
  Rel(pay, bus, "Publishes payment events")
  Rel(ret, bus, "Publishes case events")
  Rel(set, bus, "Publishes commission events")
  Rel(bus, dis, "Delivers listing, stock and rating events")
  Rel(bus, set, "Delivers order events")
  Rel(bus, not, "Delivers events to notify")
  Rel(bus, aud, "Delivers decision and order events")
  Rel(acc, db, "Reads and writes")
  Rel(cat, db, "Reads and writes")
  Rel(dis, db, "Reads and writes")
  Rel(inv, db, "Reads and writes")
  Rel(ord, db, "Reads and writes")
  Rel(pay, db, "Reads and writes")
  Rel(set, db, "Reads and writes")
  Rel(ret, db, "Reads and writes")
  Rel(not, db, "Reads and writes")
  Rel(aud, db, "Reads and writes")
  Rel(cat, img, "Issues signed upload links")
  Rel(csw, img, "Uploads photos with a signed link")
  Rel(pay, prov, "Starts a hosted payment and receives the signed confirmation")
```

### Level 3: Components
```mermaid
C4Component
  title Catalogue Service components
  Container_Boundary(catb, "Catalogue Service") {
    Component(role, "Role check", "Function", "Allows seller functions only for approved sellers and category functions only for the operator")
    Component(draft, "Draft validation", "Function", "Stores a draft and lists the required fields still missing")
    Component(photo, "Photo link", "Function", "Issues a signed upload link while fewer than 8 photos exist")
    Component(publish, "Publish rule", "Function", "Publishes only a complete listing of an approved seller")
    Component(remove, "Removal", "Function", "Hides a listing on an operator decision with a reason")
    Component(emit, "Event publisher", "Function", "Publishes listing events with retry")
  }
  Rel(role, draft, "Passes allowed calls")
  Rel(draft, photo, "Draft exists")
  Rel(draft, publish, "Draft is complete")
  Rel(publish, emit, "Listing published")
  Rel(remove, emit, "Listing removed")
```

### Level 4: Code (algorithms)
#### Algorithm: Console Web
Inputs: the address requested, the user's session token with its role, and what the user types or chooses.
Outputs: the console screens with their loading, empty, error, dialog and default states.
1. Read the role from the session; show only the navigation items of that role (seller screens SCR-10 to SCR-15, SCR-21, SCR-22; operator screens SCR-16 to SCR-20) and refuse any other address with a not-allowed screen.
2. Ask the API Entry for the data of the screen, passing the token; show the loading state while waiting.
3. Render lists as paginated tables of a stated page size; the server does the search, sort and filter.
4. For every operator action (reject, remove, settle, change commission) open the dialog and keep the confirm control disabled until the reason has at least 10 characters.
5. Send the action to the API Entry and show the result, who did it and when.
6. After a photo is uploaded, show the listing preview with all attached photos and their alternative text.
Failure handling: On a failed request show the error state and keep the form content; a refused action shows the reason it was refused.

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

#### Algorithm: Catalogue Service
Inputs: a listing change, a photo upload request, a category change or a removal with a reason.
Outputs: the stored listing with its status, a signed upload link, or a published event.
1. Check the caller holds the seller role and is an approved seller for listing changes, or the operator role for categories and removals.
2. Save a draft with title, description, category, price and stock and return the list of required fields still missing; the extra fields a category asks for are read from the category, not fixed.
3. For photos, return a time-limited signed upload link only while the listing has fewer than 8 photos; accept a file of an accepted type up to 5 MB and store its alternative text.
4. Publish only when no required field is missing and the seller is approved; unpublish keeps past orders; a price change is stored and published at once.
5. For a removal, require a reason of at least 10 characters, hide the listing, and publish listing events (published, changed, unpublished, removed) carrying the reason for Discovery, Settlement, Notification and Audit.
6. For a category change by the operator, add or change the category with a unique name and its extra listing fields; new listings can then choose the category.
Failure handling: If an event cannot be published, keep the change and retry the event until it is accepted; a listing is never shown that failed validation.

#### Algorithm: Inventory Service
Inputs: a stock change from a seller, or a reserve, release or sell request for an order.
Outputs: the new stock level and availability, or a refusal naming the maximum available.
1. For a stock change, check the value is not negative, store it as the new stock and publish a stock-changed event so that Discovery shows the new availability at once.
2. For a reserve request, in one transaction read the stock level, check stock minus reserved units covers the quantity, and add the reservation; otherwise refuse with the maximum available.
3. For a release request (payment failed or expired) remove the reservation in one transaction.
4. For a sell request (payment confirmed) turn the reservation into a sale and reduce the stock; publish a stock-changed event.
Failure handling: On a transaction conflict retry up to 3 times with a short back-off, then refuse; never accept a reservation that is not stored.

#### Algorithm: Discovery Service
Inputs: a listing event, or a request with a category or keyword, filters, sort order and page.
Outputs: an updated product document, or a page of 24 products with the total count, or one product page.
1. On a listing event create, change or delete the product document, adding normalised tokens of the title and description; copy availability and rating figures from their events.
2. For a category request, select the published products of the category, newest first, and return the requested page of 24 products, each with image, title, price and seller name, with the total.
3. For a keyword request, normalise the keyword into tokens, match them against the product tokens, then apply price range, category and rating filters and the chosen sort, all on the server.
4. For a product page, return all photos, description, price, availability, the seller's name and the seller's rating.
5. When nothing matches, return an empty result with suggestions to broaden the search.
Failure handling: If the query exceeds its time limit return a failure the screen can show, never a partial page; a missed event is repaired by a rebuild from the listing documents.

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

#### Algorithm: Settlement Service
Inputs: a commission change with a reason, a price for a fee preview, an order-placed or delivery event, or a payout statement request.
Outputs: the current commission rate, a fee preview, a settlement entry, or a payout statement.
1. For a commission change, check the caller is an operator, the rate is between 0 and 100 percent and the reason has at least 10 characters; store it as effective for orders created after the change and publish the change event.
2. For a fee preview, return the current rate and the net amount for the entered price (price minus commission).
3. On an order event, record one settlement entry per order with the commission rate fixed on the order, the amount due and the payout date.
4. For a statement request, return the seller's entries for the chosen period in pages with commission, amount due and payout date.
Failure handling: If an entry cannot be written, retry the event; an entry is keyed by order so it is never written twice.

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

#### Algorithm: Notification Service
Inputs: an event such as order paid, order shipped, application decided, listing removed or dispute decided.
Outputs: a message to the right recipient and a recorded delivery outcome.
1. Pick the recipients of the event (for example the seller whose product was paid for, the customer whose order was shipped, or both parties of a decided dispute) from the event itself.
2. Create one notification per event and recipient, so a repeated event sends nothing twice.
3. Build the message from a template with the reason or reference carried in the event, and hand it to the delivery channel through Cloud Tasks.
4. Record delivered or failed; retry failures with back-off until 5 minutes have passed.
Failure handling: On repeated failure mark the notification failed and raise an alert; screens never depend on notifications.

#### Algorithm: Audit and Insight Service
Inputs: decision events with operator, subject, reason and time; order, listing, seller and case events; a request for trade figures.
Outputs: an audit entry, updated counters, or figures for a chosen period.
1. On a decision event store an audit entry with operator, subject, reason of at least 10 characters and time; refuse an entry without a reason.
2. Never change or delete an entry within 12 months; a scheduled run removes entries older than 12 months.
3. On order, seller, listing and case events update counters per day: completed orders, active sellers, new listings, repeat customers and open disputes.
4. For a figures request, add the daily counters over the chosen period and return them.
Failure handling: If the entry store is unavailable the deciding service refuses the action and tells the operator to retry; counters are rebuilt from events if they drift.

## Non-functional requirements
| ID | Attribute | Requirement | Target | Verification | Source |
|---|---|---|---|---|---|
| P1-NFR-1 | Performance efficiency | The system shall display the console pages and save a listing change after the request | within 2 seconds for 95% of requests at 500 concurrent users | Load test in the stage environment | PRD NFR-1 |
| P1-NFR-2 | Performance efficiency | The system shall show a saved price or stock change to customers after the seller saves it | within 5 seconds for 95% of changes (assumption: the story says immediately) | Timed test from save to product page in the stage environment | US-P1-05; assumption |
| P1-NFR-3 | Performance efficiency | The system shall deliver the new-order notification to the seller after payment is confirmed | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | PRD NFR-17 |
| P1-NFR-4 | Reliability | The system shall keep the console available to sellers | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 |
| P1-NFR-5 | Reliability | The system shall recover seller, listing and order data after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 |
| P1-NFR-6 | Security | The system shall deny seller functions to accounts without an approved seller role and operator functions to sellers | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | PRD NFR-9 |
| P1-NFR-7 | Security | The system shall encrypt every connection between the browser and the system | TLS 1.2 or higher on 100% of connections | Security scan of the stage environment | PRD NFR-6 |
| P1-NFR-8 | Security | The system shall never oversell a listing when a seller lowers stock while customers order | 0 oversold orders in a test of 100 simultaneous orders for the last unit | Concurrency test in the stage environment | PRD NFR-10 |
| P1-NFR-9 | Functional suitability | The system shall accept listing photos within the stated limits | up to 5 MB per image and 8 images per listing | Upload test with boundary files | PRD NFR-18 |
| P1-NFR-10 | Usability | The console shall meet WCAG 2.2 Level AA | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | PRD NFR-5 |
| P1-NFR-11 | Portability | The console shall display every page without horizontal scrolling in the supported browsers | widths from 360 px to 1920 px and 8 browser versions with 0 blocking defects | Responsive and cross-browser test run | PRD NFR-13, NFR-14 |

## Security controls for this persona
- SC-1, SC-2, SC-3 for identity: only approved sellers reach seller functions and sellers never reach operator functions.
- SC-4, SC-5, SC-6 for data protection: payout details and delivery addresses are encrypted, stored data is encrypted and every connection is TLS 1.2 or higher.
- SC-8 for deletion of a seller's personal data on request.
- SC-9, SC-10 for the network: one public entry with rate limits against guessing and scraping.
- SC-11, SC-12, SC-13 for logging: platform audit history, the operator audit trail that records seller-affecting decisions, and the alert on failing order attempts.
- SC-14 for recovery of seller, listing and order data; SC-15 for the secrets of the services; SC-16 for dependency scans.
- SC-17 for validating listing, photo and shipment input; SC-19 for the stock transaction that stops overselling; SC-7 and SC-18 for refunds, where no card data is held and the provider's confirmation is verified.

## Sequence diagrams
- Publish a listing and ship the first order (rank 2): see [seq-02-seller-publish-and-ship.md](../sequences/seq-02-seller-publish-and-ship.md).

## Traceability
| Item | Component | Screens | Notes |
|---|---|---|---|
| US-P1-01 | Console Web, API Entry, Identity Service, Account and Seller Service, Marketplace Store | SCR-10 | Seller register, error and pending states |
| US-P1-02 | Console Web, API Entry, Catalogue Service, Marketplace Store | SCR-11, SCR-22 | Listing details step and price step; missing fields are listed |
| US-P1-03 | Console Web, API Entry, Catalogue Service, Image Store, Marketplace Store | SCR-21 | Photo step with upload states |
| US-P1-04 | Console Web, API Entry, Catalogue Service, Event Bus, Discovery Service, Marketplace Store | SCR-12 | Publish and unpublish with confirmation dialog |
| US-P1-05 | Console Web, API Entry, Catalogue Service, Inventory Service, Event Bus, Marketplace Store | SCR-12 | Price and stock on the listings screen |
| US-P1-06 | Console Web, API Entry, Ordering Service, Notification Service, Event Bus, Marketplace Store | SCR-13 | Seller orders list and notification |
| US-P1-07 | Console Web, API Entry, Ordering Service, Notification Service, Event Bus, Marketplace Store | SCR-13 | Mark shipped with carrier and tracking reference |
| US-P1-08 | Console Web, API Entry, Returns and Disputes Service, Payment Service, Notification Service, Marketplace Store | SCR-14 | Accept or decline with reason; accepted request triggers a refund |
| US-P1-09 | Console Web, API Entry, Settlement Service, Marketplace Store | SCR-15 | Payout statement by period |
| US-P1-10 | Catalogue Service, Marketplace Store | none | Deferred Could story, no screen and no written requirement (PRD gap G7); bulk upload would reuse the draft validation of the Catalogue Service |
| US-P1-11 | Console Web, API Entry, Settlement Service, Marketplace Store | SCR-22 | Fee preview beside the price field |
| US-P1-12 | Audit and Insight Service, Marketplace Store | none | Deferred Could story, no screen and no written requirement (PRD gap G7); views and sales would be counted by the Audit and Insight Service |
| FR-1 | Console Web, API Entry, Identity Service, Account and Seller Service, Marketplace Store | SCR-10 | Requirement of US-P1-01 |
| FR-2 | Console Web, API Entry, Identity Service, Account and Seller Service, Marketplace Store | SCR-10 | Requirement of US-P1-01 |
| FR-3 | Console Web, API Entry, Catalogue Service, Marketplace Store | SCR-11, SCR-22 | Requirement of US-P1-02 |
| FR-4 | Console Web, API Entry, Catalogue Service, Marketplace Store | SCR-11, SCR-22 | Requirement of US-P1-02 |
| FR-5 | Console Web, API Entry, Catalogue Service, Image Store, Marketplace Store | SCR-21 | Requirement of US-P1-03 |
| FR-6 | Console Web, API Entry, Catalogue Service, Image Store, Marketplace Store | SCR-21 | Requirement of US-P1-03 |
| FR-7 | Console Web, API Entry, Catalogue Service, Event Bus, Discovery Service, Marketplace Store | SCR-12 | Requirement of US-P1-04 |
| FR-8 | Console Web, API Entry, Catalogue Service, Event Bus, Discovery Service, Marketplace Store | SCR-12 | Requirement of US-P1-04 |
| FR-9 | Console Web, API Entry, Catalogue Service, Event Bus, Discovery Service, Marketplace Store | SCR-12 | Requirement of US-P1-04 |
| FR-10 | Console Web, API Entry, Catalogue Service, Inventory Service, Event Bus, Marketplace Store | SCR-12 | Requirement of US-P1-05 |
| FR-11 | Console Web, API Entry, Catalogue Service, Inventory Service, Event Bus, Marketplace Store | SCR-12 | Requirement of US-P1-05 |
| FR-12 | Console Web, API Entry, Ordering Service, Notification Service, Event Bus, Marketplace Store | SCR-13 | Requirement of US-P1-06 |
| FR-13 | Console Web, API Entry, Ordering Service, Notification Service, Event Bus, Marketplace Store | SCR-13 | Requirement of US-P1-06 |
| FR-14 | Console Web, API Entry, Ordering Service, Notification Service, Event Bus, Marketplace Store | SCR-13 | Requirement of US-P1-07 |
| FR-15 | Console Web, API Entry, Ordering Service, Notification Service, Event Bus, Marketplace Store | SCR-13 | Requirement of US-P1-07 |
| FR-16 | Console Web, API Entry, Returns and Disputes Service, Payment Service, Notification Service, Marketplace Store | SCR-14 | Requirement of US-P1-08 |
| FR-17 | Console Web, API Entry, Returns and Disputes Service, Payment Service, Notification Service, Marketplace Store | SCR-14 | Requirement of US-P1-08 |
| FR-18 | Console Web, API Entry, Settlement Service, Marketplace Store | SCR-15 | Requirement of US-P1-09 |
| FR-55 | Catalogue Service, Marketplace Store | none | Requirement of US-P1-10 |
| FR-19 | Console Web, API Entry, Settlement Service, Marketplace Store | SCR-22 | Requirement of US-P1-11 |
| FR-56 | Audit and Insight Service, Marketplace Store | none | Requirement of US-P1-12 |
