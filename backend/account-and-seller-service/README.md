# account-and-seller-service

Account and Seller Service: registers accounts (email verified before the first sign-in), records seller applications and the operator decisions, grants the seller role and deletes personal data on request. Operations of the OpenAPI document `docs/api/openapi/account-and-seller-service.json`: `createAccount` (POST /v1/accounts), `confirmEmailVerification` (POST /v1/accounts/{account_id}/email-verifications), `getAccount` (GET /v1/accounts/{account_id}), `deleteAccount` (DELETE /v1/accounts/{account_id}), `createSellerApplication` (POST /v1/seller-applications), `listSellerApplications` (GET /v1/seller-applications), `getSellerApplication` (GET /v1/seller-applications/{application_id}), `createSellerApplicationDecision` (POST /v1/seller-applications/{application_id}/decisions).
A serverless function on Cloud Run functions (nodejs24); data in Firestore (`accounts`, `emails`, `seller_applications`, `deletion_requests`, `deletion_records`); passwords live only in Identity Platform. Payout details are encrypted with Cloud KMS. The internal route `/internal/v1/sign-in-checks` is called by the Identity Platform blocking function (gap G-IDP-1: the blocking function wiring is deployment work). `processDeletions` carries out verified deletion requests within 30 days.

## Run locally
`npm ci`, then `npm run start:local` starts the real handler with in-memory stores on port 8080 (override with `PORT`). Use `Authorization: Bearer local:<role>:<subject>`, for example `local:seller:seller-a` (roles can be joined with `+`).
The local server is a stand-in for dry runs: it emulates the gateway (claims, `local:expired`, a rate limit with `LOCAL_RATE_LIMIT_PER_MINUTE`) and `/__seed/<collection>/<id>`. It is not the Test or Perf environment and its results are never evidence from them.
`npm start` runs the function with the Functions Framework (`--target=api`); the event entry points are `onEvent` (event bus) and `flushEvents` (scheduled outbox run).

## Test
- Unit tests (run on your machine before the build and before the deployment to dev): `npm test`. They use test doubles for the store, the event bus and the other services, so they need no network.
- Coverage: `npm run coverage` fails below 100 percent of lines and of branches of `src`.
- Integration tests (run against the Test environment from your machine and by the pipeline after the deployment to Test): set `API_BASE_URL` and the tokens `TOKEN_SELLER_A`, `TOKEN_SELLER_B`, `TOKEN_CUSTOMER_A`, `TOKEN_CUSTOMER_B`, `TOKEN_OPERATOR`, `TOKEN_EXPIRED`, then `npm run test:integration`. A case that needs something the environment does not offer is shown as skipped, never as passed.
- Dry run of the integration tests against the local stand-in: `node ../_kernel/dry-run.mjs account-and-seller-service` (labelled `local-stand-in`).
- Record evidence with `python run_tests.py --service backend/account-and-seller-service --level unit --env local` (and `--level integration --env test --base-url <Test endpoint>`).
- Every test name starts with its QA case id (TC-nn-nn).
- `src/kernel`, `tests/unit/kernel`, `tests/unit/support.mjs`, `tests/integration/support.mjs`, `tests/integration/flows.mjs` and `local/stand-in.mjs` are copies of `backend/_kernel`; change them there and run `node backend/_kernel/sync.mjs` (`--check` finds drift).

## Configuration
Environment variables only; values per environment come from the infrastructure variables in `infra/account-and-seller-service/environments/<env>`:
- `GCP_PROJECT_ID`: the Google Cloud project that holds Firestore and Pub/Sub
- `FIRESTORE_DATABASE_ID`: the Firestore database of the environment (default `(default)`)
- `EVENT_TOPIC_PREFIX`: prefix of the Pub/Sub topic names, one topic per event type
- `SERVICE_NAME`: name written on every log line
- `INTERNAL_CALLER_EMAILS`: comma-separated service accounts allowed to call the internal routes
- `AUDIT_SERVICE_URL`: base address of the Audit and Insight Service (the audit entry is written there before an operator action)
- `EMAIL_GATEWAY_URL`: address of the email gateway of the chosen email service (open decision)
- `EXPECTED_DECISION_DAYS`: expected approval time of a seller application in days (assumption 3, question Q-4)
- `KMS_KEY_NAME`: Cloud KMS key that encrypts payout details and delivery addresses (SC-5)

## Test data
Synthetic only. Integration tests register accounts with random email addresses at example.test and apply for seller status with synthetic payout details.

## Observability
Structured JSON log lines on standard output (`severity`, `service`, `message`, `operation`, `status`, `request_id`, `duration_ms`); only allow-listed fields are written, so no personal data, token or card data reaches the log. Cloud Run collects them in Cloud Logging; the module defines an alarm on 5xx responses and the log retention. An event that cannot be published waits in the `outbox` collection and is published by the scheduled `flushEvents` run. 
