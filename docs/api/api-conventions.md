# API Conventions: E-commerce Marketplace

Discovery lineage: step 1 of 8 | Upstream: architecture-choices.md, security-baseline.md, solution-architecture.md, PRD | Date: 2026-10-14

The skill's question tool was not available in this run and the user did not answer the three questions in the instruction. The recommended option was therefore applied to each question and is recorded as an assumption, not as the user's answer. The answers are open decisions (AD-1, AD-2, AD-3 below) until the product owner confirms or changes them. The cloud and the architecture style are copied from `docs/architecture/architecture-choices.md`: GCP and Serverless are the user's answers. The database (Firestore, OD-1) is not confirmed by the user and ADR-0003 is Proposed; no operation in the API names the database, so the API does not change if OD-1 changes. All 13 Product Manager decisions (D1 to D13) are Proposed.

## Questions asked
| # | Question | Options offered | Answer | Asked of | Date |
|---|---|---|---|---|---|
| 1 | Which OpenAPI version should the specifications use? | 3.0.x (recommended: Google API Gateway lists 3.0.x and AWS gateways import 3.0 only, so 3.0 keeps the cloud open); 3.1.x (aligned with JSON Schema 2020-12; the Google overview page lists it but a release note reports 3.0 support, so it needs confirming at deployment) | 3.0.x | Product owner, not reached: recommended default applied as an assumption, AD-1 | 2026-10-14 |
| 2 | How should the API be versioned? | Path (a major version in the path, for example /v1; recommended); Media type (versioned media types, required by the Zalando guidelines); Header (a custom request header) | Path | Product owner, not reached: recommended default applied as an assumption, AD-2 | 2026-10-14 |
| 3 | Do you accept the remaining conventions in this document? | Accept; Change | Accept | Product owner, not reached: recommended default applied as an assumption, AD-3 | 2026-10-14 |

## Choices
OpenAPI version: 3.0.3
Spec format: JSON
Versioning: Path
Version prefix: /v1
Authentication: Bearer token (JWT) issued by the managed identity service (Identity Platform, SC-2); the role of the caller is checked on the server from signed claims (SC-3)
Error format: RFC 9457 application/problem+json
Pagination: Cursor (page_size, page_token, next_page_token)
Idempotency: Idempotency-Key request header on creating POST
Throttling: 429 with a Retry-After header
Cloud: GCP
Architecture style: Serverless
Security baseline controls: SC-2, SC-3, SC-6, SC-9, SC-10, SC-12, SC-17

## Rules
| Topic | Rule | Authority |
|---|---|---|
| Naming | Paths use plural kebab-case nouns and no verbs; JSON properties, query parameters and path parameters use snake_case; operation ids are camelCase. Categories, brands and attributes are resource data, never path segments or enumerations, so the niche decision (D1) stays open | [Zalando rules 129, 134, 141](https://opensource.zalando.com/restful-api-guidelines/) |
| Methods | GET reads and is safe; POST creates; PUT replaces; PATCH changes; DELETE removes; GET and DELETE carry no request body. Search, sort and filter are GET with query parameters, run on the server, never in the client | [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.txt) |
| Errors | Every error response is application/problem+json with at least title and status; the body never carries card data, secrets or stack traces | [RFC 9457](https://datatracker.ietf.org/doc/html/rfc9457) |
| Pagination | Collections take page_size and page_token and return items and next_page_token; the maximum page size is stated per collection (100 for the 50,000-listing catalogue) | [Google AIP-158](https://google.aip.dev/158) |
| Idempotency | A POST that creates accepts an Idempotency-Key header so a retried request creates nothing twice; the payment confirmation is also idempotent by provider event identifier (SC-18) | [IETF draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) |
| Throttling | A caller over its rate gets 429 with a Retry-After header; rates and quotas are set per caller at the entry (SC-10) | [Zalando rule 153](https://opensource.zalando.com/restful-api-guidelines/) |
| Versioning | A major version in the path; a breaking change creates a new major version and the old one stays until its retirement date | [Microsoft REST API guidelines](https://github.com/microsoft/api-guidelines) |
| Authentication | Every operation requires a bearer token unless it states why it is public (browse, search, sign-up, sign-in and the signed payment notification); operator operations also require a reason of at least 10 characters that is audited for 12 months (SC-12, NFR-16) | [Google API Gateway authentication](https://docs.cloud.google.com/api-gateway/docs/authenticating-users-firebase) |
| Specification | One OpenAPI document in JSON per hosting container; local references only; examples for every request body and success response; no operation accepts or returns a card number, the card is entered only on the payment provider's hosted page and the provider stays behind the Payment Service so the API is provider-neutral (SC-7, D5) | [OpenAPI 3.1.1](https://spec.openapis.org/oas/v3.1.1.html) |

## Gateway constraints
| Constraint | Applies to | Source |
|---|---|---|
| The overview page lists OpenAPI 2.0, 3.0.x and 3.1.x while a release note reports 3.0 support from 12 November 2025; the specifications use 3.0.3 and the support is confirmed at deployment | Every specification | [Google](https://docs.cloud.google.com/api-gateway/docs/openapi-overview) |
| Backends are routed with the x-google-backend extension, which DevOps adds at deployment; the specifications do not carry it | Every hosting container behind the public entry | [Google](https://docs.cloud.google.com/api-gateway/docs/openapi-overview) |
| The gateway authenticates the token and the function still validates every input and the role itself (SC-3, SC-17) | Every operation | [Google](https://docs.cloud.google.com/api-gateway/docs/openapi-overview) |

## Derived from the user's answers
- Question 1: version 3.0.x was applied (assumption AD-1), so the specifications state 3.0.3 and use `nullable` rather than type lists.
- Question 2: path versioning was applied (assumption AD-2), so every path starts with /v1 and info.version starts with 1. The sources disagree about versioning (Zalando forbids URL versioning, Microsoft allows it); the product owner decides.
- Question 3: the remaining conventions were accepted by default (assumption AD-3).
- Open decisions: AD-1, AD-2 and AD-3 (owner: Product owner, the user): confirm or change the OpenAPI version, the versioning approach and the remaining conventions. A change reruns steps 2 to 8.
- D5 (payment provider and embed or redirect) is Proposed: the payment confirmation operation carries a provider-neutral event identifier, a signature header and a status, and no provider name.
- OD-1 (Firestore) is open: the API names no database, so the conventions hold whichever database is confirmed.
