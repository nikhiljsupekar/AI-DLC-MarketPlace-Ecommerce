# Pipeline Design: E-commerce Marketplace

Discovery lineage: step 2 of 8 | Upstream: deployment readiness report, implementation plan, test strategy and guides, the QA Engineer's workflows and suites, the Developer's infrastructure | Date: 2026-10-16

How every service gets from a commit to production and where each test suite gates a stage. The stage matrix, the artifacts and the suites are computed by `build_pipeline_design.py` from the plan, the manifests and the workflows; the changes and the findings are written by DevOps. The order follows the user's instruction: unit tests before the build, deployment to dev through the pipeline, integration tests on dev to certify the API, end-to-end tests on test, and the synthetic monitoring suites on stage and production, with approval before production (the repository owner (assumed default, GitHub user to be confirmed by the user)) and a rollback.

## Stage matrix
| Service | Stage | Job | Environment | Gate | Needs |
|---|---|---|---|---|---|
| api-entry | 1 | validate | none | Format check of the infrastructure | none |
| api-entry | 2 | deploy-dev | dev | Deploy to dev | validate |
| api-entry | 3 | deploy-test | test | Deploy to test | deploy-dev |
| api-entry | 4 | deploy-perf | perf | Deploy to perf | deploy-test |
| api-entry | 5 | deploy-stage | stage | Deploy to stage | deploy-perf |
| api-entry | 6 | deploy-prod | prod | Deploy to production (approval) | deploy-stage |
| api-entry | 7 | rollback-prod | prod | Roll back when the production check fails | deploy-prod |
| api-entry | 8 | record-good-prod | prod | Record the last good version | deploy-prod |
| event-bus | 1 | validate | none | Format check of the infrastructure | none |
| event-bus | 2 | deploy-dev | dev | Deploy to dev | validate |
| event-bus | 3 | deploy-test | test | Deploy to test | deploy-dev |
| event-bus | 4 | deploy-perf | perf | Deploy to perf | deploy-test |
| event-bus | 5 | deploy-stage | stage | Deploy to stage | deploy-perf |
| event-bus | 6 | deploy-prod | prod | Deploy to production (approval) | deploy-stage |
| event-bus | 7 | rollback-prod | prod | Roll back when the production check fails | deploy-prod |
| event-bus | 8 | record-good-prod | prod | Record the last good version | deploy-prod |
| identity-service | 1 | validate | none | Format check of the infrastructure | none |
| identity-service | 2 | deploy-dev | dev | Deploy to dev | validate |
| identity-service | 3 | deploy-test | test | Deploy to test | deploy-dev |
| identity-service | 4 | deploy-perf | perf | Deploy to perf | deploy-test |
| identity-service | 5 | deploy-stage | stage | Deploy to stage | deploy-perf |
| identity-service | 6 | deploy-prod | prod | Deploy to production (approval) | deploy-stage |
| identity-service | 7 | rollback-prod | prod | Roll back when the production check fails | deploy-prod |
| identity-service | 8 | record-good-prod | prod | Record the last good version | deploy-prod |
| image-store | 1 | validate | none | Format check of the infrastructure | none |
| image-store | 2 | deploy-dev | dev | Deploy to dev | validate |
| image-store | 3 | deploy-test | test | Deploy to test | deploy-dev |
| image-store | 4 | deploy-perf | perf | Deploy to perf | deploy-test |
| image-store | 5 | deploy-stage | stage | Deploy to stage | deploy-perf |
| image-store | 6 | deploy-prod | prod | Deploy to production (approval) | deploy-stage |
| image-store | 7 | rollback-prod | prod | Roll back when the production check fails | deploy-prod |
| image-store | 8 | record-good-prod | prod | Record the last good version | deploy-prod |
| marketplace-store | 1 | validate | none | Format check of the infrastructure | none |
| marketplace-store | 2 | deploy-dev | dev | Deploy to dev | validate |
| marketplace-store | 3 | deploy-test | test | Deploy to test | deploy-dev |
| marketplace-store | 4 | deploy-perf | perf | Deploy to perf | deploy-test |
| marketplace-store | 5 | deploy-stage | stage | Deploy to stage | deploy-perf |
| marketplace-store | 6 | deploy-prod | prod | Deploy to production (approval) | deploy-stage |
| marketplace-store | 7 | rollback-prod | prod | Roll back when the production check fails | deploy-prod |
| marketplace-store | 8 | record-good-prod | prod | Record the last good version | deploy-prod |
| account-and-seller-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| account-and-seller-service | 2 | build | none | Build and check the image | unit-test |
| account-and-seller-service | 3 | deploy-dev | dev | Deploy to dev | build |
| account-and-seller-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| account-and-seller-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| account-and-seller-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| account-and-seller-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| account-and-seller-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| account-and-seller-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| account-and-seller-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| account-and-seller-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| account-and-seller-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| account-and-seller-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| account-and-seller-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| audit-and-insight-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| audit-and-insight-service | 2 | build | none | Build and check the image | unit-test |
| audit-and-insight-service | 3 | deploy-dev | dev | Deploy to dev | build |
| audit-and-insight-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| audit-and-insight-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| audit-and-insight-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| audit-and-insight-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| audit-and-insight-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| audit-and-insight-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| audit-and-insight-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| audit-and-insight-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| audit-and-insight-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| audit-and-insight-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| audit-and-insight-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| catalogue-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| catalogue-service | 2 | build | none | Build and check the image | unit-test |
| catalogue-service | 3 | deploy-dev | dev | Deploy to dev | build |
| catalogue-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| catalogue-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| catalogue-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| catalogue-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| catalogue-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| catalogue-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| catalogue-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| catalogue-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| catalogue-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| catalogue-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| catalogue-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| discovery-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| discovery-service | 2 | build | none | Build and check the image | unit-test |
| discovery-service | 3 | deploy-dev | dev | Deploy to dev | build |
| discovery-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| discovery-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| discovery-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| discovery-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| discovery-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| discovery-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| discovery-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| discovery-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| discovery-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| discovery-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| discovery-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| inventory-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| inventory-service | 2 | build | none | Build and check the image | unit-test |
| inventory-service | 3 | deploy-dev | dev | Deploy to dev | build |
| inventory-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| inventory-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| inventory-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| inventory-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| inventory-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| inventory-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| inventory-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| inventory-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| inventory-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| inventory-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| inventory-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| notification-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| notification-service | 2 | build | none | Build and check the image | unit-test |
| notification-service | 3 | deploy-dev | dev | Deploy to dev | build |
| notification-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| notification-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| notification-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| notification-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| notification-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| notification-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| notification-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| notification-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| notification-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| notification-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| notification-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| ordering-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| ordering-service | 2 | build | none | Build and check the image | unit-test |
| ordering-service | 3 | deploy-dev | dev | Deploy to dev | build |
| ordering-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| ordering-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| ordering-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| ordering-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| ordering-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| ordering-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| ordering-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| ordering-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| ordering-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| ordering-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| ordering-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| payment-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| payment-service | 2 | build | none | Build and check the image | unit-test |
| payment-service | 3 | deploy-dev | dev | Deploy to dev | build |
| payment-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| payment-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| payment-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| payment-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| payment-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| payment-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| payment-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| payment-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| payment-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| payment-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| payment-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| reputation-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| reputation-service | 2 | build | none | Build and check the image | unit-test |
| reputation-service | 3 | deploy-dev | dev | Deploy to dev | build |
| reputation-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| reputation-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| reputation-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| reputation-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| reputation-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| reputation-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| reputation-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| reputation-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| reputation-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| reputation-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| reputation-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| returns-and-disputes-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| returns-and-disputes-service | 2 | build | none | Build and check the image | unit-test |
| returns-and-disputes-service | 3 | deploy-dev | dev | Deploy to dev | build |
| returns-and-disputes-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| returns-and-disputes-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| returns-and-disputes-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| returns-and-disputes-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| returns-and-disputes-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| returns-and-disputes-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| returns-and-disputes-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| returns-and-disputes-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| returns-and-disputes-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| returns-and-disputes-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| returns-and-disputes-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| settlement-service | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| settlement-service | 2 | build | none | Build and check the image | unit-test |
| settlement-service | 3 | deploy-dev | dev | Deploy to dev | build |
| settlement-service | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| settlement-service | 5 | deploy-test | test | Deploy to test | integration-dev |
| settlement-service | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| settlement-service | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| settlement-service | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| settlement-service | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| settlement-service | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| settlement-service | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| settlement-service | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| settlement-service | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| settlement-service | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| console-web | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| console-web | 2 | build | none | Build and check the image | unit-test |
| console-web | 3 | deploy-dev | dev | Deploy to dev | build |
| console-web | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| console-web | 5 | deploy-test | test | Deploy to test | integration-dev |
| console-web | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| console-web | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| console-web | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| console-web | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| console-web | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| console-web | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| console-web | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| console-web | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| console-web | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |
| storefront-web | 1 | unit-test | none | Unit tests and the 100% coverage gate | none |
| storefront-web | 2 | build | none | Build and check the image | unit-test |
| storefront-web | 3 | deploy-dev | dev | Deploy to dev | build |
| storefront-web | 4 | integration-dev | dev | Integration tests on dev certify the API | deploy-dev |
| storefront-web | 5 | deploy-test | test | Deploy to test | integration-dev |
| storefront-web | 6 | e2e-test | test | End-to-end suite on test | deploy-test |
| storefront-web | 7 | deploy-perf | perf | Deploy to perf | e2e-test |
| storefront-web | 8 | deploy-stage | stage | Deploy to stage | deploy-perf |
| storefront-web | 9 | e2e-stage | stage | End-to-end suite on stage | deploy-stage |
| storefront-web | 10 | synthetic-stage | stage | Synthetic monitoring suite on stage | e2e-stage |
| storefront-web | 11 | deploy-prod | prod | Deploy to production (approval) | synthetic-stage |
| storefront-web | 12 | synthetic-prod | prod | Synthetic monitoring suite on production | deploy-prod |
| storefront-web | 13 | rollback-prod | prod | Roll back when the production check fails | synthetic-prod |
| storefront-web | 14 | record-good-prod | prod | Record the last good version | synthetic-prod |

