# Test Strategy: E-commerce Marketplace

Discovery lineage: step 4 of 7 | Upstream: test scenario files, test scenarios, requirements analysis, architecture documents | Date: 2026-10-14

Cloud: GCP. Style: Serverless.

## Scope and objectives
- Prove that each user journey works end to end: every journey of every persona has one scenario in `docs/qa/test-scenarios.md` (4 scenarios, 644 cases in `docs/qa/scenarios/ts-*.md`).
- Catch defects at the lowest level that can show them: many unit cases, fewer integration cases, few end-to-end cases and a small set of production-safe probes.
- Cover every functional requirement, every non-functional requirement and persona NFR, every Must and Should story, every API operation, every screen and every designed failure branch with a case, at the level and environment where it can be checked.
- Prove the stage-load-tested targets that are not yet proven. NFR-2 (search within 1 second for 95% of searches on 50000 listings) rests on keyword matching over the database (ADR-0005, database OD-1 not confirmed); it is designed as a staged load test with a decision rule (see the non-functional approach), not assumed.
- Test the checkout as the architecture defines it: `createOrder` returns 202, the order exists only once the payment is confirmed, and no card data passes through our UI or API (NFR-8). The payment provider and embed or redirect are open (D5), so payment is tested with a provider-neutral signed confirmation and a payment double.
- Out of scope: writing the tests (Developer and QA Engineer), choosing test tools, the pipeline itself (DevOps), the real payment provider flow (until D5 is decided), and the deferred stories US-P1-10, US-P1-12, US-P2-12, US-P4-01 and US-P4-02, which have only scope-guard cases and future-step unit cases.

## Decisions asked
| # | Question | Options offered | Answer | Asked of | Date |
|---|---|---|---|---|---|
| 1 | Where should synthetic monitoring run? | Staging and production (recommended: finds problems users would see before they report them); Staging only (no test traffic in production) | Staging and production | Not asked: no question tool was available in this run, so the recommended option is applied as an assumption; the product owner is asked to confirm | 2026-10-14 |
| 2 | How strict should the release gate be? | Standard (all P0 and P1 cases pass and no open critical or high defects; recommended); Strict (every case passes and no open defects) | Standard | Not asked: no question tool was available in this run, so the recommended option is applied as an assumption; the product owner is asked to confirm | 2026-10-14 |

Synthetic scope: Staging and production
Release gate: Standard

Both answers are assumed defaults, not the user's answers. If the product owner chooses Staging only, the 18 synthetic cases keep only their staging versions and the production probes (read-only operator, seller and customer browse probes and the availability probes) are removed; if the owner chooses Strict, the exit criterion for e2e below becomes 100% of all cases.

## Test levels
| Level | Purpose | Environment | Owner | Runs when | Speed target |
|---|---|---|---|---|---|
| unit | Check one step or failure path of an artifact's algorithm with its dependencies replaced by test doubles | local | Developer | On every save and every commit | Under 1 second per case; no network or database |
| integration | Check an artifact against its real dependencies on the dev environment and each API operation with its role rules | dev | Developer | On every merge to the main branch, after the deployment to dev | Under 15 minutes in total |
| e2e | Check a journey through the screens and the deployed artifacts, and the staged load, drill and accessibility checks | test and staging | QA Engineer | After each deployment to test; on every release candidate in staging | Under 45 minutes in total for the functional cases; the load tests run separately |
| synthetic | Check from outside that the live journey works and meets its targets | staging and production | SRE | On a schedule after each deployment and then continuously | Under 2 minutes per probe run |

## Environments
| Environment | Used for | Levels | Data | Gate |
|---|---|---|---|---|
| local | The developer's machine | unit | Test doubles and fixtures only | Every unit case of the changed artifact passes before commit |
| dev | Shared integration environment on GCP | integration | Synthetic data seeded for the cases; the payment provider is replaced by a provider-neutral double | Every integration case passes before the build is promoted to test |
| test | Functional end-to-end, accessibility and responsive checks | e2e | Synthetic data seeded for the scenarios | Every P0 and P1 end-to-end case passes before promotion to staging |
| staging | Release candidate checks, load tests (500 concurrent users, 50000 listings), restore and alarm drills, and probes | e2e, synthetic | Synthetic data, a catalogue of 50000 synthetic listings and the synthetic accounts | The release gate in the entry and exit criteria below |
| production | Live service | synthetic | Real marketplace data, never touched by tests; the probes use dedicated read-only synthetic accounts | A probe failure raises an alert to the SRE and blocks the next promotion until it is understood |

## Test pyramid
Unit: 294
Integration: 244
End-to-end: 88
Synthetic: 18

