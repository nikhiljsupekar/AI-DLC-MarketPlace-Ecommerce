# Change Note: contract fixes after the QA Engineer's findings

Date: 2026-10-15 | From: Developer | Version of the handover pack: 1.1 | Gap: G-29 (Closed in iteration 2)

The QA Engineer's contract replay (`docs/qe/contract-certification.md`, `docs/qe/defect-register.md`) found that the 11 backend services did not conform to the published OpenAPI documents. The user chose to fix the services; the OpenAPI documents were not changed.

| Defect | Severity | Fixed by the Developer on | What changed |
|---|---|---|---|
| D-02 identifiers are not UUIDs (47 operations) | High | 2026-10-15 | Every identifier the services create is a plain UUID (account, application, listing, photo, category, cart, item, order, seller order, request, dispute, commission, and the event, outbox and request ids). Identifiers that must repeat for the same input are derived with `uuidFrom` (payment id equals the order reference, rating, audit entry, notification, refund). Every identifier of a path, query or body that the documents declare as `format: uuid` is validated and a malformed one answers 400. The people's token subjects are UUIDs in the tests and in the local stand-in tokens. The card-number guard no longer reads the value of a declared UUID field as a card number (a plain UUID with a long digit run could pass the Luhn check by chance). |
| D-04 `seller.rating_count` missing in getProduct and listProducts | Medium | 2026-10-15 | The seller summary always carries `rating_count` (0 when the seller has no ratings). |
| D-05 `retain_until` is not a valid date in listAuditEntries | Medium | 2026-10-15 | The list returns each entry through the entry view and `retain_until` is a date (YYYY-MM-DD); the stored retention time keeps its precision, so no entry is removed early. |
| Found in the replay: `delivered_at` missing in listNotifications | Medium | 2026-10-15 | The contract makes `delivered_at` required and nullable; the view returns `null` until the notification is delivered. This one is not in the QA register yet. |

Evidence (all from real local runs on 2026-10-15): unit tests pass for all 11 backend services with every QA case id still passed; coverage is 100 percent of lines and branches for all 13 code services; the integration tests of the 11 backend services pass as dry runs against their local stand-ins (`local-stand-in`, never evidence from Test); a replay of the same integration tests through the QA Engineer's recording proxy on a temporary copy of the workspace (the QA results were not touched) leaves no violation of a response and no malformed identifier. The violations that remain are the deliberately invalid requests of the negative cases (a short reason, a missing reason, a PDF photo, a missing signature header, terms not accepted, a stock below zero, an empty tracking reference) and the stand-in's own routes, which are not operations.

Still true: nothing is deployed, there is no integration run on Test and no performance run (gaps G-01 to G-08). The QA Engineer must rerun the contract certification against the new code and close D-02, D-04 and D-05 in the QA register.
