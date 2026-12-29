# API Surface: E-commerce Marketplace

Discovery lineage: step 2 of 8 | Upstream: api-conventions.md, persona designs, domain model, journeys, sequences, screen inventory | Date: 2026-10-14

Cloud: GCP. Style: Serverless. Version prefix: /v1.

Basis and assumptions (no question tool in this run; recommended defaults applied, all open until the product owner confirms):
- The conventions are the assumed defaults AD-1 to AD-3 (OpenAPI 3.0.3, path versioning, remaining conventions accepted). All 13 Product Manager decisions (D1 to D13) are Proposed and the database (Firestore, OD-1) is not confirmed. No operation names a database, so OD-1 does not change this surface.
- D5 (payment provider, embed or redirect) is open. Payment is reached only through the Payment Service. The customer starts a payment with `createOrder`, reads its outcome with `getPayment`, and the provider's signed notification arrives at `confirmPayment`, which uses provider-neutral fields (payment id, event id, outcome, signature header). No operation accepts or returns a card number (NFR-8, SC-7).
- D1 (niche or general) is open. Categories are data: they are read with `listCategories` and added with `createCategory`; no path or enumeration names a category.
- Every operator operation that changes state (decide an application, remove a listing, change the commission, settle a dispute) takes a reason of at least 10 characters and is written to the audit record kept 12 months (SC-12, NFR-16). If the audit entry cannot be written the operation is refused.
- Search, sort and filter of the 50,000 listings run on the server in `listProducts` (NFR-2, ADR-0005); the client never filters a full list.
- Refunds are issued by the Payment Service on an internal call from the Returns and Disputes Service; no public refund operation exists. Sign-in and token issue are consumed from the Identity Service (managed), not designed here.
- Container-role note: the Notification Service is event-driven; its one public operation (`listNotifications`) lets a person read their notifications and delivery outcome and lets the stage test of NFR-17 count them. No screen of the inventory shows it (assumption; confirm with the UI/UX Designer if an in-app list is wanted).
- Gaps raised for the product owner: nobody is given an operation to open a dispute (AGG-12 has DisputeOpened but no story says who opens one); return eligibility, payout date rule and agent refund limit remain the Product Manager questions Q-1 to Q-8 of the acceptance traceability.

## Container roles
| Container | Role | Reason |
|---|---|---|
| Console Web | static UI | Serves the seller and operator console screens and calls the services through the API Entry; it exposes no API of its own |
| Storefront Web | static UI | Serves the customer storefront screens and calls the services through the API Entry; it exposes no API of its own |
| API Entry | managed service | The provider's gateway is the one public entry: it routes, checks tokens and applies rate limits; it is configured from the specifications, not designed as an API here |
| Identity Service | managed service | The managed identity service signs people in and issues tokens; it is consumed, not designed here |
| Account and Seller Service | hosts API | Runs the account, seller application and decision requests of customers, sellers and the operator |
| Catalogue Service | hosts API | Runs the listing, photo, publication, removal and category requests |
| Inventory Service | hosts API | Runs the stock level requests of the seller; reservations at checkout are internal calls of the Ordering Service |
| Discovery Service | hosts API | Answers browse, search, filter, sort and product-page requests on the server |
| Ordering Service | hosts API | Runs the cart, checkout, order, seller order and shipment requests |
| Payment Service | hosts API | Is the only container that knows the payment provider: starts the hosted payment, accepts the signed confirmation once and reports the payment outcome |
| Settlement Service | hosts API | Runs the commission rule, the fee preview and the payout statements |
| Returns and Disputes Service | hosts API | Runs cancellation and return requests, the seller's answer and the operator's dispute decisions |
| Reputation Service | hosts API | Runs the rating of a delivered order and the reading of a seller's reputation |
| Notification Service | hosts API | Turns events into messages; its one public operation lets a person read their notifications and the delivery outcome |
| Audit and Insight Service | hosts API | Runs the reading of the operator audit record and of the trade figures |
| Event Bus | managed service | The provider's messaging service carries domain events between services; it has no HTTP interface designed here |
| Marketplace Store | data store | Holds the documents of every context; it is reached only through the owning services |
| Image Store | data store | Holds product photos; sellers upload to a signed link that the Catalogue Service issues |

