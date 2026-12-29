# Test Tool Choices: E-commerce Marketplace

Discovery lineage: step 2 of 11 | Upstream: handover readiness report, technology choices, test strategy, architecture choices, UI mockups | Date: 2026-10-15

## Questions asked
| # | Question | Options offered | Answer | Asked of | Date |
|---|---|---|---|---|---|
| 1 | Which framework should the end-to-end suite use? | Playwright (recommended and the default: one tool for the browser, the network and the API, with JSON and JUnit reports); Selenium (WebDriver, in Python, Java or Node.js, for teams that already use it); Cypress (runs inside the browser, Node.js only) | Playwright | Product owner (not answered: no question tool was available and the user instructed that recommended defaults be used and recorded as assumptions; to be confirmed) | 2026-10-15 |

## Choices
E2E framework: playwright
E2E language: nodejs
Synthetic framework: playwright
Synthetic runtime: Cloud Run job (Node.js 24, Playwright probe, scheduled)
Cloud: GCP
Architecture style: Serverless

## Coverage tools
| Service | Language | Test runner | Coverage tool | Source folder |
|---|---|---|---|---|
| account-and-seller-service | nodejs | node:test | node:test | src |
| audit-and-insight-service | nodejs | node:test | node:test | src |
| catalogue-service | nodejs | node:test | node:test | src |
| discovery-service | nodejs | node:test | node:test | src |
| inventory-service | nodejs | node:test | node:test | src |
| notification-service | nodejs | node:test | node:test | src |
| ordering-service | nodejs | node:test | node:test | src |
| payment-service | nodejs | node:test | node:test | src |
| reputation-service | nodejs | node:test | node:test | src |
| returns-and-disputes-service | nodejs | node:test | node:test | src |
| settlement-service | nodejs | node:test | node:test | src |
| console-web | react | vitest | vitest | src |
| storefront-web | react | vitest | vitest | src |

## Runtimes
| Kind | Framework | Runtime | Source |
|---|---|---|---|
| end-to-end suite | playwright | Node.js 24 with @playwright/test | [Playwright reporters](https://playwright.dev/docs/test-reporters) |
| synthetic probe | playwright | Cloud Run job (Node.js 24) running the Playwright probe, scheduled by Cloud Scheduler, with an alert on its failure | [Cloud Monitoring synthetic monitors](https://docs.cloud.google.com/monitoring/synthetic-monitors/create) |

## Rules
- ASSUMPTION, not the user's answer: the framework is Playwright with Node.js because it is the recommended default and the user asked that recommended defaults be used and settled later. The user or product owner may change it; a later change adds a row and the suites are rewritten.
- Synthetic monitoring is always Playwright, as the role requires. The cloud is GCP (the architect's recorded choice, serverless). Google Cloud synthetic monitors document Puppeteer, Axios and Mocha, not Playwright, so the probe runs as a scheduled Cloud Run job and the difference is recorded as a gap (QG-GCP-1): the probe is not a Cloud Monitoring synthetic monitor and its runner image and schedule must be confirmed by DevOps and SRE.
- The Node.js 24 runtime follows the Developer's technology choices (docs/dev/technology-choices.md), whose id is to be re-checked against the Cloud Run functions runtimes page before the first deployment; this run had no web tool to open the page.
- Coverage is measured with the test runner each service already uses: the Node.js test runner for the 11 backend services and Vitest with the V8 provider for the 2 React frontends. The QA Engineer measures independently and compares with the Developer's coverage report.
- Nothing is deployed, so the suites are built and dry-run against local stand-ins labelled local-stand-in until test, stage and prod exist.
