# Technology Choices: E-commerce Marketplace

Discovery lineage: step 2 of 12 | Upstream: architecture choices, architecture readiness report, solution architecture, UI mockups, design system | Date: 2026-10-14

The product owner asked the Developer to run with the recommended defaults first and settle the open decisions afterwards. No question tool was available in this run, so the three questions below were not put to the user: each answer is the recommended option, recorded as an assumed default (Proposed) for the product owner to confirm or change.

## Questions asked
| # | Question | Options offered | Answer | Asked of | Date |
|---|---|---|---|---|---|
| 1 | Which language should the serverless functions use? | Node.js (recommended: starts fast and is the language of the frontend toolchain); Python (concise, strong for data work) | Node.js | Product owner (assumed default, not answered) | 2026-10-14 |
| 2 | Which framework should the frontend use? | React (recommended: builds to static assets with a build tool); Angular (builds to static assets with its own command-line tool) | React | Product owner (assumed default, not answered) | 2026-10-14 |
| 3 | What load should the performance test apply? | 120 requests per minute for 5 minutes (recommended: a modest, repeatable load); 600 requests per minute for 5 minutes | 120 requests per minute for 5 minutes | Product owner (assumed default, not answered) | 2026-10-14 |

## Choices
Serverless language: nodejs
Frontend framework: react
Perf load: 120 requests per minute for 5 minutes
IaC tool: Terraform
CI system: GitHub Actions
Cloud: GCP
Architecture style: Serverless
Cloud region: us-central1

## Runtimes
| Kind | Language | Runtime | Source |
|---|---|---|---|
| serverless function | nodejs | nodejs24 | [Cloud Run functions runtimes](https://docs.cloud.google.com/run/docs/runtimes/function-runtimes) |
| frontend application | react | static assets built with Node.js 24, served by Cloud Run | [Cloud Run functions runtimes](https://docs.cloud.google.com/run/docs/runtimes/function-runtimes) |

## Rules
- The runtime id comes from the guide's copy of Google's supported list; the page could not be opened in this run (no web tool), so the id is to be re-checked against the page before the first deployment. Node.js is a supported Cloud Run functions language.
- Terraform and GitHub Actions were chosen by the role designer and not asked (gap DG4); the cloud region is an assumption because the architecture names none (data residency is an open decision).
- The load is an assumed default, not a measured volume (gap DG5). The NFR-2 search test (50000 listings, 95th percentile under 1 second) and the 500 concurrent user pilot size (D9) are separate staged load tests owned by QA.
- Firestore (OD-1), the payment provider (D5) and all PM decisions D1 to D13 are still unconfirmed; the code keeps the provider behind the Payment Service and the data access behind a repository module so either can change.
