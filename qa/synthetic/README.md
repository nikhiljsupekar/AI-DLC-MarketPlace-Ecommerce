# synthetic

Synthetic monitoring probes of the E-commerce marketplace, written in Playwright, for the staging and production environments. 18 probes carry the 18 synthetic cases of the QA Architect (see the test names in `tests/`). They run once from the pipeline right after
the artifacts are deployed there and then on a schedule as a Cloud Run job (the image is built from `Dockerfile`; the job runs `npx playwright test`). Google Cloud synthetic monitors document Puppeteer and Mocha, not Playwright, so a scheduled Cloud Run job is the runner (recorded gap QG-GCP-1).
When a probe fails the job fails and the alerts in `infra/synthetic-monitoring` notify the SRE.

## Run locally
`npm ci`, `npx playwright install chromium`, then `npm run probe` with `BASE_URL`, `CONSOLE_URL`, `API_BASE_URL` and `SYNTHETIC_TOKEN` set. Record evidence with
`python run_e2e.py --suite qa/synthetic --level probe --env stage --base-url <storefront address>`. A dry run against the Developer's local stand-ins uses `--env local-stand-in` (never evidence from an environment).
The probes in `canary/probes.mjs` are read-only; the three that write in staging (`canary/probes-stage.mjs`) clean up after themselves and never run in production.

## Environments
`TARGET_ENV` is `stage` or `prod` (or `local-stand-in` for a dry run). `BASE_URL`, `CONSOLE_URL`, `API_BASE_URL` and `IDENTITY_BASE_URL` are addresses of the environment (set by Terraform in the job, not secret). The synthetic accounts come from the Secret Manager secret
named by `SYNTHETIC_SECRET_ID` (one JSON document: sign-in details of the synthetic operator, seller and customer and, in staging only, the signing secret of the payment double); `SYNTHETIC_TOKEN` holds the same document with ready tokens for local and pipeline runs only.
No secret is written into a file or into Terraform. `BACKUP_LIST_URL` (read-only list of the database backups) and `ALERT_CHECK_URL` (the SRE's read-only alert status) serve the staging probes of the recovery point and of the alert path.

## Test data
Synthetic only: dedicated synthetic accounts (an operator, an approved seller and a customer) and a synthetic category with read-only synthetic products, set up once by the environment's owner. The probes of production only read. The staging probes that write create a listing or an order of the synthetic accounts
and remove them in the same run (the listing is removed by the synthetic operator, the order is cancelled and its stock restored); they never use a real person's data.

## Alarms
`infra/synthetic-monitoring` defines, per environment, an alert on a failed run or on no finished run for two schedule periods (a job that stops running is as bad as one that fails) and an alert on the share of successful runs over a day below 99.5 percent (NFR-4),
both notifying an email channel and a Pub/Sub topic that the SRE subscribes to. The schedule is every 5 minutes in production and every 15 minutes in staging, as the QA Architect's guide says.
