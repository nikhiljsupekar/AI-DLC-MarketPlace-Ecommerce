# Journey: P2 Customer

Discovery lineage: step 5 of 14 | Upstream: docs/product/personas.md, docs/product/opportunity-map.md | Date: 2026-10-08

Persona: P2 Customer - a buyer who browses products from many sellers and orders them.

## Iteration history
| Iteration | Change | Reason |
|---|---|---|
| 0 | Initial draft | Skill 05 |

## Journey J1: From first visit to received order
Trigger: a customer wants to buy something. Outcome: the customer has ordered, paid for and tracked a product from a seller.

| Step | Persona action | System response | Stories |
|---|---|---|---|
| 1 | Browse categories or search for a product | Matching products listed | US-P2-01, US-P2-02 |
| 2 | Narrow and order the results | Results filtered and sorted | US-P2-03 |
| 3 | Open a product | Product page shows price, photos, seller and stock | US-P2-04, US-P2-05 |
| 4 | Add the product to a cart | Cart shows items, quantities and total | US-P2-06 |
| 5 | Create an account or sign in | Customer identified | US-P2-07 |
| 6 | Check out and pay | Order created and confirmation shown | US-P2-08 |
| 7 | Follow the order | Status shown from paid to delivered | US-P2-09 |
| 8 | Ask to cancel or return | Request sent to the seller | US-P2-10 |
| 9 | Rate the purchase | Rating saved on the product and seller | US-P2-11 |
| 10 | Keep items for later | Item saved to a wishlist | US-P2-12 |

**US-P2-01 Browse by category** (Must) — As a customer, I want to browse products by category, so that I can see what is on offer.
- Given published products exist When I choose a category Then I see its products with image, title, price and seller name, in pages.
- Pain solved: OPP-4, hard to find products across many sellers.

**US-P2-02 Search by keyword** (Must) — As a customer, I want to search by keyword, so that I reach a product quickly.
- Given published products exist When I enter a keyword and search Then I see products whose title or description match, or a message that nothing matched with suggestions to broaden the search.
- Pain solved: OPP-4, slow product discovery.

**US-P2-03 Filter and sort results** (Should) — As a customer, I want to filter by price, category and rating and sort results, so that I can narrow many results.
- Given I have a list of results When I apply a price range and a sort order Then the list shows only matching products in the chosen order.
- Pain solved: OPP-4, comparing among many sellers.

**US-P2-04 View a product page** (Must) — As a customer, I want a product page with photos, description, price, stock and delivery information, so that I can decide to buy.
- Given a published product When I open its page Then I see all photos, description, price, availability and the seller's name.
- Pain solved: OPP-5, unclear price and details before ordering.

**US-P2-05 See seller reputation** (Should) — As a customer, I want to see the seller's rating and number of orders, so that I can trust the seller.
- Given a seller has rated orders When I view their product or profile Then I see the average rating and count of ratings.
- Pain solved: OPP-5, no way to judge a seller.

**US-P2-06 Add to cart** (Must) — As a customer, I want to add products from several sellers to one cart, so that I can order in one visit.
- Given a product is in stock When I add it to the cart Then the cart shows it grouped by seller with quantity, price and total, and when the requested quantity exceeds stock I am told the maximum available.
- Pain solved: OPP-6 and OPP-4, searching and ordering from separate shops.

**US-P2-07 Create an account and sign in** (Must) — As a customer, I want to register and sign in, so that my orders are kept for me.
- Given I do not have an account When I register with an email and password and verify the email Then I can sign in and my cart is kept.
- Pain solved: OPP-6, losing track of orders.

**US-P2-08 Check out and pay** (Must) — As a customer, I want to enter a delivery address and pay online, so that I place my order in one pass.
- Given I have items in my cart and am signed in When I confirm the address and pay Then the order is created, payment is taken once, stock is reduced and I see a confirmation with an order number.
- Pain solved: OPP-6, ordering and paying in one simple step.

**US-P2-09 Track an order** (Must) — As a customer, I want to see the status of my orders, so that I know when to expect them.
- Given I have placed an order When I open my orders Then I see each order's status (paid, shipped, delivered, cancelled) and the tracking reference once shipped.
- Pain solved: OPP-6, not knowing where the order is.

**US-P2-10 Request a cancellation or return** (Should) — As a customer, I want to ask to cancel or return an order, so that I am not stuck with the wrong item.
- Given I have an order that is not delivered or is within the return period When I submit a request with a reason Then it is sent to the seller and I see its status.
- Pain solved: OPP-5, fear of buying from unknown sellers.

**US-P2-11 Rate a purchase** (Should) — As a customer, I want to rate a delivered product and seller, so that other buyers can trust the marketplace.
- Given my order is delivered When I submit a rating from 1 to 5 with an optional comment Then it is saved once per order and shown on the product and the seller.
- Pain solved: OPP-5, lack of trust signals.

**US-P2-12 Save products to a wishlist** (Could) — As a customer, I want to save products for later, so that I can come back to them.
- Given I am signed in When I choose Save on a product Then it appears in my wishlist until I remove it.
- Pain solved: OPP-4, losing sight of products found among many.
