# Persona Design: P4 Support agent (future persona)

Discovery lineage: step 4 of 9 | Upstream: domain-model.md, architecture-choices.md, security-baseline.md, journeys, UX artifacts | Date: 2026-10-08

Cloud: GCP. Style: Serverless. Stories: US-P4-01, US-P4-02.

Status: FUTURE persona. The support agent appears when order volume exceeds what the operator can handle alone (assumption: about 100 disputes a month). Both stories are Could with no written requirement (PRD gap G7) and have no screens; this design is light and records how the persona would be served so that the later requirement has a home. No container is added for it: the agent reuses the console shell, the Returns and Disputes Service and the audit trail.

Assumptions and dependencies: all of the Product Manager's decisions D1 to D13 are Proposed, so the recommended options are used as defaults. D1 (niche or general) is kept flexible by holding categories and their extra listing fields as data (ADR-0004); D5 (hosted checkout of one provider) is kept flexible by confining the provider to the Payment Service (ADR-0004). The primary database Firestore is derived and not yet confirmed by the user (open decision OD-1, ADR-0003).

## Business architecture
| Capability | Value | Stories |
|---|---|---|
| Work the case queue oldest first | No case waits too long once volume exceeds the operator's capacity | US-P4-01 |
| Reply, refund within a limit, or escalate | Cases are closed correctly and refunds above the limit are blocked | US-P4-02 |

Bounded contexts served: BC-9 Returns and Disputes (future), BC-1 Accounts and Access (a support-agent role to add), BC-12 Audit and Trade Insight.

## Process architecture
| Step | Actor | Action | Component | Story |
|---|---|---|---|---|
| 1 | Support agent | Signs in and opens the case queue | Console Web | US-P4-01 |
| 2 | Returns and Disputes Service | Lists open cases oldest first with age, type and parties | Returns and Disputes Service | US-P4-01 |
| 3 | Support agent | Replies to a case, refunds up to the agent's limit or escalates to the operator | Returns and Disputes Service | US-P4-02 |
| 4 | Payment Service | Refunds the customer when the refund is within the limit | Payment Service | US-P4-02 |
| 5 | Notification Service | Tells both parties the decision | Notification Service | US-P4-02 |

## Infrastructure architecture
| Component | Cloud service | Purpose | Scaling | Failure mode | Observability |
|---|---|---|---|---|---|
| Console Web | Cloud Run | Serves the one console with role-based navigation for sellers and the operator, built from the design system | Scales per request and to zero when idle; the console has far fewer users than the storefront | Cold start adds delay; an unavailable instance shows the error state with a retry | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| API Entry | API Gateway | Is the one public entry for the storefront and the console: routes calls, checks tokens, applies rate limits and quotas | Managed by the provider; scales with requests | If unavailable every call fails and the screens show the error state; calls over the quota are refused with a retry-after hint | Request, error and refusal counts in Cloud Monitoring; access logs in Cloud Logging |
| Identity Service | Identity Platform | Registers accounts, verifies email addresses, signs people in, holds salted password hashes and requires a second factor for operators | Managed by the provider | If unavailable sign-in and registration fail while signed-in sessions carry on until their token expires | Sign-in and failure counts in Cloud Monitoring; audit logs in Cloud Audit Logs |
| Returns and Disputes Service | Cloud Run functions | Handles requests to cancel or return, the seller's answer, disputes settled by the operator and, in future, support-agent cases | Scales per request and to zero when idle | A function error fails the request; a case keeps its last saved state and no refund is asked twice | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Payment Service | Cloud Run functions and Secret Manager | Is the only part that knows the payment provider: starts a hosted payment, accepts the confirmation once and issues refunds | Scales per request and to zero when idle | If the provider is unavailable the customer is told payment cannot start and the cart stays; a lost confirmation is repaired by asking the provider for the outcome | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Audit and Insight Service | Cloud Run functions, Cloud Logging and Cloud Scheduler | Keeps the unchangeable record of operator decisions for 12 months and computes trade figures and listing performance | Scales with the number of events; a scheduled run refreshes figures | If an audit entry cannot be written the operator action is refused rather than done unrecorded | Request count, latency and errors in Cloud Monitoring; logs in Cloud Logging |
| Notification Service | Cloud Run functions and Cloud Tasks | Turns events into messages to sellers, customers and the operator and records the delivery outcome | Scales with the number of events; Cloud Tasks smooths bursts | If delivery fails it is retried with back-off for up to 5 minutes and then marked failed; the event it tells about is never blocked | Delivery time and failure counts in Cloud Monitoring; alert if the 95th percentile exceeds 5 minutes |
| Marketplace Store | Firestore | Holds the documents of every context, each owned by one service | Serverless; scales with operations | Contention on one document is retried; unavailable store fails writes and the services return a failure | Read, write and latency metrics in Cloud Monitoring |

