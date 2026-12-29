# Runbook: E-commerce Marketplace

Discovery lineage: step 6 of 8 | Upstream: delivery pipelines, environment configuration, release record, pipeline design | Date: 2026-10-16

How to release, promote, roll back and hand over what DevOps built. Services: `api-entry`, `event-bus`, `identity-service`, `image-store`, `marketplace-store`, `account-and-seller-service`, `audit-and-insight-service`, `catalogue-service`, `discovery-service`, `inventory-service`, `notification-service`, `ordering-service`, `payment-service`, `reputation-service`, `returns-and-disputes-service`, `settlement-service`, `console-web`, `storefront-web`. Every workflow, job and environment named here exists in `.github/workflows` and `docs/ops/environment-config.md`; the checker looks for each. Production approver: the repository owner (assumed default, GitHub user to be confirmed by the user). Release branch: `main`. Rollback policy: automatic on a failed production check.

## Release a change
1. Merge the change into `main`. Only the pipeline of a service whose folder, infrastructure folder or workflow file changed starts.
2. Watch the jobs of its workflow in order: `unit-test`, `build`, `deploy-dev`, `integration-dev`, `deploy-test`, `e2e-test`, `deploy-perf`, `deploy-stage`, `e2e-stage`, `synthetic-stage`, `deploy-prod`, `synthetic-prod`, `rollback-prod`, `record-good-prod` (infrastructure-only services run `validate`, then the deployments).
3. A failing job stops everything after it; read its log, fix the cause and push again, or start the workflow again with `workflow_dispatch`. Do not skip a job.
4. The release is complete when `record-good-prod` has set `LAST_GOOD_SHA` in the `prod` environment.

## Promote through the environments
1. `unit-test` runs the unit tests and the 100% coverage gate before `build`; `build` builds the code and checks that the image builds; each deploy job builds and pushes the image of its environment from the same commit.
2. `deploy-dev` deploys to dev; `integration-dev` runs the integration tests against dev to certify the API.
3. `deploy-test` deploys to test; `e2e-test` calls `qa-e2e.yml` with `target_env: test`.
4. `deploy-perf` deploys to perf; `deploy-stage` deploys to stage (automatic after perf); `e2e-stage` and `synthetic-stage` call `qa-e2e.yml` and `qa-synthetic.yml` with `target_env: stage`.
5. `deploy-prod` deploys to production after the stage suites passed and the approval below; `synthetic-prod` calls `qa-synthetic.yml` with `target_env: prod`.

## Approve production
1. Open the run of the service's workflow; `deploy-prod` waits in the `prod` environment for a required reviewer.
2. Check the release record (`docs/ops/release-record.md`), the Technical Manager's gates (`docs/tm/tm-handover-pack.md`) and the stage suites.
3. the repository owner (assumed default, GitHub user to be confirmed by the user) approves or rejects the deployment in the run; the approval is recorded with the run (`record_pipeline_run.py --approved-by`).

## Roll back
1. `rollback-prod` runs by itself when `synthetic-prod` fails (rollback policy: automatic on a failed production check): it checks out `LAST_GOOD_SHA` and applies the image tagged with it, which is already in the production registry, to production.
2. To roll back by hand, start the workflow of the service with `workflow_dispatch` on the commit in `LAST_GOOD_SHA` of the `prod` environment, or run the `rollback-prod` job again from the failed run.
3. After a rollback record it with `record_pipeline_run.py` and tell the SRE; `LAST_GOOD_SHA` is not changed by a rollback.
4. A change to data or a schema is not undone by a rollback; stop and ask the Developer.

## Hand an incident to the SRE
1. Tell the SRE the service, the environment, the failed job, the run address and the version (`LAST_GOOD_SHA` and the failed commit).
2. Point to the synthetic suite that failed (`qa-synthetic.yml`) and its alarm and notification topic in `infra/synthetic-monitoring`.
3. Keep the failed run; do not delete it. The SRE owns the incident from here; DevOps owns the release and the rollback.