## Resources
| Resource | Domain term | Context | Identifier | Description |
|---|---|---|---|---|
| accounts | Account | BC-1 | account_id | The sign-in identity of one person with its roles, created by registration and verified by email |
| seller-applications | Seller application | BC-2 | application_id | A request to be allowed to sell, pending until the operator decides |
| listings | Listing | BC-3 | listing_id | A seller's offer of one product: draft, published, unpublished or removed, with its photos, publication and removal |
| categories | Category | BC-3 | category_id | A named group of listings set by the operator as data |
| products | Product | BC-4 | product_id | The read-only view of a published listing for browse, search and the product page |
| stocks | Stock | BC-5 | listing_id | The count of units a seller can supply for a listing |
| carts | Cart | BC-6 | cart_id | A signed-in customer's chosen products and quantities, grouped by seller |
| orders | Order | BC-6 | order_id | The customer's confirmed purchase with its status |
| seller-orders | Seller order | BC-6 | seller_order_id | The part of an order one seller must ship, with its shipments |
| payments | Payment | BC-7 | payment_id | The one-time taking of an order total, provider-neutral, with confirmations |
| commissions | Commission | BC-8 | commission_id | The percentage of an order's value the operator keeps; a change applies to later orders |
| fee-previews | Fee preview | BC-8 | price | The commission rate and net amount per sale for an entered price |
| payout-statements | Payout statement | BC-8 | statement_id | The seller's completed orders with commission, amount due and payout date for a period |
| requests | Request | BC-9 | request_id | A customer's ask to cancel or return an order, answered by the seller |
| disputes | Dispute | BC-9 | dispute_id | A disagreement on an order that the operator settles by refund or rejection |
| ratings | Rating | BC-10 | rating_id | A customer's score from 1 to 5 for a delivered order |
| reputations | Reputation | BC-10 | seller_id | A seller's average rating and number of ratings |
| notifications | Notification | BC-11 | notification_id | A message about an order, application or listing with its delivery outcome |
| audit-entries | Audit entry | BC-12 | audit_entry_id | The unchangeable record of an operator decision, kept 12 months |
| trade-figures | Trade figures | BC-12 | period | Counts of orders, sellers, listings, repeat customers and disputes for a period |