### Environments
| Environment | Purpose | Data |
|---|---|---|
| development | Build and try changes by each developer | Synthetic data only |
| stage | Run load, security, restore and alarm tests before release (NFR-1 to NFR-3, NFR-11, NFR-15) | Synthetic data only, volume of 50000 listings |
| production | Serve real users | Real data, encrypted at rest |

## Data architecture
| Entity | Context | Store | Access pattern | Retention | Classification | Backup |
|---|---|---|---|---|---|---|
| Account | BC-1 | Identity Platform and Firestore | Read by account id at sign-in; written at registration, verification and role grant | Until a verified deletion request, then removed within 30 days (NFR-12) | Personal | Firestore scheduled backups and point-in-time recovery; identity records can be exported |
| Case | BC-9 | Firestore | Read by order, seller, status and age; written by customer, seller and operator | Kept with the order | Personal | Firestore scheduled backups and point-in-time recovery |
| Audit entry | BC-12 | Firestore and Cloud Logging | Appended once per operator decision; read by subject and time; never changed | 12 months (NFR-16), then removed | Internal and personal | Firestore scheduled backups; log bucket retention set to 12 months or more |
| Notification | BC-11 | Firestore | Written once per event and recipient; read by recipient for troubleshooting | 90 days (assumption) | Personal | Not backed up; can be rebuilt from events |

Test data: synthetic accounts, listings, orders and stock created by a seed routine in the development and stage environments (50000 listings in stage); never copied from production.

## C4 model

### Level 1: System context
```mermaid
C4Context
  title Support agent context
  Person(p, "Support agent", "Works the case queue and resolves or escalates cases within a refund limit (future)")
  System(sys, "E-commerce Marketplace", "Two-sided marketplace of approved sellers and customers, run by an operator")
  System_Ext(prov, "Payment provider hosted page", "Takes card details so the marketplace never holds them")
  Rel(p, sys, "Uses")
  Rel(sys, prov, "Starts a hosted payment and receives the confirmation")
```

### Level 2: Containers
```mermaid
C4Container
  title E-commerce Marketplace containers on GCP, serverless: Support agent
  Person(p, "Support agent", "Works the case queue and resolves or escalates cases within a refund limit (future)")
  Container(csw, "Console Web", "Cloud Run", "Serves the seller and operator console screens SCR-10 to SCR-22")
  Container(gw, "API Entry", "API Gateway", "Single public entry that checks and routes every call")
  Container(idp, "Identity Service", "Identity Platform", "Registers, signs in and verifies accounts")
  Container(ret, "Returns and Disputes Service", "Cloud Run functions", "Handles cancellation and return requests and disputes")
  Container(pay, "Payment Service", "Cloud Run functions and Secret Manager", "Takes each payment once through the provider's hosted page")
  Container(aud, "Audit and Insight Service", "Cloud Run functions, Cloud Logging and Cloud Scheduler", "Keeps the operator audit trail for 12 months and computes trade figures")
  Container(not, "Notification Service", "Cloud Run functions and Cloud Tasks", "Tells people about events within 5 minutes")
  ContainerDb(db, "Marketplace Store", "Firestore", "Holds accounts, listings, orders and all other documents")
  System_Ext(prov, "Payment provider hosted page", "External: card entry and confirmation")
  Rel(p, csw, "Uses")
  Rel(csw, gw, "Calls with the session token")
  Rel(gw, idp, "Verifies the token")
  Rel(gw, ret, "Routes request and dispute calls")
  Rel(gw, aud, "Routes figure requests")
  Rel(csw, idp, "Signs in with a second factor")
  Rel(ret, pay, "Asks for a refund")
  Rel(pay, db, "Reads and writes")
  Rel(ret, db, "Reads and writes")
  Rel(not, db, "Reads and writes")
  Rel(aud, db, "Reads and writes")
  Rel(pay, prov, "Starts a hosted payment and receives the signed confirmation")
```

