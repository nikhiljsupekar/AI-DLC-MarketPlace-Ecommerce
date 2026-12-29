# console-web

Console Web: the seller and operator console on the console-shell component. Screens SCR-10 to SCR-22 (register as a seller, create a listing in steps, publish and manage listings, orders and shipments, returns, payouts, categories and commission, seller applications, removals, disputes, trade dashboard).
Seller routes `#/register`, `#/listings`, `#/listings/new`, `#/listings/:id/details|photos|fees`, `#/orders`, `#/returns`, `#/payouts`; operator routes `#/applications`, `#/removals`, `#/categories`, `#/disputes`, `#/dashboard`. The role is read from the session token and only its navigation is shown; any other address shows the not-allowed screen. Every operator action opens a dialog whose confirm control stays disabled until the reason has at least 10 characters. Operators have no screen for the second sign-in factor in the inventory (gap for the UI/UX Designer).
A React single-page application built with Vite (static assets), served by a Cloud Run container behind a load balancer with Cloud CDN. The design tokens are copied from `docs/design/tokens/tokens.css` to `src/styles/tokens.css`; the styles use tokens only, in the light theme (`data-theme="light"`; the dark theme is a pending decision).

## Run locally
`npm ci`, then `npm run dev` starts the development server (set `VITE_API_BASE_URL` in the environment or a local `.env` file; nothing secret). `npm run build` writes `dist/`. `npm run start:local` is not used by this application; to try it against the local stand-ins of the backend services run `node ../../backend/_kernel/dry-run.mjs <service>` and point `VITE_API_BASE_URL` at it.

## Test
- Unit tests (Vitest with jsdom, run on your machine before the build and before the deployment to dev): `npm test`. They use test doubles for the API, so they need no network.
- Coverage: `npm run coverage` fails below 100 percent of lines and of branches of `src`.
- Integration tests (run against the Test environment from your machine and by the pipeline after the deployment to Test): set `API_BASE_URL` and the tokens `TOKEN_CUSTOMER_A`, `TOKEN_SELLER_A`, `TOKEN_SELLER_B`, `TOKEN_OPERATOR`, `TOKEN_EXPIRED`, then `npm run test:integration`. A case that needs something the environment does not offer is shown as skipped, never as passed.
- Record evidence with `python run_tests.py --service frontend/console-web --level unit --env local` (and `--level integration --env test`).
- Every test name starts with its QA case id (TC-nn-nn). The end-to-end cases in a browser belong to the QA Engineer; every screen root carries `data-screen="SCR-nn"` for them.
- `src/shared`, `src/styles/app.css`, `src/styles/tokens.css` and `tests/unit/shared` are copies of `frontend/_shared` (and the design tokens); change them there and run `node frontend/_shared/sync.mjs` (`--check` finds drift).

## Configuration
Environment variables of the container (written into `config.js` at start, never baked into the build), with the build-time `VITE_` variables as fallback:
- `API_BASE_URL`: address of the API gateway (read at container start into `window.__CONFIG__`; `VITE_API_BASE_URL` is the build-time fallback)
- `SIGN_IN_URL`: address of the storefront, whose sign-in screen signs people in and hands the token back in the address fragment (`VITE_SIGN_IN_URL` fallback)
- `CURRENCY`: the one currency setting for prices when a response carries none (D4, default EUR)
Per-environment values come from the infrastructure variables in `infra/console-web/environments/<env>` and the repository variables of the pipeline. No secret is stored in the repository or in the application; the token of the signed-in person lives in session storage only.

## Test data
Synthetic only. Unit tests use test doubles. Integration tests use the tokens of synthetic people of the Test identity service and never read or copy production data.

## Observability
The container writes the nginx access log to standard output (Cloud Run collects it in Cloud Logging, kept for the planned number of days); the load balancer logs every request. The module defines an alarm on 5xx responses of the application. The application itself sends nothing to a third party; a failed request is shown to the person with a retry and without internal detail.
