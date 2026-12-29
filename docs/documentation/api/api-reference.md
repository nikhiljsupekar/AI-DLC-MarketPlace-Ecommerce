# API Documentation: E-commerce Marketplace

Discovery lineage: step 5 of 10 | Upstream: the OpenAPI documents, the plan and the manifests | Date: 2026-10-15

Every operation of every OpenAPI document, computed by `build_api_documentation.py`. The OpenAPI files stay the source of truth; the hash says which version this was written from. Notes below the tables are kept.

Specifications: 11
Operations: 52
Drift: 0 operation(s) not in both the specifications and the plan

## Specifications
| Specification | Title | Version | OpenAPI | Hash | Operations |
|---|---|---|---|---|---|
| `docs/api/openapi/account-and-seller-service.json` | Account and Seller Service | 1.0.0 | 3.0.3 | f8240e4e45db | 8 |
| `docs/api/openapi/audit-and-insight-service.json` | Audit and Insight Service | 1.0.0 | 3.0.3 | c4410c08163c | 2 |
| `docs/api/openapi/catalogue-service.json` | Catalogue Service | 1.0.0 | 3.0.3 | a3c10da586ff | 10 |
| `docs/api/openapi/discovery-service.json` | Discovery Service | 1.0.0 | 3.0.3 | ce0b1e67228d | 2 |
| `docs/api/openapi/inventory-service.json` | Inventory Service | 1.0.0 | 3.0.3 | 176778819f0a | 2 |
| `docs/api/openapi/notification-service.json` | Notification Service | 1.0.0 | 3.0.3 | 784f45f3cf8b | 1 |
| `docs/api/openapi/ordering-service.json` | Ordering Service | 1.0.0 | 3.0.3 | d603f1e4ce4f | 11 |
| `docs/api/openapi/payment-service.json` | Payment Service | 1.0.0 | 3.0.3 | 8b1a23ce9250 | 2 |
| `docs/api/openapi/reputation-service.json` | Reputation Service | 1.0.0 | 3.0.3 | 6f2573ba7230 | 2 |
| `docs/api/openapi/returns-and-disputes-service.json` | Returns and Disputes Service | 1.0.0 | 3.0.3 | e9590b68779d | 7 |
| `docs/api/openapi/settlement-service.json` | Settlement Service | 1.0.0 | 3.0.3 | cd97afc01f2a | 5 |

