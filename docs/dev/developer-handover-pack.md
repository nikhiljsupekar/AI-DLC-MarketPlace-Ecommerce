# Developer Handover Pack: E-commerce Marketplace

Discovery lineage: step 12 of 12 | Upstream: every Developer deliverable | Date: 2026-10-15 | Version: 1.1

From: Developer. To: QA Engineer (with DevOps and the SRE reading the same pack).

## Incomplete delivery: read this first
This is an INCOMPLETE delivery, handed over as a known-gap handover at the explicit decision of the user (record the gaps and continue without deployment; the user will settle the open decisions and set up the cloud afterwards).
- Nothing is deployed: dev, test and perf are Not deployed (gaps G-01, G-02, G-03); stage and prod belong to DevOps and are Not deployed. No cloud resource was created.
- No integration run on Test exists. The integration tests of the 11 backend services ran only as dry runs against local stand-ins (environment `local-stand-in`); they are progress, not evidence from Test.
- No performance run exists, not even a dry run: JMeter is not installed (G-05). The 11 JMeter plans are written and statically checked only.
- The integration tests of the two frontend applications were never run successfully anywhere (G-06).
- Infrastructure code was only validated statically, and the 18 pipelines never ran (G-07, G-08).
- Requirements verification is computed from the evidence: Met 0, Partially met 106, Not met 17 (123 rows). No requirement is Met, because Met needs integration evidence on Test and, for performance requirements, a result on Perf.
- What is solid: all unit tests pass on the local machine, all 13 code services pass the coverage gate at 100 percent of lines and branches, and every acceptance criterion is asserted (see the counts below). The validation report passes 156 of 156 checks because its checks test that the delivery tells the truth about itself, not that it is complete.

## Change since version 1.0
The QA Engineer found that the services did not conform to the OpenAPI documents. The Developer fixed the services on 2026-10-15 (OpenAPI documents unchanged): D-02 identifiers are plain UUIDs on all 47 operations, D-04 the Discovery seller summary carries rating_count, D-05 retain_until is a date, and delivered_at of a notification is null until delivery (found in the replay). See `docs/dev/change-note-contract-fixes.md` and gap G-29 (Closed). The QA Engineer must rerun the contract certification on the new code. The delivery is still INCOMPLETE as described above.

## Read in this order
| # | Artifact | Path | Contract item | Lineage |
|---|---|---|---|---|
| 1 | Deployment record | `docs/dev/deployment-record.md` | C1 | Derived from: technology choices, implementation plan, test results; every environment is Not deployed |
| 2 | Backend services | `backend/*/service.json` | C2 | Derived from: OpenAPI documents, architecture algorithms, QA cases |
| 3 | Frontend applications | `frontend/*/service.json` | C3 | Derived from: screen inventory, design tokens, OpenAPI documents, QA cases |
| 4 | Infrastructure as code | `infra/*/service.json` | C4 | Derived from: implementation plan, architecture, security baseline |
| 5 | Service pipelines | `.github/workflows/*.yml` | C5 | Derived from: implementation plan, infrastructure |
| 6 | Test results | `docs/dev/test-results/*.json` | C6 | Derived from: real local runs (unit, coverage) and stand-in dry runs (integration); no Test or Perf run exists |
| 7 | Performance test plans | `backend/*/tests/perf/*.jmx` | C7 | Derived from: performance requirements, technology choices; never run |
| 8 | Requirements verification | `docs/dev/requirements-verification.md` | C8 | Derived from: test results, QA cases, coverage report, assertion traceability |
| 9 | Gap register | `docs/dev/gap-register.md` | C9 | Derived from: verification, deployment record, readiness report |
| 10 | Iteration log | `docs/dev/iteration-log.md` | C10 | Derived from: gap register, test results, verification |
| 11 | Implementation plan | `docs/dev/implementation-plan.md` | C11 | Derived from: technology choices, architecture, QA test case index |
| 12 | Technology choices | `docs/dev/technology-choices.md` | C12 | Derived from: architecture choices, readiness report, assumed defaults of the product owner |
| 13 | Architecture readiness report | `docs/dev/architecture-readiness.md` | C13 | Derived from: architecture handover, API documents, acceptance traceability |
| 14 | Developer validation report | `docs/dev/developer-validation-report.md` | C14 | Derived from: every Developer artifact and the upstream documents |
| 15 | Coverage report | `docs/dev/coverage-report.md` | C16 | Derived from: the coverage runs in docs/dev/test-results |
| 16 | Assertion traceability | `docs/dev/assertion-traceability.md` | C17 | Derived from: journeys, QA cases, unit and integration tests |

