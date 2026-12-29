# Journey: P1 Seller

Discovery lineage: step 5 of 14 | Upstream: docs/product/personas.md, docs/product/opportunity-map.md | Date: 2026-10-08

Persona: P1 Seller - an individual or small business that sells goods and needs to list them, keep them current and fulfil orders.

## Iteration history
| Iteration | Change | Reason |
|---|---|---|
| 0 | Initial draft | Skill 05 |
| 1 | Added US-P1-11 fee preview | Competitor analysis CL-1, CL-3: sellers face several fee types (X1) |
| 2 | Added US-P1-12 listing performance | Competitor analysis CL-2: seller stats are offered (X2) |

## Journey J1: From sign-up to shipped order
Trigger: a seller wants to reach buyers and registers. Outcome: the seller has approved, published products and has shipped and been paid for an order.

| Step | Persona action | System response | Stories |
|---|---|---|---|
| 1 | Register and apply to sell | Application recorded, status shown as pending approval | US-P1-01 |
| 2 | Create a product listing with details | Listing saved as draft | US-P1-02 |
| 3 | Add photos | Photos attached to the listing | US-P1-03 |
| 4 | Publish and later change price or stock | Listing is visible to customers and changes show at once | US-P1-04, US-P1-05 |
| 5 | Receive and review a new order | Seller is notified and order appears in the order list | US-P1-06 |
| 6 | Ship the order and record tracking | Order status becomes shipped and customer is told | US-P1-07 |
| 7 | Handle a cancellation or return request | Request is shown and the seller's answer is recorded | US-P1-08 |
| 8 | Check what is owed | Payout statement is shown | US-P1-09 |
| 9 | Add many products at once | Listings created from a file | US-P1-10 |
| 10 | See what a sale will cost before listing | Fee preview shown with price | US-P1-11 |
| 11 | Check how listings are performing | Views and sales per listing shown | US-P1-12 |

**US-P1-01 Register as a seller** (Must) — As a seller, I want to register and apply to sell, so that I can list my products once approved.
- Given I have no seller account When I submit my name, contact details, payout details and agree to the seller terms Then my application is recorded as pending and I am told how long approval takes.
- Pain solved: OPP-1, no way to reach buyers beyond my own contacts.

**US-P1-02 Create a product listing** (Must) — As a seller, I want to create a listing with title, description, category, price and stock, so that customers can find and buy it.
- Given I am an approved seller When I fill the required listing fields and save Then the listing is stored as a draft and I see which fields are still missing before publication.
- Pain solved: OPP-2, listing takes too much effort.

**US-P1-03 Add product photos** (Must) — As a seller, I want to attach photos to a listing, so that customers can see what they buy.
- Given I have a draft listing When I upload up to 8 images of an accepted type and size Then the images are attached and shown in the listing preview.
- Pain solved: OPP-2 and OPP-5, buyers do not trust listings without photos.

**US-P1-04 Publish or unpublish a listing** (Must) — As a seller, I want to publish a complete listing and take it down when needed, so that I control what customers see.
- Given I have a complete draft listing When I choose Publish Then the listing appears in browse and search, and when I choose Unpublish it no longer appears but its past orders remain.
- Pain solved: OPP-1, reach buyers with control over what is shown.

**US-P1-05 Update price and stock** (Must) — As a seller, I want to change price and stock quantity of a listing, so that customers never order what I cannot supply.
- Given I have a published listing When I change the price or stock quantity and save Then customers see the new values immediately and a listing with zero stock cannot be ordered.
- Pain solved: OPP-2, keeping product information current.

**US-P1-06 See new orders** (Must) — As a seller, I want to be told about and see new orders with items and delivery address, so that I know what to ship.
- Given a customer has paid for my product When the order is confirmed Then I receive a notification and the order appears in my order list with items, quantity, price and delivery address.
- Pain solved: OPP-3, not knowing what to ship.

**US-P1-07 Mark an order shipped** (Must) — As a seller, I want to record shipment with a tracking reference, so that the customer knows the order is on its way.
- Given I have a paid order When I mark it shipped and enter a carrier and tracking reference Then the order status becomes shipped and the customer is notified.
- Pain solved: OPP-3, orders not handled reliably.

**US-P1-08 Respond to a cancellation or return request** (Should) — As a seller, I want to accept or decline a customer's cancellation or return request, so that problems are settled fairly.
- Given a customer has raised a request on my order When I accept or decline with a reason Then the decision is recorded, the customer is notified and an accepted request triggers a refund.
- Pain solved: OPP-3 and OPP-5, unresolved problems erode trust.

**US-P1-09 View payout statement** (Should) — As a seller, I want to see sales, commission and amounts paid out, so that I know what I earned.
- Given I have completed orders When I open the payout statement for a period Then I see each order, the commission taken, the amount due and the payout date.
- Pain solved: OPP-3, getting paid reliably.

**US-P1-10 Upload listings in bulk** (Could) — As a seller, I want to upload many products from a file, so that I do not enter each one by hand.
- Given I have a file in the supplied template When I upload it Then valid rows become draft listings and invalid rows are reported with the row number and reason.
- Pain solved: OPP-2, effort grows with the number of products.

**US-P1-11 See fees before publishing** (Should) — As a seller, I want to see the commission and my net amount for a price before I publish, so that I am not surprised by fees.
- Given I am editing a listing with a price When I view the price section Then I see the commission rate and the net amount I would receive per sale.
- Pain solved: OPP-3, getting paid reliably and knowing what I will receive (competitors state several separate fees: CL-1, CL-3).

**US-P1-12 See listing performance** (Could) — As a seller, I want to see views and sales per listing, so that I can improve what does not sell.
- Given I have published listings When I open my listing overview for a period Then I see views, orders and revenue per listing.
- Pain solved: OPP-1, reaching buyers needs knowing which listings attract them (competitors offer shop statistics: CL-2).
