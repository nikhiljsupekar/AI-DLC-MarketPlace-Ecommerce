# Test Scenarios: E-commerce Marketplace

Discovery lineage: step 2 of 7 | Upstream: requirements analysis, journeys, persona designs, API surface | Date: 2026-10-14

Complexity formula: steps + 2 x artifacts + stories. Order: ascending complexity; ties by priority (Must first), then by journey. Build and test the scenarios in this order.

## Scenarios
| Order | Scenario | Name | Journey | Persona | Stories | Artifacts | Steps | Complexity | Priority | File | Why here |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | TS-01 | Support agent resolves or escalates a customer or seller case, deferred from release 1 | P4-J1 | P4 | US-P4-01, US-P4-02 | API Entry, Audit and Insight Service, Console Web, Event Bus, Inventory Service, Marketplace Store, Notification Service, Ordering Service, Payment Service, Returns and Disputes Service, Settlement Service | 2 | 26 | Could | `scenarios/ts-01-resolve-a-customer-or-seller-case.md` | Lowest complexity: only 2 steps; both stories are Could or Won't with no screen or API in release 1, so the scenario is written for completeness and scope questions are open in the requirements analysis |
| 2 | TS-02 | Operator sets categories and commission, decides on sellers, listings and disputes, and reads the dashboard | P3-J1 | P3 | US-P3-01, US-P3-02, US-P3-03, US-P3-04, US-P3-05 | API Entry, Account and Seller Service, Audit and Insight Service, Catalogue Service, Console Web, Discovery Service, Event Bus, Image Store, Inventory Service, Marketplace Store, Notification Service, Ordering Service, Payment Service, Returns and Disputes Service, Settlement Service | 5 | 40 | Must | `scenarios/ts-02-keep-the-marketplace-safe-and-healthy.md` | Shortest Must journey: 5 steps, but it introduces the operator role, the reason rule of 10 characters and the 12 month audit; needs approved sellers and listings seeded |
| 3 | TS-03 | Customer finds a product, registers, pays and tracks the order to delivery | P2-J1 | P2 | US-P2-01, US-P2-02, US-P2-03, US-P2-04, US-P2-05, US-P2-06, US-P2-07, US-P2-08, US-P2-09, US-P2-10, US-P2-11, US-P2-12 | API Entry, Account and Seller Service, Discovery Service, Event Bus, Identity Service, Image Store, Inventory Service, Marketplace Store, Notification Service, Ordering Service, Payment Service, Reputation Service, Returns and Disputes Service, Settlement Service, Storefront Web | 10 | 52 | Must | `scenarios/ts-03-from-first-visit-to-received-order.md` | Revenue path: adds the identity service, asynchronous checkout (202, order exists once payment is confirmed) and payment; reuses the catalogue seeded by the seller scenario |
| 4 | TS-04 | Seller registers, lists products, publishes, receives an order and ships it | P1-J1 | P1 | US-P1-01, US-P1-02, US-P1-03, US-P1-04, US-P1-05, US-P1-06, US-P1-07, US-P1-08, US-P1-09, US-P1-10, US-P1-11, US-P1-12 | API Entry, Account and Seller Service, Audit and Insight Service, Catalogue Service, Console Web, Discovery Service, Event Bus, Identity Service, Image Store, Inventory Service, Marketplace Store, Notification Service, Ordering Service, Payment Service, Returns and Disputes Service, Settlement Service | 11 | 55 | Must | `scenarios/ts-04-from-sign-up-to-shipped-order.md` | Largest journey: most steps and artifacts, spans onboarding, catalogue, inventory, orders, settlement and returns; built last because it depends on the identity and payment flows proven earlier |

## Journey coverage
| Journey | Persona | Scenario |
|---|---|---|
| P1-J1 | P1 | TS-04 |
| P2-J1 | P2 | TS-03 |
| P3-J1 | P3 | TS-02 |
| P4-J1 | P4 | TS-01 |
