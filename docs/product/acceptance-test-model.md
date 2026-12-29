# Acceptance Test Model: E-commerce Marketplace

Discovery lineage: step 9 of 14 | Upstream: requirements.md, journeys | Date: 2026-10-08

## Scenarios

**AC-1 Seller applies to sell** (covers FR-1, FR-2)
- Given I am a visitor without a seller account
- When I submit my name, contact details, payout details and accept the seller terms
- Then my application is shown as pending approval and I am told the expected approval time

**AC-2 Incomplete seller application is rejected** (covers FR-1)
- Given I am on the seller application form
- When I submit it without payout details
- Then the application is not recorded and the missing field is named

**AC-3 Seller saves a draft listing** (covers FR-3, FR-4)
- Given I am an approved seller
- When I save a listing with a title, description, category and price but no stock
- Then the listing is kept as a draft and stock is named as missing before publication

**AC-4 Seller adds photos within the limit** (covers FR-5, FR-6)
- Given I have a draft listing with 7 images
- When I upload 1 more image of 4 MB in an accepted type
- Then 8 images are attached and shown in the listing preview

**AC-5 Ninth photo is refused** (covers FR-5)
- Given I have a draft listing with 8 images
- When I upload a ninth image
- Then the image is not attached and I am told the limit is 8 images

**AC-6 Seller publishes a complete listing** (covers FR-7)
- Given I have a complete draft listing
- When I choose Publish
- Then the listing appears in the category page and in search results for its title

**AC-7 Seller unpublishes a listing** (covers FR-8, FR-9)
- Given I have a published listing with 2 past orders
- When I choose Unpublish
- Then the listing no longer appears in browse or search and my 2 past orders remain visible

**AC-8 Price change shows at once** (covers FR-10)
- Given a published listing costs 20.00
- When I change the price to 25.00 and save
- Then a customer who opens the product page sees 25.00

**AC-9 Zero stock blocks ordering** (covers FR-11)
- Given a published listing has stock of 1 and a customer buys it
- When another customer tries to add the listing to the cart
- Then the product page shows it as unavailable and it cannot be ordered

**AC-10 Seller sees a new paid order** (covers FR-12, FR-13)
- Given a customer has paid for one of my products
- When the payment is confirmed
- Then I receive a notification and my order list shows items, quantity, price and delivery address

**AC-11 Seller ships an order** (covers FR-14, FR-15)
- Given I have a paid order
- When I mark it shipped with carrier and tracking reference
- Then the order status is shipped and the customer receives a notification

**AC-12 Shipping without tracking is refused** (covers FR-14)
- Given I have a paid order
- When I mark it shipped with no tracking reference
- Then the order stays paid and I am told a tracking reference is needed

**AC-13 Seller accepts a return request** (covers FR-16, FR-17)
- Given a customer has asked to return an order of mine
- When I accept the request and give a reason
- Then the decision is shown to both of us and the customer is refunded

**AC-14 Seller declines a return request** (covers FR-16)
- Given a customer has asked to cancel an order of mine
- When I decline the request and give a reason
- Then the customer sees the refusal with my reason and no refund is made

**AC-15 Seller reads the payout statement** (covers FR-18)
- Given I have 3 completed orders in October
- When I open the payout statement for October
- Then I see each of the 3 orders with the commission taken, the amount due and the payout date

**AC-16 Seller previews fees** (covers FR-19)
- Given the commission rate is 10 percent
- When I enter a price of 50.00 on a listing
- Then I see the commission 5.00 and the net amount 45.00

**AC-17 Customer browses a category** (covers FR-20)
- Given a category holds 30 published products and pages show 24
- When I open the category
- Then I see 24 products with image, title, price and seller name and a way to reach the next page

**AC-18 Customer finds a product by keyword** (covers FR-21)
- Given a published product is titled Blue ceramic mug
- When I search for mug
- Then the Blue ceramic mug appears in the results

**AC-19 Search with no match** (covers FR-22)
- Given no published product matches the word zzzz
- When I search for zzzz
- Then I see a message that nothing matched with suggestions to broaden the search

**AC-20 Customer filters and sorts** (covers FR-23, FR-24)
- Given results hold products priced 10, 20 and 40
- When I filter to a price range of 15 to 50 and sort by lowest price
- Then I see the products priced 20 and 40 in that order

**AC-21 Customer opens a product page** (covers FR-25)
- Given a published product has 3 photos
- When I open its page
- Then I see all 3 photos, the description, the price, the availability and the seller name

**AC-22 Customer sees seller reputation** (covers FR-26)
- Given a seller has 10 ratings averaging 4.5
- When I open a product of that seller
- Then I see the average 4.5 and the count 10

**AC-23 Customer adds to the cart** (covers FR-27, FR-28)
- Given a product has stock of 5
- When I add 2 units of it and 1 unit of a product from another seller
- Then the cart groups the items by seller and shows quantity, price and total

