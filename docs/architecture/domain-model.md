# Domain Model: E-commerce Marketplace

Discovery lineage: step 1 of 9 | Upstream: PRD (prd-ecommerce-marketplace.md), journeys p01 to p04, decision log, screen inventory, UX handover pack | Date: 2026-10-08

Status: hypothesis proposed by the Architect agent. All 13 Product Manager decisions (D1 to D13) are Proposed, not accepted. The model uses the recommended option of each as a working default and keeps D1 (niche or general) and D5 (hosted checkout of one payment provider) flexible; see "Assumptions and dependencies on Proposed decisions" at the end. The product owner has not yet confirmed the boundaries; the orchestrated run proceeds on the defaults and lists this as an open item. The model contains no technology.

## Ubiquitous language
| Term | Definition | Context | Source |
|---|---|---|---|
| Account | The sign-in identity of one person, proven by a verified email address and a password | BC-1 | FR-30, US-P2-07 |
| Role | What an account may do: customer, seller or operator; seller and operator functions are refused to accounts without that role | BC-1 | NFR-9, US-P3-02 |
| Seller application | A request by a person to be allowed to sell, holding name, contact details, payout details and acceptance of the seller terms, with the status pending, approved or rejected | BC-2 | FR-1, US-P1-01 |
| Approved seller | A seller whose application the operator approved with a reason; only an approved seller may publish a listing | BC-2 | FR-48, US-P3-02 |
| Listing | A seller's offer of one product, with title, description, category, price and photos, that is a draft, published, unpublished or removed | BC-3 | FR-3, US-P1-02 |
| Category | A named group of listings set by the operator; its name, order and extra fields are data, not fixed in the model | BC-3 | FR-43, decision D1 |
| Photo | An image attached to a listing, at most 8 per listing and 5 MB each, with a stored alternative text | BC-3 | FR-5, NFR-18 |
| Removal | The operator's act of hiding a listing that breaks the rules, with a reason | BC-3 | FR-49, US-P3-03 |
| Product | What a customer sees of a published listing in browse, search and the product page: read only, with image, title, price, availability and seller name | BC-4 | FR-20, FR-25 |
| Search result | A product that matches a keyword or filter, shown in a page of a stated size and in a chosen order | BC-4 | FR-21, FR-23 |
| Wishlist | The products a signed-in customer saved for later (deferred, Could) | BC-4 | US-P2-12 |
| Stock | The count of units a seller can supply for a listing; it never goes below zero | BC-5 | FR-11, NFR-10 |
| Reservation | A hold on units of stock for one checkout so that the last unit cannot be sold twice | BC-5 | NFR-10, FR-35 |
| Availability | The units that can still be ordered: stock minus reserved units | BC-5 | FR-29 |
| Cart | A signed-in customer's chosen products and quantities before ordering, grouped by seller; a line is a wish to buy, not yet a sale | BC-6 | FR-27, FR-28 |
| Order | The customer's confirmed purchase with an order number, delivery address, lines and status; it is split into one seller order per seller | BC-6 | FR-33, US-P2-08 |
| Seller order | The part of an order that one seller must ship, shown to that seller with items, quantity, price and delivery address | BC-6 | FR-13, US-P1-06 |
| Order status | Paid, shipped, delivered or cancelled | BC-6 | FR-37 |
| Shipment | The seller's record that a seller order left, with carrier and tracking reference | BC-6 | FR-14, FR-38 |
| Payment | The one-time taking of the order total from the customer, confirmed by the payment provider; the system keeps the provider's reference and never card data | BC-7 | FR-34, NFR-8, decision D5 |
| Refund | Money returned to the customer for an order or part of it | BC-7 | FR-17, FR-52 |
| Commission | The percentage of an order's value that the operator keeps; the rate current at order creation applies to that order | BC-8 | FR-44, FR-45, decision D2 |
| Fee preview | The commission rate and the net amount per sale that a seller sees for an entered price | BC-8 | FR-19, US-P1-11 |
| Payout statement | The seller's list of completed orders with commission taken, amount due and payout date for a period | BC-8 | FR-18, US-P1-09 |
| Request | A customer's ask to cancel or return an order, with a reason; the seller accepts or declines it with a reason | BC-9 | FR-39, FR-16 |
| Dispute | A disagreement between customer and seller on an order that the operator settles by refund or rejection | BC-9 | FR-52, US-P3-04 |
| Rating | A customer's score from 1 to 5 with an optional comment, given once per delivered order | BC-10 | FR-41, US-P2-11 |
| Reputation | A seller's average rating and number of ratings, derived from ratings | BC-10 | FR-26, FR-42 |
| Notification | A message telling a person that something happened to an order, application or listing, delivered within 5 minutes | BC-11 | FR-12, NFR-17 |
| Audit entry | An unchangeable record of an operator decision with operator, subject, reason and time, kept for 12 months | BC-12 | FR-51, NFR-16 |
| Trade figures | Counts of completed orders, active sellers, new listings, repeat customers and open disputes for a period | BC-12 | FR-54, US-P3-05 |