## Definition of Ready check (contract C1 to C17)
| Item | Acceptance criterion | Result |
|---|---|---|
| C1 deployment record | Each environment shows Deployed with endpoint, time, approver and evidence, or Not deployed with a reason and a gap; stage and prod belong to DevOps. Every environment is Not deployed with a reason and an open gap. | Pass: the contract gate for A10 passes; the known gaps are carried by the Open gaps below |
| C2 backend services | Each backend service implements its OpenAPI operations and the architecture's algorithm; unit and integration tests carry the QA case ids; unit tests passed in a real local run. | Pass: the contract gate for A4 passes; the known gaps are carried by the Open gaps below |
| C3 frontend applications | Each frontend application implements every screen with the design tokens and calls the backend through its OpenAPI operations; unit tests passed in a real local run. | Pass: the contract gate for A7 passes; the known gaps are carried by the Open gaps below |
| C4 infrastructure as code | Every service has a module and an environment folder for dev, test, perf, stage and prod with the plan's values; remote state; alarms and log retention; no secrets. | Pass: the contract gate for A5 passes; the known gaps are carried by the Open gaps below |
| C5 service pipelines | One independent pipeline per service with path filters, unit tests before build and before dev, integration tests after test, stopping at perf, short-lived credentials. | Pass: the contract gate for A6 passes; the known gaps are carried by the Open gaps below |
| C6 test results | Evidence files from real runs: unit on local, integration on test, performance on perf (stand-in dry runs are labelled), each with case ids and outcome. The files are real local runs and labelled stand-in dry runs; there is no Test or Perf file. | Pass: the contract gate for A9 passes; the known gaps are carried by the Open gaps below |
| C7 performance test plans | A JMeter plan per backend service at the agreed requests per minute with a check against each performance requirement. | Pass: the contract gate for A8 passes; the known gaps are carried by the Open gaps below |
| C8 requirements verification | Every requirement, NFR and Must or Should story has a status computed from the evidence and a gap id when not Met. The statuses are computed: Met 0, Partially met 106, Not met 17, each with an open gap. | Pass: the contract gate for A11 passes; the known gaps are carried by the Open gaps below |
| C9 gap register | Every gap has a source, a reason, an owner and the iteration in which it was found and closed. | Pass: the contract gate for A12 passes; the known gaps are carried by the Open gaps below |
| C10 iteration log | At most five iterations, each with counts and a gap-fix-result table; a truthful closure whose remaining gaps equal the open gaps. | Pass: the contract gate for A13 passes; the known gaps are carried by the Open gaps below |
| C11 implementation plan | Every artifact is a service in backend, frontend or infra with kind, language, runtime, folder, pipeline and numeric settings with reasons for the five environments; dev, test and perf by the Developer, stage and prod by DevOps. | Pass: the contract gate for A3 passes; the known gaps are carried by the Open gaps below |
| C12 technology choices | The user's language, framework and load answers recorded with who and when; runtimes from the chosen cloud's supported list with a source; Terraform and GitHub Actions named. | Pass: the contract gate for A2 passes; the known gaps are carried by the Open gaps below |
| C13 architecture readiness report | Every artifact checked for recognisability, responsibility, scalability and reliability; blockers and questions listed; every question has an assumption; verdict YES. | Pass: the contract gate for A1 passes; the known gaps are carried by the Open gaps below |
| C14 developer validation report | Generated by running checks against requirements, architecture, APIs, QA cases, UX and the QA Engineer, DevOps and SRE expectations; Overall PASS. | Pass: the contract gate for A14 passes; the known gaps are carried by the Open gaps below |
| C15 developer handover pack | Listed artifacts exist; contract items C1 to C17 pass; delivery status equals the deployment record; coverage and assertion counts equal the evidence; choices, test commands, open gaps with owners, questions and change protocol. | Pass: the contract gate for A15 passes; the known gaps are carried by the Open gaps below |
| C16 coverage report | Every code service has coverage settings in its manifest, a real local coverage run that passes 100% of lines and 100% of branches with no unloaded file and no pragma, the gate in its pipeline, and a report generated from the evidence. | Pass: the contract gate for A16 passes; the known gaps are carried by the Open gaps below |
| C17 assertion traceability | Every acceptance criterion is asserted at each level its story has QA cases for, with a verbatim assertion and a sentence on what it proves; every test of every service asserts an outcome; gaps found and fixed and open questions recorded. | Pass: the contract gate for A17 passes; the known gaps are carried by the Open gaps below |

