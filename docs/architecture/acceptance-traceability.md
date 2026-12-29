# Acceptance Traceability: E-commerce Marketplace

Discovery lineage: step 7 of 9 | Upstream: refined journeys, persona designs, product requirements document | Date: 2026-10-08

Every Given/When/Then criterion of every story is traced to the architecture, one by one: the process steps, components, algorithm steps and data that deliver it, and a verbatim quote from the design that realises its outcome. A criterion the architecture cannot deliver is a gap: fix the design and say what changed, or raise a question for the Product Manager.

## Acceptance criteria
| Criterion | Story | Priority | Persona | Given | When | Then | Process steps | Components | Algorithm steps | Data | NFR | Evidence | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-P1-01-AC1 | US-P1-01 | Must | P1 | I have no seller account | I submit my name, contact details, payout details and agree to the seller terms | my application is recorded as pending and I am told how long approval takes | 1, 2 | Console Web, Account and Seller Service | Console Web#5, Account and Seller Service#1 | Seller application | none | "store the application as pending with the payout details encrypted, and return the expected approval time" | Covered |
| US-P1-02-AC1 | US-P1-02 | Must | P1 | I am an approved seller | I fill the required listing fields and save | the listing is stored as a draft and I see which fields are still missing before publication | 3 | Catalogue Service | Catalogue Service#2 | Listing | none | "Save a draft with title, description, category, price and stock and return the list of required fields still missing" | Covered |
| US-P1-03-AC1 | US-P1-03 | Must | P1 | I have a draft listing | I upload up to 8 images of an accepted type and size | the images are attached and shown in the listing preview | 4 | Image Store, Catalogue Service, Console Web | Catalogue Service#3, Console Web#6 | Photo file, Listing | none | "accept a file of an accepted type up to 5 MB and store its alternative text", "show the listing preview with all attached photos and their alternative text" | Fixed |
| US-P1-04-AC1 | US-P1-04 | Must | P1 | I have a complete draft listing | I choose Publish | the listing appears in browse and search, and when I choose Unpublish it no longer appears but its past orders remain | 6, 7 | Catalogue Service, Discovery Service | Catalogue Service#4, Discovery Service#1 | Listing, Product document | none | "unpublish keeps past orders", "On a listing event create, change or delete the product document" | Fixed |
| US-P1-05-AC1 | US-P1-05 | Must | P1 | I have a published listing | I change the price or stock quantity and save | customers see the new values immediately and a listing with zero stock cannot be ordered | 8 | Inventory Service, Catalogue Service, Discovery Service | Inventory Service#1, Inventory Service#2, Catalogue Service#4, Discovery Service#1 | Listing, Stock level | P1-NFR-2 | "store it as the new stock and publish a stock-changed event so that Discovery shows the new availability at once", "a price change is stored and published at once", "otherwise refuse with the maximum available" | Fixed |
| US-P1-06-AC1 | US-P1-06 | Must | P1 | a customer has paid for my product | the order is confirmed | I receive a notification and the order appears in my order list with items, quantity, price and delivery address | 9, 10 | Notification Service, Ordering Service | Notification Service#1, Notification Service#2, Ordering Service#3, Ordering Service#5 | Seller order, Notification | P1-NFR-3 | "split it into one seller order per seller carrying the items, quantities, prices and delivery address", "the seller whose product was paid for" | Fixed |
| US-P1-07-AC1 | US-P1-07 | Must | P1 | I have a paid order | I mark it shipped and enter a carrier and tracking reference | the order status becomes shipped and the customer is notified | 11 | Ordering Service, Notification Service | Ordering Service#4, Notification Service#1 | Seller order, Notification | none | "set it to shipped and publish an order-shipped event", "the customer whose order was shipped" | Fixed |
| US-P1-08-AC1 | US-P1-08 | Should | P1 | a customer has raised a request on my order | I accept or decline with a reason | the decision is recorded, the customer is notified and an accepted request triggers a refund | 12 | Returns and Disputes Service, Payment Service, Notification Service | Returns and Disputes Service#2, Returns and Disputes Service#4, Payment Service#4, Notification Service#1 | Case, Payment record, Notification | none | "record accept or decline once", "or a seller accepts a cancellation or return request, ask the Payment Service for the refund" | Fixed |
| US-P1-09-AC1 | US-P1-09 | Should | P1 | I have completed orders | I open the payout statement for a period | I see each order, the commission taken, the amount due and the payout date | 13 | Settlement Service | Settlement Service#3, Settlement Service#4 | Settlement entry | none | "record one settlement entry per order with the commission rate fixed on the order, the amount due and the payout date" | Covered |
| US-P1-10-AC1 | US-P1-10 | Could | P1 | I have a file in the supplied template | I upload it | valid rows become draft listings and invalid rows are reported with the row number and reason | none | none | none | none | none | none | Open question |
| US-P1-11-AC1 | US-P1-11 | Should | P1 | I am editing a listing with a price | I view the price section | I see the commission rate and the net amount I would receive per sale | 5 | Settlement Service | Settlement Service#2 | Commission schedule | none | "return the current rate and the net amount for the entered price (price minus commission)" | Covered |
| US-P1-12-AC1 | US-P1-12 | Could | P1 | I have published listings | I open my listing overview for a period | I see views, orders and revenue per listing | none | none | none | none | none | none | Open question |
| US-P2-01-AC1 | US-P2-01 | Must | P2 | published products exist | I choose a category | I see its products with image, title, price and seller name, in pages | 1 | Storefront Web, Discovery Service | Storefront Web#3, Discovery Service#2 | Product document | none | "return the requested page of 24 products, each with image, title, price and seller name, with the total" | Fixed |
| US-P2-02-AC1 | US-P2-02 | Must | P2 | published products exist | I enter a keyword and search | I see products whose title or description match, or a message that nothing matched with suggestions to broaden the search | 2 | Discovery Service, Storefront Web | Discovery Service#3, Discovery Service#5, Storefront Web#5 | Product document | P2-NFR-2 | "match them against the product tokens", "return an empty result with suggestions to broaden the search" | Covered |
| US-P2-03-AC1 | US-P2-03 | Should | P2 | I have a list of results | I apply a price range and a sort order | the list shows only matching products in the chosen order | 3 | Discovery Service | Discovery Service#3 | Product document | none | "apply price range, category and rating filters and the chosen sort, all on the server" | Covered |
| US-P2-04-AC1 | US-P2-04 | Must | P2 | a published product | I open its page | I see all photos, description, price, availability and the seller's name | 4 | Discovery Service | Discovery Service#4 | Product document | none | "return all photos, description, price, availability, the seller's name and the seller's rating" | Covered |
| US-P2-05-AC1 | US-P2-05 | Should | P2 | a seller has rated orders | I view their product or profile | I see the average rating and count of ratings | 5 | Reputation Service, Discovery Service | Reputation Service#3, Discovery Service#4 | Rating, Product document | none | "update the seller's and product's average and count", "the seller's name and the seller's rating" | Fixed |
| US-P2-06-AC1 | US-P2-06 | Must | P2 | a product is in stock | I add it to the cart | the cart shows it grouped by seller with quantity, price and total, and when the requested quantity exceeds stock I am told the maximum available | 6 | Ordering Service, Inventory Service | Ordering Service#1, Inventory Service#2 | Cart, Stock level | none | "keep lines grouped by seller with quantity, price and total", "otherwise refuse with the maximum available" | Fixed |
| US-P2-07-AC1 | US-P2-07 | Must | P2 | I do not have an account | I register with an email and password and verify the email | I can sign in and my cart is kept | 7 | Identity Service, Ordering Service | Identity Service#1, Identity Service#2, Ordering Service#1 | Account, Cart | none | "Refuse sign-in until the email address is verified", "the cart belongs to the signed-in customer and survives sign-in" | Covered |
| US-P2-08-AC1 | US-P2-08 | Must | P2 | I have items in my cart and am signed in | I confirm the address and pay | the order is created, payment is taken once, stock is reduced and I see a confirmation with an order number | 8, 9 | Payment Service, Ordering Service, Inventory Service, Storefront Web | Payment Service#1, Payment Service#3, Ordering Service#3, Inventory Service#4, Storefront Web#4 | Order, Payment record, Stock level | P2-NFR-3 | "a repeated confirmation returns the earlier result and creates no second payment", "create the order with a unique number", "show the confirmation with the order number" | Fixed |
| US-P2-09-AC1 | US-P2-09 | Must | P2 | I have placed an order | I open my orders | I see each order's status (paid, shipped, delivered, cancelled) and the tracking reference once shipped | 10 | Ordering Service | Ordering Service#4, Ordering Service#5 | Order | none | "with the status and, once shipped, the tracking reference", "later events set delivered or cancelled" | Fixed |
| US-P2-10-AC1 | US-P2-10 | Should | P2 | I have an order that is not delivered or is within the return period | I submit a request with a reason | it is sent to the seller and I see its status | 11 | Returns and Disputes Service | Returns and Disputes Service#1 | Case | none | "accept the request only if the order is not delivered or is within the return period (14 days, D7)", "send it to the seller and show the customer its status" | Fixed |
| US-P2-11-AC1 | US-P2-11 | Should | P2 | my order is delivered | I submit a rating from 1 to 5 with an optional comment | it is saved once per order and shown on the product and the seller | 12 | Reputation Service, Discovery Service | Reputation Service#2, Reputation Service#3, Discovery Service#4 | Rating, Product document | none | "Refuse a second rating for the same order", "update the seller's and product's average and count" | Covered |
| US-P2-12-AC1 | US-P2-12 | Could | P2 | I am signed in | I choose Save on a product | it appears in my wishlist until I remove it | none | none | none | none | none | none | Open question |
| US-P3-01-AC1 | US-P3-01 | Must | P3 | I am signed in as operator | I add a category or set a commission percentage | new listings can use the category and new orders are charged the commission shown in the seller payout statement | 2, 3 | Settlement Service, Catalogue Service, Ordering Service | Settlement Service#1, Settlement Service#3, Catalogue Service#6, Ordering Service#2 | Category, Commission schedule, Order | none | "add or change the category with a unique name and its extra listing fields; new listings can then choose the category", "store it as effective for orders created after the change", "read the current commission rate from the Settlement Service" | Fixed |
| US-P3-02-AC1 | US-P3-02 | Must | P3 | a seller application is pending | I approve or reject it with a reason | the seller is notified and only approved sellers can publish listings | 4, 5 | Account and Seller Service, Notification Service, Catalogue Service | Account and Seller Service#2, Account and Seller Service#3, Notification Service#1, Catalogue Service#4 | Seller application, Notification, Listing | none | "move the application from pending to approved or rejected only once", "Publish only when no required field is missing and the seller is approved" | Covered |
| US-P3-03-AC1 | US-P3-03 | Must | P3 | a listing has been reported or found in review | I remove it with a reason | it disappears from browse and search, the seller is told why, and the action is logged | 6, 7, 8 | Catalogue Service, Discovery Service, Audit and Insight Service, Notification Service | Catalogue Service#5, Discovery Service#1, Audit and Insight Service#1, Notification Service#3 | Listing, Product document, Audit entry, Notification | none | "Deletes the product document so the removed listing disappears from browse and search", "For a removal, require a reason of at least 10 characters, hide the listing", "carrying the reason for Discovery, Settlement, Notification and Audit", "store an audit entry with operator, subject, reason of at least 10 characters and time", "Build the message from a template with the reason or reference carried in the event" | Fixed |
| US-P3-04-AC1 | US-P3-04 | Should | P3 | a customer and a seller disagree on an order | I review the order history and decide to refund or reject | both are notified and the refund is made if decided | 9, 10 | Returns and Disputes Service, Payment Service, Notification Service | Returns and Disputes Service#5, Returns and Disputes Service#3, Returns and Disputes Service#4, Payment Service#4, Notification Service#1 | Case, Order, Payment record, Notification | none | "return the order history (order, payment, shipment and case events) for the operator to review before deciding", "record refund or rejection once", "both parties of a decided dispute" | Fixed |
| US-P3-05-AC1 | US-P3-05 | Should | P3 | orders have been placed | I open the dashboard for a period | I see counts of completed orders, active sellers, new listings, repeat customers and open disputes | 11 | Audit and Insight Service | Audit and Insight Service#3, Audit and Insight Service#4 | Trade counter | P3-NFR-2 | "update counters per day: completed orders, active sellers, new listings, repeat customers and open disputes" | Covered |
| US-P4-01-AC1 | US-P4-01 | Could | P4 | cases are open | I open the queue | I see each case with age, type and parties, oldest first | 2 | Returns and Disputes Service | Returns and Disputes Service#6 | Case | none | "(Future) For a support agent, list open cases oldest first with age, type and parties" | Fixed |
| US-P4-02-AC1 | US-P4-02 | Could | P4 | I have opened a case | I reply, refund up to my limit or escalate | the decision is recorded, both parties are notified and a refund above my limit is blocked | 3, 4, 5 | Returns and Disputes Service, Payment Service, Notification Service, Audit and Insight Service | Returns and Disputes Service#7, Payment Service#4, Notification Service#2, Audit and Insight Service#1 | Case, Audit entry, Notification | none | "record it and notify both parties; refund up to the agent's limit through the Payment Service, block a refund above the limit and escalate it to the operator" | Fixed |