## Bounded contexts
| ID | Context | Responsibility | Personas | Vocabulary differences | Stories |
|---|---|---|---|---|---|
| BC-1 | Accounts and Access | Know who a person is and what they may do: register, verify the email address, sign in, hold roles, delete personal data on request | P1, P2, P3 | "Account" is a sign-in identity with roles; elsewhere "seller" and "customer" are parts people play, not identities | US-P2-07 |
| BC-2 | Seller Admission | Decide who may sell: take a seller application and record the operator's decision | P1, P3 | "Seller" here is an applicant with a status and payout details; in Catalogue a seller is only the owner of listings | US-P1-01, US-P3-02 |
| BC-3 | Catalogue | Let approved sellers create, photograph, price, publish and unpublish listings; let the operator manage categories and remove listings | P1, P3 | "Listing" is a draft the seller edits; in Discovery the same thing is a read-only "product"; "price" is what the seller asks, not what an order charged | US-P1-02, US-P1-03, US-P1-04, US-P1-05 (price), US-P1-10, US-P3-01 (categories), US-P3-03 |
| BC-4 | Discovery | Help customers find and judge products: browse by category, search, filter, sort, product page, wishlist | P2 | "Product" is a published listing copied for reading; it can lag a change by seconds and is never edited here; "category" is a navigation path | US-P2-01, US-P2-02, US-P2-03, US-P2-04, US-P2-12 |
| BC-5 | Inventory | Keep the truth about units that can be sold and prevent selling more than exists | P1, P2 | "Stock" is a number that must stay consistent under many buyers at once; in Catalogue it is only a field the seller types in; "availability" excludes reserved units | US-P1-05 (stock) |
| BC-6 | Ordering | Hold the cart, turn it into an order, split it into seller orders, record shipment and status | P1, P2 | "Order" is the customer's purchase here and the "seller order" a to-do list for the seller; a cart line is a wish while an order line is a fixed price and quantity | US-P2-06, US-P2-08, US-P2-09, US-P1-06, US-P1-07 |
| BC-7 | Payment | Take each payment exactly once and refund, hiding the payment provider's model behind the system's own words | P2 | "Payment" is a provider transaction with an outcome; in Ordering it is only a fact "paid"; card data exists only on the provider's page | US-P2-08 (payment part) |
| BC-8 | Settlement and Commission | Own the commission rule, the fee preview and what each seller is owed | P1, P3 | "Price" is split here into commission and net amount; "order" is a settled money record, not a parcel | US-P1-09, US-P1-11, US-P3-01 (commission) |
| BC-9 | Returns and Disputes | Handle requests to cancel or return, the seller's answer, disputes and (future) support-agent cases | P1, P2, P3, P4 (future) | "Request" and "case" are conversations with a decision and a reason; "cancelled" here is a decision, in Ordering it is a status | US-P1-08, US-P2-10, US-P3-04, US-P4-01, US-P4-02 |
| BC-10 | Reputation | Collect ratings and derive each seller's and product's reputation | P2 | "Rating" is a verified score tied to one delivered order; in Discovery it is only a number displayed | US-P2-05, US-P2-11 |
| BC-11 | Notification | Tell people about events within 5 minutes, without owning what the events mean | P1, P2, P3 | "Notification" is a message with recipient and delivery outcome; the events it tells about belong to other contexts | US-P1-06 (notify), US-P1-07 (notify), US-P3-02 (notify) |
| BC-12 | Audit and Trade Insight | Keep the unchangeable record of operator decisions for 12 months and compute trade figures and listing performance | P1, P3 | "Decision" here is a record with a reason; elsewhere a decision is an act that changes state; "order" is a count | US-P3-05, US-P1-12, US-P3-03 (log) |