## Artifacts
| Service | Package step | Deploy step | Needs from the infrastructure |
|---|---|---|---|
| api-entry | none (infrastructure only) | terraform validate, plan and apply per environment | remote state per environment |
| event-bus | none (infrastructure only) | terraform validate, plan and apply per environment | remote state per environment |
| identity-service | none (infrastructure only) | terraform validate, plan and apply per environment | remote state per environment |
| image-store | none (infrastructure only) | terraform validate, plan and apply per environment | remote state per environment |
| marketplace-store | none (infrastructure only) | terraform validate, plan and apply per environment | remote state per environment |
| account-and-seller-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| audit-and-insight-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| catalogue-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| discovery-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| inventory-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| notification-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| ordering-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| payment-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| reputation-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| returns-and-disputes-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| settlement-service | npm run build, docker build in the build job; the image is built and pushed to the environment's Artifact Registry in each deploy job | terraform validate, plan and apply with the image as TF_VAR_container_image | variable container_image of the module |
| console-web | built in each deploy job with the environment's API address (VITE_API_BASE_URL is baked in at build time) | terraform apply, gcloud storage rsync dist to the site bucket, Cloud CDN cache invalidation | outputs site_bucket and url_map |
| storefront-web | built in each deploy job with the environment's API address (VITE_API_BASE_URL is baked in at build time) | terraform apply, gcloud storage rsync dist to the site bucket, Cloud CDN cache invalidation | outputs site_bucket and url_map |