**AC-24 Quantity above stock is refused** (covers FR-27, FR-29)
- Given a product has stock of 5
- When I add 6 units to the cart
- Then the cart is unchanged and I am told the maximum available is 5

**AC-25 Customer registers and verifies the email** (covers FR-30, FR-31)
- Given I have no account
- When I register with an email address and a password and follow the verification link
- Then I can sign in, and before verification sign-in is refused

**AC-26 Cart is kept after sign-in** (covers FR-32)
- Given I have 2 items in my cart while signed out
- When I sign in
- Then the 2 items are still in my cart

**AC-27 Customer places an order** (covers FR-33, FR-35, FR-36)
- Given I am signed in with a cart holding 1 unit of a product with stock of 3
- When I confirm the delivery address and pay
- Then an order is created, the product shows stock of 2 and I see a confirmation with an order number

**AC-28 Payment is taken once** (covers FR-34)
- Given I have paid for an order and then press the pay button twice
- When the second press is processed
- Then my payment method is charged once and only one order exists

**AC-29 Customer tracks an order** (covers FR-37, FR-38)
- Given my order was shipped with tracking reference AB123
- When I open my orders
- Then I see the status shipped and the tracking reference AB123

**AC-30 Customer requests a return** (covers FR-39, FR-40)
- Given I have a delivered order within the return period
- When I submit a return request with a reason
- Then the seller receives the request and I see its status as pending

**AC-31 Return outside eligibility is refused** (covers FR-39)
- Given my order was delivered after the return period ended
- When I submit a return request
- Then the request is not sent and I am told the order is not eligible

**AC-32 Customer rates a delivered order** (covers FR-41, FR-42)
- Given my order is delivered
- When I submit a rating of 4
- Then the rating is saved once for the order and the average on the product and seller includes it

**AC-33 Second rating is refused** (covers FR-41)
- Given I have already rated a delivered order
- When I submit another rating for it
- Then the second rating is not saved and I am told the order is already rated

**AC-34 Operator manages categories and commission** (covers FR-43, FR-44)
- Given I am signed in as operator
- When I add the category Home and set the commission to 12 percent
- Then sellers can choose Home for new listings and the commission shows as 12 percent

**AC-35 Commission fixed at order creation** (covers FR-45)
- Given the commission is 10 percent and a customer places an order
- When the operator later changes the commission to 12 percent
- Then the earlier order still shows 10 percent in the seller payout statement

**AC-36 Operator approves a seller** (covers FR-46, FR-47, FR-48)
- Given a seller application is pending
- When I approve it with a reason
- Then the seller is notified and can publish listings

**AC-37 Unapproved seller cannot publish** (covers FR-48)
- Given a seller application is pending
- When the seller chooses Publish on a complete draft
- Then the listing stays a draft and the seller is told approval is needed

**AC-38 Operator removes a listing** (covers FR-49, FR-50, FR-51)
- Given a published listing breaks the rules
- When I remove it with a reason
- Then it disappears from browse and search, the seller is told the reason and the removal is shown in the operator log with my name and the time

**AC-39 Operator settles a dispute** (covers FR-52, FR-53)
- Given a customer and a seller disagree on an order
- When I decide to refund the customer
- Then the decision is recorded and both parties are notified

**AC-40 Operator views the trade dashboard** (covers FR-54)
- Given 10 orders were completed in the last 7 days
- When I open the dashboard for the last 7 days
- Then I see 10 completed orders and the counts of active sellers, new listings, repeat customers and open disputes

**AC-41 Pages respond in time under load** (covers NFR-1)
- Given the stage environment serves 500 concurrent users
- When category, search and product pages are requested for 10 minutes
- Then 95 percent of pages are displayed within 2 seconds

**AC-42 Search responds in time on a full catalogue** (covers NFR-2)
- Given the catalogue holds 50000 published listings
- When keyword searches are submitted for 10 minutes
- Then 95 percent of searches return results within 1 second

**AC-43 Order confirmation is timely** (covers NFR-3)
- Given orders are placed at the planned test rate
- When 95 percent of orders are measured from payment to confirmation
- Then the measured confirmation time is within 5 seconds

**AC-44 Availability over a month** (covers NFR-4)
- Given the uptime monitor has run for 30 days
- When the month report is read
- Then availability for browsing and ordering is at least 99.5 percent

**AC-45 Accessible screens** (covers NFR-5)
- Given the accessibility scan has run on every graphical surface
- When the report is read
- Then it shows 0 failures in contrast, keyboard and target-size checks against WCAG 2.2 Level AA

**AC-46 Traffic is encrypted** (covers NFR-6)
- Given the security scan has run on the stage environment
- When I attempt a connection below TLS 1.2
- Then the connection is refused and 100 percent of accepted connections use TLS 1.2 or higher

**AC-47 Passwords are never readable** (covers NFR-7)
- Given 10 test accounts exist
- When the stored account data is inspected
- Then 0 passwords are readable

