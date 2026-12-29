# Requirements: E-commerce Marketplace

Discovery lineage: step 8 of 14 | Upstream: journeys, mvp-scope.md, product-strategy.md | Date: 2026-10-08

Scope: Must and Should stories of the MVP scope (the Could stories US-P1-10, US-P1-12 and US-P2-12 and the Won't stories of P4 have no requirement in this release). Numbers in Targets are defaults chosen by the Product Manager, based on ASSUMPTION about launch volume (unknown U9), and are open to change by the product owner.

Surfaces assumed: web application for customers, web application for sellers and operators, both in a desktop and a mobile browser. Native mobile applications are out of scope.

## Functional requirements
| ID | Requirement | Stories | Priority |
|---|---|---|---|
| FR-1 | The system shall record a seller application with name, contact details, payout details and acceptance of the seller terms as pending approval | US-P1-01 | Must |
| FR-2 | The system shall show the seller the expected approval time after the application is submitted | US-P1-01 | Must |
| FR-3 | The system shall store a listing as a draft when an approved seller saves the required fields title, description, category, price and stock | US-P1-02 | Must |
| FR-4 | The system shall list the missing required fields of a draft listing before publication | US-P1-02 | Must |
| FR-5 | The system shall attach up to 8 images of an accepted type and size to a draft listing | US-P1-03 | Must |
| FR-6 | The system shall show a listing preview with its attached images to the seller | US-P1-03 | Must |
| FR-7 | The system shall make a complete listing visible in browse and search when the seller publishes it | US-P1-04 | Must |
| FR-8 | The system shall remove a listing from browse and search when the seller unpublishes it | US-P1-04 | Must |
| FR-9 | The system shall keep the past orders of an unpublished listing | US-P1-04 | Must |
| FR-10 | The system shall show a changed price or stock quantity to customers as soon as the seller saves it | US-P1-05 | Must |
| FR-11 | The system shall block the ordering of a listing whose stock quantity is zero | US-P1-05 | Must |
| FR-12 | The system shall notify the seller when a customer's payment for the seller's product is confirmed | US-P1-06 | Must |
| FR-13 | The system shall show the seller each order with items, quantity, price and delivery address | US-P1-06 | Must |
| FR-14 | The system shall set an order to shipped when the seller enters a carrier and a tracking reference | US-P1-07 | Must |
| FR-15 | The system shall notify the customer when the order status becomes shipped | US-P1-07 | Must |
| FR-16 | The system shall record the seller's acceptance or refusal of a cancellation or return request together with the reason | US-P1-08 | Should |
| FR-17 | The system shall refund the customer when the seller accepts a cancellation or return request | US-P1-08 | Should |
| FR-18 | The system shall show the seller each completed order with the commission taken, the amount due and the payout date for a chosen period | US-P1-09 | Should |
| FR-19 | The system shall show the seller the commission rate and the net amount per sale for the entered price | US-P1-11 | Should |
| FR-20 | The system shall show the customer the products of a chosen category with image, title, price and seller name in pages | US-P2-01 | Must |
| FR-21 | The system shall return the products whose title or description match a keyword entered by the customer | US-P2-02 | Must |
| FR-22 | The system shall show a message with suggestions to broaden the search when no product matches the keyword | US-P2-02 | Must |
| FR-23 | The system shall filter results by price range, category and rating when the customer applies a filter | US-P2-03 | Should |
| FR-24 | The system shall sort results in the order the customer selects | US-P2-03 | Should |
| FR-25 | The system shall show a product page with all photos, description, price, availability and seller name | US-P2-04 | Must |
| FR-26 | The system shall show the seller's average rating and number of ratings on the product page | US-P2-05 | Should |
| FR-27 | The system shall add a product to the cart when the customer chooses a quantity within the available stock | US-P2-06 | Must |
| FR-28 | The system shall group the cart items by seller and show quantity, price and total | US-P2-06 | Must |
| FR-29 | The system shall tell the customer the maximum available quantity when the requested quantity exceeds stock | US-P2-06 | Must |
| FR-30 | The system shall register a customer account from an email address and a password | US-P2-07 | Must |
| FR-31 | The system shall verify the email address of a new account before the first sign-in | US-P2-07 | Must |
| FR-32 | The system shall keep the cart of a customer after sign-in | US-P2-07 | Must |
| FR-33 | The system shall create an order from the cart when the customer confirms the delivery address and pays | US-P2-08 | Must |
| FR-34 | The system shall take the payment for an order exactly once | US-P2-08 | Must |
| FR-35 | The system shall reduce the stock quantity of each ordered product when the order is created | US-P2-08 | Must |
| FR-36 | The system shall show the customer a confirmation with an order number after payment | US-P2-08 | Must |
| FR-37 | The system shall show the customer the status of each order as paid, shipped, delivered or cancelled | US-P2-09 | Must |
| FR-38 | The system shall show the tracking reference to the customer once the order is shipped | US-P2-09 | Must |
| FR-39 | The system shall send a cancellation or return request with its reason to the seller when the customer submits it for an eligible order | US-P2-10 | Should |
| FR-40 | The system shall show the customer the status of a cancellation or return request | US-P2-10 | Should |
| FR-41 | The system shall save one rating from 1 to 5 per delivered order when the customer submits it | US-P2-11 | Should |
| FR-42 | The system shall show the average rating on the product and on the seller | US-P2-11 | Should |
| FR-43 | The system shall allow the operator to add a product category | US-P3-01 | Must |
| FR-44 | The system shall allow the operator to set the commission percentage | US-P3-01 | Must |
| FR-45 | The system shall apply the commission percentage that is current at order creation to the order | US-P3-01 | Must |
| FR-46 | The system shall record the operator's approval or rejection of a seller application with the reason | US-P3-02 | Must |
| FR-47 | The system shall notify the seller of the decision on the application | US-P3-02 | Must |
| FR-48 | The system shall allow only approved sellers to publish listings | US-P3-02 | Must |
| FR-49 | The system shall hide a listing from browse and search when the operator removes it | US-P3-03 | Must |
| FR-50 | The system shall notify the seller of the reason when the operator removes a listing | US-P3-03 | Must |
| FR-51 | The system shall log each operator removal with operator, listing, reason and time | US-P3-03 | Must |
| FR-52 | The system shall record the operator's refund or rejection decision on a disputed order | US-P3-04 | Should |
| FR-53 | The system shall notify the customer and the seller of the dispute decision | US-P3-04 | Should |
| FR-54 | The system shall show the operator counts of completed orders, active sellers, new listings, repeat customers and open disputes for a chosen period | US-P3-05 | Should |

## Non-functional requirements
| ID | Quality attribute | Requirement | Target | Verification | Stories |
|---|---|---|---|---|---|
| NFR-1 | Performance | The system shall display a category, search or product page after the request | within 2 seconds for 95% of requests at 500 concurrent users | Load test in the stage environment | US-P2-01, US-P2-02, US-P2-04 |
| NFR-2 | Performance | The system shall return search results after the customer submits a keyword | within 1 second for 95% of searches on a catalogue of 50000 listings | Load test in the stage environment | US-P2-02 |
| NFR-3 | Performance | The system shall confirm an order after the customer pays | within 5 seconds for 95% of orders | Load test in the stage environment | US-P2-08 |
| NFR-4 | Availability | The system shall be available for customers to browse and order | 99.5% per calendar month | Uptime monitoring over 30 days | US-P2-01, US-P2-08 |
| NFR-5 | Accessibility | The product shall meet WCAG 2.2 Level AA on every graphical surface | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | US-P1-02, US-P2-08, US-P3-02 |
| NFR-6 | Security | The system shall encrypt all traffic between the browser and the system | TLS 1.2 or higher on 100% of connections | Security scan of the stage environment | US-P1-01, US-P2-07, US-P2-08 |
| NFR-7 | Security | The system shall store customer passwords only as salted hashes | 0 passwords stored in readable form | Code review and data inspection | US-P2-07 |
| NFR-8 | Security | The system shall keep card numbers out of its own storage by using the payment provider's hosted entry | 0 card numbers stored or logged | Data inspection and log scan | US-P2-08 |
| NFR-9 | Security | The system shall deny access to seller and operator functions for accounts without that role | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | US-P1-02, US-P3-02, US-P3-03 |
| NFR-10 | Data integrity | The system shall prevent an order from exceeding the available stock | 0 oversold orders in a test of 100 simultaneous orders for the last unit | Concurrency test | US-P2-08, US-P1-05 |
| NFR-11 | Reliability | The system shall recover data after a failure within the recovery limits | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | US-P2-08, US-P1-06 |
| NFR-12 | Privacy | The system shall delete a customer's personal data after a verified deletion request | within 30 days of the request | Deletion test and audit record | US-P2-07 |
| NFR-13 | Portability | The system shall support the current and previous major version of Chrome, Edge, Firefox and Safari | 8 browser versions with 0 blocking defects | Cross-browser end-to-end test run | US-P2-01, US-P2-08, US-P1-02 |
| NFR-14 | Portability | The system shall display every page without horizontal scrolling | widths from 360 px to 1920 px | Responsive test at 3 widths | US-P2-01, US-P2-04, US-P1-02 |
| NFR-15 | Operability | The system shall alert the on-call responder when the error rate of order creation exceeds the limit | within 5 minutes when more than 2% of order attempts fail | Alarm drill in the stage environment | US-P2-08 |
| NFR-16 | Auditability | The system shall retain the log of operator decisions | 12 months | Retention configuration check | US-P3-02, US-P3-03, US-P3-04 |
| NFR-17 | Notification | The system shall deliver order and application notifications | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | US-P1-06, US-P1-07, US-P3-02 |
| NFR-18 | Capacity | The system shall store listing images | up to 5 MB per image and 8 images per listing | Upload test with boundary files | US-P1-03 |
