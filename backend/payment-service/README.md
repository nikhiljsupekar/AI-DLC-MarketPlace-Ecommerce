# payment-service

Payment Service: the only part that knows the payment provider. It starts a hosted payment, accepts the provider-neutral signed confirmation once and issues refunds; card data is never accepted, stored or logged. Operations of the OpenAPI document `docs/api/openapi/payment-service.json`: `getPayment` (GET /v1/payments/{payment_id}), `confirmPayment` (POST /v1/payments/confirmations).
A serverless function on Cloud Run functions (nodejs24); data in Firestore (`payments`, `payment_events`, `refunds`). The provider is behind a port (decision D5 open); the signature is the hex HMAC-SHA256 of the raw body with `PAYMENT_SIGNING_SECRET`. Starting a payment and refunding are internal routes for the Ordering and Returns services. `reconcilePayments` asks the provider for unknown outcomes.

## Run locally
`npm ci`, then `npm run start:local` starts the real handler with in-memory stores on port 8080 (override with `PORT`). Use `Authorization: Bearer local:<role>:<subject>`, for example `local:seller:seller-a` (roles can be joined with `+`).
The local server is a stand-in for dry runs: it emulates the gateway (claims, `local:expired`, a rate limit with `LOCAL_RATE_LIMIT_PER_MINUTE`) and `/__seed/<collection>/<id>`. It is not the Test or Perf environment and its results are never evidence from them.
`npm start` runs the function with the Functions Framework (`--target=api`); the event entry points are `onEvent` (event bus) and `flushEvents` (scheduled outbox run).

## Test
- Unit tests (run on your machine before the build and before the deployment to dev): `npm test`. They use test doubles for the store, the event bus and the other services, so they need no network.
- Coverage: `npm run coverage` fails below 100 percent of lines and of branches of `src`.
- Integration tests (run against the Test environment from your machine and by the pipeline after the deployment to Test): set `API_BASE_URL` and the tokens `TOKEN_SELLER_A`, `TOKEN_SELLER_B`, `TOKEN_CUSTOMER_A`, `TOKEN_CUSTOMER_B`, `TOKEN_OPERATOR`, `TOKEN_EXPIRED`, then `npm run test:integration`. A case that needs something the environment does not offer is shown as skipped, never as passed.
- Dry run of the integration tests against the local stand-in: `node ../_kernel/dry-run.mjs payment-service` (labelled `local-stand-in`).
- Record evidence with `python run_tests.py --service backend/payment-service --level unit --env local` (and `--level integration --env test --base-url <Test endpoint>`).
- Every test name starts with its QA case id (TC-nn-nn).
- `src/kernel`, `tests/unit/kernel`, `tests/unit/support.mjs`, `tests/integration/support.mjs`, `tests/integration/flows.mjs` and `local/stand-in.mjs` are copies of `backend/_kernel`; change them there and run `node backend/_kernel/sync.mjs` (`--check` finds drift).

## Configuration
Environment variables only; values per environment come from the infrastructure variables in `infra/payment-service/environments/<env>`:
- `GCP_PROJECT_ID`: the Google Cloud project that holds Firestore and Pub/Sub
- `FIRESTORE_DATABASE_ID`: the Firestore database of the environment (default `(default)`)
- `EVENT_TOPIC_PREFIX`: prefix of the Pub/Sub topic names, one topic per event type
- `SERVICE_NAME`: name written on every log line
- `INTERNAL_CALLER_EMAILS`: comma-separated service accounts allowed to call the internal routes
- `PAYMENT_PROVIDER_API_KEY`: key of the payment provider, injected from Secret Manager (provider not chosen, D5)
- `PAYMENT_PROVIDER_URL`: address of the payment provider behind the Payment Service
- `PAYMENT_SIGNING_SECRET`: secret that signs the provider confirmations, injected from Secret Manager (SC-15, SC-18)
- `PROVIDER_TIMEOUT_MS`: time limit of a call to the payment provider in milliseconds

## Test data
Synthetic only. Integration tests start payments for synthetic customers against the payment provider test mode or double and sign confirmations with the environment secret; no card number is ever entered.

## Observability
Structured JSON log lines on standard output (`severity`, `service`, `message`, `operation`, `status`, `request_id`, `duration_ms`); only allow-listed fields are written, so no personal data, token or card data reaches the log. Cloud Run collects them in Cloud Logging; the module defines an alarm on 5xx responses and the log retention. An event that cannot be published waits in the `outbox` collection and is published by the scheduled `flushEvents` run. 
