# Architecture Choices: E-commerce Marketplace

Discovery lineage: step 2 of 9 | Upstream: domain-model.md, PRD, UX handover pack | Date: 2026-10-08

The user answered questions 1 and 2 in the instruction that started this Architect run, before the skill asked. Their words as given: Scaling: "Pay as usage grows". Cloud: GCP. The skill's exact option label for the first answer is "Pay as the usage grows"; the recorded answer is that option. The user instructed that the architecture style and the database class are derived from these two answers. On question 3 (database) the user answered "Not yet": Firestore stays the derived choice, is not confirmed by the user, and the confirmation is an open decision (OD-1 below).

Open decision OD-1 (owner: Product owner, the user): confirm Firestore as the primary database, or choose another approach. Until then the database is a derived, unconfirmed choice and ADR-0003 stays Proposed.

## Questions asked
| # | Question | Options offered | Answer | Asked of | Date |
|---|---|---|---|---|---|
| 1 | How should the system scale and be paid for? | Pay as the usage grows; Pre-provisioned | Pay as the usage grows | Product owner (the user, answered in the run instruction) | 2026-10-08 |
| 2 | Which cloud should the solution use? | AWS; GCP | GCP | Product owner (the user, answered in the run instruction) | 2026-10-08 |
| 3 | The recommended database is Firestore. Do you accept it? | Accept; no other option exists for this cloud and style | Not yet | Product owner (the user) | 2026-10-08 |

## Choices
Scaling model: Pay as the usage grows
Cloud: GCP
Architecture style: Serverless
Primary database: Firestore
Database confirmed by user: no

## Derived design
- Pay as the usage grows gives a serverless architecture: compute is billed by use and scales to zero when idle (Cloud Run request-based billing, [Google](https://cloud.google.com/run/pricing)). Compute for the pilot is Cloud Run and Cloud Run functions; asynchronous work uses Pub/Sub and Cloud Tasks.
- The database is chosen from the serverless options for GCP. Firestore is serverless and billed on operations and storage, so cost follows usage ([Google](https://cloud.google.com/products/firestore)). It is the only database in the catalogue for GCP and serverless; Cloud SQL and AlloyDB for PostgreSQL are provisioned instances and belong to the pre-provisioned style, which the user did not choose.
- Access patterns are assumed (gap AG2), from the PRD and the domain model: documents are read and written by identifier and owner (account, cart, order, seller order, listing, stock level); browse and search of 50000 listings are read-only copies in Discovery shaped for the query (category, price range, rating, normalised keyword tokens); stock changes and order placement use transactions on one stock-level document so that 100 simultaneous orders for the last unit sell exactly one (NFR-10); audit entries are append-only and kept 12 months (NFR-16).
- Known limit, raised as an open risk: Firestore has no native full-text search. The pilot assumes keyword search by matching normalised title and description tokens stored with each product (adequate for 500 concurrent users and 50000 listings, NFR-1 and NFR-2); a dedicated search product is not in the catalogue and would need a new recorded decision if the target is missed. Ad hoc reporting across collections (trade figures, FR-54) is served by counters maintained from events, not by scans.
- Costs are indicative tiers from provider documentation, not quotes (gap AG1). The lowest-cost tier is used for the pilot; scale-to-zero compute and usage-priced storage keep idle cost near zero.
- Dependencies on Proposed decisions (all of D1 to D13 are Proposed): D5 hosted checkout of one provider is kept behind a payment boundary (ADR-0004); D1 niche or general is kept as category data (ADR-0004). Defaults are recorded as assumptions: pilot scale 500 concurrent users and 50000 listings (D9), operator actions need a reason and are audited for 12 months (NFR-16), one country, one currency, one language (D4).

## Database options considered
Weights: 30/20/20/15/15
| Option | Value | Fit | Effort | Risk | Evolvability | Weighted |
|---|---|---|---|---|---|---|
| Firestore | 4 | 3 | 4 | 3 | 4 | 3.65 |

Only one option exists in the catalogue for GCP and serverless, so there is no ranking to compare, and the checker accepts one scored option in that case. Fit scores 3 and Risk scores 3 because of the missing native full-text search and the limited ad hoc queries (see Derived design). Not eligible under the user's rule: Cloud SQL and AlloyDB for PostgreSQL (provisioned, pre-provisioned style).

## Decision records
| ID | Title | File | Status |
|---|---|---|---|
| ADR-0001 | Serverless style from the pay-as-usage-grows model | `docs/architecture/adr/0001-serverless-style.md` | Accepted |
| ADR-0002 | GCP as the cloud | `docs/architecture/adr/0002-gcp-cloud.md` | Accepted |
| ADR-0003 | Firestore as the primary database | `docs/architecture/adr/0003-firestore.md` | Proposed |
| ADR-0004 | Keep the payment provider and the category model replaceable | `docs/architecture/adr/0004-flexible-payment-and-categories.md` | Proposed |
| ADR-0005 | Keyword search over stored tokens for the pilot | `docs/architecture/adr/0005-keyword-search-over-tokens.md` | Proposed |