## Operations
| Operation ID | Method | Path | Resource | Container | Story | Persona | Screens | Sequences | Summary |
|---|---|---|---|---|---|---|---|---|---|
| createAccount | POST | /v1/accounts | accounts | Account and Seller Service | US-P2-07, US-P1-01 | P2, P1 | SCR-05 | none | Register an account with email and password and send the verification email |
| confirmEmailVerification | POST | /v1/accounts/{account_id}/email-verifications | accounts | Account and Seller Service | US-P2-07 | P2 | SCR-05 | none | Confirm the email address with the code sent to it so the first sign-in is allowed |
| getAccount | GET | /v1/accounts/{account_id} | accounts | Account and Seller Service | US-P2-07, US-P1-01 | P2, P1 | SCR-05 | none | Read the signed-in person's account and roles |
| deleteAccount | DELETE | /v1/accounts/{account_id} | accounts | Account and Seller Service | US-P2-07 | P2 | none | none | Delete the personal data of an account within 30 days of a verified request (NFR-12) |
| createSellerApplication | POST | /v1/seller-applications | seller-applications | Account and Seller Service | US-P1-01 | P1 | SCR-10 | none | Submit a seller application with name, contact, payout details and acceptance of the terms |
| getSellerApplication | GET | /v1/seller-applications/{application_id} | seller-applications | Account and Seller Service | US-P1-01, US-P3-02 | P1, P3 | SCR-10, SCR-17 | none | Read one application with its status and the expected approval time |
| listSellerApplications | GET | /v1/seller-applications | seller-applications | Account and Seller Service | US-P3-02 | P3 | SCR-17 | seq-03-operator-commission-and-approval.md | List applications, pending first, for the operator |
| createSellerApplicationDecision | POST | /v1/seller-applications/{application_id}/decisions | seller-applications | Account and Seller Service | US-P3-02 | P3 | SCR-17 | seq-03-operator-commission-and-approval.md | Approve or reject an application with a reason of at least 10 characters |
| listCategories | GET | /v1/categories | categories | Catalogue Service | US-P2-01, US-P1-02, US-P3-01 | P1, P2, P3 | SCR-01, SCR-11, SCR-16 | none | List the categories and their extra fields, which are data |
| createCategory | POST | /v1/categories | categories | Catalogue Service | US-P3-01 | P3 | SCR-16 | none | Add a category so new listings can use it |
| createListing | POST | /v1/listings | listings | Catalogue Service | US-P1-02 | P1 | SCR-11 | seq-02-seller-publish-and-ship.md | Save a draft listing for an approved seller and list the fields still missing |
| listListings | GET | /v1/listings | listings | Catalogue Service | US-P1-04, US-P1-05, US-P3-03 | P1, P3 | SCR-12, SCR-18 | none | List the seller's own listings, or for the operator any seller's listings, by status |
| getListing | GET | /v1/listings/{listing_id} | listings | Catalogue Service | US-P1-02, US-P1-03, US-P1-11 | P1 | SCR-11, SCR-21, SCR-22 | none | Read one listing with its photos, missing fields and preview |
| updateListing | PATCH | /v1/listings/{listing_id} | listings | Catalogue Service | US-P1-02, US-P1-05 | P1 | SCR-11, SCR-12, SCR-22 | none | Change the details or the price of a listing |
| createListingPhoto | POST | /v1/listings/{listing_id}/photos | listings | Catalogue Service | US-P1-03 | P1 | SCR-21 | seq-02-seller-publish-and-ship.md | Attach a photo (at most 8, at most 5 MB) and return a signed upload link |
| publishListing | PUT | /v1/listings/{listing_id}/publication | listings | Catalogue Service | US-P1-04 | P1 | SCR-12 | seq-02-seller-publish-and-ship.md | Publish a complete listing of an approved seller so it appears in browse and search |
| unpublishListing | DELETE | /v1/listings/{listing_id}/publication | listings | Catalogue Service | US-P1-04 | P1 | SCR-12 | none | Take a listing down while its past orders remain |
| createListingRemoval | POST | /v1/listings/{listing_id}/removals | listings | Catalogue Service | US-P3-03 | P3 | SCR-18 | none | Remove a rule-breaking listing with a reason of at least 10 characters |
| getStock | GET | /v1/stocks/{listing_id} | stocks | Inventory Service | US-P1-05 | P1 | SCR-12 | seq-01-customer-browse-and-pay.md | Read the stock, the reserved units and the availability of a listing |
| updateStock | PUT | /v1/stocks/{listing_id} | stocks | Inventory Service | US-P1-05 | P1 | SCR-12 | none | Set the stock quantity of a listing; a zero stock cannot be ordered |
| listProducts | GET | /v1/products | products | Discovery Service | US-P2-01, US-P2-02, US-P2-03 | P2 | SCR-01, SCR-02 | seq-01-customer-browse-and-pay.md | Browse by category or search by keyword, filter by price, category and rating, sort, in pages, on the server |
| getProduct | GET | /v1/products/{product_id} | products | Discovery Service | US-P2-04, US-P2-05 | P2 | SCR-03 | seq-02-seller-publish-and-ship.md | Read a product page with photos, price, availability, seller name and rating |
| getReputation | GET | /v1/reputations/{seller_id} | reputations | Reputation Service | US-P2-05 | P2 | SCR-03 | none | Read a seller's average rating and number of ratings |
| createCart | POST | /v1/carts | carts | Ordering Service | US-P2-06, US-P2-07 | P2 | SCR-04 | none | Open the signed-in customer's cart, or return the one that already exists |
| getCart | GET | /v1/carts/{cart_id} | carts | Ordering Service | US-P2-06, US-P2-07, US-P2-08 | P2 | SCR-04, SCR-06 | none | Read the cart grouped by seller with quantities, prices and total |
| createCartItem | POST | /v1/carts/{cart_id}/items | carts | Ordering Service | US-P2-06 | P2 | SCR-03, SCR-04 | seq-01-customer-browse-and-pay.md | Add a product to the cart; refused with the maximum available when the quantity exceeds stock |
| updateCartItem | PATCH | /v1/carts/{cart_id}/items/{item_id} | carts | Ordering Service | US-P2-06 | P2 | SCR-04 | none | Change the quantity of a cart line within availability |
| deleteCartItem | DELETE | /v1/carts/{cart_id}/items/{item_id} | carts | Ordering Service | US-P2-06 | P2 | SCR-04 | none | Remove a line from the cart |
| createOrder | POST | /v1/orders | orders | Ordering Service | US-P2-08 | P2 | SCR-06 | seq-01-customer-browse-and-pay.md | Check out a cart: reserve stock, start the hosted payment and return its payment id and address; the order exists once payment is confirmed |
| listOrders | GET | /v1/orders | orders | Ordering Service | US-P2-09 | P2 | SCR-07 | none | List the customer's orders with status and tracking reference, in pages |
| getOrder | GET | /v1/orders/{order_id} | orders | Ordering Service | US-P2-08, US-P2-09, US-P3-04 | P2, P3 | SCR-06, SCR-07, SCR-19 | seq-01-customer-browse-and-pay.md | Read one order with its status, lines, tracking reference and order history |
| listSellerOrders | GET | /v1/seller-orders | seller-orders | Ordering Service | US-P1-06 | P1 | SCR-13 | seq-02-seller-publish-and-ship.md | List the seller's new orders with items, quantity, price and delivery address |
| getSellerOrder | GET | /v1/seller-orders/{seller_order_id} | seller-orders | Ordering Service | US-P1-06, US-P1-07 | P1 | SCR-13 | none | Read one seller order |
| createShipment | POST | /v1/seller-orders/{seller_order_id}/shipments | seller-orders | Ordering Service | US-P1-07 | P1 | SCR-13 | seq-02-seller-publish-and-ship.md | Mark a paid seller order shipped with a carrier and a tracking reference |
| getPayment | GET | /v1/payments/{payment_id} | payments | Payment Service | US-P2-08 | P2 | SCR-06 | none | Read the outcome of a payment: pending, confirmed or failed, with the order id once confirmed |
| confirmPayment | POST | /v1/payments/confirmations | payments | Payment Service | US-P2-08 | P2 | none | seq-01-customer-browse-and-pay.md | Accept the signed, provider-neutral payment notification once; a repeated event id records no second payment |
| getFeePreview | GET | /v1/fee-previews/{price} | fee-previews | Settlement Service | US-P1-11 | P1 | SCR-22 | none | Show the commission rate and the net amount per sale for a price |
| listCommissions | GET | /v1/commissions | commissions | Settlement Service | US-P3-01, US-P1-11 | P3, P1 | SCR-16, SCR-22 | none | List the commission rates newest first, in pages; the first item is the rate that applies to new orders |
| createCommission | POST | /v1/commissions | commissions | Settlement Service | US-P3-01 | P3 | SCR-16 | seq-03-operator-commission-and-approval.md | Set a new commission percentage with a reason of at least 10 characters; it applies to later orders |
| listPayoutStatements | GET | /v1/payout-statements | payout-statements | Settlement Service | US-P1-09 | P1 | SCR-15 | none | List the seller's payout statements by period, in pages |
| getPayoutStatement | GET | /v1/payout-statements/{statement_id} | payout-statements | Settlement Service | US-P1-09 | P1 | SCR-15 | none | Read each completed order with the commission taken, the amount due and the payout date for a period |
| createRequest | POST | /v1/requests | requests | Returns and Disputes Service | US-P2-10 | P2 | SCR-08 | none | Ask to cancel or return an eligible order with a reason |
| listRequests | GET | /v1/requests | requests | Returns and Disputes Service | US-P2-10, US-P1-08 | P2, P1 | SCR-08, SCR-14 | none | List the customer's requests, or the requests on the seller's orders, with their status |
| getRequest | GET | /v1/requests/{request_id} | requests | Returns and Disputes Service | US-P2-10, US-P1-08 | P2, P1 | SCR-08, SCR-14 | none | Read one request with its status and the seller's decision |
| createRequestDecision | POST | /v1/requests/{request_id}/decisions | requests | Returns and Disputes Service | US-P1-08 | P1 | SCR-14 | none | Accept or decline a request with a reason; an accepted request triggers a refund |
| listDisputes | GET | /v1/disputes | disputes | Returns and Disputes Service | US-P3-04 | P3 | SCR-19 | none | List disputed orders for the operator |
| getDispute | GET | /v1/disputes/{dispute_id} | disputes | Returns and Disputes Service | US-P3-04 | P3 | SCR-19 | none | Read one disputed order with its history |
| createDisputeDecision | POST | /v1/disputes/{dispute_id}/decisions | disputes | Returns and Disputes Service | US-P3-04 | P3 | SCR-19 | none | Settle a dispute by refund or rejection with a reason of at least 10 characters |
| createRating | POST | /v1/ratings | ratings | Reputation Service | US-P2-11 | P2 | SCR-09 | none | Rate a delivered order from 1 to 5 once, with an optional comment |
| listNotifications | GET | /v1/notifications | notifications | Notification Service | US-P1-06, US-P1-07, US-P3-02 | P1, P3 | none | seq-02-seller-publish-and-ship.md, seq-03-operator-commission-and-approval.md | List the person's notifications and their delivery outcome |
| listAuditEntries | GET | /v1/audit-entries | audit-entries | Audit and Insight Service | US-P3-03, US-P3-02 | P3 | none | seq-03-operator-commission-and-approval.md | List the operator audit record with operator, subject, reason and time |
| getTradeFigures | GET | /v1/trade-figures/{period} | trade-figures | Audit and Insight Service | US-P3-05 | P3 | SCR-20 | none | Show counts of completed orders, active sellers, new listings, repeat customers and open disputes for a period |

## Stories without an API
| Story | Reason |
|---|---|
| US-P1-10 | Deferred Could story with no written requirement (PRD gap G7); bulk upload is not designed in this release and no screen exists for it |
| US-P1-12 | Deferred Could story with no written requirement (PRD gap G7); listing performance has no screen in this release |
| US-P2-12 | Deferred Could story with no written requirement (PRD gap G7); the wishlist has no screen in this release |
| US-P4-01 | Won't story for a future persona; the support agent console is not in scope for this release |
| US-P4-02 | Won't story for a future persona; the support agent console is not in scope for this release |

## Screens without an API
| Screen | Reason |
|---|---|
| none | Every screen has operations |