## Requirement rollup
| Requirement | Kind | Criteria | Result |
|---|---|---|---|
| FR-1 | FR | US-P1-01-AC1 | Covered |
| FR-3 | FR | US-P1-02-AC1 | Covered |
| FR-5 | FR | US-P1-03-AC1 | Covered |
| FR-7 | FR | US-P1-04-AC1 | Covered |
| FR-10 | FR | US-P1-05-AC1 | Covered |
| FR-12 | FR | US-P1-06-AC1 | Covered |
| FR-14 | FR | US-P1-07-AC1 | Covered |
| FR-16 | FR | US-P1-08-AC1 | Covered |
| FR-18 | FR | US-P1-09-AC1 | Covered |
| FR-19 | FR | US-P1-11-AC1 | Covered |
| FR-20 | FR | US-P2-01-AC1 | Covered |
| FR-21 | FR | US-P2-02-AC1 | Covered |
| FR-23 | FR | US-P2-03-AC1 | Covered |
| FR-25 | FR | US-P2-04-AC1 | Covered |
| FR-26 | FR | US-P2-05-AC1 | Covered |
| FR-27 | FR | US-P2-06-AC1 | Covered |
| FR-30 | FR | US-P2-07-AC1 | Covered |
| FR-33 | FR | US-P2-08-AC1 | Covered |
| FR-37 | FR | US-P2-09-AC1 | Covered |
| FR-39 | FR | US-P2-10-AC1 | Covered |
| FR-41 | FR | US-P2-11-AC1 | Covered |
| FR-43 | FR | US-P3-01-AC1 | Covered |
| FR-46 | FR | US-P3-02-AC1 | Covered |
| FR-49 | FR | US-P3-03-AC1 | Covered |
| FR-52 | FR | US-P3-04-AC1 | Covered |
| FR-54 | FR | US-P3-05-AC1 | Covered |
| FR-55 | FR | US-P1-10-AC1 | Open question |
| FR-56 | FR | US-P1-12-AC1 | Open question |
| FR-57 | FR | US-P2-12-AC1 | Open question |
| FR-58 | FR | US-P4-01-AC1 | Covered |
| FR-59 | FR | US-P4-02-AC1 | Covered |
| NFR-1 | NFR | none | Covered |
| NFR-2 | NFR | none | Covered |
| NFR-3 | NFR | none | Covered |
| NFR-4 | NFR | none | Covered |
| NFR-5 | NFR | none | Covered |
| NFR-6 | NFR | none | Covered |
| NFR-7 | NFR | none | Covered |
| NFR-8 | NFR | none | Covered |
| NFR-9 | NFR | none | Covered |
| NFR-10 | NFR | none | Covered |
| NFR-11 | NFR | none | Covered |
| NFR-12 | NFR | none | Covered |
| NFR-13 | NFR | none | Covered |
| NFR-14 | NFR | none | Covered |
| NFR-15 | NFR | none | Covered |
| NFR-16 | NFR | none | Covered |
| NFR-17 | NFR | none | Covered |
| NFR-18 | NFR | none | Covered |