## Aggregates and events
| ID | Aggregate | Context | Invariants | Domain events |
|---|---|---|---|---|
| AGG-1 | Account | BC-1 | Email address is unique; sign-in is refused until the email address is verified; the password is only ever held as a salted hash; seller and operator functions need that role | AccountRegistered, EmailVerified, RoleGranted, PersonalDataDeleted |
| AGG-2 | Seller application | BC-2 | Status moves only from pending to approved or rejected; a decision needs a reason; only an approved seller may publish a listing | SellerApplicationSubmitted, SellerApproved, SellerRejected |
| AGG-3 | Listing | BC-3 | Draft needs title, description, category, price and stock before publication and lists the missing fields; at most 8 photos of at most 5 MB; only an approved seller publishes; a removed listing shows nowhere and needs an operator reason; unpublishing keeps past orders | ListingDrafted, ListingPublished, ListingUnpublished, ListingPriceChanged, ListingRemoved |
| AGG-4 | Category | BC-3 | Name is unique; extra fields a category asks of listings are defined as data, so a niche or general catalogue (D1) needs no change of model | CategoryAdded, CategoryChanged |
| AGG-5 | Stock level | BC-5 | Stock is never below zero; reserved units never exceed stock; of 100 simultaneous orders for the last unit exactly one succeeds; a zero-stock listing cannot be ordered | StockSet, StockReserved, StockReservationReleased, StockSold, StockExhausted |
| AGG-6 | Wishlist | BC-4 | Belongs to exactly one signed-in customer; holds each product at most once | ProductSaved, ProductRemovedFromWishlist |
| AGG-7 | Cart | BC-6 | Belongs to one customer and survives sign-in; each line's quantity is within availability when added; lines are grouped by seller | CartItemAdded, CartItemRemoved, CartEmptied |
| AGG-8 | Order | BC-6 | Created from a cart only when the customer confirms address and the total; has a unique order number; prices, quantities and the commission rate are fixed at creation; status moves paid, shipped, delivered, or to cancelled; shipped needs carrier and tracking reference | OrderPlaced, OrderShipped, OrderDelivered, OrderCancelled |
| AGG-9 | Payment | BC-7 | One confirmed payment per order however often it is retried; a refund never exceeds the amount paid; only the provider's reference and outcome are stored, never card data | PaymentRequested, PaymentConfirmed, PaymentFailed, RefundIssued |
| AGG-10 | Commission schedule | BC-8 | Rate is between 0 and 100 percent; a change needs an operator and a reason; it applies only to orders created after the change | CommissionRateChanged |
| AGG-11 | Settlement entry | BC-8 | One entry per completed order with commission, amount due and payout date; amount due equals order value minus commission; an entry is never edited after issue | SettlementEntryRecorded, PayoutStatementIssued |
| AGG-12 | Case | BC-9 | Belongs to one order; a request is accepted only when the order is not delivered or is within the return period (14 days, D7); a decision needs a reason; a closed case is not reopened; a refund above the agent's limit is blocked (future) | ReturnRequested, RequestAccepted, RequestDeclined, DisputeOpened, DisputeSettled, CaseEscalated |
| AGG-13 | Rating | BC-10 | One rating per delivered order; score is a whole number from 1 to 5; only the customer of that order may rate | RatingSubmitted |
| AGG-14 | Notification | BC-11 | One notification per event and recipient; delivery is attempted at once and the outcome is recorded; a lost notification never blocks the event it tells about | NotificationQueued, NotificationDelivered, NotificationFailed |
| AGG-15 | Audit entry | BC-12 | Never changed or deleted within 12 months; holds operator, subject, reason of at least 10 characters and time; operator actions without a reason are refused | OperatorDecisionLogged |