The counts are generated from the scenario files (see `docs/qa/test-case-index.md`, which also shows the pyramid by artifact). Unit is at least integration, which is at least end-to-end, which is at least synthetic. A higher-level case that finds a defect no lower-level case catches means a lower-level case is missing: add it and keep the pyramid. Empty and error states of screens are checked at unit level, so the end-to-end level keeps the journeys, the staged load tests and the drills.

## Non-functional test approach
| Attribute | Approach | Level | Environment | Target source |
|---|---|---|---|---|
| Performance | Stage load test of browse, search and product pages at 500 concurrent synthetic users, reading the 95th percentile; order timing measured from the signed payment confirmation to the order number (the start and stop of the clock is an open question) | e2e | staging | NFR-1, NFR-2, NFR-3 and the persona NFRs |
| Performance efficiency | NFR-2 search is a staged load test on 50000 synthetic listings. Decision rule: run it 3 times in staging; if the 95th percentile is at most 1 second in all 3 runs the keyword matching over the database stands; if it is above 1 second in 2 of 3 runs, the decision on a search product (ADR-0005, OD-1) is reopened with the product owner and the Developer before release. Page, order, notification, price-change and dashboard timings use the same load approach; a synthetic probe records timing on every run | e2e, synthetic | staging, production | NFR-1 to NFR-3, NFR-17, P1-NFR-1 to P1-NFR-3, P2-NFR-1 to P2-NFR-3, P3-NFR-1 to P3-NFR-3 |
| Availability | Synthetic probe of the main journeys every 5 minutes in production; availability is the share of successful probes over the calendar month against 99.5% | synthetic | production | NFR-4 and the persona availability NFRs |
| Reliability | Restore drill in staging (data loss at most 24 hours, service back within 4 hours) and an alarm drill that fails more than 2% of synthetic order attempts and measures the time to alert (5 minutes); each is backed by a continuous staging probe (backup age within 24 hours, alert path within 5 minutes) | e2e, synthetic | staging | NFR-11, NFR-15, P1-NFR-5, P2-NFR-5, P2-NFR-6 |
| Security | Authorisation test set of 30 cases, tampered, expired and missing tokens, role rules on every secured operation, a card-number scan of requests, stored data and logs, password storage inspection, connection protocol scan, operator reason rule (9 and 10 characters) and audit entries that cannot be changed (100 attempts), using the security baseline and the OWASP Web Security Testing Guide categories | unit, integration, e2e | local, dev, staging | NFR-6 to NFR-9, P1-NFR-6, P1-NFR-7, P2-NFR-7 to P2-NFR-9, P3-NFR-6 to P3-NFR-9 and the security baseline |
| Data integrity | Concurrency test: 100 simultaneous orders for the last unit, exactly one succeeds and stock never goes below zero; replay of the same payment confirmation 100 times records one payment | integration, e2e | dev, staging | NFR-10, P1-NFR-8, P2-NFR-10, P2-NFR-11 |
| Privacy | Deletion test on a synthetic verified request, then a search of all stores and the audit record, within 30 days | integration | dev | NFR-12, P2-NFR-12 |
| Accessibility | Automated contrast, keyboard and target-size scan of every screen plus a keyboard-only run of each journey in the light theme (WCAG 2.2 Level AA is a Proposed decision, D13); screen reader behaviour needs manual review in the built UI | e2e | test | NFR-5, P1-NFR-10, P2-NFR-13, P3-NFR-10 and the design quality report |
| Usability | Same checks as accessibility on every screen, plus the empty, loading and error states of each screen checked at unit level | unit, e2e | local, test | The persona NFRs and the screen inventory |
| Portability | Every screen at 360, 768 and 1920 px with no horizontal scroll, in the supported browser versions (the list of 8 versions is an open question; a proposed set is recorded in the gaps) | e2e | test | NFR-13, NFR-14, P1-NFR-11, P2-NFR-14, P3-NFR-11 |
| Operability | Alarm drill in staging: the responder is alerted within 5 minutes when more than 2% of order attempts fail | e2e | staging | NFR-15, P2-NFR-6 |
| Notification | Test of 100 synthetic events with delivery outcomes read through the notification list; 95 delivered within 5 minutes; email uses a stage delivery double because the channel is undecided | e2e | staging | NFR-17, P1-NFR-3, P2-NFR-15, P3-NFR-3 |
| Auditability | Retention configuration check (12 months) and an audit-write-failure case that refuses the operator action | integration | dev | NFR-16, P3-NFR-8, P4-NFR-6 |
| Capacity | Upload test with boundary files: 5 MB, above 5 MB, the 8th and the 9th image | integration | dev | NFR-18, P1-NFR-9 |
| Data integrity of money | Fixed commission on each order, refund within the amount paid and no second payment | unit, integration | local, dev | FR-33 to FR-36 and the payment algorithm |
| Functional suitability | Every story and operation has a positive case, every Must story has a negative or edge case | unit, integration, e2e | local, dev, test | The stories, FR-1 to FR-59 and the API surface |