### Level 3: Components
```mermaid
C4Component
  title Returns and Disputes Service components
  Container_Boundary(retb, "Returns and Disputes Service") {
    Component(queue, "Case lister", "Function", "Lists open cases oldest first")
    Component(reply, "Reply recorder", "Function", "Records a reply and notifies both parties")
    Component(limit, "Limit checker", "Function", "Blocks a refund above the agent's limit")
    Component(escalate, "Escalator", "Function", "Hands a case to the operator")
  }
  Rel(queue, reply, "Agent opens a case")
  Rel(reply, limit, "Refund proposed")
  Rel(limit, escalate, "Above the limit")
```

### Level 4: Code (algorithms)
#### Algorithm: Console Web
Inputs: the address requested, the user's session token with its role, and what the user types or chooses.
Outputs: the console screens with their loading, empty, error, dialog and default states.
1. Read the role from the session; show only the navigation items of that role (seller screens SCR-10 to SCR-15, SCR-21, SCR-22; operator screens SCR-16 to SCR-20) and refuse any other address with a not-allowed screen.
2. Ask the API Entry for the data of the screen, passing the token; show the loading state while waiting.
3. Render lists as paginated tables of a stated page size; the server does the search, sort and filter.
4. For every operator action (reject, remove, settle, change commission) open the dialog and keep the confirm control disabled until the reason has at least 10 characters.
5. Send the action to the API Entry and show the result, who did it and when.
6. After a photo is uploaded, show the listing preview with all attached photos and their alternative text.
Failure handling: On a failed request show the error state and keep the form content; a refused action shows the reason it was refused.

#### Algorithm: API Entry
Inputs: a call with a path, a token and a body.
Outputs: the response of the service the call was routed to, or a refusal.
1. Accept the call only over an encrypted connection of TLS 1.2 or higher.
2. Apply the rate limit and quota of the caller; refuse the call with a retry-after hint when exceeded.
3. Ask the Identity Service to verify the token and read the role from its signed claims; calls to public screens data skip this step.
4. Refuse the call if the route needs a role the caller does not hold.
5. Route the call to the service that owns the route and return its response.
Failure handling: On an unknown route return not found; on an invalid token return not signed in; on a service failure return a failure the screen can show, never internal detail.

#### Algorithm: Identity Service
Inputs: a registration, a sign-in, an email verification or a token to check.
Outputs: a verified account, a token with role claims, or a verdict on a token.
1. For a registration, create the account with the email address and a salted hash of the password, and send a verification message; refuse a second account for the same email address.
2. Refuse sign-in until the email address is verified.
3. For a sign-in, check the credentials; for an operator also check the second factor; issue a token with an expiry time and signed role claims.
4. For a token check, verify the signature and expiry and return the claims.
Failure handling: If the managed service is unavailable return a rejection that tells the person to retry later; never fall back to unverified access.

#### Algorithm: Returns and Disputes Service
Inputs: a request with a reason, a seller's answer with a reason, an operator's dispute decision with a reason, or (future) an agent's reply or escalation.
Outputs: a case with its status and decision, or a refund request to the Payment Service.
1. For a request, ask the Ordering Service for the order status and delivery date and accept the request only if the order is not delivered or is within the return period (14 days, D7); send it to the seller and show the customer its status.
2. For the seller's answer, require a reason; record accept or decline once and close or keep the case.
3. For an operator's dispute decision, check the caller is an operator and the reason has at least 10 characters; record refund or rejection once.
4. When a refund is decided, or a seller accepts a cancellation or return request, ask the Payment Service for the refund and record its outcome; publish case events for notification and audit.
5. For a dispute, return the order history (order, payment, shipment and case events) for the operator to review before deciding.
6. (Future) For a support agent, list open cases oldest first with age, type and parties.
7. (Future) For an agent's reply, record it and notify both parties; refund up to the agent's limit through the Payment Service, block a refund above the limit and escalate it to the operator.
Failure handling: If the refund fails, keep the decision and mark the refund as pending repair; never reopen a closed case.