## Context map
Direction reads From (upstream, supplier) To (downstream, consumer). Contexts are logical; they are not units of deployment.
| From | To | Relationship | Notes |
|---|---|---|---|
| BC-1 | BC-2 | Open Host Service | Accounts offers one stable way to ask who a person is and what roles they hold |
| BC-1 | BC-6 | Open Host Service | Ordering, like every other context, asks Accounts for the signed-in identity and role |
| BC-2 | BC-3 | Customer-Supplier | Catalogue depends on the seller approval Seller Admission decides; its needs shape the status it supplies |
| BC-3 | BC-4 | Published Language | Listing events (published, changed, removed) form the stable language Discovery copies into products |
| BC-3 | BC-5 | Customer-Supplier | Inventory receives the stock a seller sets on a listing |
| BC-5 | BC-4 | Customer-Supplier | Discovery shows availability that Inventory supplies |
| BC-3 | BC-6 | Customer-Supplier | Ordering takes price, title and seller of a listing as a snapshot at order time |
| BC-5 | BC-6 | Partnership | Ordering and Inventory succeed together at checkout: reserve, then sell, or release |
| BC-6 | BC-7 | Customer-Supplier | Payment takes the order total and returns confirmed or failed |
| BC-7 | External payment provider | Anticorruption Layer | The provider's vocabulary and hosted page are translated into Payment's own words; the provider can be replaced (D5) without changing other contexts |
| BC-8 | BC-6 | Open Host Service | Settlement offers the current commission rate that Ordering fixes on an order |
| BC-6 | BC-8 | Published Language | Order events carry the facts Settlement needs to record what a seller is owed |
| BC-6 | BC-9 | Customer-Supplier | Cases depend on order status and dates that Ordering supplies |
| BC-9 | BC-7 | Customer-Supplier | An accepted request or a dispute decision asks Payment for a refund |
| BC-6 | BC-10 | Customer-Supplier | A rating is allowed only for a delivered order that Ordering confirms |
| BC-10 | BC-4 | Published Language | Reputation figures are published for Discovery to display |
| BC-6 | BC-11 | Published Language | Order, application, listing and case events are published; Notification conforms to them |
| BC-2 | BC-12 | Conformist | Audit conforms to the decision events of the other contexts and adds no model of its own |
| BC-3 | BC-12 | Conformist | Listing removals and category changes are recorded as published |
| BC-9 | BC-12 | Conformist | Dispute decisions are recorded as published |
| BC-6 | BC-12 | Conformist | Trade figures are counted from published order events |

## Requirement mapping
| Requirement | Context |
|---|---|
| FR-1 | BC-2 |
| FR-2 | BC-2 |
| FR-3 | BC-3 |
| FR-4 | BC-3 |
| FR-5 | BC-3 |
| FR-6 | BC-3 |
| FR-7 | BC-3 |
| FR-8 | BC-3 |
| FR-9 | BC-6 |
| FR-10 | BC-3 |
| FR-11 | BC-5 |
| FR-12 | BC-11 |
| FR-13 | BC-6 |
| FR-14 | BC-6 |
| FR-15 | BC-11 |
| FR-16 | BC-9 |
| FR-17 | BC-7 |
| FR-18 | BC-8 |
| FR-19 | BC-8 |
| FR-20 | BC-4 |
| FR-21 | BC-4 |
| FR-22 | BC-4 |
| FR-23 | BC-4 |
| FR-24 | BC-4 |
| FR-25 | BC-4 |
| FR-26 | BC-10 |
| FR-27 | BC-6 |
| FR-28 | BC-6 |
| FR-29 | BC-5 |
| FR-30 | BC-1 |
| FR-31 | BC-1 |
| FR-32 | BC-6 |
| FR-33 | BC-6 |
| FR-34 | BC-7 |
| FR-35 | BC-5 |
| FR-36 | BC-6 |
| FR-37 | BC-6 |
| FR-38 | BC-6 |
| FR-39 | BC-9 |
| FR-40 | BC-9 |
| FR-41 | BC-10 |
| FR-42 | BC-10 |
| FR-43 | BC-3 |
| FR-44 | BC-8 |
| FR-45 | BC-8 |
| FR-46 | BC-2 |
| FR-47 | BC-11 |
| FR-48 | BC-2 |
| FR-49 | BC-3 |
| FR-50 | BC-11 |
| FR-51 | BC-12 |
| FR-52 | BC-9 |
| FR-53 | BC-11 |
| FR-54 | BC-12 |
| FR-55 | BC-3 |
| FR-56 | BC-12 |
| FR-57 | BC-4 |
| FR-58 | BC-9 |
| FR-59 | BC-9 |
| NFR-1 | BC-4 |
| NFR-2 | BC-4 |
| NFR-3 | BC-6 |
| NFR-4 | BC-6 |
| NFR-5 | BC-4 |
| NFR-6 | BC-1 |
| NFR-7 | BC-1 |
| NFR-8 | BC-7 |
| NFR-9 | BC-1 |
| NFR-10 | BC-5 |
| NFR-11 | BC-6 |
| NFR-12 | BC-1 |
| NFR-13 | BC-4 |
| NFR-14 | BC-4 |
| NFR-15 | BC-6 |
| NFR-16 | BC-12 |
| NFR-17 | BC-11 |
| NFR-18 | BC-3 |

