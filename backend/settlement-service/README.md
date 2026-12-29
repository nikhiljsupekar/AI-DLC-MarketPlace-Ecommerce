# settlement-service

Settlement Service: owns the commission rule, shows the fee preview and records what each seller is owed per order and per month. Operations of the OpenAPI document `docs/api/openapi/settlement-service.json`: `getFeePreview` (GET /v1/fee-previews/{price}), `listCommissions` (GET /v1/commissions), `createCommission` (POST /v1/commissions), `listPayoutStatements` (GET /v1/payout-statements), `getPayoutStatement` (GET /v1/payout-statements/{statement_id}).
A serverless function on Cloud Run functions (nodejs24); data in Firestore (`commissions`, `settlement_entries`). A commission change writes its audit entry first. The current rate is read by the Ordering Service at checkout (internal route). Assumptions: payout date `PAYOUT_DELAY_DAYS` after the order (Q-6), default rate `DEFAULT_COMMISSION_PERCENT`.

## Run locally
`npm ci`, then `npm run start:local` starts the real handler with in-memory stores on port 8080 (override with `PORT`). Use `Authorization: Bearer local:<role>:<subject>`, for example `local:seller:seller-a` (roles can be joined with `+`).
The local server is a stand-in for dry runs: it emulates the gateway (claims, `local:expired`, a rate limit with `LOCAL_RATE_LIMIT_PER_MINUTE`) and `/__seed/<collection>/<id>`. It is not the Test or Perf environment and its results are never evidence from them.
`npm start` runs the function with the Functions Framework (`--target=api`); the event entry points are `onEvent` (event bus) and `flushEvents` (scheduled outbox run).

## Test
- Unit tests (run on your machine before the build and before the deployment to dev): `npm test`. They use test doubles for the store, the event bus and the other services, so they need no network.
- Coverage: `npm run coverage` fails below 100 percent of lines and of branches of `src`.
- Integration tests (run against the Test environment from your machine and by the pipeline after the deployment to Test): set `API_BASE_URL` and the tokens `TOKEN_SELLER_A`, `TOKEN_SELLER_B`, `TOKEN_CUSTOMER_A`, `TOKEN_CUSTOMER_B`, `TOKEN_OPERATOR`, `TOKEN_EXPIRED`, then `npm run test:integration`. A case that needs something the environment does not offer is shown as skipped, never as passed.
- Dry run of the integration tests against the local stand-in: `node ../_kernel/dry-run.mjs settlement-service` (labelled `local-stand-in`).
- Record evidence with `python run_tests.py --service backend/settlement-service --level unit --env local` (and `--level integration --env test --base-url <Test endpoint>`).
- Every test name starts with its QA case id (TC-nn-nn).
- `src/kernel`, `tests/unit/kernel`, `tests/unit/support.mjs`, `tests/integration/support.mjs`, `tests/integration/flows.mjs` and `local/stand-in.mjs` are copies of `backend/_kernel`; change them there and run `node backend/_kernel/sync.mjs` (`--check` finds drift).

## Configuration
Environment variables only; values per environment come from the infrastructure variables in `infra/settlement-service/environments/<env>`:
- `GCP_PROJECT_ID`: the Google Cloud project that holds Firestore and Pub/Sub
- `FIRESTORE_DATABASE_ID`: the Firestore database of the environment (default `(default)`)
- `EVENT_TOPIC_PREFIX`: prefix of the Pub/Sub topic names, one topic per event type
- `SERVICE_NAME`: name written on every log line
- `INTERNAL_CALLER_EMAILS`: comma-separated service accounts allowed to call the internal routes
- `AUDIT_SERVICE_URL`: base address of the Audit and Insight Service (the audit entry is written there before an operator action)
- `DEFAULT_COMMISSION_PERCENT`: commission rate before the operator sets one (assumption 10 percent)
- `MARKETPLACE_CURRENCY`: the one currency of the marketplace (D4, assumed EUR)
- `PAYOUT_DELAY_DAYS`: days between an order and its payout date (assumption 14, question Q-6)

## Test data
Synthetic only. Integration tests set a rate and restore the previous one and settle synthetic orders of the synthetic seller.

## Observability
Structured JSON log lines on standard output (`severity`, `service`, `message`, `operation`, `status`, `request_id`, `duration_ms`); only allow-listed fields are written, so no personal data, token or card data reaches the log. Cloud Run collects them in Cloud Logging; the module defines an alarm on 5xx responses and the log retention. An event that cannot be published waits in the `outbox` collection and is published by the scheduled `flushEvents` run. 