## Rotate secrets
1. The secrets are `E2E_CONFIRMATION_CODE`, `E2E_NEW_PASSWORD`, `E2E_TOKEN_AGENT`, `E2E_TOKEN_APPLICANT`, `E2E_TOKEN_APPLICANT_B`, `E2E_TOKEN_APPLICANT_C`, `E2E_TOKEN_APPLICANT_D`, `E2E_TOKEN_CUSTOMER`, `E2E_TOKEN_CUSTOMER_B`, `E2E_TOKEN_CUSTOMER_POOL`, `E2E_TOKEN_EXPIRED`, `E2E_TOKEN_OPERATOR`, `E2E_TOKEN_SELLER`, `E2E_TOKEN_SELLER_B`, `PAYMENT_SIGNING_SECRET`, `SYNTHETIC_TOKEN`, `TOKEN_AGENT`, `TOKEN_CUSTOMER_A`, `TOKEN_CUSTOMER_B`, `TOKEN_EXPIRED`, `TOKEN_OPERATOR`, `TOKEN_SELLER_A`, `TOKEN_SELLER_B`, `VARIABLES_TOKEN`; they live in the secret store of the repository's environments and are never written to files.
2. Create the new value at its source (the identity provider for the tokens, the repository for `VARIABLES_TOKEN`), set it in each environment named in `docs/ops/environment-config.md` and rerun one workflow to prove it.
3. Revoke the old value after the proof.

## Run a suite by hand
1. Start `qa-e2e.yml` with `workflow_dispatch` and `target_env` test or stage for the end-to-end suite.
2. Start `qa-synthetic.yml` with `workflow_dispatch` and `target_env` stage or prod for the synthetic suite; the first production run needs the user's approval.
3. Record the result with `record_pipeline_run.py`.

## First deployment order
1. Per environment, the first deployment follows `infra/README.md`: `marketplace-store`, `event-bus`, `image-store`, `identity-service` first (stores, topics, bucket, sign-in).
2. Then the eleven backend services in any order: `account-and-seller-service`, `audit-and-insight-service`, `catalogue-service`, `discovery-service`, `inventory-service`, `notification-service`, `ordering-service`, `payment-service`, `reputation-service`, `returns-and-disputes-service`, `settlement-service`. Their addresses are computed from the service name and the project number.
3. Then `api-entry` (run `node scripts/merge-openapi.mjs` from `infra/api-entry` first when an OpenAPI document changed), then `console-web` and `storefront-web`. The pipelines are independent and start on their own paths, so for the first deployment start each workflow by hand in this order with `workflow_dispatch`, and wait for the previous group to finish.
4. After the first deployment of an environment set `API_BASE_URL`, `WEB_URL` and `CONSOLE_URL` in that environment from the Terraform outputs and the load balancer address.

## Status and prerequisites not done
1. These procedures are written from the workflows and have never been executed: nothing is deployed in any environment (`docs/ops/release-record.md`), no pipeline has run on GitHub, and no Terraform plan or apply has been run against a cloud. Stage and production remain no-go as computed by the Technical Manager.
2. The production approver is an assumed default (the repository owner), as are the stage trigger (automatic after perf), the rollback policy (automatic on a failed production check) and the release branch (`main`); the user has not confirmed them.
3. Not done, needed before step 1 of any deployment: `gcloud auth login` and `gcloud auth application-default login` by the user; the one Google Cloud project `aidlc-marketplace` (free trial) while the plan expects one per environment, so only `dev` can be deployed first; the domain nikhilsupekar-ai.com exists on Cloud DNS but no record is created and `DOMAIN` is not chosen.
4. Also not done, created outside the repository files: the state buckets named in each `backend.tf` (`e-commerce-marketplace-tfstate-<env>`), the Artifact Registry repository of each environment, workload identity federation and the service account, the enabled APIs, the GitHub environments with their variables and secrets (`docs/ops/environment-config.md`), the two payment secrets in Secret Manager, and the tokens of the synthetic people.
5. A rollback never undoes a data or schema change, and `rollback-prod` has never run, so whether it restores a release is not shown.