Cross-cutting note: each requirement maps to one lead context that answers for it. NFR-4, NFR-5, NFR-6, NFR-9, NFR-11, NFR-13 and NFR-14 apply to every context; the lead context is the one whose stories drive the target (storefront and checkout for the customer-facing qualities), and the persona designs repeat them for the personas they serve. Stories that cross two contexts are listed under both with the part in brackets.

## Assumptions and dependencies on Proposed decisions
All of D1 to D13 are Proposed. Recommended defaults are used and recorded here so that a change by the owner is traceable.
| ID | Assumption (default used) | Decision | What changes if the owner decides otherwise |
|---|---|---|---|
| DM-1 | A niche of related categories in one country; categories, their extra listing fields and imagery are data held by Catalogue (AGG-4), not fixed in the model | D1 | General marketplace: more categories and attribute sets, same model; Discovery's filters read the category's fields. No context changes |
| DM-2 | Payment is a hosted checkout of one provider; the system holds only the provider's reference and outcome; Payment is the single context that knows the provider and sits behind an Anticorruption Layer | D5 | Another provider, several providers (option C) or embed instead of redirect changes BC-7 only; own card handling (option B) is rejected by NFR-8 |
| DM-3 | Operator collects payment and sellers ship; commission is a percentage per order, fixed on the order at creation | D2, D3 | A fee per listing or subscription changes BC-8 (commission schedule, fee preview, settlement entry); operator-run fulfilment adds a context |
| DM-4 | One country, one currency, one language; an amount is a value with a currency, shown in one place | D4 | More currencies add currency to amounts and settlement; no context changes |
| DM-5 | A customer must register before checkout; a customer has an account in BC-1 | D8 | Guest checkout adds an order owner that is not an account (Ordering and Cases would accept an email address) |
| DM-6 | A return request is allowed within 14 days of delivery; the buyer pays return shipping unless the item is faulty | D7 | The period and the cost rule are values in Case (AGG-12) and Settlement; legal review (D6) may set a minimum |
| DM-7 | Seller admission by operator approval before listing | D11 | Moderation after listing makes the application a status of the seller and removes the gate on publication |
| DM-8 | Pilot scale of 500 concurrent users and 50000 listings; Discovery is a read-only copy built for server-side search, filter and sort | D9 | Larger scale does not change the model but the persona designs size the infrastructure |
| DM-9 | Every operator action (approve, reject, remove, settle, change commission) requires a reason of at least 10 characters and is recorded as an audit entry kept 12 months | NFR-16 | Longer retention is a value change in BC-12 |
| DM-10 | Accessibility target WCAG 2.2 Level AA and a neutral design, responsive web only | D10, D13 | No domain change |
| DM-11 | Support agent (P4) is a future persona; its two stories are Could and have no written requirement, so BC-9 carries them as future | US-P4-01, US-P4-02 | If promoted, a Role in BC-1 and a refund limit in AGG-12 are added |

## Open items for the product owner
- Confirm the twelve contexts, in particular the split of Inventory, Payment and Settlement from Ordering (each has rules that differ: concurrency, provider independence, money owed).
- Accept or change D1 to D13; the model stays valid for the alternatives listed above, except D3 option C.
- Five deferred stories (US-P1-10, US-P1-12, US-P2-12, US-P4-01, US-P4-02) have no written requirement (PRD gap G7); they are placed so that a later requirement has a home.
