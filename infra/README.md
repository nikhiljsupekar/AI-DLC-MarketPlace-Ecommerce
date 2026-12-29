# Infrastructure

One folder per service (`infra/<service>`): a `module` written once and `environments/dev|test|perf|stage|prod`, each with `main.tf`, `terraform.tfvars` (the plan values) and `backend.tf` (remote state in a Cloud Storage bucket, prefix `<service>/<environment>`). The Developer writes all five environments and deploys dev, test and perf; DevOps deploys stage and prod (`owner = "devops"`).

`terraform fmt -check` and `terraform validate` pass for every module and for the dev environment folder of every service (no cloud account needed). `terraform plan` and `apply` need the prerequisites below. On 2026-11-27 dev was applied for the first time in project `aidlc-marketplace`: marketplace-store, event-bus, image-store, identity-service and the eleven backend services (payment-service with placeholder secret values) and api-entry. Stage, prod and the two frontends are not applied. What the first real apply found is in `docs/ops/first-deployment-findings.md`.

## Prerequisites (outside these files, done by DevOps with an approver)
- One Google Cloud project per environment (or one per environment group) and its project id as repository variable `GCP_PROJECT_ID_<ENV>`; the pipeline passes it as `TF_VAR_project_id`. No project id is written in a file.
- The state buckets named in each `backend.tf` (`e-commerce-marketplace-tfstate-<env>`) with versioning.
- Workload identity federation for GitHub Actions (`GCP_WORKLOAD_IDENTITY_PROVIDER_<ENV>` and `GCP_SERVICE_ACCOUNT_<ENV>`): short-lived credentials, no keys.
- An Artifact Registry Docker repository per environment (`GCP_ARTIFACT_REGISTRY_<ENV>`, `GCP_REGION`); the pipelines build and push the service image and pass it as `TF_VAR_container_image`.
- The APIs: Cloud Run, Firestore, Pub/Sub, Cloud Scheduler, Cloud Tasks, Secret Manager, Cloud KMS, Identity Platform, API Gateway, Compute (load balancer), Cloud Logging and Monitoring.
- Without Docker on the machine, `gcloud builds submit backend/<service> --tag <registry>/<service>:<tag>` builds and pushes one image (dev uses the repository `marketplace` in `us-central1`).
- To run Terraform from a workstation set `USER_PROJECT_OVERRIDE=true`, `GOOGLE_BILLING_PROJECT=<project>` and `TF_VAR_project_id=<project>`: Identity Platform refuses application-default credentials without a billing project.
- The values of the two payment secrets (`...-payment-provider-api-key`, `...-payment-signing-secret`), set in Secret Manager outside Terraform.
- For the frontends: `API_BASE_URL_<ENV>` (the gateway address) and `DOMAIN_<APP>_<ENV>`.

## Order of the first deployment of an environment
1. `marketplace-store`, `event-bus`, `image-store`, `identity-service` (stores, topics, bucket, sign-in).
2. **First create every runtime service account, then the eleven backend services.** The services' addresses are computed from the service name and the project number, so no service reads another service's state. But the invoker bindings name the callers' service accounts (`sa-<env>-<short>`) and the gateway's `sa-<env>-gw`, and Google refuses a binding to an account that does not exist. The dependencies are circular, so no service order works on its own. On a new environment run `terraform apply -target=module.<service>.google_service_account.runtime` in each service folder, and `-target=module.api_entry.google_service_account.gateway` in `api-entry`, before the services. The payment-service also needs the values of its two secrets (see the prerequisites) before its Cloud Run services can start.
3. `api-entry` (run `node scripts/merge-openapi.mjs` first when an OpenAPI document changed), then `console-web` and `storefront-web`.

## Naming
Resources are named `<name_prefix>-<environment>-<service>[-<entry>]` (`mkt` is the assumed prefix). Service accounts are `sa-<environment>-<short>`; the other services that may call a service are listed in its `locals.callers`.

## Known gaps (recorded in docs/dev/gap-register.md)
- API Gateway accepts only OpenAPI 2.0: `scripts/merge-openapi.mjs` merges the 3.0 documents and `scripts/to-swagger2.mjs` converts the result (AD-1, confirmed on 2026-11-27).
- Identity Platform has no resource attribute for the password length or the token lifetime: they are enforced by the registration (12 characters) and fixed by the service (60 minutes).
- The product photo bucket is publicly readable by design (photos are shown in the storefront); the baseline says data stores have no public access (SC-9). To confirm.
- The Identity Platform blocking function that calls the sign-in check of the Account and Seller Service is not wired (`sign_in_check_uri` is empty).