**AC-48 Card numbers are never stored** (covers NFR-8)
- Given 10 test payments were made
- When the stored data and logs are searched for the test card number
- Then 0 occurrences are found

**AC-49 Roles are enforced** (covers NFR-9)
- Given a customer account and a seller account exist
- When each tries 30 seller or operator actions that its role does not allow
- Then all 30 attempts are refused

**AC-50 No overselling** (covers NFR-10, FR-35)
- Given a product has stock of 1
- When 100 customers order it at the same moment
- Then exactly 1 order is created and 99 customers are told it is unavailable

**AC-51 Recovery limits** (covers NFR-11)
- Given a restore drill is run in the stage environment
- When the system is restored from the latest backup
- Then no more than 24 hours of data is lost and service returns within 4 hours

**AC-52 Deletion of personal data** (covers NFR-12)
- Given a customer has asked for deletion and the request is verified
- When 30 days pass
- Then the customer's personal data can no longer be found in the system

**AC-53 Supported browsers** (covers NFR-13)
- Given the end-to-end test suite is run on the current and previous major version of Chrome, Edge, Firefox and Safari
- When the 8 runs finish
- Then all 8 runs show 0 blocking defects

**AC-54 Responsive pages** (covers NFR-14)
- Given the main pages are opened at 360 px, 1280 px and 1920 px
- When I look for horizontal scrolling
- Then none appears at any of the 3 widths

**AC-55 Alert on order failures** (covers NFR-15)
- Given more than 2 percent of order attempts fail in the stage environment
- When 5 minutes pass
- Then the on-call responder has received an alert

**AC-56 Operator decisions are retained** (covers NFR-16)
- Given an operator decision was logged 11 months ago
- When the log is opened
- Then the decision is still shown

**AC-57 Notifications arrive in time** (covers NFR-17)
- Given 100 order and application notifications are triggered
- When delivery times are measured
- Then at least 95 of them arrive within 5 minutes

**AC-58 Image size limit** (covers NFR-18)
- Given I have an image of 5 MB and an image of 5.1 MB
- When I upload each to a draft listing
- Then the 5 MB image is attached and the 5.1 MB image is refused with the limit stated

## Coverage
| Requirement | Scenarios |
|---|---|
| FR-1 | AC-1, AC-2 |
| FR-2 | AC-1 |
| FR-3 | AC-3 |
| FR-4 | AC-3 |
| FR-5 | AC-4, AC-5 |
| FR-6 | AC-4 |
| FR-7 | AC-6 |
| FR-8 | AC-7 |
| FR-9 | AC-7 |
| FR-10 | AC-8 |
| FR-11 | AC-9 |
| FR-12 | AC-10 |
| FR-13 | AC-10 |
| FR-14 | AC-11, AC-12 |
| FR-15 | AC-11 |
| FR-16 | AC-13, AC-14 |
| FR-17 | AC-13 |
| FR-18 | AC-15 |
| FR-19 | AC-16 |
| FR-20 | AC-17 |
| FR-21 | AC-18 |
| FR-22 | AC-19 |
| FR-23 | AC-20 |
| FR-24 | AC-20 |
| FR-25 | AC-21 |
| FR-26 | AC-22 |
| FR-27 | AC-23, AC-24 |
| FR-28 | AC-23 |
| FR-29 | AC-24 |
| FR-30 | AC-25 |
| FR-31 | AC-25 |
| FR-32 | AC-26 |
| FR-33 | AC-27 |
| FR-34 | AC-28 |
| FR-35 | AC-27, AC-50 |
| FR-36 | AC-27 |
| FR-37 | AC-29 |
| FR-38 | AC-29 |
| FR-39 | AC-30, AC-31 |
| FR-40 | AC-30 |
| FR-41 | AC-32, AC-33 |
| FR-42 | AC-32 |
| FR-43 | AC-34 |
| FR-44 | AC-34 |
| FR-45 | AC-35 |
| FR-46 | AC-36 |
| FR-47 | AC-36 |
| FR-48 | AC-36, AC-37 |
| FR-49 | AC-38 |
| FR-50 | AC-38 |
| FR-51 | AC-38 |
| FR-52 | AC-39 |
| FR-53 | AC-39 |
| FR-54 | AC-40 |
| NFR-1 | AC-41 |
| NFR-2 | AC-42 |
| NFR-3 | AC-43 |
| NFR-4 | AC-44 |
| NFR-5 | AC-45 |
| NFR-6 | AC-46 |
| NFR-7 | AC-47 |
| NFR-8 | AC-48 |
| NFR-9 | AC-49 |
| NFR-10 | AC-50 |
| NFR-11 | AC-51 |
| NFR-12 | AC-52 |
| NFR-13 | AC-53 |
| NFR-14 | AC-54 |
| NFR-15 | AC-55 |
| NFR-16 | AC-56 |
| NFR-17 | AC-57 |
| NFR-18 | AC-58 |