Validation result: Overall PASS, from `docs/dev/developer-validation-report.md`

## Delivery status
| Environment | Status | Endpoint | Deployed by |
|---|---|---|---|
| dev | Not deployed | none | Developer |
| test | Not deployed | none | Developer |
| perf | Not deployed | none | Developer |
| stage | Not deployed | none | DevOps |
| prod | Not deployed | none | DevOps |

Coverage gate: Pass 13, Fail 0, Not run 0
Assertion traceability: Asserted 27, Fixed 4, Open question 0, Not applicable 0, Gap 0

Unit tests and coverage ran for real on the local machine; the backend integration tests ran only as dry runs against local stand-ins (never evidence from Test); nothing ran on dev, test or perf, and the JMeter plans and the frontend integration tests have not run.

## Choices recorded
Serverless language: nodejs
Frontend framework: react
Perf load: 120 requests per minute for 5 minutes
Asked of: Product owner (assumed defaults, not answered: no question tool was available in this run; the product owner asked for the recommended defaults first)
Answered on: 2026-10-14 (recorded as assumed defaults, to be confirmed)

Also recorded: Terraform and GitHub Actions (chosen by the role design, not asked), cloud GCP, serverless architecture, region us-central1 (an assumption).

## How to run the tests
Unit tests and coverage run on the local machine (`npm ci` first). Integration tests run against Test (set `API_BASE_URL` and the tokens `TOKEN_*`) and in the pipeline after the deployment to Test; with `LOCAL_STAND_IN=true` and a service started with `node local/server.mjs` they run as a dry run. Performance plans run against Perf. For the frontends run `run_tests.py` with an absolute `--root` that has an uppercase drive letter on Windows.

| Service | Unit | Coverage | Integration | Performance |
|---|---|---|---|---|
| account-and-seller-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/account-and-seller-service.jmx -l results.jtl -e -o report` |
| audit-and-insight-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/audit-and-insight-service.jmx -l results.jtl -e -o report` |
| catalogue-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/catalogue-service.jmx -l results.jtl -e -o report` |
| discovery-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/discovery-service.jmx -l results.jtl -e -o report` |
| inventory-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/inventory-service.jmx -l results.jtl -e -o report` |
| notification-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/notification-service.jmx -l results.jtl -e -o report` |
| ordering-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/ordering-service.jmx -l results.jtl -e -o report` |
| payment-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/payment-service.jmx -l results.jtl -e -o report` |
| reputation-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/reputation-service.jmx -l results.jtl -e -o report` |
| returns-and-disputes-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/returns-and-disputes-service.jmx -l results.jtl -e -o report` |
| settlement-service | `node --test --test-reporter=tap "tests/unit/**/*.test.mjs"` | `node --test --experimental-test-coverage --test-coverage-include="src/**" --test-coverage-lines=100 --test-coverage-branches=100 --test-reporter=spec --test-reporter-destination=stdout --test-reporter=lcov --test-reporter-destination=coverage/lcov.info "tests/unit/**/*.test.mjs"` | `node --test --test-reporter=tap "tests/integration/**/*.test.mjs"` | `jmeter -n -t tests/perf/settlement-service.jmx -l results.jtl -e -o report` |
| console-web | `npm test` | `npx vitest run --coverage --coverage.include="src/**" --coverage.reporter=lcov --coverage.reportsDirectory=coverage --coverage.thresholds.lines=100 --coverage.thresholds.branches=100` | `npm run test:integration` | none |
| storefront-web | `npm test` | `npx vitest run --coverage --coverage.include="src/**" --coverage.reporter=lcov --coverage.reportsDirectory=coverage --coverage.thresholds.lines=100 --coverage.thresholds.branches=100` | `npm run test:integration` | none |

