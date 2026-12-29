# ordering-service

Ordering Service: holds the cart, creates orders from it once the payment is confirmed, splits them into seller orders, records shipments and shows order status. Operations of the OpenAPI document `docs/api/openapi/ordering-service.json`: `createCart` (POST /v1/carts), `getCart` (GET /v1/carts/{cart_id}), `createCartItem` (POST /v1/carts/{cart_id}/items), `updateCartItem` (PATCH /v1/carts/{cart_id}/items/{item_id}), `deleteCartItem` (DELETE /v1/carts/{cart_id}/items/{item_id}), `createOrder` (POST /v1/orders), `listOrders` (GET /v1/orders), `getOrder` (GET /v1/orders/{order_id}), `listSellerOrders` (GET /v1/seller-orders), `getSellerOrder` (GET /v1/seller-orders/{seller_order_id}), `createShipment` (POST /v1/seller-orders/{seller_order_id}/shipments).
A service on Cloud Run (nodejs24); data in Firestore (`carts`, `checkouts`, `orders`, `seller_orders`, `counters`, `repairs`); delivery addresses are encrypted with Cloud KMS. createOrder answers 202; the order exists once the payment-confirmed event arrives. The Catalogue, Inventory, Settlement and Payment services are called through internal routes. Delivery is set by an order-delivered event (the carrier integration that sends it is not designed, question for the Product Manager).

## Run locally
`npm ci`, then `npm run start:local` starts the real handler with in-memory stores on port 8080 (override with `PORT`). Use `Authorization: Bearer local:<role>:<subject>`, for example `local:seller:seller-a` (roles can be joined with `+`).
The local server is a stand-in for dry runs: it emulates the gateway (claims, `local:expired`, a rate limit with `LOCAL_RATE_LIMIT_PER_MINUTE`) and `/__seed/<collection>/<id>`. It is not the Test or Perf environment and its results are never evidence from them.
`npm start` runs the function with the Functions Framework (`--target=api`); the event entry points are `onEvent` (event bus) and `flushEvents` (scheduled outbox run).

## Test
- Unit tests (run on your machine before the build and before the deployment to dev): `npm test`. They use test doubles for the store, the event bus and the other services, so they need no network.
- Coverage: `npm run coverage` fails below 100 percent of lines and of branches of `src`.
- Integration tests (run against the Test environment from your machine and by the pipeline after the deployment to Test): set `API_BASE_URL` and the tokens `TOKEN_SELLER_A`, `TOKEN_SELLER_B`, `TOKEN_CUSTOMER_A`, `TOKEN_CUSTOMER_B`, `TOKEN_OPERATOR`, `TOKEN_EXPIRED`, then `npm run test:integration`. A case that needs something the environment does not offer is shown as skipped, never as passed.
- Dry run of the integration tests against the local stand-in: `node ../_kernel/dry-run.mjs ordering-service` (labelled `local-stand-in`).
- Record evidence with `python run_tests.py --service backend/ordering-service --level unit --env local` (and `--level integration --env test --base-url <Test endpoint>`).
- Every test name starts with its QA case id (TC-nn-nn).
- `src/kernel`, `tests/unit/kernel`, `tests/unit/support.mjs`, `tests/integration/support.mjs`, `tests/integration/flows.mjs` and `local/stand-in.mjs` are copies of `backend/_kernel`; change them there and run `node backend/_kernel/sync.mjs` (`--check` finds drift).

## Configuration
Environment variables only; values per environment come from the infrastructure variables in `infra/ordering-service/environments/<env>`:
- `GCP_PROJECT_ID`: the Google Cloud project that holds Firestore and Pub/Sub
- `FIRESTORE_DATABASE_ID`: the Firestore database of the environment (default `(default)`)
- `EVENT_TOPIC_PREFIX`: prefix of the Pub/Sub topic names, one topic per event type
- `SERVICE_NAME`: name written on every log line
- `INTERNAL_CALLER_EMAILS`: comma-separated service accounts allowed to call the internal routes
- `CATALOGUE_SERVICE_URL`: base address of the Catalogue Service (internal calls)
- `INVENTORY_SERVICE_URL`: base address of the Inventory Service (internal calls)
- `KMS_KEY_NAME`: Cloud KMS key that encrypts payout details and delivery addresses (SC-5)
- `MARKETPLACE_CURRENCY`: the one currency of the marketplace (D4, assumed EUR)
- `PAYMENT_SERVICE_URL`: base address of the Payment Service (internal calls)
- `SETTLEMENT_SERVICE_URL`: base address of the Settlement Service (internal calls)

## Test data
Synthetic only. Integration tests fill the one cart of a synthetic customer with synthetic listings and pay with signed notifications.

## Observability
Structured JSON log lines on standard output (`severity`, `service`, `message`, `operation`, `status`, `request_id`, `duration_ms`); only allow-listed fields are written, so no personal data, token or card data reaches the log. Cloud Run collects them in Cloud Logging; the module defines an alarm on 5xx responses and the log retention. An event that cannot be published waits in the `outbox` collection and is published by the scheduled `flushEvents` run. 