## Gaps found and fixed
| ID | Criterion | Gap | Document changed | Change |
|---|---|---|---|---|
| AG-1 | US-P1-03-AC1 | No algorithm step showed the listing preview with the attached images | docs/architecture/personas/p01-seller-design.md | Added a Console Web algorithm step that shows the listing preview with all attached photos and their alternative text (also in the operator design, which shares the container) |
| AG-2 | US-P1-04-AC1 | The seller design had no container that makes a published listing appear in, or leave, browse and search | docs/architecture/personas/p01-seller-design.md | Added Discovery Service to the seller design (infrastructure row, container diagram, algorithm, product document entity) and a process step for it |
| AG-3 | US-P1-05-AC1 | A seller's stock change was stored but not published, so customers would not see the new availability at once | docs/architecture/personas/p01-seller-design.md | Inventory Service algorithm step 1 now publishes a stock-changed event for Discovery |
| AG-4 | US-P1-06-AC1 | No step said the seller order carries items, quantities, prices and the delivery address | docs/architecture/personas/p01-seller-design.md | Ordering Service algorithm step 3 now splits the order into seller orders carrying those fields |
| AG-5 | US-P1-07-AC1 | Notification recipients named the seller only, not the customer whose order was shipped | docs/architecture/personas/p01-seller-design.md | Notification Service algorithm step 1 now names the customer of a shipped order and both parties of a decided dispute |
| AG-6 | US-P1-08-AC1 | The refund was triggered only when a refund is decided, not when a seller accepts a request | docs/architecture/personas/p01-seller-design.md | Returns and Disputes Service algorithm now asks the Payment Service for a refund when a seller accepts a cancellation or return request |
| AG-7 | US-P2-01-AC1 | The category page did not say it returns image, title, price and seller name | docs/architecture/personas/p02-customer-design.md | Discovery Service algorithm step 2 now returns products each with image, title, price and seller name |
| AG-8 | US-P2-05-AC1 | The customer design had no process step for seeing the seller's rating | docs/architecture/personas/p02-customer-design.md | Added a process step served by the Reputation Service and Discovery Service |
| AG-9 | US-P2-06-AC1 | The cart did not state quantity, price and total per line | docs/architecture/personas/p02-customer-design.md | Ordering Service algorithm step 1 now keeps lines grouped by seller with quantity, price and total |
| AG-10 | US-P2-08-AC1 | The checkout return did not say the customer sees a confirmation with the order number | docs/architecture/personas/p02-customer-design.md | Storefront Web algorithm step 4 now shows the confirmation with the order number |
| AG-11 | US-P2-09-AC1 | The order list did not say it shows the status and the tracking reference | docs/architecture/personas/p02-customer-design.md | Ordering Service algorithm step 5 now returns orders with the status and, once shipped, the tracking reference |
| AG-12 | US-P2-10-AC1 | The request did not say the customer sees its status | docs/architecture/personas/p02-customer-design.md | Returns and Disputes Service algorithm step 1 now sends the request to the seller and shows the customer its status |
| AG-13 | US-P3-01-AC1 | No step added a category or stored its extra listing fields | docs/architecture/personas/p03-marketplace-operator-design.md | Added a Catalogue Service algorithm step for category changes and a process step for the operator |
| AG-14 | US-P3-03-AC1 | The operator design had no container that makes a removed listing disappear from browse and search, and the removal event did not carry the reason for the seller's notice | docs/architecture/personas/p03-marketplace-operator-design.md | Added Discovery Service to the operator design with a process step; Catalogue Service removal events now carry the reason for Discovery, Settlement, Notification and Audit |
| AG-15 | US-P3-04-AC1 | No step let the operator review the order history of a disputed order | docs/architecture/personas/p03-marketplace-operator-design.md | Added a Returns and Disputes Service algorithm step returning the order history of a dispute |
| AG-16 | US-P4-01-AC1 | The case queue did not state age, type and parties | docs/architecture/personas/p04-support-agent-design.md | Split the future agent step of the Returns and Disputes Service so the queue lists open cases oldest first with age, type and parties |
| AG-17 | US-P4-02-AC1 | The support agent design had no step notifying both parties | docs/architecture/personas/p04-support-agent-design.md | Added Notification Service to the support agent design with a process step; the agent reply step records the reply, notifies both parties and blocks a refund above the limit |

