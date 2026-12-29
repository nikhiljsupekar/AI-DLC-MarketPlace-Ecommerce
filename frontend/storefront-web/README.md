# storefront-web

Storefront Web: the customer storefront. Screens SCR-01 to SCR-09 (browse by category, search, filter and sort, product page, cart, create an account and sign in, check out and pay, track an order, request a cancellation or return, rate a purchase).
Customer routes `#/`, `#/category/:id`, `#/search`, `#/product/:id`, `#/sign-in`, `#/cart`, `#/checkout`, `#/checkout/return`, `#/orders`, `#/orders/:id`, `#/orders/:id/return`, `#/orders/:id/rate`. A screen that needs a customer sends a visitor to sign in and brings them back. Checkout sends the customer to the payment provider's hosted page; on return the payment and the order are read from the API (the return address alone is never trusted). No card number is entered or stored in the application.
A React single-page application built with Vite (static assets), served by a Cloud Run container behind a load balancer with Cloud CDN. The design tokens are copied from `docs/design/tokens/tokens.css` to `src/styles/tokens.css`; the styles use tokens only, in the light theme (`data-theme="light"`; the dark theme is a pending decision).

## Run locally
`npm ci`, then `npm run dev` starts the development server (set `VITE_API_BASE_URL` in the environment or a local `.env` file; nothing secret). `npm run build` writes `dist/`. `npm run start:local` is not used by this application; to try it against the local stand-ins of the backend services run `node ../../backend/_kernel/dry-run.mjs <service>` and point `VITE_API_BASE_URL` at it.

## Test
- Unit tests (Vitest with jsdom, run on your machine before the build and before the deployment to dev): `npm test`. They use test doubles for the API, so they need no network.
- Coverage: `npm run coverage` fails below 100 percent of lines and of branches of `src`.
- Integration tests (run against the Test environment from your machine and by the pipeline after the deployment to Test): set `API_BASE_URL` and the tokens `TOKEN_CUSTOMER_A`, `TOKEN_SELLER_A`, `TOKEN_SELLER_B`, `TOKEN_OPERATOR`, `TOKEN_EXPIRED`, then `npm run test:integration`. A case that needs something the environment does not offer is shown as skipped, never as passed.
- Record evidence with `python run_tests.py --service frontend/storefront-web --level unit --env local` (and `--level integration --env test`).
- Every test name starts with its QA case id (TC-nn-nn). The end-to-end cases in a browser belong to the QA Engineer; every screen root carries `data-screen="SCR-nn"` for them.
- `src/shared`, `src/styles/app.css`, `src/styles/tokens.css` and `tests/unit/shared` are copies of `frontend/_shared` (and the design tokens); change them there and run `node frontend/_shared/sync.mjs` (`--check` finds drift).

## Configuration
Environment variables of the container (written into `config.js` at start, never baked into the build), with the build-time `VITE_` variables as fallback:
- `API_BASE_URL`: address of the API gateway (read at container start into `window.__CONFIG__`; `VITE_API_BASE_URL` is the build-time fallback)
- `IDENTITY_BASE_URL`: address of the Identity Platform sign-in service (`VITE_IDENTITY_BASE_URL` fallback)
- `IDENTITY_API_KEY`: the public web API key of the Identity Platform project (not a secret; `VITE_IDENTITY_API_KEY` fallback)
- `CURRENCY`: the one currency setting for prices when a response carries none (D4, default EUR)
Per-environment values come from the infrastructure variables in `infra/storefront-web/environments/<env>` and the repository variables of the pipeline. No secret is stored in the repository or in the application; the token of the signed-in person lives in session storage only.

## Test data
Synthetic only. Unit tests use test doubles. Integration tests use the tokens of synthetic people of the Test identity service and never read or copy production data.

## Observability
The container writes the nginx access log to standard output (Cloud Run collects it in Cloud Logging, kept for the planned number of days); the load balancer logs every request. The module defines an alarm on 5xx responses of the application. The application itself sends nothing to a third party; a failed request is shown to the person with a retry and without internal detail.