## Open gaps
| ID | Gap | Owner |
|---|---|---|
| G-01 | The dev environment is not deployed | Developer |
| G-02 | The test environment is not deployed, so no integration run on test exists and no requirement has the integration evidence it needs to be Met | Developer |
| G-03 | The perf environment is not deployed, so no performance run on perf exists and no performance requirement can be Met | Developer |
| G-04 | Requirements and design NFRs that have no unit or integration case (availability, recovery, accessibility, monitoring and similar) are verified only by the end-to-end and synthetic cases listed in the verification, which are not run | QA Engineer and SRE |
| G-05 | JMeter is not installed on the build machine, so the 11 performance plans were never run, not even as a dry run against a local stand-in; the plans are only checked statically | Developer |
| G-06 | The integration tests of both frontend applications (storefront TC-03-07 and TC-03-168; console TC-01-04 to TC-01-07, TC-01-21, TC-01-22, TC-02-107, TC-02-108, TC-02-164, TC-03-180, TC-04-145, TC-04-146, TC-04-205) were never run successfully anywhere | Developer |
| G-07 | The infrastructure code was checked statically only (terraform validate of every module and environment); no plan, no apply, no remote state and no real pipeline run exist | Developer |
| G-08 | The 18 GitHub Actions pipelines have never run; their variables (project, registry, API address, domain, identity settings) and short-lived credentials are not configured | DevOps |
| G-09 | Question Q-1 of the assertion traceability: TC-04-109 (accepting a request asks the Payment Service for the refund) asserts the acceptance and the conflict on a second answer but not the stored refund status; the refund is asserted at unit level only | QA Engineer |
| G-10 | Question Q-2: TC-03-71 expects "suggestions" from the search API, but the API contract has no suggestions field; the suggestions are shown by the storefront (a link to browse the categories) | QA Architect |
| G-11 | Questions Q-3 to Q-7: the deferred Could stories US-P1-10 (bulk upload), US-P1-12 (listing performance), US-P2-12 (wishlist), US-P4-01 (case queue) and US-P4-02 (agent decision) are asserted only by scope guards that the feature is not offered; the case queue and the agent reply exist as service functions without routes | Product owner |
| G-12 | Question Q-8: no unit QA case of US-P2-06 asserts that the cart screen shows lines grouped by seller with quantity, price and total; the grouping is asserted by TC-03-132 (mapped to US-P2-08), a storefront test without a case id (COV-SSH-5) and integration case TC-03-79 | QA Architect |
| G-13 | Question Q-9: the rule that a rating is saved once per order is asserted by TC-03-145 and TC-03-95 but TC-03-145 is mapped to US-P2-05, so no unit case of US-P2-11 holds it | QA Architect |
| G-14 | G-INT-1: the internal routes between services (/internal/v1/...) are not in the OpenAPI documents, so the contract tests of the QA Engineer cannot see them | API Architect |
| G-15 | G-API-3: the category extra fields of the OpenAPI listing are not stored by the Catalogue Service because the listing schema has no property for them | API Architect |
| G-16 | G-IDP-1: the Identity Platform blocking function that adds role claims and blocks sign-in before email verification is not wired; the roles in the token come from the account service only in the local stand-in | Developer |
| G-17 | No service produces the order-delivered event, so an order never becomes delivered in a real run, and ratings and the return period depend on it | System Architect |
| G-18 | The photo bucket is public-read so that the storefront can show images, which conflicts with security control SC-9 | System Architect |
| G-19 | No email service is chosen: the notification channel posts to EMAIL_GATEWAY_URL, which has no value; confirmation codes and notifications are not delivered by email | Product owner |
| G-20 | The console has no sign-in screen and no second-factor screen for operators in the screen inventory; sign-in goes through the storefront screen SCR-05, which hands the token to the console in the address fragment | UI/UX Designer |
| G-21 | Only the light theme is implemented; the dark theme of the design tokens is not provided | UI/UX Designer |
| G-22 | OD-1: the database (Firestore) is not confirmed by the user; the data access sits behind repository modules so a change touches the store adapters | Product owner |
| G-23 | Product Manager decisions D1 to D13 are all Proposed; the build follows the recommended defaults | Product owner |
| G-24 | D5: the payment provider and the embed or redirect approach are open; the provider stays behind the Payment Service with a provider-neutral signed confirmation and no card data | Product owner |
| G-25 | AD-1 to AD-3: the API conventions (OpenAPI 3.0.3, path versioning /v1 and the remaining conventions) were applied as defaults and are not confirmed | Product owner |
| G-26 | NFR-2 (search under 1 second on 50,000 listings) is unproven: the search is keyword matching over Firestore and was never measured on that size | System Architect |
| G-27 | Business defaults recorded as assumptions and not confirmed: a seller approval takes 3 days, payout 14 days after the order, default commission 10 percent, agent refund limit 0, a dispute is opened when a seller declines a request (A-RET-1), the first seller who answers decides (A-RET-2) and a rating counts for every seller and product of the order (A-REP-1) | Product owner |
| G-28 | No CORS configuration exists between the frontends and the API: the frontends are served from their own addresses (Cloud Run behind a load balancer) and call the API Gateway on another origin, so a browser would block every call unless the gateway or the services send the CORS headers and answer the preflight request; the unit and integration tests do not run in a browser, so they do not show it | Developer |