## Open questions
| ID | Criterion | Question | Owner | Status |
|---|---|---|---|---|
| Q-1 | US-P1-10-AC1 | Is bulk upload part of release 1? It is a Could story with no written requirement (FR-55 placeholder, PRD gap G7) and no screen; the template, size limits and error report are undefined, so the design does not deliver it | Product Manager | open |
| Q-2 | US-P1-12-AC1 | Is listing performance (views, orders and revenue per listing) part of release 1? Could story, no requirement (FR-56, PRD gap G7), no screen; what counts as a view is undefined, so the design does not deliver it | Product Manager | open |
| Q-3 | US-P2-12-AC1 | Is the wishlist part of release 1? Could story, no requirement (FR-57, PRD gap G7), no screen; the design only reserves a Wishlist entity in Discovery | Product Manager | open |
| Q-4 | US-P1-01 | How long does approval take, so that the application can tell the seller (FR-2)? The value is not stated; the design shows an expected approval time held as a setting | Product Manager | open |
| Q-5 | US-P1-05 | The criterion says changes show immediately, with no number; the design assumes within 5 seconds for 95% of changes (P1-NFR-2). Confirm or set the target | Product Manager | open |
| Q-6 | US-P1-09 | When is the payout date: how many days after delivery, and is it per order or per period? Not stated; the design records a payout date per settlement entry without a rule | Product Manager | open |
| Q-7 | US-P2-10 | Which orders are eligible, and from when does the 14-day return period run? Decision D7 is Proposed and legal review (D6) may set a minimum; the design assumes 14 days from delivery | Product Manager | open |
| Q-8 | US-P4-02 | What is the support agent's refund limit and does it differ by order value? Not stated; the design blocks a refund above a configured limit | Product Manager | open |