## Operations
| Operation | Method | Path | Service | Summary | Success | Errors | Authentication |
|---|---|---|---|---|---|---|---|
| confirmEmailVerification | POST | /v1/accounts/{account_id}/email-verifications | account-and-seller-service | Confirm the email address with the code sent to it so the first sign-in is allowed | 201 | 400, 404, 429 | required |
| createAccount | POST | /v1/accounts | account-and-seller-service | Register an account with email and password and send the verification email | 201 | 400, 409, 429 | required |
| createSellerApplication | POST | /v1/seller-applications | account-and-seller-service | Submit a seller application with name, contact, payout details and acceptance of the terms | 201 | 400, 401, 403, 409, 429 | required |
| createSellerApplicationDecision | POST | /v1/seller-applications/{application_id}/decisions | account-and-seller-service | Approve or reject an application with a reason of at least 10 characters | 201 | 400, 401, 403, 404, 409, 429 | required |
| deleteAccount | DELETE | /v1/accounts/{account_id} | account-and-seller-service | Delete the personal data of an account within 30 days of a verified request (NFR-12) | 202 | 400, 401, 403, 404, 429 | required |
| getAccount | GET | /v1/accounts/{account_id} | account-and-seller-service | Read the signed-in person's account and roles | 200 | 400, 401, 403, 404, 429 | required |
| getSellerApplication | GET | /v1/seller-applications/{application_id} | account-and-seller-service | Read one application with its status and the expected approval time | 200 | 400, 401, 403, 404, 429 | required |
| listSellerApplications | GET | /v1/seller-applications | account-and-seller-service | List applications, pending first, for the operator | 200 | 400, 401, 403, 429 | required |
| getTradeFigures | GET | /v1/trade-figures/{period} | audit-and-insight-service | Show counts of completed orders, active sellers, new listings, repeat customers and open disputes for a period | 200 | 400, 401, 403, 404, 429 | required |
| listAuditEntries | GET | /v1/audit-entries | audit-and-insight-service | List the operator audit record with operator, subject, reason and time | 200 | 400, 401, 403, 429 | required |
| createCategory | POST | /v1/categories | catalogue-service | Add a category so new listings can use it | 201 | 400, 401, 403, 409, 429 | required |
| createListing | POST | /v1/listings | catalogue-service | Save a draft listing for an approved seller and list the fields still missing | 201 | 400, 401, 403, 429 | required |
| createListingPhoto | POST | /v1/listings/{listing_id}/photos | catalogue-service | Attach a photo (at most 8, at most 5 MB) and return a signed upload link | 201 | 400, 401, 403, 404, 409, 429 | required |
| createListingRemoval | POST | /v1/listings/{listing_id}/removals | catalogue-service | Remove a rule-breaking listing with a reason of at least 10 characters | 201 | 400, 401, 403, 404, 409, 429 | required |
| getListing | GET | /v1/listings/{listing_id} | catalogue-service | Read one listing with its photos, missing fields and preview | 200 | 400, 401, 403, 404, 429 | required |
| listCategories | GET | /v1/categories | catalogue-service | List the categories and their extra fields, which are data | 200 | 400, 429 | required |
| listListings | GET | /v1/listings | catalogue-service | List the seller's own listings, or for the operator any seller's listings, by status | 200 | 400, 401, 403, 429 | required |
| publishListing | PUT | /v1/listings/{listing_id}/publication | catalogue-service | Publish a complete listing of an approved seller so it appears in browse and search | 200 | 400, 401, 403, 404, 409, 429 | required |
| unpublishListing | DELETE | /v1/listings/{listing_id}/publication | catalogue-service | Take a listing down while its past orders remain | 204 | 400, 401, 403, 404, 429 | required |
| updateListing | PATCH | /v1/listings/{listing_id} | catalogue-service | Change the details or the price of a listing | 200 | 400, 401, 403, 404, 409, 429 | required |
| getProduct | GET | /v1/products/{product_id} | discovery-service | Read a product page with photos, price, availability, seller name and rating | 200 | 400, 404, 429 | required |
| listProducts | GET | /v1/products | discovery-service | Browse by category or search by keyword, filter by price, category and rating, sort, in pages, on the server | 200 | 400, 429 | required |
| getStock | GET | /v1/stocks/{listing_id} | inventory-service | Read the stock, the reserved units and the availability of a listing | 200 | 400, 401, 403, 404, 429 | required |
| updateStock | PUT | /v1/stocks/{listing_id} | inventory-service | Set the stock quantity of a listing; a zero stock cannot be ordered | 200 | 400, 401, 403, 404, 429 | required |
| listNotifications | GET | /v1/notifications | notification-service | List the person's notifications and their delivery outcome | 200 | 400, 401, 403, 429 | required |
| createCart | POST | /v1/carts | ordering-service | Open the signed-in customer's cart, or return the one that already exists | 201 | 400, 401, 403, 429 | required |
| createCartItem | POST | /v1/carts/{cart_id}/items | ordering-service | Add a product to the cart; refused with the maximum available when the quantity exceeds stock | 201 | 400, 401, 403, 404, 409, 429 | required |
| createOrder | POST | /v1/orders | ordering-service | Check out a cart: reserve stock, start the hosted payment and return its payment id and address; the order exists once payment is confirmed | 202 | 400, 401, 403, 409, 429, 503 | required |
| createShipment | POST | /v1/seller-orders/{seller_order_id}/shipments | ordering-service | Mark a paid seller order shipped with a carrier and a tracking reference | 201 | 400, 401, 403, 404, 409, 429 | required |
| deleteCartItem | DELETE | /v1/carts/{cart_id}/items/{item_id} | ordering-service | Remove a line from the cart | 204 | 400, 401, 403, 404, 429 | required |
| getCart | GET | /v1/carts/{cart_id} | ordering-service | Read the cart grouped by seller with quantities, prices and total | 200 | 400, 401, 403, 404, 429 | required |
| getOrder | GET | /v1/orders/{order_id} | ordering-service | Read one order with its status, lines, tracking reference and order history | 200 | 400, 401, 403, 404, 429 | required |
| getSellerOrder | GET | /v1/seller-orders/{seller_order_id} | ordering-service | Read one seller order | 200 | 400, 401, 403, 404, 429 | required |
| listOrders | GET | /v1/orders | ordering-service | List the customer's orders with status and tracking reference, in pages | 200 | 400, 401, 403, 429 | required |
| listSellerOrders | GET | /v1/seller-orders | ordering-service | List the seller's new orders with items, quantity, price and delivery address | 200 | 400, 401, 403, 429 | required |
| updateCartItem | PATCH | /v1/carts/{cart_id}/items/{item_id} | ordering-service | Change the quantity of a cart line within availability | 200 | 400, 401, 403, 404, 409, 429 | required |
| confirmPayment | POST | /v1/payments/confirmations | payment-service | Accept the signed, provider-neutral payment notification once; a repeated event id records no second payment | 200 | 400, 401, 429 | required |
| getPayment | GET | /v1/payments/{payment_id} | payment-service | Read the outcome of a payment: pending, confirmed or failed, with the order id once confirmed | 200 | 400, 401, 403, 404, 429 | required |
| createRating | POST | /v1/ratings | reputation-service | Rate a delivered order from 1 to 5 once, with an optional comment | 201 | 400, 401, 403, 409, 429 | required |
| getReputation | GET | /v1/reputations/{seller_id} | reputation-service | Read a seller's average rating and number of ratings | 200 | 400, 404, 429 | required |
| createDisputeDecision | POST | /v1/disputes/{dispute_id}/decisions | returns-and-disputes-service | Settle a dispute by refund or rejection with a reason of at least 10 characters | 201 | 400, 401, 403, 404, 409, 429 | required |
| createRequest | POST | /v1/requests | returns-and-disputes-service | Ask to cancel or return an eligible order with a reason | 201 | 400, 401, 403, 409, 429 | required |
| createRequestDecision | POST | /v1/requests/{request_id}/decisions | returns-and-disputes-service | Accept or decline a request with a reason; an accepted request triggers a refund | 201 | 400, 401, 403, 404, 409, 429 | required |
| getDispute | GET | /v1/disputes/{dispute_id} | returns-and-disputes-service | Read one disputed order with its history | 200 | 400, 401, 403, 404, 429 | required |
| getRequest | GET | /v1/requests/{request_id} | returns-and-disputes-service | Read one request with its status and the seller's decision | 200 | 400, 401, 403, 404, 429 | required |
| listDisputes | GET | /v1/disputes | returns-and-disputes-service | List disputed orders for the operator | 200 | 400, 401, 403, 429 | required |
| listRequests | GET | /v1/requests | returns-and-disputes-service | List the customer's requests, or the requests on the seller's orders, with their status | 200 | 400, 401, 403, 429 | required |
| createCommission | POST | /v1/commissions | settlement-service | Set a new commission percentage with a reason of at least 10 characters; it applies to later orders | 201 | 400, 401, 403, 429 | required |
| getFeePreview | GET | /v1/fee-previews/{price} | settlement-service | Show the commission rate and the net amount per sale for a price | 200 | 400, 401, 403, 404, 429 | required |
| getPayoutStatement | GET | /v1/payout-statements/{statement_id} | settlement-service | Read each completed order with the commission taken, the amount due and the payout date for a period | 200 | 400, 401, 403, 404, 429 | required |
| listCommissions | GET | /v1/commissions | settlement-service | List the commission rates newest first, in pages; the first item is the rate that applies to new orders | 200 | 400, 401, 403, 429 | required |
| listPayoutStatements | GET | /v1/payout-statements | settlement-service | List the seller's payout statements by period, in pages | 200 | 400, 401, 403, 429 | required |

## Drift between the specifications and the plan
| Operation | In the specifications | In the plan |
|---|---|---|
| none | none | none |

## Notes
Reading hint: zero drift means the 52 operations in the OpenAPI documents are the 52 in the plan; it does not mean the services serve them as specified. Known limits: the internal routes the services use between themselves are not in the OpenAPI documents (Developer gap G-14, QE defect D-06); the QE contract certification (docs/qe/contract-certification.md) shows Certified 0, Partly certified 42, Not certified 10 of 52 operations, all against local stand-ins, never against a deployed API; no CORS is set between the frontends and the API (G-28, D-01). The specifications are OpenAPI 3.0.3, versioned by path with /v1, and these conventions (AD-1 to AD-3) are assumed defaults the product owner has not confirmed. No official OpenAPI linter was run and the server URL is a placeholder (API Architect handover). The payment provider is open (D5); confirmPayment is provider-neutral and createOrder returns 202.
