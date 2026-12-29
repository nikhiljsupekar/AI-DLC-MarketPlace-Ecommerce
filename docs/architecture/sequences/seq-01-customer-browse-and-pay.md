# Sequence: Customer browses, searches and pays for an order

Discovery lineage: step 5 of 9 | Upstream: persona designs, MVP scope, journeys | Date: 2026-10-08

Journey: P2-J1
Stories: US-P2-01, US-P2-02, US-P2-04, US-P2-06, US-P2-08

## Participants
| Name | Type | Cloud service | Container |
|---|---|---|---|
| Customer | actor | not applicable | not applicable |
| Payment provider hosted page | actor | not applicable | not applicable |
| Storefront Web | container | Cloud Run and Cloud CDN | Storefront Web |
| API Entry | container | API Gateway | API Entry |
| Identity Service | container | Identity Platform | Identity Service |
| Discovery Service | container | Cloud Run | Discovery Service |
| Ordering Service | container | Cloud Run | Ordering Service |
| Inventory Service | container | Cloud Run functions | Inventory Service |
| Payment Service | container | Cloud Run functions and Secret Manager | Payment Service |
| Event Bus | infrastructure | Pub/Sub | Event Bus |
| Marketplace Store | infrastructure | Firestore | Marketplace Store |

## Diagram
```mermaid
sequenceDiagram
  actor Cust as Customer
  actor Prov as Payment provider hosted page
  participant SW as Storefront Web
  participant GW as API Entry
  participant ID as Identity Service
  participant DS as Discovery Service
  participant OS as Ordering Service
  participant IV as Inventory Service
  participant PS as Payment Service
  participant EB as Event Bus
  participant DB as Marketplace Store
  Cust->>SW: Search by keyword with a price filter
  SW->>GW: Search request
  GW->>DS: Route the search
  DS->>DB: Match tokens then filter and sort a page of 24
  DB-->>DS: Matching products
  DS-->>SW: Page of products with total
  Cust->>SW: Open a product and add a quantity to the cart
  SW->>GW: Add to cart with the session token
  GW->>ID: Verify the token
  ID-->>GW: Token valid with role claims
  GW->>OS: Route the cart change
  OS->>IV: Check availability for the quantity
  IV-->>OS: Quantity available
  OS->>DB: Store the cart line grouped by seller
  Cust->>SW: Confirm the delivery address and pay
  SW->>GW: Checkout request
  GW->>OS: Route the checkout
  OS->>IV: Reserve the stock of every line in one transaction
  IV-->>OS: Reserved
  OS->>PS: Start a payment for the total
  PS-->>OS: Address of the hosted payment page
  OS-->>SW: Send the customer to the hosted page
  SW->>Prov: Redirect the customer to enter card details
  Prov-->>PS: Signed confirmation of payment
  PS->>PS: Verify the signature and record the outcome once
  PS->>EB: Publish payment-confirmed
  EB->>OS: Deliver payment-confirmed
  OS->>IV: Turn reservations into sales
  OS->>DB: Create the order and the seller orders
  OS->>EB: Publish order-placed
  OS-->>SW: Order number and status paid
  SW-->>Cust: Confirmation with the order number
  alt Quantity exceeds availability
    IV-->>OS: Refused with the maximum available
    OS-->>SW: Tell the customer the maximum quantity
    SW-->>Cust: Show the maximum available
  else Token invalid
    ID-->>GW: Token rejected
    GW-->>SW: Not signed in
    SW-->>Cust: Send the customer to sign in and keep the cart
  else Payment failed or provider timeout
    Prov-->>PS: Payment failed or no answer within the time limit
    PS->>EB: Publish payment-failed
    EB->>OS: Deliver payment-failed
    OS->>IV: Release the reservations
    OS-->>SW: Payment not taken and the cart is intact
    SW-->>Cust: Error state with a retry
  end
```

## Notes
- Failure branches shown: stock refused at add to cart (US-P2-06), invalid token, and failed or timed-out payment with release of the reservations (US-P2-08). A repeated confirmation from the provider records no second payment (FR-34).
- The order is created only after the signed confirmation, so the 5-second target (NFR-3) is measured from that confirmation to the order number.
- The provider's hosted page is an external actor: card data never reaches the system (NFR-8). Embed or redirect is open (D5 Proposed).
- Search is server-side over product documents built for 50000 listings (NFR-2, ADR-0005).