## Test data
Test data policy: all test data is synthetic and is created by a seed routine; production data is never copied to any other environment, and probes in production use dedicated read-only synthetic accounts.

## Entry and exit criteria
| Level | Entry | Exit |
|---|---|---|
| unit | The change builds and the algorithm of the artifact is available | 100% of unit cases of the changed artifact pass; 0 cases skipped without a recorded reason |
| integration | The artifact is deployed to dev and its dependencies are available | 100% of integration cases pass; every operation of the artifact answers every declared status |
| e2e | The build is deployed to test or staging with seeded synthetic data | 100% of P0 and P1 cases pass; 0 open critical or high defects; the NFR-2 search test run 3 times with the decision rule applied |
| synthetic | The build is deployed and the synthetic accounts exist | 100% of probe cases pass on 3 consecutive runs after each deployment; an alert fires within 5 minutes of a failed run |

## Risk-based priorities
| Priority | Meaning | Applies to |
|---|---|---|
| P0 | Breaks the core journey, money or security for every user | Must stories rated High risk, checkout and payment, authorisation, card-data absence, overselling, the NFR-2 search test and availability |
| P1 | Breaks an important path or a measured target | Must and Should stories, performance, accessibility and portability NFRs |
| P2 | Breaks a minor path or an edge case with a workaround | Should stories of lower risk and edge cases |
| P3 | Deferred scope or cosmetic | Could and Won't stories (scope guards) and the future support agent steps |

## Synthetic monitoring
Runner: Cloud Monitoring synthetic monitors and uptime checks on GCP
Frequency: every 5 minutes in production, every 15 minutes in staging
Alert hand-off: a failed run or a missed target raises an alert to the SRE on call, who owns the alert and the runbook

Production safety:
- Probes use dedicated synthetic accounts (a read-only customer, seller and operator) and never real customer or seller data.
- Production probes are read-only: category, search and product pages, the seller's own listings, the operator dashboard; no order is placed in production.
- Probes that write (an order, a listing publication) run only in staging with a dedicated synthetic account, and they clean up after themselves so that no test data remains.
- Only the cases marked synthetic run; they are a small production-safe subset of the end-to-end cases.
- A probe that fails does not retry destructive actions.

## Roles and handoffs
| Role | Writes and runs | Uses guide | Environment |
|---|---|---|---|
| Developer | Unit and integration tests for the artifacts they build, including the payment double, the seed routine and the fault injection for failure branches | unit-tests.md and integration-tests.md | local and dev |
| QA Engineer | End-to-end tests, the staged load tests (including NFR-2), accessibility and responsive runs, the restore and alarm drills and the test plan | e2e-tests.md | test and staging |
| DevOps | Pipeline stages that run each level, the environments, the gate rules and the probe deployment | test-case-index.md and this strategy | all |
| SRE | The probes, thresholds, alerts and runbooks | synthetic-monitoring.md | staging and production |

## Gaps and assumptions
- Nothing has been run; the cases are designed, not executed (gap QG1).
- The synthetic runner name comes from provider documentation; nothing was deployed (gap QG2).
- Targets are those of the PRD and the persona designs; load profiles are not invented. The operator console has no load figure (P3-NFR-1, P3-NFR-2 are open questions) and the order-time clock is undefined (NFR-3).
- Coverage here is design coverage, not proof that the set finds defects (gap QG4).
- The two decisions asked above are assumed defaults; all 13 Product Manager decisions (D1 to D13) are Proposed and the outcome statement is unconfirmed. The database (Firestore, OD-1) is not confirmed by the user, so NFR-2 and the restore drill must be repeated if it changes.
- The API conventions (OpenAPI 3.0.3, path versioning, problem+json, cursor pagination, Idempotency-Key) are recommended defaults, not the user's answers.
- The payment provider and embed or redirect are open (D5): the real provider flow, its failure modes and refunds cannot be tested yet.
- The 8 browser versions are not named. Proposed set for the strategy until answered: the latest two stable versions of each of four browsers.
- Questions Q1 to Q36 of `docs/qa/requirements-analysis.md` stay open: approval time, "immediately" (assumed 5 seconds for 95% of changes), payout date, return eligibility (assumed 14 days from delivery), who opens a dispute (disputes are seeded in tests), the agent refund limit and the scope of bulk upload, listing performance, wishlist and the support agent console.
- Operator actions need a reason of at least 10 characters and are audited for 12 months; the cases test 9 and 10 characters and the retention setting, not 12 elapsed months.
- Screen reader behaviour, focus order in the built UI and WCAG conformance are not shown by automated checks (design gap G1).
- The framework and tools for each level are chosen by the Developer, QA Engineer and DevOps (gap QG6).
