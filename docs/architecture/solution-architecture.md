# Solution Architecture: E-commerce Marketplace

Discovery lineage: step 6 of 9 | Upstream: persona designs, sequences, architecture choices, security baseline, domain model | Date: 2026-10-08 | Version: 0.1

Status: draft. All 13 Product Manager decisions (D1 to D13) are Proposed and the outcome statement is unconfirmed, so this architecture rests on their recommended options as defaults. The database choice is derived and not yet confirmed by the user (open decision OD-1). This document summarises the persona designs and adds no design of its own.

## 1. Purpose and scope
The product is a two-sided e-commerce marketplace: approved sellers list products, customers browse, search and order them from many sellers in one visit, and an operator approves sellers, sets categories and commission, removes rule-breaking listings and settles disputes (PRD section 2). A support agent is a future persona. The pilot is designed for 500 concurrent users and 50000 listings (D9, Proposed), with server-side search, filter and sort, and operator actions that need a reason and are audited for 12 months (NFR-16). This document covers the whole solution at context and container level, the recorded choices, the security baseline, the consolidated non-functional requirements and the links to every persona design and top journey. It does not cover the interfaces of the services (the API Architect's work) or the implementation.

## 2. Architecture choices
Scaling model: Pay as the usage grows
Cloud: GCP
Architecture style: Serverless
Primary database: Firestore
Recorded in `docs/architecture/architecture-choices.md`, answered by the Product owner (the user) on 2026-10-08 for the scaling model and the cloud; the user's words were "Pay as usage grows" and "GCP". The database is derived as the only catalogue option for GCP and serverless; asked whether to accept it the user answered "Not yet", so it is not confirmed (OD-1, ADR-0003 Proposed).

## 3. System context
```mermaid
C4Context
  title E-commerce Marketplace system context
  Person(cust, "Customer", "Browses, searches, orders and pays")
  Person(sel, "Seller", "Applies to sell, lists products, ships orders")
  Person(op, "Marketplace operator", "Approves sellers, sets commission, removes listings, settles disputes")
  Person(agent, "Support agent (future)", "Works the case queue")
  System(sys, "E-commerce Marketplace", "Two-sided marketplace on GCP, serverless")
  System_Ext(prov, "Payment provider hosted page", "Takes card details so the marketplace never holds them")
  Rel(cust, sys, "Browses and orders")
  Rel(sel, sys, "Lists and ships")
  Rel(op, sys, "Governs")
  Rel(agent, sys, "Resolves cases")
  Rel(sys, prov, "Starts a hosted payment and receives the signed confirmation")
```

## 4. Containers
Design system version: 1.0.0 (tokens, components and mockups from `docs/design/tokens`, `docs/design/components` and `docs/design/mockups`; neutral placeholder theme, light theme required).
```mermaid
C4Container
  title E-commerce Marketplace containers on GCP, serverless
  Person(cust, "Customer", "Browses, searches, orders and pays")
  Person(sel, "Seller", "Lists products and ships orders")
  Person(op, "Marketplace operator", "Governs the marketplace")
  Person(agent, "Support agent (future)", "Works the case queue")
  Container(sfw, "Storefront Web", "Cloud Run and Cloud CDN", "Serves the storefront screens SCR-01 to SCR-09")
  Container(csw, "Console Web", "Cloud Run", "Serves the seller and operator console screens SCR-10 to SCR-22")
  Container(gw, "API Entry", "API Gateway", "Single public entry that checks and routes every call")
  Container(idp, "Identity Service", "Identity Platform", "Registers, signs in and verifies accounts")
  Container(acc, "Account and Seller Service", "Cloud Run functions", "Holds accounts' roles, seller applications and decisions")
  Container(cat, "Catalogue Service", "Cloud Run functions", "Manages listings, photos, categories and removals")
  Container(dis, "Discovery Service", "Cloud Run", "Serves browse, search, filter, sort and product pages from read-only product documents")
  Container(inv, "Inventory Service", "Cloud Run functions", "Keeps the truth about units that can be sold")
  Container(ord, "Ordering Service", "Cloud Run", "Holds carts, orders, seller orders, shipments and order status")
  Container(pay, "Payment Service", "Cloud Run functions and Secret Manager", "Takes each payment once through the provider's hosted page")
  Container(set, "Settlement Service", "Cloud Run functions", "Owns the commission rate, fee preview and payout statements")
  Container(ret, "Returns and Disputes Service", "Cloud Run functions", "Handles cancellation and return requests and disputes")
  Container(rep, "Reputation Service", "Cloud Run functions", "Stores ratings and derives seller and product reputation")
  Container(not, "Notification Service", "Cloud Run functions and Cloud Tasks", "Tells people about events within 5 minutes")
  Container(aud, "Audit and Insight Service", "Cloud Run functions, Cloud Logging and Cloud Scheduler", "Keeps the operator audit trail for 12 months and computes trade figures")
  ContainerQueue(bus, "Event Bus", "Pub/Sub", "Carries domain events between services")
  ContainerDb(db, "Marketplace Store", "Firestore", "Holds accounts, listings, orders and all other documents")
  ContainerDb(img, "Image Store", "Cloud Storage", "Holds product photos")
  System_Ext(prov, "Payment provider hosted page", "External: card entry and confirmation")
  Rel(cust, sfw, "Uses")
  Rel(sel, csw, "Uses")
  Rel(op, csw, "Uses")
  Rel(agent, csw, "Uses (future)")
  Rel(sfw, gw, "Calls with the session token")
  Rel(csw, gw, "Calls with the session token")
  Rel(gw, idp, "Verifies the token")
  Rel(gw, acc, "Routes account and seller calls")
  Rel(gw, cat, "Routes listing calls")
  Rel(gw, dis, "Routes browse and search calls")
  Rel(gw, ord, "Routes cart and order calls")
  Rel(gw, set, "Routes fee and payout calls")
  Rel(gw, ret, "Routes request and dispute calls")
  Rel(gw, rep, "Routes rating calls")
  Rel(gw, aud, "Routes figure requests")
  Rel(sfw, idp, "Signs in and registers")
  Rel(csw, idp, "Signs in with a second factor")
  Rel(cat, inv, "Sets stock")
  Rel(ord, inv, "Reserves and sells stock")
  Rel(ord, set, "Reads the commission rate")
  Rel(ord, pay, "Starts a payment")
  Rel(ret, pay, "Asks for a refund")
  Rel(ret, ord, "Reads order status")
  Rel(rep, ord, "Checks the order is delivered")
  Rel(cat, bus, "Publishes listing events")
  Rel(acc, bus, "Publishes application events")
  Rel(ord, bus, "Publishes order events")
  Rel(pay, bus, "Publishes payment events")
  Rel(ret, bus, "Publishes case events")
  Rel(rep, bus, "Publishes rating events")
  Rel(set, bus, "Publishes commission events")
  Rel(bus, dis, "Delivers listing, stock and rating events")
  Rel(bus, set, "Delivers order events")
  Rel(bus, not, "Delivers events to notify")
  Rel(bus, aud, "Delivers decision and order events")
  Rel(acc, db, "Reads and writes")
  Rel(cat, db, "Reads and writes")
  Rel(dis, db, "Reads and writes")
  Rel(inv, db, "Reads and writes")
  Rel(ord, db, "Reads and writes")
  Rel(pay, db, "Reads and writes")
  Rel(set, db, "Reads and writes")
  Rel(ret, db, "Reads and writes")
  Rel(rep, db, "Reads and writes")
  Rel(not, db, "Reads and writes")
  Rel(aud, db, "Reads and writes")
  Rel(cat, img, "Issues signed upload links")
  Rel(sfw, img, "Loads photos through the edge cache")
  Rel(csw, img, "Uploads photos with a signed link")
  Rel(pay, prov, "Starts a hosted payment and receives the signed confirmation")
```

Eighteen containers serve all four personas: two web containers (storefront and one console with role-based navigation), one public entry, one identity service, eleven services that follow the bounded contexts (Account and Seller, Catalogue, Discovery, Inventory, Ordering, Payment, Settlement, Returns and Disputes, Reputation, Notification, Audit and Insight), one event bus and two stores. Contexts are logical; each service is a set of small functions or a request-billed service that scales to zero.

## 5. Domain and bounded contexts
The domain model ([domain-model.md](domain-model.md)) defines twelve bounded contexts that follow changes in language: BC-1 Accounts and Access, BC-2 Seller Admission, BC-3 Catalogue, BC-4 Discovery, BC-5 Inventory, BC-6 Ordering, BC-7 Payment, BC-8 Settlement and Commission, BC-9 Returns and Disputes, BC-10 Reputation, BC-11 Notification and BC-12 Audit and Trade Insight, with 15 aggregates and a context map of 21 relationships. Every FR and NFR of the PRD is mapped to one context. The product owner has not yet confirmed the boundaries. Two decisions are kept flexible: categories and their extra listing fields are data in Catalogue (D1), and only the Payment context knows the payment provider, behind an Anticorruption Layer (D5, ADR-0004).

## 6. Data architecture overview
All structured data is held as documents in Firestore, each document family owned by one service (accounts, seller applications, listings, categories, stock levels, product documents, carts, orders and seller orders, payment records, commission schedule, settlement entries, cases, ratings, notifications, audit entries and trade counters). Product photos are held in Cloud Storage and served through Cloud CDN. Classification: personal data (accounts, addresses, applications, ratings) and financial references (payment records, settlement entries) are encrypted at rest; seller payout details and delivery addresses use a key we control (SC-5); no card number is ever stored or logged (NFR-8). Retention: accounts until a verified deletion request (removed within 30 days, NFR-12), operator audit entries 12 months (NFR-16), notifications 90 days, orders while the account exists plus 12 months (assumption pending legal review D6). Backup: scheduled backups and point-in-time recovery of Firestore for a recovery point of 24 hours and recovery time of 4 hours (NFR-11). Discovery's product documents are rebuilt from listing documents. Access patterns are assumptions (gap AG2) and keyword search is token matching only (ADR-0005). The details are in each persona design's data architecture.

## 7. Infrastructure overview
The system runs on Google Cloud only. The storefront and the console run on Cloud Run; the storefront also uses Cloud CDN for photos and static files. API Gateway is the single public entry. Identity Platform signs people in. The services run on Cloud Run or Cloud Run functions and are billed by use and scale to zero when idle. Pub/Sub carries domain events; Cloud Tasks smooths and retries notification delivery; Cloud Scheduler runs periodic work; Secret Manager holds secrets; Cloud Monitoring and Cloud Logging provide observability, with alerts on failing order attempts (NFR-15). Sizing target: 500 concurrent users and 50000 listings.

### Environments
| Environment | Purpose | Data |
|---|---|---|
| development | Build and try changes by each developer in a separate Google Cloud project | Synthetic data only |
| stage | Run load, security, restore, alarm and accessibility tests before release (NFR-1 to NFR-3, NFR-5, NFR-6, NFR-11, NFR-15) in a project that mirrors production | Synthetic data only, 50000 listings |
| production | Serve real users | Real data, encrypted at rest |

Configuration and secrets: each environment is a separate Google Cloud project with its own settings (region, currency and number format, page size of 24, return period, quotas) kept outside the code and changed without a rebuild; secrets (the payment provider's signing secret and keys) are kept in Secret Manager per environment, read only by the named service account of the service that needs them, never in code, configuration files or logs (SC-15); the payment provider's test mode is used in development and stage.
Delivery constraints: infrastructure is described as code and reviewed; services are deployed independently and promoted development, stage, production, with stage tests passed before production; Cloud Run revisions allow a gradual rollout and a rollback; the launch plan's rollback trigger is more than 2% of order attempts failing for 10 minutes; database indexes and document shapes are changed before the code that needs them; every build runs the dependency and image scan (SC-16) and attaches the report; no real personal data is copied to development or stage. These are constraints for DevOps; the tooling and the approvers are not yet decided.

## 8. Security baseline
The security baseline ([security-baseline.md](security-baseline.md)) has 19 controls across the eight layers (identity, data protection, network, logging, backup, secrets, vulnerability management, application), on Google Cloud services, with 0 paid controls: 8 free and 11 low cost (indicative tiers, not quotes). Highlights: multi-factor sign-in for administrators and operators, role checks on the server, encryption at rest and a key we control for payout details and delivery addresses, TLS 1.2 or higher, no card data (hosted payment page), a 12-month operator audit trail with a reason, scheduled backups with point-in-time recovery, secrets in Secret Manager, build scans, validated input, signed and idempotent payment confirmations and a transactional stock reservation. Not covered: penetration test, threat modelling, compliance mapping, physical and people controls, a web application firewall, Data Access audit logs, data residency and the email channel.

## 9. Non-functional requirements
Every persona NFR is listed with its persona; each cites the PRD NFR it derives from (NFR-1 to NFR-18 are all cited).
| ID | Attribute | Requirement | Target | Verification | Source | Persona |
|---|---|---|---|---|---|---|
| P1-NFR-1 | Performance efficiency | The system shall display the console pages and save a listing change after the request | within 2 seconds for 95% of requests at 500 concurrent users | Load test in the stage environment | PRD NFR-1 | P1 |
| P1-NFR-2 | Performance efficiency | The system shall show a saved price or stock change to customers after the seller saves it | within 5 seconds for 95% of changes (assumption: the story says immediately) | Timed test from save to product page in the stage environment | US-P1-05; assumption | P1 |
| P1-NFR-3 | Performance efficiency | The system shall deliver the new-order notification to the seller after payment is confirmed | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | PRD NFR-17 | P1 |
| P1-NFR-4 | Reliability | The system shall keep the console available to sellers | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 | P1 |
| P1-NFR-5 | Reliability | The system shall recover seller, listing and order data after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 | P1 |
| P1-NFR-6 | Security | The system shall deny seller functions to accounts without an approved seller role and operator functions to sellers | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | PRD NFR-9 | P1 |
| P1-NFR-7 | Security | The system shall encrypt every connection between the browser and the system | TLS 1.2 or higher on 100% of connections | Security scan of the stage environment | PRD NFR-6 | P1 |
| P1-NFR-8 | Security | The system shall never oversell a listing when a seller lowers stock while customers order | 0 oversold orders in a test of 100 simultaneous orders for the last unit | Concurrency test in the stage environment | PRD NFR-10 | P1 |
| P1-NFR-9 | Functional suitability | The system shall accept listing photos within the stated limits | up to 5 MB per image and 8 images per listing | Upload test with boundary files | PRD NFR-18 | P1 |
| P1-NFR-10 | Usability | The console shall meet WCAG 2.2 Level AA | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | PRD NFR-5 | P1 |
| P1-NFR-11 | Portability | The console shall display every page without horizontal scrolling in the supported browsers | widths from 360 px to 1920 px and 8 browser versions with 0 blocking defects | Responsive and cross-browser test run | PRD NFR-13, NFR-14 | P1 |
| P2-NFR-1 | Performance efficiency | The system shall display a category, search or product page after the request | within 2 seconds for 95% of requests at 500 concurrent users | Load test in the stage environment | PRD NFR-1 | P2 |
| P2-NFR-2 | Performance efficiency | The system shall return search results after the customer submits a keyword | within 1 second for 95% of searches on a catalogue of 50000 listings | Load test in the stage environment | PRD NFR-2 | P2 |
| P2-NFR-3 | Performance efficiency | The system shall confirm an order after the customer pays | within 5 seconds for 95% of orders | Load test in the stage environment | PRD NFR-3 | P2 |
| P2-NFR-4 | Reliability | The system shall be available for customers to browse and order | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 | P2 |
| P2-NFR-5 | Reliability | The system shall recover order and payment data after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 | P2 |
| P2-NFR-6 | Reliability | The system shall alert the on-call responder when order creation fails | within 5 minutes when more than 2% of order attempts fail | Alarm drill in the stage environment | PRD NFR-15 | P2 |
| P2-NFR-7 | Security | The system shall keep card numbers out of its own storage by using the payment provider's hosted entry | 0 card numbers stored or logged | Data inspection and log scan | PRD NFR-8 | P2 |
| P2-NFR-8 | Security | The system shall store customer passwords only as salted hashes | 0 passwords stored in readable form | Code review and data inspection | PRD NFR-7 | P2 |
| P2-NFR-9 | Security | The system shall encrypt every connection between the browser and the system | TLS 1.2 or higher on 100% of connections | Security scan of the stage environment | PRD NFR-6 | P2 |
| P2-NFR-10 | Security | The system shall prevent an order from exceeding the available stock | 0 oversold orders in a test of 100 simultaneous orders for the last unit | Concurrency test in the stage environment | PRD NFR-10 | P2 |
| P2-NFR-11 | Security | The system shall take a payment exactly once however often the confirmation is repeated | 0 duplicate payments in a test of 100 repeated confirmations | Replay test in the stage environment | FR-34; SC-18 | P2 |
| P2-NFR-12 | Security | The system shall delete a customer's personal data after a verified request | within 30 days of the request | Deletion test and audit record | PRD NFR-12 | P2 |
| P2-NFR-13 | Usability | The storefront shall meet WCAG 2.2 Level AA | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | PRD NFR-5 | P2 |
| P2-NFR-14 | Portability | The storefront shall display every page without horizontal scrolling in the supported browsers | widths from 360 px to 1920 px and 8 browser versions with 0 blocking defects | Responsive and cross-browser test run | PRD NFR-13, NFR-14 | P2 |
| P2-NFR-15 | Performance efficiency | The system shall deliver order notifications after the event | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | PRD NFR-17 | P2 |
| P3-NFR-1 | Performance efficiency | The system shall display the console pages and apply an operator action after the request | within 2 seconds for 95% of requests | Load test in the stage environment | PRD NFR-1 | P3 |
| P3-NFR-2 | Performance efficiency | The system shall show the dashboard figures for a chosen period of up to 12 months | within 3 seconds for 95% of requests (assumption) | Load test with 12 months of synthetic counters in the stage environment | US-P3-05; assumption | P3 |
| P3-NFR-3 | Performance efficiency | The system shall deliver the decision notification to the seller after an application decision | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | PRD NFR-17 | P3 |
| P3-NFR-4 | Reliability | The system shall keep the console available to the operator | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 | P3 |
| P3-NFR-5 | Reliability | The system shall recover decisions and audit entries after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 | P3 |
| P3-NFR-6 | Security | The system shall deny operator functions to accounts without the operator role and require a second factor to sign in | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | PRD NFR-9; SC-2 | P3 |
| P3-NFR-7 | Security | The system shall refuse an operator action without a reason | 100% of actions without a reason of at least 10 characters refused | Automated test of each of the 5 operator actions | PRD NFR-16; SC-12 | P3 |
| P3-NFR-8 | Security | The system shall retain the log of operator decisions | 12 months | Retention configuration check | PRD NFR-16 | P3 |
| P3-NFR-9 | Security | The system shall refuse every change or deletion of an audit entry inside the retention period | 0 changed or deleted entries in a test of 100 attempts | Automated test in the stage environment | SC-12 | P3 |
| P3-NFR-10 | Usability | The console shall meet WCAG 2.2 Level AA, including the reason dialogs | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | PRD NFR-5 | P3 |
| P3-NFR-11 | Portability | The console shall display every page without horizontal scrolling in the supported browsers | widths from 360 px to 1920 px and 8 browser versions with 0 blocking defects | Responsive and cross-browser test run | PRD NFR-13, NFR-14 | P3 |
| P4-NFR-1 | Performance efficiency | The system shall display the case queue after the agent opens it | within 2 seconds for 95% of requests (assumption: same as the console) | Load test in the stage environment with 100 open cases | PRD NFR-1; assumption | P4 |
| P4-NFR-2 | Reliability | The system shall keep the case queue available to agents | 99.5% per calendar month | Uptime monitoring over 30 days | PRD NFR-4 | P4 |
| P4-NFR-3 | Reliability | The system shall recover cases after a failure | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | PRD NFR-11 | P4 |
| P4-NFR-4 | Security | The system shall block a refund above the agent's limit | 100% of refunds above the limit blocked in a test of 20 cases | Automated test in the stage environment | US-P4-02 | P4 |
| P4-NFR-5 | Security | The system shall deny agent functions to accounts without the support-agent role | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | PRD NFR-9 | P4 |
| P4-NFR-6 | Security | The system shall retain the log of agent and operator decisions | 12 months | Retention configuration check | PRD NFR-16 | P4 |

## 10. Persona designs
| Persona | Design | Link |
|---|---|---|
| P1 Seller | Console, listings, orders, returns and payouts | [p01-seller-design.md](personas/p01-seller-design.md) |
| P2 Customer | Storefront, search, cart, checkout with hosted payment, orders | [p02-customer-design.md](personas/p02-customer-design.md) |
| P3 Marketplace operator | Approvals, categories and commission, removals, disputes, dashboard, audit | [p03-marketplace-operator-design.md](personas/p03-marketplace-operator-design.md) |
| P4 Support agent (future) | Case queue and resolution within a refund limit | [p04-support-agent-design.md](personas/p04-support-agent-design.md) |

## 11. Top journeys
Selected from the Product Manager's MVP ranking by script ([index.md](sequences/index.md)).
- P2-J1 customer browses, searches and pays: [seq-01-customer-browse-and-pay.md](sequences/seq-01-customer-browse-and-pay.md)
- P1-J1 seller publishes a listing and ships the first order: [seq-02-seller-publish-and-ship.md](sequences/seq-02-seller-publish-and-ship.md)
- P3-J1 operator sets the commission and approves a seller: [seq-03-operator-commission-and-approval.md](sequences/seq-03-operator-commission-and-approval.md)

## 12. Decisions
Architecture decision records in `docs/architecture/adr/`:
- ADR-0001 Serverless style from the pay-as-usage-grows model (Accepted): [0001-serverless-style.md](adr/0001-serverless-style.md)
- ADR-0002 GCP as the cloud (Accepted): [0002-gcp-cloud.md](adr/0002-gcp-cloud.md)
- ADR-0003 Firestore as the primary database (Proposed, awaiting the user): [0003-firestore.md](adr/0003-firestore.md)
- ADR-0004 Keep the payment provider and the category model replaceable (Proposed): [0004-flexible-payment-and-categories.md](adr/0004-flexible-payment-and-categories.md)
- ADR-0005 Keyword search over stored tokens for the pilot (Proposed): [0005-keyword-search-over-tokens.md](adr/0005-keyword-search-over-tokens.md)

Product Manager decisions D1 to D13 are all Proposed (`docs/product/decision-log.md`). Those that shape this architecture and the default used:
| Decision | Default used | Effect if the owner decides otherwise |
|---|---|---|
| D1 niche or general | Niche of related categories; categories and extra fields are data | Same model; more categories and field sets |
| D2, D3 commission, operator collects payment, seller ships | Commission per order fixed on the order | Another fee model changes Settlement only; operator fulfilment adds a context |
| D4 one country, currency, language | One currency setting, English | More currencies change amounts and settlement |
| D5 hosted checkout of one provider | Hosted page, confined to the Payment Service | Another or several providers change Payment only; own card handling is rejected by NFR-8 |
| D7 14-day returns | Return period is a value in Returns and Disputes | Change of value; D6 legal review may set a minimum |
| D8 registration required | Account needed at checkout | Guest checkout adds an order owner that is not an account |
| D9 pilot scale 500 users, 50000 listings | Sizing and search design | Larger scale may need a search product and reserved capacity |
| D11 operator approves each seller | Approval gate before publishing | Moderation after listing removes the gate |
| D13 WCAG 2.2 Level AA | Target for every screen | None in the architecture |

## 13. Risks and open questions
| Item | Type | Owner | Revisit trigger |
|---|---|---|---|
| OD-1 Confirm Firestore as the primary database (the user answered "Not yet") | Open decision | Product owner (the user) | Before the Developer plans the stack |
| Accept or change the 13 Proposed Product Manager decisions D1 to D13 and confirm the outcome statement | Open decision | Product owner | Before the build starts |
| Confirm the 12 bounded contexts of the domain model | Open decision | Product owner | Before the API Architect fixes service boundaries |
| Keyword search over tokens may miss NFR-2 (1 second on 50000 listings) or give poor relevance; no search product is in the catalogue (ADR-0005) | Risk | Architect with Developer | First load test in the stage environment |
| Payment provider not chosen; embed or redirect open; single-page checkout at 360 px unproven (PRD gap G4) | Open question | Product owner and Architect | Before checkout sign-off |
| No legal review of tax, consumer-protection and data-protection rules; retention periods for orders are assumptions (D6, PRD gap G3) | Risk | Product owner with legal adviser | Before the pilot opens |
| Data residency and region not stated; one region of the pilot country assumed | Open question | Product owner | Before the first deployment |
| Email delivery channel for notifications has no service in the catalogue; NFR-17 depends on it | Open question | Architect and Product Manager | Before notification build |
| Cost tiers are indicative, not quotes; access patterns are assumed (gaps AG1, AG2) | Risk | Architect | After the first month of pilot usage |
| Riskiest product assumptions AS-1 to AS-4 untested with real sellers and customers (PRD gap G2) | Risk | Product owner | Start of roadmap item RM-1 |
| Cold starts may add latency to the first request after idle; sizing for 500 concurrent users is untested | Risk | Architect with Developer | First load test in the stage environment |
| Diagrams are checked for structure, not rendered (gap AG3); the baseline is not a security assessment (gap AG4) | Limit | Architect | Before release |
