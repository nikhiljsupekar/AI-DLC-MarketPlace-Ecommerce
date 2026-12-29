# Deployment Record: E-commerce Marketplace

Discovery lineage: step 9 of 12 | Upstream: technology choices, implementation plan, test results | Date: 2026-10-14

The Developer deploys dev, test and perf. DevOps deploys stage and prod. An environment is Deployed only with an endpoint, a time, an approver and evidence.

## Environments
| Environment | Deployed by | Status | Endpoint | Deployed at | Approved by | Evidence |
|---|---|---|---|---|---|---|
| dev | Developer | Not deployed: no Google Cloud project, no credentials and no approval to create cloud resources were given for this run (gap G-01) | none | none | none | none |
| test | Developer | Not deployed: no Google Cloud project, no credentials and no approval to create cloud resources were given for this run, so no integration run on test exists (gap G-02) | none | none | none | none |
| perf | Developer | Not deployed: no Google Cloud project, no credentials and no approval to create cloud resources were given for this run, so no performance run on perf exists (gap G-03) | none | none | none | none |
| stage | DevOps | Not deployed: DevOps responsibility | none | none | none | none |
| prod | DevOps | Not deployed: DevOps responsibility | none | none | none | none |

## What ran instead (partial progress, never evidence from Test or Perf)
- Unit tests ran for real on the local machine for all 11 backend services and both frontend applications (`docs/dev/test-results/<service>-unit-local.json`).
- Coverage ran for real on the local machine for all 13 code services (`<service>-coverage-local.json`).
- The integration tests of each of the 11 backend services ran as dry runs against that service's local stand-in (`<service>-integration-local-stand-in.json`, environment `local-stand-in`). Cases that need the deployed environment (event bus, identity service, image store, fault injection, other services) are shown as skipped.
- The integration tests of the two frontend applications were run once against a single backend stand-in; the cases that need the API gateway failed there (the stand-in is one service, not the gateway), so no frontend dry-run file is kept. The frontend integration cases are not run anywhere.
- The JMeter performance plans (`backend/<service>/tests/perf/<service>.jmx`) were not run: JMeter is not installed on this machine, so no `local-stand-in` performance file exists either.
- Nothing was deployed, no cloud resource was created and no cost was incurred.
- On 2026-10-15, after the contract fixes (gap G-29), the unit tests, the coverage runs and the 11 backend integration dry runs on local stand-ins were run again for real; the results replace the earlier files in `docs/dev/test-results/`. Nothing was deployed and no cloud resource was created.
