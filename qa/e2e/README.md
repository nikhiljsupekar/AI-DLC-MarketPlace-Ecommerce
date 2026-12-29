# e2e

End-to-end journeys of the E-commerce marketplace, written in Playwright (Node.js). One test for each end-to-end case of the QA Architect (88 cases, named with their case ids in `tests/journey-*.spec.mjs`),
plus the contract replay of the recorded API responses (`tests/replay-*.spec.mjs`, ids `RP-<operationId>-<n>`, one for every operation that a screen uses).

## Run locally
`npm ci`, `npx playwright install chromium`, then `npm run journey` (the journeys, against the applications and API of an environment) or `npm run replay` (the contract replay, which needs only the two built applications).
Record evidence with `python run_e2e.py --suite qa/e2e --level journey --env test --base-url <storefront address>` (or `--level replay --env local`).
A dry run against the Developer's local stand-ins needs no cloud: build the two applications with `npx vite build --outDir <repository>/qa/.dry-run/storefront --emptyOutDir` (and `console`), start `node tools/local-stack.mjs`
(11 stand-ins, a thin gateway that adds the CORS headers the deployment still lacks, and the two applications), mint tokens with `node tools/mint-token.mjs customer`, and run with `--env local-stand-in`.
The stand-ins do not talk to each other (no event bus), so journeys that cross services fail in a dry run; a dry run is progress, never evidence from an environment.

## Environments
`TARGET_ENV` is `test` or `stage` (or `local-stand-in` for a dry run, which is never evidence from an environment). `BASE_URL` is the storefront, `CONSOLE_URL` the console and `API_BASE_URL` the API gateway.
The tokens of the synthetic people (`E2E_TOKEN_CUSTOMER`, `_CUSTOMER_B`, `_CUSTOMER_POOL` as a comma separated list for the contention case, `_SELLER`, `_SELLER_B`, `_OPERATOR`, `_AGENT`, `_EXPIRED` and four single-use applicants
`_APPLICANT`, `_APPLICANT_B`, `_APPLICANT_C`, `_APPLICANT_D`) and `PAYMENT_SIGNING_SECRET` of the payment double come from the secret store of the environment; nothing is written into the files.
`E2E_CONFIRMATION_CODE` and `E2E_NEW_PASSWORD` serve the registration journey, `RESTORE_DRILL_REPORT` and `ALARM_DRILL_REPORT` are the paths of the reports that DevOps and the SRE leave after the restore drill and the alarm drill.
`SETTLE_TIMEOUT_MS` (default 30000) is how long a journey waits for an effect that travels over the event bus. `E2E_LOAD_SAMPLES` (default 20) is the number of samples of the timing cases.

## Test data
Synthetic only. Each journey creates its own listings, carts, orders and applications through the API with a unique prefix, for the synthetic people of the environment, and never reads or copies production data.
The API has no delete operations for most of them, so the synthetic data of the Test environment is cleared by the environment's reset, not by the journey; the applicants are single-use and are renewed by the reset.

## Reports
The JSON report (`test-results/results.json`) and, on failure, a Playwright trace are kept as pipeline artifacts. What the suite cannot show: automated accessibility checks (contrast and target size) find only some problems and a human review remains;
the responsive cases run in Chromium at 360, 768 and 1920 px, not in the 8 browser versions (an open question); the timing cases are single-user samples, not the 500-user ramp, which belongs to the load plan;
the restore and alarm drills are performed by DevOps and the SRE and only read here; 100 simultaneous customers need a pool of tokens.
