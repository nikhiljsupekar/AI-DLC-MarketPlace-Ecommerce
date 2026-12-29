# Sequence: Seller publishes a listing and ships the first order

Discovery lineage: step 5 of 9 | Upstream: persona designs, MVP scope, journeys | Date: 2026-10-08

Journey: P1-J1
Stories: US-P1-02, US-P1-03, US-P1-04, US-P1-06, US-P1-07

## Participants
| Name | Type | Cloud service | Container |
|---|---|---|---|
| Seller | actor | not applicable | not applicable |
| Console Web | container | Cloud Run | Console Web |
| API Entry | container | API Gateway | API Entry |
| Identity Service | container | Identity Platform | Identity Service |
| Catalogue Service | container | Cloud Run functions | Catalogue Service |
| Image Store | infrastructure | Cloud Storage | Image Store |
| Event Bus | infrastructure | Pub/Sub | Event Bus |
| Discovery Service | container | Cloud Run | Discovery Service |
| Ordering Service | container | Cloud Run | Ordering Service |
| Notification Service | container | Cloud Run functions and Cloud Tasks | Notification Service |
| Marketplace Store | infrastructure | Firestore | Marketplace Store |

## Diagram
```mermaid
sequenceDiagram
  actor Sel as Seller
  participant CW as Console Web
  participant GW as API Entry
  participant ID as Identity Service
  participant CS as Catalogue Service
  participant IS as Image Store
  participant EB as Event Bus
  participant DS as Discovery Service
  participant OS as Ordering Service
  participant NS as Notification Service
  participant DB as Marketplace Store
  Sel->>CW: Save the listing details
  CW->>GW: Save draft with the token
  GW->>ID: Verify the token and the seller role
  ID-->>GW: Token valid
  GW->>CS: Route the draft
  CS->>DB: Check the seller is approved and store the draft
  CS-->>CW: Draft saved with no missing field
  Sel->>CW: Add photos
  CW->>CS: Ask for a signed upload link
  CS-->>CW: Link while fewer than 8 photos exist
  CW->>IS: Upload the photo with its alternative text
  Sel->>CW: Publish the listing
  CW->>GW: Publish request
  GW->>CS: Route the publish
  CS->>DB: Mark the listing published
  CS->>EB: Publish listing-published
  EB->>DS: Deliver listing-published
  DS->>DB: Create the product document with search tokens
  CS-->>CW: Listing is live
  EB->>NS: Deliver order-paid for the seller
  NS-->>Sel: Notify the seller of the new order within 5 minutes
  Sel->>CW: Open the order and enter carrier and tracking reference
  CW->>GW: Mark shipped
  GW->>OS: Route the shipment
  OS->>DB: Set the seller order to shipped
  OS->>EB: Publish order-shipped
  EB->>NS: Deliver order-shipped
  NS-->>Sel: Customer is told the order is on its way
  alt Seller not approved or required fields missing
    CS-->>CW: Refused with the list of missing fields or not approved
    CW-->>Sel: Error state naming what to fix
  else Event cannot be published
    CS->>EB: Retry the event until accepted
    CS-->>CW: Listing saved and shown once the event is delivered
  else Shipment details invalid
    OS-->>CW: Refused because carrier or tracking reference is empty
    CW-->>Sel: Keep the typed values and show what is missing
  end
```

## Notes
- Failure branches shown: unapproved seller or missing fields (FR-4, FR-48), a lost event that is retried so Discovery catches up, and an invalid shipment (FR-14).
- Publishing shows the product to customers after Discovery has copied it; the copy can lag by seconds (domain model BC-4).
- Categories and their extra fields are read from data, so a niche or general catalogue (D1 Proposed) needs no change to this flow.
