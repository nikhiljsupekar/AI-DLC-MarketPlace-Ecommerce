# catalogue-service

Catalogue Service: lets approved sellers draft, photograph, price, publish and unpublish listings and lets the operator manage categories and remove listings. Operations of the OpenAPI document `docs/api/openapi/catalogue-service.json`: `listCategories` (GET /v1/categories), `createCategory` (POST /v1/categories), `createListing` (POST /v1/listings), `listListings` (GET /v1/listings), `getListing` (GET /v1/listings/{listing_id}), `updateListing` (PATCH /v1/listings/{listing_id}), `createListingPhoto` (POST /v1/listings/{listing_id}/photos), `publishListing` (PUT /v1/listings/{listing_id}/publication), `unpublishListing` (DELETE /v1/listings/{listing_id}/publication), `createListingRemoval` (POST /v1/listings/{listing_id}/removals).
A serverless function on Cloud Run functions (nodejs24); data in Firestore (`listings`, `categories`, `category_names`), photos in Cloud Storage through signed upload links of at most 5 MB and 8 per listing. A removal writes its audit entry first. Gap G-API-3: the OpenAPI listing has no property for the extra fields of a category, so they are listed with the category but not stored on the listing.

## Run locally
`npm ci`, then `npm run start:local` starts the real handler with in-memory stores on port 8080 (override with `PORT`). Use `Authorization: Bearer local:<role>:<subject>`, for example `local:seller:seller-a` (roles can be joined with `+`).
The local server is a stand-in for dry runs: it emulates the gateway (claims, `local:expired`, a rate limit with `LOCAL_RATE_LIMIT_PER_MINUTE`) and `/__seed/<collection>/<id>`. It is not the Test or Perf environment and its results are never evidence from them.
`npm start` runs the function with the Functions Framework (`--target=api`); the event entry points are `onEvent` (event bus) and `flushEvents` (scheduled outbox run).

## Test
- Unit tests (run on your machine before the build and before the deployment to dev): `npm test`. They use test doubles for the store, the event bus and the other services, so they need no network.
- Coverage: `npm run coverage` fails below 100 percent of lines and of branches of `src`.
- Integration tests (run against the Test environment from your machine and by the pipeline after the deployment to Test): set `API_BASE_URL` and the tokens `TOKEN_SELLER_A`, `TOKEN_SELLER_B`, `TOKEN_CUSTOMER_A`, `TOKEN_CUSTOMER_B`, `TOKEN_OPERATOR`, `TOKEN_EXPIRED`, then `npm run test:integration`. A case that needs something the environment does not offer is shown as skipped, never as passed.
- Dry run of the integration tests against the local stand-in: `node ../_kernel/dry-run.mjs catalogue-service` (labelled `local-stand-in`).
- Record evidence with `python run_tests.py --service backend/catalogue-service --level unit --env local` (and `--level integration --env test --base-url <Test endpoint>`).
- Every test name starts with its QA case id (TC-nn-nn).
- `src/kernel`, `tests/unit/kernel`, `tests/unit/support.mjs`, `tests/integration/support.mjs`, `tests/integration/flows.mjs` and `local/stand-in.mjs` are copies of `backend/_kernel`; change them there and run `node backend/_kernel/sync.mjs` (`--check` finds drift).

## Configuration
Environment variables only; values per environment come from the infrastructure variables in `infra/catalogue-service/environments/<env>`:
- `GCP_PROJECT_ID`: the Google Cloud project that holds Firestore and Pub/Sub
- `FIRESTORE_DATABASE_ID`: the Firestore database of the environment (default `(default)`)
- `EVENT_TOPIC_PREFIX`: prefix of the Pub/Sub topic names, one topic per event type
- `SERVICE_NAME`: name written on every log line
- `INTERNAL_CALLER_EMAILS`: comma-separated service accounts allowed to call the internal routes
- `ACCOUNT_SERVICE_URL`: base address of the Account and Seller Service (internal calls)
- `AUDIT_SERVICE_URL`: base address of the Audit and Insight Service (the audit entry is written there before an operator action)
- `IMAGE_BUCKET_NAME`: Cloud Storage bucket of the product photos
- `IMAGE_PUBLIC_BASE_URL`: public address from which photos are served (edge cache)
- `MARKETPLACE_CURRENCY`: the one currency of the marketplace (D4, assumed EUR)
- `PHOTO_LINK_TTL_SECONDS`: lifetime of a signed photo upload link in seconds

## Test data
Synthetic only. Integration tests create listings with random titles for the synthetic sellers and categories with random names.

## Observability
Structured JSON log lines on standard output (`severity`, `service`, `message`, `operation`, `status`, `request_id`, `duration_ms`); only allow-listed fields are written, so no personal data, token or card data reaches the log. Cloud Run collects them in Cloud Logging; the module defines an alarm on 5xx responses and the log retention. An event that cannot be published waits in the `outbox` collection and is published by the scheduled `flushEvents` run. 