#### Algorithm: Payment Service
Inputs: a request to start a payment for an order total, a signed confirmation from the provider, or a refund request.
Outputs: an address of the provider's hosted page, a recorded payment outcome, or a refund outcome.
1. To start a payment, ask the provider for a hosted payment session for the total and the order reference, store only the provider's reference and return the address of the hosted page.
2. On a confirmation, verify its signature with the secret held in Secret Manager; reject it if the signature is wrong.
3. Record the outcome once per order reference; a repeated confirmation returns the earlier result and creates no second payment.
4. For a refund, check the amount does not exceed the amount paid less earlier refunds, ask the provider to refund, and record the outcome.
5. Publish a payment-confirmed, payment-failed or refund-issued event; never store or log card data.
Failure handling: If the provider does not answer within the time limit mark the outcome unknown, ask the provider for the status later, and never take a second payment meanwhile.

#### Algorithm: Audit and Insight Service
Inputs: decision events with operator, subject, reason and time; order, listing, seller and case events; a request for trade figures.
Outputs: an audit entry, updated counters, or figures for a chosen period.
1. On a decision event store an audit entry with operator, subject, reason of at least 10 characters and time; refuse an entry without a reason.
2. Never change or delete an entry within 12 months; a scheduled run removes entries older than 12 months.
3. On order, seller, listing and case events update counters per day: completed orders, active sellers, new listings, repeat customers and open disputes.
4. For a figures request, add the daily counters over the chosen period and return them.
Failure handling: If the entry store is unavailable the deciding service refuses the action and tells the operator to retry; counters are rebuilt from events if they drift.

#### Algorithm: Notification Service
Inputs: an event such as order paid, order shipped, application decided, listing removed or dispute decided.
Outputs: a message to the right recipient and a recorded delivery outcome.
1. Pick the recipients of the event (for example the seller whose product was paid for, the customer whose order was shipped, or both parties of a decided dispute) from the event itself.
2. Create one notification per event and recipient, so a repeated event sends nothing twice.
3. Build the message from a template with the reason or reference carried in the event, and hand it to the delivery channel through Cloud Tasks.
4. Record delivered or failed; retry failures with back-off until 5 minutes have passed.
Failure handling: On repeated failure mark the notification failed and raise an alert; screens never depend on notifications.

## Non-functional requirements
| ID | Attribute | Requirement | Target | Verification | Source |
|---|---|---|---|---|---|
| P4-NFR-1 | Performance efficiency | The system shall display the case queue after the agent opens it | within 2 seconds for 95% of requests (assumption: same as the console) | Load test in the stage environment with 100 open cases | PRD NFR-1; assumption |
| P4-NFR-2 | Reliability | The system shall keep the case queue available to agents | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 |
| P4-NFR-3 | Reliability | The system shall recover cases after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 |
| P4-NFR-4 | Security | The system shall block a refund above the agent's limit | 100% of refunds above the limit blocked in a test of 20 cases | Automated test in the stage environment | US-P4-02 |
| P4-NFR-5 | Security | The system shall deny agent functions to accounts without the support-agent role | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | PRD NFR-9 |
| P4-NFR-6 | Security | The system shall retain the log of agent and operator decisions | 12 months | Retention configuration check | PRD NFR-16 |

## Security controls for this persona
- SC-1, SC-2, SC-3 for identity: a support-agent role to be added to the account roles, checked on the server.
- SC-12 so every agent decision is recorded with reason and kept 12 months; SC-11 for the platform audit history.
- SC-9, SC-10 for the single public entry; SC-6 for encrypted connections.
- SC-7 and SC-18 for refunds: no card data is held and the provider's confirmation is verified.
- SC-14 for recovery of cases; SC-17 for validating replies and amounts.

## Sequence diagrams
None: this persona's journey is not in the top 3 (rank order: P2-J1, P1-J1, P3-J1).

## Traceability
| Item | Component | Screens | Notes |
|---|---|---|---|
| US-P4-01 | Console Web, API Entry, Returns and Disputes Service, Marketplace Store | none | Future surface; no screen designed (screen inventory, stories without a screen) |
| US-P4-02 | Console Web, API Entry, Returns and Disputes Service, Payment Service, Notification Service, Audit and Insight Service, Marketplace Store | none | Future surface; no screen designed; refund limit enforced by the Returns and Disputes Service |
| FR-58 | Console Web, API Entry, Returns and Disputes Service, Marketplace Store | none | Requirement of US-P4-01 |
| FR-59 | Console Web, API Entry, Returns and Disputes Service, Payment Service, Notification Service, Audit and Insight Service, Marketplace Store | none | Requirement of US-P4-02 |
