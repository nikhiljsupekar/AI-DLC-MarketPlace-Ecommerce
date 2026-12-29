# Iteration Log: E-commerce Marketplace

Discovery lineage: step 11 of 12 | Upstream: gap register, test results, requirements verification | Date: 2026-10-14

Each iteration runs the tests, reads the verification, fixes what the Developer can fix and records what it cannot. At most five iterations are allowed.

## Iteration 1

Verification before: Met 0, Partially met 106, Not met 17
Verification after: Met 0, Partially met 106, Not met 17

| Gap | Fix | Result |
|---|---|---|
| Unit, coverage and dry-run evidence current (the unit results of all 13 code services, the coverage results at 100 percent of lines and branches, the 11 backend integration dry runs on local stand-ins) | Reran every unit, coverage and dry run after the last test changes and regenerated the coverage report | Fixed: all unit runs passed, all coverage gates passed, 0 dry-run failures; none of this counts as Test or Perf evidence, so no status changed |
| AG-1 to AG-4 of the assertion traceability (sign-in success, oldest-first case list, order status in the order list, matching products in a search) | Strengthened four tests and reran them | Fixed: the unit and integration dry runs pass; recorded in docs/dev/assertion-traceability.md |
| G-01, G-02, G-03 (dev, test and perf not deployed) | None possible: no cloud project, credentials or approval; the user decided to continue without deployment | Not fixed: blocked; every requirement that needs integration evidence on test or a performance result on perf stays Partially met or Not met |
| G-04 (requirements verified only by end-to-end and synthetic cases) | None: these cases are the QA Engineer's and the SRE's | Not fixed: handed over as open |
| G-05 to G-08 (JMeter not installed, frontend integration tests not run, infrastructure checked statically only, pipelines never run) | None possible without the tool, an environment and credentials | Not fixed: blocked by the missing environment |
| G-09 to G-13 (open questions Q-1 to Q-9 of the assertion traceability) | Raised with owners; the tests were not changed because the answers belong to the QA Engineer, the QA Architect and the Product owner | Not fixed: waiting for the owners |
| G-14 to G-21 and G-28 (internal routes missing from OpenAPI, category extra fields, Identity Platform function, order-delivered producer, public photo bucket, email service, console sign-in screen, dark theme, CORS between the frontends and the API) | Recorded the assumption used in the build and the place in the code where it changes | Not fixed: each needs a decision of the owner named in the register |
| G-22 to G-27 (Firestore OD-1, decisions D1 to D13, payment provider D5, API conventions AD-1 to AD-3, search speed NFR-2, business defaults) | Built on the recommended defaults and kept the choice behind one module each | Not fixed: unconfirmed decisions of the Product owner and an unmeasured target |

## Iteration 2

Verification before: Met 0, Partially met 106, Not met 17
Verification after: Met 0, Partially met 106, Not met 17

| Gap | Fix | Result |
|---|---|---|
| G-29 (D-02) identifiers that are not UUIDs on 47 operations | The kernel creates every identifier as a plain UUID (`newId`), derives the identifiers that must be repeatable (payment, rating, audit entry, notification, refund) with `uuidFrom`, and validates every declared identifier of a path, query or body as a UUID (`format: 'uuid'`); the card-number guard no longer reads the value of a declared UUID field as a card number; unit and integration tests, the stand-in tokens and the fixtures now use UUIDs | Fixed: unit tests pass, coverage is 100 percent of lines and branches for all 13 code services, and a replay of the integration tests through the QA recording proxy on a temporary copy shows no violation of the UUID format |
| G-29 (D-04) seller.rating_count missing in the Discovery Service | The seller summary of getProduct and listProducts always carries rating_count (0 without ratings) | Fixed: unit test and replay show no missing property |
| G-29 (D-05) retain_until is not a date in listAuditEntries | The list returns each entry through the entry view; retain_until is the date (YYYY-MM-DD), the stored retention time keeps its precision | Fixed: unit test asserts the date form; the replay shows no violation |
| G-29 (found in the replay) delivered_at missing in listNotifications | The notification view returns delivered_at as null until the notification is delivered | Fixed: unit test and replay show no missing property |
| G-01 to G-28 | No change: nothing is deployed and the other gaps belong to other roles | Not fixed: the QA Engineer must rerun the contract certification on the new code before D-02, D-04 and D-05 are closed in the QA register |

## Closure

Iterations used: 2 of 5
Stop reason: blocked by the missing cloud project, credentials and approval (no dev, test or perf environment) and by decisions that belong to other roles
Remaining gaps: G-01, G-02, G-03, G-04, G-05, G-06, G-07, G-08, G-09, G-10, G-11, G-12, G-13, G-14, G-15, G-16, G-17, G-18, G-19, G-20, G-21, G-22, G-23, G-24, G-25, G-26, G-27, G-28
