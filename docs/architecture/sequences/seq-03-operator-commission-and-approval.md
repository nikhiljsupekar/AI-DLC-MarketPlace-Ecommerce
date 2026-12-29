# Sequence: Operator sets the commission and approves a seller

Discovery lineage: step 5 of 9 | Upstream: persona designs, MVP scope, journeys | Date: 2026-10-08

Journey: P3-J1
Stories: US-P3-01, US-P3-02

## Participants
| Name | Type | Cloud service | Container |
|---|---|---|---|
| Operator | actor | not applicable | not applicable |
| Console Web | container | Cloud Run | Console Web |
| API Entry | container | API Gateway | API Entry |
| Identity Service | container | Identity Platform | Identity Service |
| Settlement Service | container | Cloud Run functions | Settlement Service |
| Account and Seller Service | container | Cloud Run functions | Account and Seller Service |
| Event Bus | infrastructure | Pub/Sub | Event Bus |
| Audit and Insight Service | container | Cloud Run functions, Cloud Logging and Cloud Scheduler | Audit and Insight Service |
| Notification Service | container | Cloud Run functions and Cloud Tasks | Notification Service |
| Marketplace Store | infrastructure | Firestore | Marketplace Store |

## Diagram
```mermaid
sequenceDiagram
  actor Op as Operator
  participant CW as Console Web
  participant GW as API Entry
  participant ID as Identity Service
  participant SS as Settlement Service
  participant AS as Account and Seller Service
  participant EB as Event Bus
  participant AU as Audit and Insight Service
  participant NS as Notification Service
  participant DB as Marketplace Store
  Op->>CW: Enter a new commission percentage and a reason
  CW->>GW: Change commission with the token
  GW->>ID: Verify the token and the operator role with second factor
  ID-->>GW: Token valid with the operator role
  GW->>SS: Route the commission change
  SS->>DB: Store the new rate effective for later orders
  SS->>EB: Publish commission-changed with the reason
  EB->>AU: Deliver commission-changed
  AU->>DB: Store the audit entry with operator, reason and time
  SS-->>CW: Rate saved
  Op->>CW: Approve a pending seller application with a reason
  CW->>GW: Decide application
  GW->>AS: Route the decision
  AS->>DB: Move the application from pending to approved and grant the seller role
  AS->>EB: Publish seller-approved with the reason
  EB->>AU: Deliver seller-approved
  AU->>DB: Store the audit entry
  EB->>NS: Deliver seller-approved
  NS-->>Op: Seller is told the decision within 5 minutes
  AS-->>CW: Decision recorded
  CW-->>Op: Show the decision, who made it and when
  alt Reason shorter than 10 characters or rate out of range
    SS-->>CW: Refused with the rule that failed
    CW-->>Op: Confirm control stays disabled and the rule is shown
  else Token invalid or role missing
    ID-->>GW: Token rejected
    GW-->>CW: Not allowed
    CW-->>Op: Not-allowed screen
  else Audit store unavailable
    AU-->>AS: Entry cannot be written
    AS-->>CW: Action refused and nothing is changed
    CW-->>Op: Error state asking to retry
  end
```

## Notes
- Failure branches shown: a missing or short reason (FR-46, NFR-16), an invalid token or missing role (NFR-9), and an unavailable audit store, where the action is refused rather than done unrecorded (SC-12).
- The commission change applies only to orders created after it (FR-45).
- Audit entries are kept 12 months (NFR-16).