## Questions for the next role
1. Who provides the Google Cloud projects, credentials and approval for the first deployment of dev, test and perf (gaps G-01 to G-03), and which environment should the QA Engineer use for the integration tests until then? Until then, treat the stand-in dry runs as progress only.
2. TC-04-109 (accepting a request asks the Payment Service for the refund) needs the deployed environment and does not assert the stored refund status (G-09): will you add that check when the case runs on Test?
3. Which cases should the QA Engineer own for the 34 requirement rows (NFRs and design NFRs) that have no unit or integration case and are verified only by end-to-end and synthetic cases (G-04), and which of them can run without a deployed environment?
4. The case TC-03-71 expects suggestions from the search API but the contract has none, and two story case lists miss a unit case (G-10, G-12, G-13): can the QA Architect confirm or change the mapping?
5. DevOps and the SRE: the pipelines (G-08), the internal routes missing from OpenAPI (G-14), the unwired Identity Platform function (G-16), the public photo bucket against SC-9 (G-18) and the missing email service (G-19) need your input before stage.
6. A known Defect you will find: there is no CORS configuration between the frontends and the API (G-28), so browser journeys against separately served addresses will be blocked until the gateway or the services allow the frontend origins. Which origins and which side (gateway or services) do DevOps and the QA Engineer want it on? Until then use a thin proxy that adds the headers for dry runs.

## Change protocol
If an operation, screen, container, requirement or QA case changes, tell the Developer. Then rerun, in order: the unit tests (`run_tests.py --level unit --env local`), the coverage run (`run_coverage.py`), `build_coverage_report.py`, the assertion check (`check_assertions.py --write`), `build_verification.py`, the three checks of the iteration step, `validate_developer.py --out docs/dev/developer-validation-report.md` and this pack. Shared code is changed only in `backend/_kernel` and `frontend/_shared` and copied with `node sync.mjs` (`--check` finds drift). A change of the database (OD-1), the payment provider (D5), the API conventions (AD-1 to AD-3) or a decision D1 to D13 is told to the Developer and the System Architect and reruns the readiness step onward. When the cloud exists: deploy dev, test and perf with approval, run the integration tests on Test and the plans on Perf with `run_tests.py` and `run_perf.py`, and update the deployment record and the gap register.

| Date | Change | Reason |
|---|---|---|
| 2026-10-15 | Version 1.0: first handover, incomplete delivery without deployment | The user decided to record the gaps and continue without deployment |
| 2026-10-15 | Version 1.1: services conform to the OpenAPI documents (D-02, D-04, D-05 and delivered_at fixed, gap G-29) | The QA Engineer found the defects; the user chose to fix the services; the QA Engineer reruns the contract certification |