## Suites
| Suite | Owner | Started by | Stages | Environments |
|---|---|---|---|---|
| qa-e2e.yml | QA Engineer | workflow_call (the delivery pipelines); workflow_dispatch; workflow_run (also starts itself) | e2e-stage, e2e-test | test, stage |
| qa-synthetic.yml | QA Engineer | workflow_call (the delivery pipelines); workflow_dispatch | synthetic-prod, synthetic-stage | stage, prod |

## Changes to other roles' files
| File | Owner of the file | Change | Reason |
|---|---|---|---|
| .github/workflows/account-and-seller-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/api-entry.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/audit-and-insight-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/catalogue-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/console-web.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/discovery-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/event-bus.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/identity-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/image-store.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/inventory-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/marketplace-store.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/notification-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/ordering-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/payment-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/reputation-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/returns-and-disputes-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/settlement-service.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |
| .github/workflows/storefront-web.yml | Developer | Rewritten as a DevOps pipeline from unit tests to production (owner line, validate and plan before apply, integration on dev, QA suites, approval, rollback) | The Developer's workflow stopped at perf, ran integration on Test, applied without a plan, did not build the image before deploying and named its variables with a suffix per environment, which the QA Engineer's workflows do not |

## Findings in the earlier pipelines
| ID | Finding | Evidence | Fix |
|---|---|---|---|
| F-1 | The Developer deploy jobs read the project, identity and registry from variables with the environment as a suffix such as GCP_PROJECT_ID_DEV, while the QA Engineer workflows read one name per GitHub environment such as GCP_PROJECT_ID | .github/workflows/qa-synthetic.yml | One variable name per GitHub environment; the environment decides the value, and the configuration lists each name once |
| F-2 | The build job ran only npm run build and never built the container image, so a broken Dockerfile would first fail in the deployment to dev after the unit tests and the coverage gate had passed | backend/catalogue-service/Dockerfile | The build job runs docker build; every deploy job builds and pushes the image of its environment from the same commit |
| F-3 | The deploy jobs ran terraform init and terraform apply -auto-approve with no validate and no plan, so a change was applied without being validated or planned first | .github/workflows/catalogue-service.yml | Every deploy job runs terraform validate and terraform plan -out and applies exactly that plan |
| F-4 | The coverage command writes coverage/lcov.info but nothing creates the folder; run on a clean copy with node 24 it stops with ENOENT for coverage/lcov.info before it measures anything | backend/catalogue-service/service.json | The unit-test job creates the folder (mkdir -p coverage) before the coverage command |
| F-5 | The Developer pipelines ran the integration tests on Test after deploy-test, while the delivery chain DevOps follows certifies the API on dev straight after its first deployment | .github/workflows/catalogue-service.yml | Integration tests run in integration-dev against the dev environment after deploy-dev; the end-to-end suite runs on test |
| F-6 | The Developer pipelines stop at perf: they have no stage job, no production job with an approval, no synthetic suite after stage or production and no rollback | .github/workflows/catalogue-service.yml | The DevOps pipelines add deploy-stage, e2e-stage, synthetic-stage, deploy-prod with the required reviewer, synthetic-prod, rollback-prod and record-good-prod |
| F-7 | The integration tests read TOKEN_OPERATOR, TOKEN_SELLER_A, TOKEN_CUSTOMER_A and related names, and the generated integration job names other variables, so the job would run the tests without their tokens | backend/catalogue-service/tests/integration/support.mjs | integration-dev passes the TOKEN names that support.mjs reads, taken from the secrets of the dev environment |
| F-8 | The two frontend modules need api_base_url and domain with no default, and the Developer pipelines passed them as TF_VAR variables; a pipeline that passes only the project and the image would fail at plan | infra/storefront-web/environments/dev/main.tf | The frontend deploy jobs pass TF_VAR_api_base_url, TF_VAR_domain and the identity or sign-in settings from the variables of their environment |
| F-9 | qa-e2e.yml also starts itself with workflow_run after each service pipeline, and the delivery pipelines now call it, so the end-to-end suite would run twice for test; the QA Engineer owns the file | .github/workflows/qa-e2e.yml | Recorded as gap OG4 for the QA Engineer; DevOps calls the workflow with target_env test and stage and does not edit the file |
| F-10 | qa-synthetic.yml applies the one infra/synthetic-monitoring state for an environment and has no concurrency group, and all 13 code pipelines call it, so concurrent runs would contend for the state lock | .github/workflows/qa-synthetic.yml | Recorded as gap OG4 for the QA Engineer: a concurrency group per target_env with cancel-in-progress false; DevOps does not edit the file |
| F-11 | The frontends are nginx containers on Cloud Run behind a load balancer, yet the computed Artifacts row for a frontend describes a static site with a bucket and a cache invalidation, and the readiness prerequisite for site_bucket stays Not met | frontend/storefront-web/Dockerfile | The pipelines build and push the frontend container image like a backend service; the generic text of the computed row is left as generated and recorded as gap OG8 |
| F-12 | Nothing in the repository creates the state buckets, the Artifact Registry repositories, the workload identity federation or the enabled APIs, and the services must be first deployed in a fixed order while the pipelines are independent | infra/README.md | Listed as prerequisites in the readiness report and the runbook, not done; the first deployment order is written in the runbook (gap OG1) |
| F-13 | The plan expects one Google Cloud project per environment but the user has one project, aidlc-marketplace, and the domain nikhilsupekar-ai.com on Cloud DNS; no sign-in exists, so nothing was planned or applied | docs/ops/deployment-readiness.md | Only dev can be deployed first into the one project; the other environments wait for the user project layout decision (gaps OG1, OG2 and OG7) |
