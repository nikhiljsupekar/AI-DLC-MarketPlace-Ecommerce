# Technology Choices: E-commerce Marketplace

Discovery lineage: step 4 of 10 | Upstream: the recorded choices of the Architect, the Developer and the QA Engineer, the manifests, the lock files, the Terraform providers and the workflows | Date: 2026-10-15

What was chosen and what is in use, computed by `build_technology_choices.py`: the choices are recorded decisions, the technologies in use are read from the repository. Notes below the tables are kept.

Recorded choices: 19
Technologies in use: 42
Differences: 1

## Recorded choices
| Area | Recorded choice | Source |
|---|---|---|
| Scaling model | Pay as the usage grows | `docs/architecture/architecture-choices.md` |
| Cloud | GCP | `docs/architecture/architecture-choices.md` |
| Architecture style | Serverless | `docs/architecture/architecture-choices.md` |
| Primary database | Firestore | `docs/architecture/architecture-choices.md` |
| Database confirmed by user | no | `docs/architecture/architecture-choices.md` |
| Serverless language | nodejs | `docs/dev/technology-choices.md` |
| Frontend framework | react | `docs/dev/technology-choices.md` |
| Perf load | 120 requests per minute for 5 minutes | `docs/dev/technology-choices.md` |
| IaC tool | Terraform | `docs/dev/technology-choices.md` |
| CI system | GitHub Actions | `docs/dev/technology-choices.md` |
| Cloud | GCP | `docs/dev/technology-choices.md` |
| Architecture style | Serverless | `docs/dev/technology-choices.md` |
| Cloud region | us-central1 | `docs/dev/technology-choices.md` |
| E2E framework | playwright | `docs/qe/test-tool-choices.md` |
| E2E language | nodejs | `docs/qe/test-tool-choices.md` |
| Synthetic framework | playwright | `docs/qe/test-tool-choices.md` |
| Synthetic runtime | Cloud Run job (Node.js 24, Playwright probe, scheduled) | `docs/qe/test-tool-choices.md` |
| Cloud | GCP | `docs/qe/test-tool-choices.md` |
| Architecture style | Serverless | `docs/qe/test-tool-choices.md` |

## In use
| Technology | Kind | Version | Where |
|---|---|---|---|
| terraform on not applicable | language and runtime | not applicable | api-entry |
| terraform on not applicable | language and runtime | not applicable | event-bus |
| terraform on not applicable | language and runtime | not applicable | identity-service |
| terraform on not applicable | language and runtime | not applicable | image-store |
| terraform on not applicable | language and runtime | not applicable | marketplace-store |
| nodejs on nodejs24 | language and runtime | nodejs24 | account-and-seller-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | audit-and-insight-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | catalogue-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | discovery-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | inventory-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | notification-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | ordering-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | payment-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | reputation-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | returns-and-disputes-service |
| nodejs on nodejs24 | language and runtime | nodejs24 | settlement-service |
| react on static assets built with Node.js 24 | language and runtime | static assets built with Node.js 24 | console-web |
| react on static assets built with Node.js 24 | language and runtime | static assets built with Node.js 24 | storefront-web |
| @google-cloud/firestore | npm package | ^9.3.1 locked 9.3.1 | account-and-seller-service, audit-and-insight-service, catalogue-service, discovery-service, inventory-service, notification-service, ordering-service, payment-service, reputation-service, returns-and-disputes-service, settlement-service |
| @google-cloud/functions-framework | npm package | ^5.0.5 locked 5.0.5 | account-and-seller-service, audit-and-insight-service, catalogue-service, discovery-service, inventory-service, notification-service, ordering-service, payment-service, reputation-service, returns-and-disputes-service, settlement-service |
| @google-cloud/kms | npm package | ^6.3.0 locked 6.3.0 | account-and-seller-service, ordering-service |
| @google-cloud/pubsub | npm package | ^6.3.0 locked 6.3.0 | account-and-seller-service, audit-and-insight-service, catalogue-service, discovery-service, inventory-service, notification-service, ordering-service, payment-service, reputation-service, returns-and-disputes-service, settlement-service |
| firebase-admin | npm package | ^14.5.0 locked 14.5.0 | account-and-seller-service |
| @google-cloud/storage | npm package | ^8.4.0 locked 8.4.0 | catalogue-service |
| @google-cloud/tasks | npm package | ^7.3.0 locked 7.3.0 | notification-service |
| react | npm package | ^19.3.0 locked 19.3.0 | console-web, storefront-web |
| react-dom | npm package | ^19.3.0 locked 19.3.0 | console-web, storefront-web |
| @testing-library/dom | npm package (development) | ^10.4.2 locked 10.4.2 | console-web, storefront-web |
| @testing-library/jest-dom | npm package (development) | ^7.0.1 locked 7.0.1 | console-web, storefront-web |
| @testing-library/react | npm package (development) | ^16.3.3 locked 16.3.3 | console-web, storefront-web |
| @vitejs/plugin-react | npm package (development) | ^6.1.2 locked 6.1.2 | console-web, storefront-web |
| @vitest/coverage-v8 | npm package (development) | ^5.0.4 locked 5.0.4 | console-web, storefront-web |
| jsdom | npm package (development) | ^30.1.2 locked 30.1.2 | console-web, storefront-web |
| vite | npm package (development) | ^8.3.4 locked 8.3.4 | console-web, storefront-web |
| vitest | npm package (development) | ^5.0.4 locked 5.0.4 | console-web, storefront-web |
| hashicorp/google | Terraform provider | >= 6.0 | infra |
| hashicorp/google-beta | Terraform provider | >= 6.0 | infra |
| actions/checkout | GitHub Action | v4 | .github/workflows |
| actions/setup-node | GitHub Action | v4 | .github/workflows |
| actions/upload-artifact | GitHub Action | v4 | .github/workflows |
| google-github-actions/auth | GitHub Action | v2 | .github/workflows |
| hashicorp/setup-terraform | GitHub Action | v3 | .github/workflows |

## Recorded against in use
| Area | Recorded | In use | Same |
|---|---|---|---|
| Serverless language | nodejs | nodejs, nodejs, nodejs, nodejs, nodejs, nodejs, nodejs, nodejs, nodejs, nodejs, nodejs | Yes |
| Frontend framework | react | react, react | Yes |
| IaC tool | Terraform | Terraform | Yes |
| CI system | GitHub Actions | GitHub Actions | Yes |
| Cloud | GCP | none | No |

## Notes
Reading hint: the one difference (Cloud: GCP recorded, none in use) is a limit of the reader, not a change of cloud: the table above shows the hashicorp/google and hashicorp/google-beta Terraform providers (constraint >= 6.0), the @google-cloud npm packages and the google-github-actions/auth action, so the repository does target Google Cloud; the reader just does not map a provider to the word GCP. Every choice is a recorded default or an assumption, not a settled decision: GCP and serverless are the user's answers; Firestore is not confirmed (OD-1); Node.js 24, React with Vite, the load of 120 requests per minute for 5 minutes, region us-central1, Playwright for end-to-end and synthetic tests, the scheduled Cloud Run job as the synthetic runner and the alarm settings are assumed defaults. The Playwright image and Node.js 24 runtime ids are unverified against Google's pages (QE handover). Terraform provider versions are constraints, not a pinned release, except where a lock file exists. JMeter is not installed, so the performance plans have not run.
