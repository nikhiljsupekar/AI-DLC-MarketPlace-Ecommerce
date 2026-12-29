# AI-DLC MarketPlace E-commerce

A two-sided online marketplace: approved **sellers** list products, **customers** browse, search, order and track them, and a marketplace **operator** approves sellers, moderates listings and sets commission.

It is built as serverless microservices on **Google Cloud**, with two **React** web applications, **Node.js** services and **Terraform** infrastructure. It was produced with an AI-driven development life cycle (AI-DLC), and the documents of every step are in [`docs/`](docs/).

## Contents

- [Project status](#project-status)
- [Users and use cases](#users-and-use-cases)
- [System architecture](#system-architecture)
- [Components](#components)
- [Layered structure](#layered-structure)
- [Key flows](#key-flows)
- [Events](#events)
- [Technology stack](#technology-stack)
- [Project folder structure](#project-folder-structure)
- [Run it locally](#run-it-locally)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security](#security)
- [Documentation map](#documentation-map)

## Project status

This is a work in progress, not a production system.

| Area | State |
|---|---|
| Backend services (11) and API gateway | Built; deployed to a `dev` environment |
| Storefront and console | Built; deployed to `dev` |
| Payments | **Not working yet**: no payment provider is integrated |
| Email | No email provider; `dev` writes messages to the log |
| `test`, `perf`, `stage`, `prod` | Terraform written, not deployed |
| Integration, end-to-end and performance tests | Written, not yet proven against a deployed environment |

## Users and use cases

```mermaid
flowchart LR
  customer(["👤 Customer"])
  seller(["🏪 Seller"])
  operator(["🛡️ Operator"])
  provider(["💳 Payment provider"])

  subgraph market["Marketplace"]
    direction TB
    uc1(["Browse, search, filter"])
    uc2(["Manage cart"])
    uc3(["Check out and pay"])
    uc4(["Track order"])
    uc5(["Cancel, return, rate"])
    uc6(["Apply to sell"])
    uc7(["Manage listings, photos, stock"])
    uc8(["Ship orders"])
    uc9(["View payout statements"])
    uc10(["Approve sellers"])
    uc11(["Moderate listings"])
    uc12(["Set categories and commission"])
    uc13(["Settle disputes"])
    uc14(["View trade figures and audit log"])
  end

  customer --- uc1 & uc2 & uc3 & uc4 & uc5
  seller --- uc6 & uc7 & uc8 & uc9
  operator --- uc10 & uc11 & uc12 & uc13 & uc14
  uc3 --- provider
```

A fourth persona, the **support agent**, is planned for later and is outside the first release.

## System architecture

```mermaid
flowchart TB
  subgraph users["Users"]
    C(["Customer"])
    S(["Seller / Operator"])
  end

  subgraph web["Web applications (React on Cloud Run)"]
    SF["Storefront Web"]
    CW["Console Web"]
  end

  IDP["Identity Platform<br/>sign-in and tokens"]
  GW["API Gateway<br/>single public API entry"]

  subgraph svc["Backend services (Node.js on Cloud Run)"]
    direction LR
    ACC["Account and Seller"]
    CAT["Catalogue"]
    DIS["Discovery"]
    INV["Inventory"]
    ORD["Ordering"]
    PAY["Payment"]
    SET["Settlement"]
    RET["Returns and Disputes"]
    REP["Reputation"]
    NOT["Notification"]
    AUD["Audit and Insight"]
  end

  subgraph data["Data and messaging"]
    FS[("Firestore")]
    GCS[("Cloud Storage<br/>product photos")]
    PS{{"Pub/Sub<br/>event bus"}}
  end

  C --> SF
  S --> CW
  SF & CW -->|sign in| IDP
  SF & CW -->|HTTPS + token| GW
  GW --> svc
  CW -->|signed upload| GCS
  SF -->|read photos| GCS
  svc --> FS
  svc <-->|events| PS
```

**Main design choices**

- **Serverless, pay as usage grows.** Services can scale to zero.
- **One public API.** All browser API calls pass through API Gateway, which routes to the services.
- **Event-driven.** Services announce facts on Pub/Sub. When an immediate answer is needed, they call each other with service-account identity tokens.
- **One document database.** Firestore, with stock reserved inside a transaction to prevent overselling.

The decisions are recorded in [`docs/architecture/adr/`](docs/architecture/adr/).

## Components

### Backend services

| Service | Responsibility | Also uses |
|---|---|---|
| [account-and-seller](backend/account-and-seller-service/) | Accounts, email confirmation, seller applications, roles | Cloud KMS |
| [catalogue](backend/catalogue-service/) | Categories, listings, photos, publishing, removal | Cloud Storage |
| [discovery](backend/discovery-service/) | Product browse, keyword search, product page | |
| [inventory](backend/inventory-service/) | Stock levels and reservations | |
| [ordering](backend/ordering-service/) | Carts, checkout, orders, shipments | Cloud KMS |
| [payment](backend/payment-service/) | Start, confirm and refund payments | Secret Manager |
| [settlement](backend/settlement-service/) | Commission, fee preview, payout statements | |
| [returns-and-disputes](backend/returns-and-disputes-service/) | Cancellations, returns, disputes | |
| [reputation](backend/reputation-service/) | Ratings and seller reputation | |
| [notification](backend/notification-service/) | Messages to users | Cloud Tasks |
| [audit-and-insight](backend/audit-and-insight-service/) | Audit trail of operator decisions, trade figures | Cloud Logging |

### Web applications

| Application | Users | Screens |
|---|---|---|
| [storefront-web](frontend/storefront-web/) | Customers | Browse, search, product, cart, sign-in, checkout, orders, returns, ratings |
| [console-web](frontend/console-web/) | Sellers and operator | Seller setup, listings, orders, payouts, approvals, moderation, dashboard |

Code shared by both is in [`frontend/_shared/`](frontend/_shared/), and code shared by the services is in [`backend/_kernel/`](backend/_kernel/).

### Service-to-service calls

```mermaid
flowchart LR
  ORD[Ordering] --> CAT[Catalogue]
  ORD --> INV[Inventory]
  ORD --> PAY[Payment]
  ORD --> SET[Settlement]
  RET[Returns and Disputes] --> ORD
  RET --> PAY
  RET --> AUD[Audit and Insight]
  REP[Reputation] --> ORD
  CAT --> ACC[Account and Seller]
  CAT --> AUD
  ACC --> AUD
  SET --> AUD
  NOT[Notification] --> ACC
```

## Layered structure

### The whole system

```mermaid
flowchart TB
  L1["<b>Presentation</b><br/>Storefront Web · Console Web"]
  L2["<b>API entry and identity</b><br/>API Gateway · Identity Platform"]
  L3["<b>Business services</b><br/>11 microservices"]
  L4["<b>Data and integration</b><br/>Firestore · Cloud Storage · Pub/Sub"]
  L5["<b>Platform</b><br/>Cloud Run · Secret Manager · KMS · Scheduler · Tasks · Logging · Monitoring"]
  L1 --> L2 --> L3 --> L4 --> L5
```

### Inside one backend service

Every service has the same layers, so learning one teaches you all of them.

```mermaid
flowchart TB
  A["<b>handler.mjs</b><br/>entry points (HTTP, events, scheduled jobs) and wiring"]
  B["<b>kernel/app.mjs</b><br/>request pipeline: route match, auth and roles,<br/>validation, idempotency, errors, CORS, logging"]
  C["<b>routes.mjs</b><br/>API operations and their input rules"]
  D["<b>service.mjs</b><br/>business rules"]
  E["<b>ports.mjs</b><br/>adapters to other services and cloud APIs"]
  F["<b>kernel/ store, events, outbox</b><br/>Firestore and Pub/Sub adapters"]
  A --> B --> C --> D
  D --> E
  D --> F
```

Some services need no `ports.mjs`. Because `service.mjs` receives its dependencies, tests and local runs swap the cloud adapters for in-memory ones.

## Key flows

### Customer: search, order and pay

This is the designed flow. It cannot complete yet, because no payment provider is integrated.

```mermaid
sequenceDiagram
  autonumber
  actor U as Customer
  participant W as Storefront
  participant G as API Gateway
  participant D as Discovery
  participant O as Ordering
  participant I as Inventory
  participant P as Payment
  participant X as Payment provider
  participant E as Pub/Sub

  U->>W: Search products
  W->>G: GET products
  G->>D: route
  D-->>W: matching products
  U->>W: Add to cart, check out
  W->>G: create order
  G->>O: route
  O->>I: reserve stock (one transaction)
  O->>P: start payment
  P-->>O: hosted payment page
  O-->>W: 202 accepted + payment page
  W->>X: redirect, customer pays
  X->>G: signed confirmation
  G->>P: route
  P->>P: verify signature, record once
  P->>E: payment-confirmed
  E->>O: deliver
  O->>I: turn reservation into sale
  O->>O: create order, split per seller
  O->>E: order-placed
```

If payment fails or times out, the reserved stock is released and the cart is kept.

### Seller: apply, list and ship

```mermaid
sequenceDiagram
  autonumber
  actor S as Seller
  actor A as Operator
  participant C as Console
  participant AS as Account and Seller
  participant CA as Catalogue
  participant GS as Cloud Storage
  participant E as Pub/Sub
  participant D as Discovery
  participant O as Ordering

  S->>C: Apply to sell
  C->>AS: submit application
  A->>C: Approve with a reason
  C->>AS: record decision
  AS->>E: application-decided
  S->>C: Create listing
  C->>CA: save draft
  C->>CA: ask for upload link
  CA-->>C: signed link
  C->>GS: upload photo
  S->>C: Publish
  C->>CA: publish
  CA->>E: listing-published
  E->>D: add to search
  S->>C: Ship an order
  C->>O: carrier and tracking reference
  O->>E: order-shipped
```

API calls from the console pass through API Gateway, which is left out of the diagram for readability.

### Order states

```mermaid
stateDiagram-v2
  [*] --> paid: payment confirmed
  paid --> shipped: seller ships
  shipped --> delivered: delivery event
  paid --> cancelled: cancellation accepted
  delivered --> [*]
  cancelled --> [*]
```

The `delivered` step is handled by the Ordering Service, but nothing sends the delivery event yet (no carrier integration).

## Events

| Event | Published by | Consumed by |
|---|---|---|
| `listing-changed` | Catalogue | Inventory |
| `listing-published` | Catalogue | Discovery, Audit |
| `listing-unpublished` | Catalogue | Discovery |
| `listing-removed` | Catalogue | Discovery, Audit, Notification |
| `stock-changed` | Inventory | Discovery |
| `rating-submitted` | Reputation | Discovery |
| `application-decided` | Account and Seller | Audit, Notification |
| `commission-changed` | Settlement | Audit |
| `payment-confirmed`, `payment-failed` | Payment | Ordering |
| `order-placed` | Ordering | Payment, Settlement, Notification, Audit |
| `order-shipped` | Ordering | Notification |
| `order-delivered` | *(no publisher yet)* | Ordering |
| `request-decided` | Returns and Disputes | Ordering, Notification |
| `dispute-opened` | Returns and Disputes | Audit |
| `dispute-decided` | Returns and Disputes | Audit, Notification |

Delivery is at least once, so consumers treat a repeated event as one. An event that cannot be published waits in an outbox and is retried.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, plain CSS with design tokens, nginx |
| Backend | Node.js 24, ES modules, Google Functions Framework |
| API | OpenAPI (one document per service), API Gateway |
| Identity | Google Identity Platform |
| Data | Firestore, Cloud Storage |
| Messaging and jobs | Pub/Sub, Cloud Tasks, Cloud Scheduler |
| Security | Secret Manager, Cloud KMS, IAM service accounts |
| Hosting | Cloud Run; Cloud Load Balancing and CDN for the web apps outside `dev` |
| Infrastructure as code | Terraform |
| CI/CD | GitHub Actions |
| Testing | `node:test`, Vitest, Testing Library, Playwright, axe-core, JMeter plans |
| Observability | Structured JSON logs, Cloud Logging, Cloud Monitoring |

## Project folder structure

```text
.
├── backend/
│   ├── _kernel/                 # shared service code (source of the copies)
│   └── <name>-service/          # 11 services
│       ├── src/
│       │   ├── handler.mjs      # entry points and wiring
│       │   ├── routes.mjs       # API operations
│       │   ├── service.mjs      # business rules
│       │   ├── ports.mjs        # outbound adapters
│       │   └── kernel/          # copy of _kernel
│       ├── tests/               # unit, integration, performance
│       ├── local/               # local stand-in server
│       ├── Dockerfile
│       └── service.json         # manifest: operations, variables, commands
├── frontend/
│   ├── _shared/                 # shared UI code and styles
│   ├── storefront-web/          # customer application
│   └── console-web/             # seller and operator application
├── infra/
│   ├── <service>/
│   │   ├── module/              # Terraform resources, written once
│   │   └── environments/        # one folder per environment
│   └── tools/                   # dev seed and admin scripts
├── qa/
│   ├── e2e/                     # Playwright journeys and contract replay
│   ├── synthetic/               # scheduled production-style probes
│   └── coverage/                # coverage plan
├── docs/                        # product, design, architecture, API, ops documents
├── .github/workflows/           # pipelines
└── requirements.md              # the original request
```

To change shared code, edit `_kernel` or `_shared` and run its `sync.mjs` (`--check` finds drift):

```bash
node backend/_kernel/sync.mjs
node frontend/_shared/sync.mjs
```

## Run it locally

No cloud account is needed. The local stack runs the 11 services with in-memory data, a small gateway and both web apps. You need Node.js 22 or later.

```bash
# 1. build the two web apps
(cd frontend/storefront-web && npm ci && npx vite build --outDir ../../qa/.dry-run/storefront --emptyOutDir)
(cd frontend/console-web    && npm ci && npx vite build --outDir ../../qa/.dry-run/console    --emptyOutDir)

# 2. start everything
node qa/e2e/tools/local-stack.mjs
```

| What | Address |
|---|---|
| Storefront | http://127.0.0.1:18081 |
| Console | http://127.0.0.1:18082 |
| API gateway | http://127.0.0.1:18080 |

The stack starts empty, has no real sign-in and does not pass events between services. It is for looking around and dry runs.

To run one service on its own:

```bash
cd backend/ordering-service
npm ci
npm run start:local        # port 8080
```

## Testing

In any service or web app folder:

```bash
npm test                   # unit tests
npm run coverage           # fails below 100% line and branch coverage
npm run test:integration   # needs a deployed environment and test tokens
```

The [coverage report](docs/dev/coverage-report.md) records 100% line and branch coverage for all 13 code packages as of 2026-10-15. Code has changed since, so rerun it for current figures. End-to-end tests are described in [`qa/e2e/README.md`](qa/e2e/README.md) and synthetic probes in [`qa/synthetic/`](qa/synthetic/).

## Deployment

```mermaid
flowchart LR
  U["Unit tests"] --> B["Build image"] --> D["dev<br/>+ integration"] --> T["test<br/>+ end-to-end"] --> P["perf"] --> S["stage<br/>+ end-to-end<br/>+ synthetic"] --> R["prod<br/>+ synthetic"]
  R -->|probe fails| X["roll back"]
```

This is the backend service pipeline, started by a push to `main` or by hand. The approvals and the pipelines of the other components are in the files under [`.github/workflows/`](.github/workflows/). The pipelines need a Google Cloud project, workload identity federation and repository variables before they can run. The prerequisites and the order of a first deployment are in [`infra/README.md`](infra/README.md), and what the first real deployment taught is in [first-deployment-findings.md](docs/ops/first-deployment-findings.md).

## Security

- Managed sign-in with verified email; roles are checked on the server for every protected request.
- Each service runs with its own least-privilege service account.
- Card numbers are never entered into or stored by the application.
- Delivery addresses and seller payout details are encrypted with Cloud KMS.
- Secrets are kept in Secret Manager, not in the repository.
- Logs write only allow-listed fields.

Known open points include a publicly readable product photo bucket. See the [security baseline](docs/architecture/security-baseline.md).

## Documentation map

| Topic | Where |
|---|---|
| Product requirements | [`docs/product/`](docs/product/) |
| UI/UX design and mockups | [`docs/design/`](docs/design/) |
| Architecture and decisions | [`docs/architecture/`](docs/architecture/) |
| API catalogue and OpenAPI files | [`docs/api/`](docs/api/) |
| Test design and results | [`docs/qa/`](docs/qa/), [`docs/qe/`](docs/qe/) |
| Implementation | [`docs/dev/`](docs/dev/) |
| Operations and runbook | [`docs/ops/`](docs/ops/) |
| System as built | [`docs/documentation/`](docs/documentation/) |

Many of these are point-in-time records from the step that produced them. Where they differ from the code, the code is right.
