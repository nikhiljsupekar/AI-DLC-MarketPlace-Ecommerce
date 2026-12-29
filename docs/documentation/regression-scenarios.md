# Regression Scenarios: E-commerce Marketplace

Discovery lineage: step 6 of 10 | Upstream: the QA cases, the test files that carry their ids, the journeys | Date: 2026-10-15

The scenarios to run before every release, computed by `build_regression_scenarios.py` from the QA cases. A scenario is automated only when a test file in the repository carries its id. Notes below the tables are kept.

Scenarios: 350 (the unit cases are not listed; the unit tests run in the pipelines)
Automated: 350 of 350
Release set: 252 scenarios of priority P0 or P1

## Scenarios
| Case | Title | Level | Environment | Priority | Journey | Operation | Automated by |
|---|---|---|---|---|---|---|---|
| TC-01-01 | Scope guard: the case queue is not offered in release 1 | integration | dev | P3 | P4-J1 | none | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-01-02 | Scope guard: no console role offers a case queue | e2e | test | P3 | P4-J1 | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-01-03 | Scope guard: resolving or escalating a case is not offered in release 1 | integration | dev | P3 | P4-J1 | none | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-01-04 | API Entry routes a call with a valid token to the owning service | integration | dev | P3 | P4-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-01-05 | API Entry refuses a call with an invalid or expired token | integration | dev | P3 | P4-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-01-06 | API Entry refuses a call when the role does not fit the route | integration | dev | P3 | P4-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-01-07 | API Entry applies the rate limit with a retry hint | integration | dev | P3 | P4-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-01-13 | Audit and Insight Service works with its real dependencies on dev | integration | dev | P3 | P4-J1 | none | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-01-21 | Console Web works with its real dependencies on dev | integration | dev | P3 | P4-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-01-22 | Console Web calls the dev API with the session token and renders the response | integration | dev | P3 | P4-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-01-23 | Event Bus delivers a published event to every subscriber | integration | dev | P3 | P4-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-01-24 | Event Bus redelivers an event when a subscriber fails and a repeat changes nothing | integration | dev | P3 | P4-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-01-30 | Inventory Service works with its real dependencies on dev (algorithm of the customer design) | integration | dev | P3 | P4-J1 | none | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-01-31 | Marketplace Store keeps documents separated by owner | integration | dev | P3 | P4-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-01-32 | Marketplace Store rolls back a change when a write fails | integration | dev | P3 | P4-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-01-38 | Notification Service works with its real dependencies on dev | integration | dev | P3 | P4-J1 | none | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-01-45 | Ordering Service works with its real dependencies on dev (algorithm of the customer design) | integration | dev | P3 | P4-J1 | none | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-01-52 | Payment Service works with its real dependencies on dev | integration | dev | P3 | P4-J1 | none | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-01-66 | Settlement Service works with its real dependencies on dev (algorithm of the operator design) | integration | dev | P3 | P4-J1 | none | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-01-67 | Probe confirms the production console offers no case queue | synthetic | production | P3 | P4-J1 | none | `qa/synthetic/canary/probes.mjs` |
| TC-01-68 | Console Web: display the case queue after the agent opens it | e2e | staging | P3 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-01-69 | Console Web: keep the case queue available to agents | synthetic | production | P3 | none | none | `qa/synthetic/canary/probes.mjs` |
| TC-01-70 | Marketplace Store: recover cases after a failure | e2e | staging | P3 | none | none | `qa/e2e/tests/journey-nfr-drills.spec.mjs` |
| TC-01-71 | Returns and Disputes Service: block a refund above the agent's limit | e2e | staging | P3 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-01-72 | API Entry: deny agent functions to accounts without the support-agent role | integration | dev | P3 | none | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-01-73 | Audit and Insight Service: retain the log of agent and operator decisions | integration | dev | P3 | none | none | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-01-74 | Marketplace Store: recover cases after a failure (continuous probe) | synthetic | staging | P3 | none | none | `qa/synthetic/canary/probes.mjs` |
| TC-02-01 | Account and Seller Service handles getSellerApplication on dev | integration | dev | P0 | P3-J1 | getSellerApplication | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-02 | Account and Seller Service refuses getSellerApplication without the right role or token | integration | dev | P0 | P3-J1 | getSellerApplication | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-03 | Account and Seller Service handles listSellerApplications on dev | integration | dev | P0 | P3-J1 | listSellerApplications | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-04 | Account and Seller Service refuses listSellerApplications without the right role or token | integration | dev | P0 | P3-J1 | listSellerApplications | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-05 | Account and Seller Service handles createSellerApplicationDecision on dev | integration | dev | P0 | P3-J1 | createSellerApplicationDecision | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-06 | Account and Seller Service refuses createSellerApplicationDecision without the right role or token | integration | dev | P0 | P3-J1 | createSellerApplicationDecision | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-07 | createSellerApplicationDecision refuses a reason of 9 characters and accepts 10 | integration | dev | P0 | P3-J1 | createSellerApplicationDecision | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-08 | Catalogue Service handles listCategories on dev | integration | dev | P0 | P3-J1 | listCategories | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-09 | Catalogue Service handles createCategory on dev | integration | dev | P0 | P3-J1 | createCategory | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-10 | Catalogue Service refuses createCategory without the right role or token | integration | dev | P0 | P3-J1 | createCategory | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-107 | Console Web works with its real dependencies on dev | integration | dev | P1 | P3-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-02-108 | Console Web calls the dev API with the session token and renders the response | integration | dev | P1 | P3-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-02-11 | Catalogue Service handles listListings on dev | integration | dev | P0 | P3-J1 | listListings | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-115 | Event Bus delivers a published event to every subscriber | integration | dev | P0 | P3-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-116 | Event Bus redelivers an event when a subscriber fails and a repeat changes nothing | integration | dev | P0 | P3-J1 | none | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-117 | Image Store accepts an upload on a signed link and refuses it after the link expires | integration | dev | P0 | P3-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-118 | Image Store refuses an upload without a signed link | integration | dev | P0 | P3-J1 | none | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-12 | Catalogue Service refuses listListings without the right role or token | integration | dev | P0 | P3-J1 | listListings | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-124 | Inventory Service works with its real dependencies on dev (algorithm of the customer design) | integration | dev | P1 | P3-J1 | none | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-02-125 | Marketplace Store keeps documents separated by owner | integration | dev | P1 | P3-J1 | none | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-126 | Marketplace Store rolls back a change when a write fails | integration | dev | P0 | P3-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-13 | Catalogue Service handles createListingRemoval on dev | integration | dev | P0 | P3-J1 | createListingRemoval | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-14 | Catalogue Service refuses createListingRemoval without the right role or token | integration | dev | P0 | P3-J1 | createListingRemoval | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-15 | createListingRemoval refuses a reason of 9 characters and accepts 10 | integration | dev | P0 | P3-J1 | createListingRemoval | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-157 | Probe reads the trade dashboard in production | synthetic | production | P2 | P3-J1 | getTradeFigures | `qa/synthetic/canary/probes.mjs` |
| TC-02-158 | Probe lists the audit record in staging | synthetic | staging | P1 | P3-J1 | listAuditEntries | `qa/synthetic/canary/probes.mjs` |
| TC-02-159 | Console Web: display the console pages and apply an operator action after the request | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-02-16 | Ordering Service handles getOrder on dev | integration | dev | P2 | P3-J1 | getOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-02-160 | Audit and Insight Service: show the dashboard figures for a chosen period of up to 12 months | e2e | staging | P2 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-02-161 | Notification Service: deliver the decision notification to the seller after an application decision | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-02-162 | Console Web: keep the console available to the operator | synthetic | production | P0 | none | none | `qa/synthetic/canary/probes.mjs` |
| TC-02-163 | Marketplace Store: recover decisions and audit entries after a failure | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-drills.spec.mjs` |
| TC-02-164 | API Entry: deny operator functions to accounts without the operator role and require a second factor to sign in | integration | dev | P0 | none | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-02-165 | Account and Seller Service: refuse an operator action without a reason | integration | dev | P0 | none | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-166 | Audit and Insight Service: retain the log of operator decisions | integration | dev | P1 | none | none | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-167 | Audit and Insight Service: refuse every change or deletion of an audit entry inside the retention period | e2e | staging | P0 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-02-168 | Console Web: meet WCAG 2.2 Level AA, including the reason dialogs | e2e | test | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-02-169 | Console Web: display every page without horizontal scrolling in the supported browsers | e2e | test | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-02-17 | Ordering Service refuses getOrder without the right role or token | integration | dev | P2 | P3-J1 | getOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-02-170 | Marketplace Store: recover decisions and audit entries after a failure (continuous probe) | synthetic | staging | P1 | none | none | `qa/synthetic/canary/probes.mjs` |
| TC-02-18 | Settlement Service handles listCommissions on dev | integration | dev | P0 | P3-J1 | listCommissions | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-02-19 | Settlement Service refuses listCommissions without the right role or token | integration | dev | P0 | P3-J1 | listCommissions | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-02-20 | Settlement Service handles createCommission on dev | integration | dev | P0 | P3-J1 | createCommission | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-02-21 | Settlement Service refuses createCommission without the right role or token | integration | dev | P0 | P3-J1 | createCommission | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-02-22 | Returns and Disputes Service handles listDisputes on dev | integration | dev | P2 | P3-J1 | listDisputes | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-02-23 | Returns and Disputes Service refuses listDisputes without the right role or token | integration | dev | P2 | P3-J1 | listDisputes | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-02-24 | Returns and Disputes Service handles getDispute on dev | integration | dev | P2 | P3-J1 | getDispute | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-02-25 | Returns and Disputes Service refuses getDispute without the right role or token | integration | dev | P2 | P3-J1 | getDispute | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-02-26 | Returns and Disputes Service handles createDisputeDecision on dev | integration | dev | P2 | P3-J1 | createDisputeDecision | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-02-27 | Returns and Disputes Service refuses createDisputeDecision without the right role or token | integration | dev | P2 | P3-J1 | createDisputeDecision | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-02-28 | createDisputeDecision refuses a reason of 9 characters and accepts 10 | integration | dev | P1 | P3-J1 | createDisputeDecision | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-02-29 | Notification Service handles listNotifications on dev | integration | dev | P0 | P3-J1 | listNotifications | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-02-30 | Notification Service refuses listNotifications without the right role or token | integration | dev | P0 | P3-J1 | listNotifications | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-02-31 | Audit and Insight Service handles listAuditEntries on dev | integration | dev | P0 | P3-J1 | listAuditEntries | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-32 | Audit and Insight Service refuses listAuditEntries without the right role or token | integration | dev | P0 | P3-J1 | listAuditEntries | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-33 | Audit and Insight Service handles getTradeFigures on dev | integration | dev | P2 | P3-J1 | getTradeFigures | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-34 | Audit and Insight Service refuses getTradeFigures without the right role or token | integration | dev | P2 | P3-J1 | getTradeFigures | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-35 | Browse by category (SCR-01) agrees with the data the operator works with in 'Set categories and commission' | e2e | test | P1 | P3-J1 | listCategories | `qa/e2e/tests/journey-agreement.spec.mjs` |
| TC-02-36 | Check out and pay (SCR-06) agrees with the data the operator works with in 'Settle a dispute' | e2e | test | P2 | P3-J1 | getOrder | `qa/e2e/tests/journey-customer-orders.spec.mjs` |
| TC-02-37 | Track an order (SCR-07) agrees with the data the operator works with in 'Settle a dispute' | e2e | test | P2 | P3-J1 | getOrder | `qa/e2e/tests/journey-customer-orders.spec.mjs` |
| TC-02-38 | Register as a seller (SCR-10) agrees with the data the operator works with in 'Approve or reject a seller application' | e2e | test | P1 | P3-J1 | getSellerApplication | `qa/e2e/tests/journey-operator.spec.mjs` |
| TC-02-40 | Create a listing: details (step 1 of 4) (SCR-11) agrees with the data the operator works with in 'Set categories and commission' | e2e | test | P1 | P3-J1 | listCategories | `qa/e2e/tests/journey-agreement.spec.mjs` |
| TC-02-42 | Publish, unpublish, update price and stock (SCR-12) agrees with the data the operator works with in 'Remove a rule-breaking listing' | e2e | test | P1 | P3-J1 | listListings | `qa/e2e/tests/journey-seller-listings.spec.mjs` |
| TC-02-45 | Operator completes 'Set categories and commission' on Set categories and commission | e2e | test | P0 | P3-J1 | listCategories | `qa/e2e/tests/journey-operator.spec.mjs` |
| TC-02-48 | Operator completes 'Approve or reject a seller application' on Approve or reject a seller application | e2e | test | P0 | P3-J1 | getSellerApplication | `qa/e2e/tests/journey-operator.spec.mjs` |
| TC-02-49 | Operator completes 'Approve or reject a seller application' on staging | e2e | staging | P0 | P3-J1 | getSellerApplication | `qa/e2e/tests/journey-operator.spec.mjs` |
| TC-02-52 | Operator completes 'Remove a rule-breaking listing' on Remove a rule-breaking listing | e2e | test | P0 | P3-J1 | listListings | `qa/e2e/tests/journey-operator.spec.mjs` |
| TC-02-55 | Operator completes 'Settle a dispute' on Settle a dispute | e2e | test | P2 | P3-J1 | getOrder | `qa/e2e/tests/journey-operator.spec.mjs` |
| TC-02-58 | Operator completes 'View trade dashboard' on View trade dashboard | e2e | test | P2 | P3-J1 | getTradeFigures | `qa/e2e/tests/journey-operator.spec.mjs` |
| TC-02-61 | See fees before publishing (step 3 of 4) (SCR-22) agrees with the data the operator works with in 'Set categories and commission' | e2e | test | P1 | P3-J1 | listCommissions | `qa/e2e/tests/journey-agreement.spec.mjs` |
| TC-02-65 | A reason of 9 characters is refused and 10 is accepted | integration | dev | P0 | P3-J1 | createCommission | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-02-66 | A new rate applies to later orders only | integration | dev | P0 | P3-J1 | listCommissions | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-02-67 | A category name that already exists is refused | integration | dev | P1 | P3-J1 | createCategory | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-68 | A caller without the operator role cannot decide an application | integration | dev | P0 | P3-J1 | createSellerApplicationDecision | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-70 | A decision is refused when the audit store is unavailable | integration | dev | P0 | P3-J1 | listAuditEntries | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-71 | Approval grants the seller role so the seller can publish | integration | dev | P1 | P3-J1 | getSellerApplication | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-02-72 | A removal without a reason is refused | integration | dev | P0 | P3-J1 | createListingRemoval | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-73 | A removed listing leaves browse and search and the seller is told | integration | dev | P0 | P3-J1 | none | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-02-75 | A failed refund keeps the decision and marks the refund pending repair | integration | dev | P2 | P3-J1 | none | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-02-76 | Dispute review shows the order history before the decision | integration | dev | P2 | P3-J1 | getDispute | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-02-77 | A period without trade shows zero counts | integration | dev | P2 | P3-J1 | getTradeFigures | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-78 | A period of 12 months is accepted | integration | dev | P2 | P3-J1 | getTradeFigures | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-79 | API Entry routes a call with a valid token to the owning service | integration | dev | P1 | P3-J1 | none | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-02-80 | API Entry refuses a call with an invalid or expired token | integration | dev | P1 | P3-J1 | none | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-02-81 | API Entry refuses a call when the role does not fit the route | integration | dev | P0 | P3-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-02-82 | API Entry applies the rate limit with a retry hint | integration | dev | P1 | P3-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-01 | Account and Seller Service handles createAccount on dev | integration | dev | P0 | P2-J1 | createAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-02 | Account and Seller Service handles confirmEmailVerification on dev | integration | dev | P0 | P2-J1 | confirmEmailVerification | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-03 | Account and Seller Service handles getAccount on dev | integration | dev | P0 | P2-J1 | getAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-04 | Account and Seller Service refuses getAccount without the right role or token | integration | dev | P0 | P2-J1 | getAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-05 | Account and Seller Service handles deleteAccount on dev | integration | dev | P0 | P2-J1 | deleteAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-06 | Account and Seller Service refuses deleteAccount without the right role or token | integration | dev | P0 | P2-J1 | deleteAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-07 | Storefront Web uses listCategories on dev (hosted by Catalogue Service, which is not a participant of this scenario) | integration | dev | P0 | P2-J1 | listCategories | `frontend/storefront-web/tests/integration/storefront.test.jsx` |
| TC-03-08 | Discovery Service handles listProducts on dev | integration | dev | P0 | P2-J1 | listProducts | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-09 | Discovery Service handles getProduct on dev | integration | dev | P0 | P2-J1 | getProduct | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-10 | Reputation Service handles getReputation on dev | integration | dev | P2 | P2-J1 | getReputation | `backend/reputation-service/tests/integration/reputation.test.mjs` |
| TC-03-100 | API Entry refuses a call when the role does not fit the route | integration | dev | P0 | P2-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-03-101 | API Entry applies the rate limit with a retry hint | integration | dev | P2 | P2-J1 | none | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-11 | Ordering Service handles createCart on dev | integration | dev | P0 | P2-J1 | createCart | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-113 | Event Bus delivers a published event to every subscriber | integration | dev | P0 | P2-J1 | none | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-114 | Event Bus redelivers an event when a subscriber fails and a repeat changes nothing | integration | dev | P1 | P2-J1 | none | `backend/reputation-service/tests/integration/reputation.test.mjs` |
| TC-03-115 | Identity Service issues a token with role claims and an expiry time | integration | dev | P0 | P2-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-116 | Identity Service refuses a registration for an existing email and a sign-in before verification | integration | dev | P0 | P2-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-117 | Image Store accepts an upload on a signed link and refuses it after the link expires | integration | dev | P0 | P2-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-03-118 | Image Store refuses an upload without a signed link | integration | dev | P0 | P2-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-03-12 | Ordering Service refuses createCart without the right role or token | integration | dev | P0 | P2-J1 | createCart | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-124 | Marketplace Store keeps documents separated by owner | integration | dev | P1 | P2-J1 | none | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-125 | Marketplace Store rolls back a change when a write fails | integration | dev | P0 | P2-J1 | none | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-13 | Ordering Service handles getCart on dev | integration | dev | P0 | P2-J1 | getCart | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-131 | Notification Service works with its real dependencies on dev | integration | dev | P2 | P2-J1 | none | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-03-14 | Ordering Service refuses getCart without the right role or token | integration | dev | P0 | P2-J1 | getCart | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-15 | Ordering Service handles createCartItem on dev | integration | dev | P0 | P2-J1 | createCartItem | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-16 | Ordering Service refuses createCartItem without the right role or token | integration | dev | P0 | P2-J1 | createCartItem | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-161 | Settlement Service works with its real dependencies on dev (algorithm of the operator design) | integration | dev | P2 | P2-J1 | none | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-03-168 | Storefront Web calls the dev API with the session token and renders the response | integration | dev | P1 | P2-J1 | none | `frontend/storefront-web/tests/integration/storefront.test.jsx` |
| TC-03-169 | Probe loads a category page in production | synthetic | production | P0 | P2-J1 | listProducts | `qa/synthetic/canary/probes.mjs` |
| TC-03-17 | Ordering Service handles updateCartItem on dev | integration | dev | P0 | P2-J1 | updateCartItem | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-170 | Probe times a keyword search in production | synthetic | production | P0 | P2-J1 | listProducts | `qa/synthetic/canary/probes.mjs` |
| TC-03-171 | Probe opens a product page in production | synthetic | production | P1 | P2-J1 | getProduct | `qa/synthetic/canary/probes.mjs` |
| TC-03-172 | Probe places and cancels a synthetic order in staging | synthetic | staging | P0 | P2-J1 | createOrder | `qa/synthetic/canary/probes-stage.mjs` |
| TC-03-173 | Storefront Web: display a category, search or product page after the request | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-03-174 | Discovery Service: return search results after the customer submits a keyword | e2e | staging | P0 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-03-175 | Ordering Service: confirm an order after the customer pays | e2e | staging | P0 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-03-176 | Storefront Web: be available for customers to browse and order | synthetic | production | P0 | none | none | `qa/synthetic/canary/probes.mjs` |
| TC-03-177 | Marketplace Store: recover order and payment data after a failure | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-drills.spec.mjs` |
| TC-03-178 | Ordering Service: alert the on-call responder when order creation fails | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-drills.spec.mjs` |
| TC-03-179 | Payment Service: keep card numbers out of its own storage by using the payment provider's hosted entry | integration | dev | P0 | none | none | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-03-18 | Ordering Service refuses updateCartItem without the right role or token | integration | dev | P0 | P2-J1 | updateCartItem | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-180 | Identity Service: store customer passwords only as salted hashes | integration | dev | P0 | none | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-03-181 | API Entry: encrypt every connection between the browser and the system | e2e | staging | P0 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-03-182 | Inventory Service: prevent an order from exceeding the available stock | e2e | staging | P0 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-03-183 | Payment Service: take a payment exactly once however often the confirmation is repeated | e2e | staging | P0 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-03-184 | Account and Seller Service: delete a customer's personal data after a verified request | integration | dev | P1 | none | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-185 | Storefront Web: meet WCAG 2.2 Level AA | e2e | test | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-03-186 | Storefront Web: display every page without horizontal scrolling in the supported browsers | e2e | test | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-03-187 | Notification Service: deliver order notifications after the event | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-03-188 | Marketplace Store: recover order and payment data after a failure (continuous probe) | synthetic | staging | P1 | none | none | `qa/synthetic/canary/probes.mjs` |
| TC-03-189 | Ordering Service: alert the on-call responder when order creation fails (continuous probe) | synthetic | staging | P1 | none | none | `qa/synthetic/canary/probes-stage.mjs` |
| TC-03-19 | Ordering Service handles deleteCartItem on dev | integration | dev | P0 | P2-J1 | deleteCartItem | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-20 | Ordering Service refuses deleteCartItem without the right role or token | integration | dev | P0 | P2-J1 | deleteCartItem | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-21 | Ordering Service handles createOrder on dev | integration | dev | P0 | P2-J1 | createOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-22 | Ordering Service refuses createOrder without the right role or token | integration | dev | P0 | P2-J1 | createOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-23 | Ordering Service handles listOrders on dev | integration | dev | P0 | P2-J1 | listOrders | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-24 | Ordering Service refuses listOrders without the right role or token | integration | dev | P0 | P2-J1 | listOrders | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-25 | Ordering Service handles getOrder on dev | integration | dev | P0 | P2-J1 | getOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-26 | Ordering Service refuses getOrder without the right role or token | integration | dev | P0 | P2-J1 | getOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-27 | Payment Service handles getPayment on dev | integration | dev | P0 | P2-J1 | getPayment | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-03-28 | Payment Service refuses getPayment without the right role or token | integration | dev | P0 | P2-J1 | getPayment | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-03-29 | Payment Service handles confirmPayment on dev | integration | dev | P0 | P2-J1 | confirmPayment | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-03-30 | Returns and Disputes Service handles createRequest on dev | integration | dev | P2 | P2-J1 | createRequest | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-31 | Returns and Disputes Service refuses createRequest without the right role or token | integration | dev | P2 | P2-J1 | createRequest | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-32 | Returns and Disputes Service handles listRequests on dev | integration | dev | P2 | P2-J1 | listRequests | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-33 | Returns and Disputes Service refuses listRequests without the right role or token | integration | dev | P2 | P2-J1 | listRequests | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-34 | Returns and Disputes Service handles getRequest on dev | integration | dev | P2 | P2-J1 | getRequest | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-35 | Returns and Disputes Service refuses getRequest without the right role or token | integration | dev | P2 | P2-J1 | getRequest | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-36 | Reputation Service handles createRating on dev | integration | dev | P2 | P2-J1 | createRating | `backend/reputation-service/tests/integration/reputation.test.mjs` |
| TC-03-37 | Reputation Service refuses createRating without the right role or token | integration | dev | P2 | P2-J1 | createRating | `backend/reputation-service/tests/integration/reputation.test.mjs` |
| TC-03-38 | Customer completes 'Browse by category' on Browse by category | e2e | test | P0 | P2-J1 | listCategories | `qa/e2e/tests/journey-customer-browse.spec.mjs` |
| TC-03-39 | Customer completes 'Browse by category' on staging | e2e | staging | P0 | P2-J1 | listCategories | `qa/e2e/tests/journey-customer-browse.spec.mjs` |
| TC-03-42 | Customer completes 'Search by keyword' on Search, filter and sort | e2e | test | P0 | P2-J1 | listProducts | `qa/e2e/tests/journey-customer-browse.spec.mjs` |
| TC-03-43 | Customer completes 'Search by keyword' on staging | e2e | staging | P0 | P2-J1 | listProducts | `qa/e2e/tests/journey-customer-browse.spec.mjs` |
| TC-03-44 | Customer completes 'Filter and sort results' on Search, filter and sort | e2e | test | P2 | P2-J1 | listProducts | `qa/e2e/tests/journey-customer-browse.spec.mjs` |
| TC-03-47 | Customer completes 'View a product page' on Product page | e2e | test | P0 | P2-J1 | getProduct | `qa/e2e/tests/journey-customer-browse.spec.mjs` |
| TC-03-48 | Customer completes 'See seller reputation' on Product page | e2e | test | P2 | P2-J1 | getProduct | `qa/e2e/tests/journey-customer-browse.spec.mjs` |
| TC-03-50 | Customer completes 'Add to cart' on Cart | e2e | test | P0 | P2-J1 | createCart | `qa/e2e/tests/journey-customer-cart.spec.mjs` |
| TC-03-53 | Customer completes 'Create an account and sign in' on Create an account and sign in | e2e | test | P0 | P2-J1 | createAccount | `qa/e2e/tests/journey-customer-cart.spec.mjs` |
| TC-03-55 | Customer completes 'Check out and pay' on Check out and pay | e2e | test | P0 | P2-J1 | getCart | `qa/e2e/tests/journey-customer-cart.spec.mjs` |
| TC-03-56 | Customer completes 'Check out and pay' on staging | e2e | staging | P0 | P2-J1 | getCart | `qa/e2e/tests/journey-customer-cart.spec.mjs` |
| TC-03-58 | Customer completes 'Track an order' on Track an order | e2e | test | P0 | P2-J1 | listOrders | `qa/e2e/tests/journey-customer-orders.spec.mjs` |
| TC-03-61 | Customer completes 'Request a cancellation or return' on Request a cancellation or return | e2e | test | P2 | P2-J1 | createRequest | `qa/e2e/tests/journey-customer-orders.spec.mjs` |
| TC-03-63 | Customer completes 'Rate a purchase' on Rate a purchase | e2e | test | P2 | P2-J1 | createRating | `qa/e2e/tests/journey-customer-orders.spec.mjs` |
| TC-03-65 | Create a listing: details (step 1 of 4) (SCR-11) agrees with the data the customer works with in 'Browse by category' | e2e | test | P1 | P2-J1 | listCategories | `qa/e2e/tests/journey-agreement.spec.mjs` |
| TC-03-66 | Respond to a cancellation or return request (SCR-14) agrees with the data the customer works with in 'Request a cancellation or return' | e2e | test | P2 | P2-J1 | listRequests | `qa/e2e/tests/journey-seller-orders.spec.mjs` |
| TC-03-67 | Set categories and commission (SCR-16) agrees with the data the customer works with in 'Browse by category' | e2e | test | P1 | P2-J1 | listCategories | `qa/e2e/tests/journey-agreement.spec.mjs` |
| TC-03-68 | Settle a dispute (SCR-19) agrees with the data the customer works with in 'Check out and pay' | e2e | test | P1 | P2-J1 | getOrder | `qa/e2e/tests/journey-customer-orders.spec.mjs` |
| TC-03-69 | Discovery Service returns pages of 24 products with the total | integration | dev | P0 | P2-J1 | listProducts | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-70 | A category without products shows the empty state | e2e | test | P1 | P2-J1 | listProducts | `qa/e2e/tests/journey-customer-browse.spec.mjs` |
| TC-03-71 | Search with no match returns suggestions | integration | dev | P0 | P2-J1 | listProducts | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-74 | Price filter includes both bounds | integration | dev | P2 | P2-J1 | listProducts | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-75 | Sorting is applied across all pages on the server | integration | dev | P2 | P2-J1 | listProducts | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-76 | A removed or unpublished product gives not found and the error state | integration | dev | P0 | P2-J1 | getProduct | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-77 | A seller with no ratings shows zero ratings | integration | dev | P2 | P2-J1 | getReputation | `backend/reputation-service/tests/integration/reputation.test.mjs` |
| TC-03-78 | Adding more than the stock tells the customer the maximum available | integration | dev | P0 | P2-J1 | createCartItem | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-79 | Cart groups lines by seller with a total | integration | dev | P1 | P2-J1 | getCart | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-80 | Registering with an email that already exists is refused | integration | dev | P0 | P2-J1 | createAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-03-82 | An invalid token sends the customer to sign in and keeps the cart | e2e | test | P0 | P2-J1 | getCart | `qa/e2e/tests/journey-customer-cart.spec.mjs` |
| TC-03-83 | createOrder starts the payment and the order does not exist yet | integration | dev | P0 | P2-J1 | createOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-84 | A signed confirmation creates the order and turns reservations into sales | integration | dev | P0 | P2-J1 | confirmPayment | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-03-85 | A confirmation with a wrong signature is rejected | integration | dev | P0 | P2-J1 | confirmPayment | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-03-86 | A repeated confirmation records no second payment | integration | dev | P0 | P2-J1 | confirmPayment | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-03-87 | A failed or timed-out payment releases the reservations and keeps the cart | integration | dev | P0 | P2-J1 | getCart | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-88 | Only one of 100 simultaneous orders for the last unit succeeds | integration | dev | P0 | P2-J1 | none | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-03-89 | No card data appears in requests, responses, stored records or logs | integration | dev | P0 | P2-J1 | createOrder | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-03-90 | Checkout shows a waiting state until the payment is confirmed | e2e | test | P0 | P2-J1 | getPayment | `qa/e2e/tests/journey-customer-cart.spec.mjs` |
| TC-03-91 | A customer cannot read another customer's order | integration | dev | P0 | P2-J1 | getOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-03-92 | The tracking reference appears once the order is shipped | e2e | test | P1 | P2-J1 | getOrder | `qa/e2e/tests/journey-customer-orders.spec.mjs` |
| TC-03-93 | A request for an order outside the return period is refused | integration | dev | P2 | P2-J1 | createRequest | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-94 | A request within the period reaches the seller and shows its status | integration | dev | P2 | P2-J1 | createRequest | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-95 | A second rating for the same order is refused | integration | dev | P2 | P2-J1 | createRating | `backend/reputation-service/tests/integration/reputation.test.mjs` |
| TC-03-97 | Scope guard: the wishlist is not offered in release 1 | integration | dev | P3 | P2-J1 | none | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-03-98 | API Entry routes a call with a valid token to the owning service | integration | dev | P1 | P2-J1 | none | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-03-99 | API Entry refuses a call with an invalid or expired token | integration | dev | P1 | P2-J1 | none | `backend/reputation-service/tests/integration/reputation.test.mjs` |
| TC-04-01 | Account and Seller Service handles createAccount on dev | integration | dev | P0 | P1-J1 | createAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-02 | Account and Seller Service handles getAccount on dev | integration | dev | P0 | P1-J1 | getAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-03 | Account and Seller Service refuses getAccount without the right role or token | integration | dev | P0 | P1-J1 | getAccount | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-04 | Account and Seller Service handles createSellerApplication on dev | integration | dev | P0 | P1-J1 | createSellerApplication | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-05 | Account and Seller Service refuses createSellerApplication without the right role or token | integration | dev | P0 | P1-J1 | createSellerApplication | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-06 | Account and Seller Service handles getSellerApplication on dev | integration | dev | P0 | P1-J1 | getSellerApplication | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-07 | Account and Seller Service refuses getSellerApplication without the right role or token | integration | dev | P0 | P1-J1 | getSellerApplication | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-08 | Catalogue Service handles listCategories on dev | integration | dev | P0 | P1-J1 | listCategories | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-09 | Catalogue Service handles createListing on dev | integration | dev | P0 | P1-J1 | createListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-10 | Catalogue Service refuses createListing without the right role or token | integration | dev | P0 | P1-J1 | createListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-100 | Stock of zero blocks ordering | integration | dev | P0 | P1-J1 | updateStock | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-04-101 | Stock is never set below the reserved units | integration | dev | P0 | P1-J1 | updateStock | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-04-102 | A price change is shown to customers on the product page | e2e | test | P1 | P1-J1 | updateListing | `qa/e2e/tests/journey-seller-listings.spec.mjs` |
| TC-04-103 | A seller cannot read another seller's order | integration | dev | P0 | P1-J1 | getSellerOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-104 | A notification record exists after the payment is confirmed | integration | dev | P1 | P1-J1 | listNotifications | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-04-105 | Shipping is refused without a tracking reference | integration | dev | P0 | P1-J1 | createShipment | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-106 | Shipping is refused for a seller order that is not paid | integration | dev | P1 | P1-J1 | createShipment | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-107 | Shipping marks the order shipped and tells the customer | integration | dev | P1 | P1-J1 | listNotifications | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-04-109 | Accepting a request asks the Payment Service for the refund | integration | dev | P2 | P1-J1 | createRequestDecision | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-04-11 | Catalogue Service handles listListings on dev | integration | dev | P0 | P1-J1 | listListings | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-110 | A payout statement uses the commission fixed on each order | integration | dev | P2 | P1-J1 | getPayoutStatement | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-111 | A period without completed orders gives an empty statement | e2e | test | P2 | P1-J1 | listPayoutStatements | `qa/e2e/tests/journey-seller-orders.spec.mjs` |
| TC-04-112 | Scope guard: bulk upload is not offered in release 1 | integration | dev | P3 | P1-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-113 | Fee preview refuses a price of zero or below | integration | dev | P2 | P1-J1 | getFeePreview | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-115 | Scope guard: listing performance is not offered in release 1 | integration | dev | P3 | P1-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-116 | API Entry routes a call with a valid token to the owning service | integration | dev | P0 | P1-J1 | none | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-04-117 | API Entry refuses a call with an invalid or expired token | integration | dev | P0 | P1-J1 | none | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-04-118 | API Entry refuses a call when the role does not fit the route | integration | dev | P1 | P1-J1 | none | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-04-119 | API Entry applies the rate limit with a retry hint | integration | dev | P2 | P1-J1 | none | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-12 | Catalogue Service refuses listListings without the right role or token | integration | dev | P0 | P1-J1 | listListings | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-13 | Catalogue Service handles getListing on dev | integration | dev | P0 | P1-J1 | getListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-130 | Audit and Insight Service works with its real dependencies on dev | integration | dev | P3 | P1-J1 | none | `backend/audit-and-insight-service/tests/integration/audit.test.mjs` |
| TC-04-14 | Catalogue Service refuses getListing without the right role or token | integration | dev | P0 | P1-J1 | getListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-145 | Console Web works with its real dependencies on dev | integration | dev | P1 | P1-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-04-146 | Console Web calls the dev API with the session token and renders the response | integration | dev | P1 | P1-J1 | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-04-15 | Catalogue Service handles updateListing on dev | integration | dev | P0 | P1-J1 | updateListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-153 | Discovery Service works with its real dependencies on dev | integration | dev | P1 | P1-J1 | none | `backend/discovery-service/tests/integration/discovery.test.mjs` |
| TC-04-154 | Event Bus delivers a published event to every subscriber | integration | dev | P0 | P1-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-155 | Event Bus redelivers an event when a subscriber fails and a repeat changes nothing | integration | dev | P0 | P1-J1 | none | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-04-156 | Identity Service issues a token with role claims and an expiry time | integration | dev | P0 | P1-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-157 | Identity Service refuses a registration for an existing email and a sign-in before verification | integration | dev | P0 | P1-J1 | none | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-158 | Image Store accepts an upload on a signed link and refuses it after the link expires | integration | dev | P0 | P1-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-159 | Image Store refuses an upload without a signed link | integration | dev | P0 | P1-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-16 | Catalogue Service refuses updateListing without the right role or token | integration | dev | P0 | P1-J1 | updateListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-165 | Marketplace Store keeps documents separated by owner | integration | dev | P0 | P1-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-166 | Marketplace Store rolls back a change when a write fails | integration | dev | P0 | P1-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-17 | Catalogue Service handles createListingPhoto on dev | integration | dev | P0 | P1-J1 | createListingPhoto | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-18 | Catalogue Service refuses createListingPhoto without the right role or token | integration | dev | P0 | P1-J1 | createListingPhoto | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-184 | Payment Service works with its real dependencies on dev | integration | dev | P2 | P1-J1 | none | `backend/payment-service/tests/integration/payment.test.mjs` |
| TC-04-19 | Catalogue Service handles publishListing on dev | integration | dev | P0 | P1-J1 | publishListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-198 | Probe reads the seller's listings in production | synthetic | production | P0 | P1-J1 | listListings | `qa/synthetic/canary/probes.mjs` |
| TC-04-199 | Probe publishes and unpublishes a synthetic listing in staging | synthetic | staging | P0 | P1-J1 | publishListing | `qa/synthetic/canary/probes-stage.mjs` |
| TC-04-20 | Catalogue Service refuses publishListing without the right role or token | integration | dev | P0 | P1-J1 | publishListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-200 | Console Web: display the console pages and save a listing change after the request | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-04-201 | Discovery Service: show a saved price or stock change to customers after the seller saves it | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-04-202 | Notification Service: deliver the new-order notification to the seller after payment is confirmed | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-04-203 | Console Web: keep the console available to sellers | synthetic | production | P0 | none | none | `qa/synthetic/canary/probes.mjs` |
| TC-04-204 | Marketplace Store: recover seller, listing and order data after a failure | e2e | staging | P1 | none | none | `qa/e2e/tests/journey-nfr-drills.spec.mjs` |
| TC-04-205 | API Entry: deny seller functions to accounts without an approved seller role and operator functions to sellers | integration | dev | P0 | none | none | `frontend/console-web/tests/integration/console.test.jsx` |
| TC-04-206 | API Entry: encrypt every connection between the browser and the system | e2e | staging | P0 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-04-207 | Inventory Service: never oversell a listing when a seller lowers stock while customers order | e2e | staging | P0 | none | none | `qa/e2e/tests/journey-nfr-api.spec.mjs` |
| TC-04-208 | Catalogue Service: accept listing photos within the stated limits | integration | dev | P1 | none | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-209 | Console Web: meet WCAG 2.2 Level AA | e2e | test | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-04-21 | Catalogue Service handles unpublishListing on dev | integration | dev | P0 | P1-J1 | unpublishListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-210 | Console Web: display every page without horizontal scrolling in the supported browsers | e2e | test | P1 | none | none | `qa/e2e/tests/journey-nfr-ui.spec.mjs` |
| TC-04-211 | Marketplace Store: recover seller, listing and order data after a failure (continuous probe) | synthetic | staging | P1 | none | none | `qa/synthetic/canary/probes.mjs` |
| TC-04-22 | Catalogue Service refuses unpublishListing without the right role or token | integration | dev | P0 | P1-J1 | unpublishListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-23 | Inventory Service handles getStock on dev | integration | dev | P0 | P1-J1 | getStock | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-04-24 | Inventory Service refuses getStock without the right role or token | integration | dev | P0 | P1-J1 | getStock | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-04-25 | Inventory Service handles updateStock on dev | integration | dev | P0 | P1-J1 | updateStock | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-04-26 | Inventory Service refuses updateStock without the right role or token | integration | dev | P0 | P1-J1 | updateStock | `backend/inventory-service/tests/integration/inventory.test.mjs` |
| TC-04-27 | Ordering Service handles listSellerOrders on dev | integration | dev | P0 | P1-J1 | listSellerOrders | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-28 | Ordering Service refuses listSellerOrders without the right role or token | integration | dev | P0 | P1-J1 | listSellerOrders | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-29 | Ordering Service handles getSellerOrder on dev | integration | dev | P0 | P1-J1 | getSellerOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-30 | Ordering Service refuses getSellerOrder without the right role or token | integration | dev | P0 | P1-J1 | getSellerOrder | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-31 | Ordering Service handles createShipment on dev | integration | dev | P0 | P1-J1 | createShipment | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-32 | Ordering Service refuses createShipment without the right role or token | integration | dev | P0 | P1-J1 | createShipment | `backend/ordering-service/tests/integration/ordering.test.mjs` |
| TC-04-33 | Settlement Service handles getFeePreview on dev | integration | dev | P2 | P1-J1 | getFeePreview | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-34 | Settlement Service refuses getFeePreview without the right role or token | integration | dev | P2 | P1-J1 | getFeePreview | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-35 | Settlement Service handles listCommissions on dev | integration | dev | P2 | P1-J1 | listCommissions | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-36 | Settlement Service refuses listCommissions without the right role or token | integration | dev | P2 | P1-J1 | listCommissions | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-37 | Settlement Service handles listPayoutStatements on dev | integration | dev | P2 | P1-J1 | listPayoutStatements | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-38 | Settlement Service refuses listPayoutStatements without the right role or token | integration | dev | P2 | P1-J1 | listPayoutStatements | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-39 | Settlement Service handles getPayoutStatement on dev | integration | dev | P2 | P1-J1 | getPayoutStatement | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-40 | Settlement Service refuses getPayoutStatement without the right role or token | integration | dev | P2 | P1-J1 | getPayoutStatement | `backend/settlement-service/tests/integration/settlement.test.mjs` |
| TC-04-41 | Returns and Disputes Service handles listRequests on dev | integration | dev | P2 | P1-J1 | listRequests | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-04-42 | Returns and Disputes Service refuses listRequests without the right role or token | integration | dev | P2 | P1-J1 | listRequests | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-04-43 | Returns and Disputes Service handles getRequest on dev | integration | dev | P2 | P1-J1 | getRequest | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-04-44 | Returns and Disputes Service refuses getRequest without the right role or token | integration | dev | P2 | P1-J1 | getRequest | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-04-45 | Returns and Disputes Service handles createRequestDecision on dev | integration | dev | P2 | P1-J1 | createRequestDecision | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-04-46 | Returns and Disputes Service refuses createRequestDecision without the right role or token | integration | dev | P2 | P1-J1 | createRequestDecision | `backend/returns-and-disputes-service/tests/integration/returns.test.mjs` |
| TC-04-47 | Notification Service handles listNotifications on dev | integration | dev | P0 | P1-J1 | listNotifications | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-04-48 | Notification Service refuses listNotifications without the right role or token | integration | dev | P0 | P1-J1 | listNotifications | `backend/notification-service/tests/integration/notification.test.mjs` |
| TC-04-49 | Browse by category (SCR-01) agrees with the data the seller works with in 'Create a product listing' | e2e | test | P1 | P1-J1 | listCategories | `qa/e2e/tests/journey-agreement.spec.mjs` |
| TC-04-50 | Create an account and sign in (SCR-05) agrees with the data the seller works with in 'Register as a seller' | e2e | test | P1 | P1-J1 | createAccount | `qa/e2e/tests/journey-agreement.spec.mjs` |
| TC-04-51 | Request a cancellation or return (SCR-08) agrees with the data the seller works with in 'Respond to a cancellation or return request' | e2e | test | P2 | P1-J1 | listRequests | `qa/e2e/tests/journey-seller-orders.spec.mjs` |
| TC-04-52 | Seller completes 'Register as a seller' on Register as a seller | e2e | test | P0 | P1-J1 | createSellerApplication | `qa/e2e/tests/journey-seller-setup.spec.mjs` |
| TC-04-54 | Seller completes 'Create a product listing' on Create a listing: details (step 1 of 4) | e2e | test | P0 | P1-J1 | listCategories | `qa/e2e/tests/journey-seller-setup.spec.mjs` |
| TC-04-56 | Seller completes 'Publish or unpublish a listing' on Publish, unpublish, update price and stock | e2e | test | P0 | P1-J1 | listListings | `qa/e2e/tests/journey-seller-listings.spec.mjs` |
| TC-04-57 | Seller completes 'Publish or unpublish a listing' on staging | e2e | staging | P0 | P1-J1 | listListings | `qa/e2e/tests/journey-seller-listings.spec.mjs` |
| TC-04-58 | Seller completes 'Update price and stock' on Publish, unpublish, update price and stock | e2e | test | P0 | P1-J1 | listListings | `qa/e2e/tests/journey-seller-listings.spec.mjs` |
| TC-04-61 | Seller completes 'See new orders' on See new orders and mark shipped | e2e | test | P0 | P1-J1 | listSellerOrders | `qa/e2e/tests/journey-seller-orders.spec.mjs` |
| TC-04-62 | Seller completes 'Mark an order shipped' on See new orders and mark shipped | e2e | test | P0 | P1-J1 | getSellerOrder | `qa/e2e/tests/journey-seller-orders.spec.mjs` |
| TC-04-63 | Seller completes 'Mark an order shipped' on staging | e2e | staging | P0 | P1-J1 | getSellerOrder | `qa/e2e/tests/journey-seller-orders.spec.mjs` |
| TC-04-66 | Seller completes 'Respond to a cancellation or return request' on Respond to a cancellation or return request | e2e | test | P2 | P1-J1 | listRequests | `qa/e2e/tests/journey-seller-orders.spec.mjs` |
| TC-04-69 | Seller completes 'View payout statement' on View payout statement | e2e | test | P2 | P1-J1 | listPayoutStatements | `qa/e2e/tests/journey-seller-orders.spec.mjs` |
| TC-04-72 | Set categories and commission (SCR-16) agrees with the data the seller works with in 'Create a product listing' | e2e | test | P1 | P1-J1 | listCategories | `qa/e2e/tests/journey-agreement.spec.mjs` |
| TC-04-75 | Approve or reject a seller application (SCR-17) agrees with the data the seller works with in 'Register as a seller' | e2e | test | P1 | P1-J1 | getSellerApplication | `qa/e2e/tests/journey-operator.spec.mjs` |
| TC-04-78 | Remove a rule-breaking listing (SCR-18) agrees with the data the seller works with in 'Publish or unpublish a listing' | e2e | test | P1 | P1-J1 | listListings | `qa/e2e/tests/journey-seller-listings.spec.mjs` |
| TC-04-81 | Seller completes 'Add product photos' on Add product photos (step 2 of 4) | e2e | test | P0 | P1-J1 | getListing | `qa/e2e/tests/journey-seller-setup.spec.mjs` |
| TC-04-83 | Seller completes 'See fees before publishing' on See fees before publishing (step 3 of 4) | e2e | test | P2 | P1-J1 | getListing | `qa/e2e/tests/journey-seller-setup.spec.mjs` |
| TC-04-84 | Seller completes 'Create a product listing' on See fees before publishing (step 3 of 4) | e2e | test | P0 | P1-J1 | getListing | `qa/e2e/tests/journey-seller-setup.spec.mjs` |
| TC-04-88 | Account and Seller Service stores the application pending with payout details encrypted | integration | dev | P1 | P1-J1 | createSellerApplication | `backend/account-and-seller-service/tests/integration/account.test.mjs` |
| TC-04-89 | Seller sees the expected approval time after applying | e2e | test | P1 | P1-J1 | getSellerApplication | `qa/e2e/tests/journey-seller-setup.spec.mjs` |
| TC-04-92 | Listing form asks for the extra fields of the chosen category | e2e | test | P1 | P1-J1 | listCategories | `qa/e2e/tests/journey-seller-setup.spec.mjs` |
| TC-04-93 | Catalogue Service accepts the eighth photo and refuses the ninth | integration | dev | P0 | P1-J1 | createListingPhoto | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-94 | Image Store accepts 5 MB and refuses more than 5 MB | integration | dev | P0 | P1-J1 | createListingPhoto | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-96 | Catalogue Service refuses to publish an incomplete listing | integration | dev | P0 | P1-J1 | publishListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-97 | Catalogue Service refuses to publish for a seller who is not approved | integration | dev | P0 | P1-J1 | publishListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-98 | Catalogue Service keeps a change and retries when the event cannot be published | integration | dev | P0 | P1-J1 | none | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |
| TC-04-99 | Unpublishing keeps the past orders of the listing | integration | dev | P1 | P1-J1 | unpublishListing | `backend/catalogue-service/tests/integration/catalogue.test.mjs` |

## Counts
| Level | P0 | P1 | Other |
|---|---|---|---|
| e2e | 34 | 35 | 19 |
| integration | 141 | 28 | 75 |
| synthetic | 8 | 6 | 4 |

## Release set
TC-02-01, TC-02-02, TC-02-03, TC-02-04, TC-02-05, TC-02-06, TC-02-07, TC-02-08, TC-02-09, TC-02-10, TC-02-107, TC-02-108, TC-02-11, TC-02-115, TC-02-116, TC-02-117, TC-02-118, TC-02-12, TC-02-124, TC-02-125, TC-02-126, TC-02-13, TC-02-14, TC-02-15, TC-02-158, TC-02-159, TC-02-161, TC-02-162, TC-02-163, TC-02-164, TC-02-165, TC-02-166, TC-02-167, TC-02-168, TC-02-169, TC-02-170, TC-02-18, TC-02-19, TC-02-20, TC-02-21, TC-02-28, TC-02-29, TC-02-30, TC-02-31, TC-02-32, TC-02-35, TC-02-38, TC-02-40, TC-02-42, TC-02-45, TC-02-48, TC-02-49, TC-02-52, TC-02-61, TC-02-65, TC-02-66, TC-02-67, TC-02-68, TC-02-70, TC-02-71, TC-02-72, TC-02-73, TC-02-79, TC-02-80, TC-02-81, TC-02-82, TC-03-01, TC-03-02, TC-03-03, TC-03-04, TC-03-05, TC-03-06, TC-03-07, TC-03-08, TC-03-09, TC-03-100, TC-03-11, TC-03-113, TC-03-114, TC-03-115, TC-03-116, TC-03-117, TC-03-118, TC-03-12, TC-03-124, TC-03-125, TC-03-13, TC-03-14, TC-03-15, TC-03-16, TC-03-168, TC-03-169, TC-03-17, TC-03-170, TC-03-171, TC-03-172, TC-03-173, TC-03-174, TC-03-175, TC-03-176, TC-03-177, TC-03-178, TC-03-179, TC-03-18, TC-03-180, TC-03-181, TC-03-182, TC-03-183, TC-03-184, TC-03-185, TC-03-186, TC-03-187, TC-03-188, TC-03-189, TC-03-19, TC-03-20, TC-03-21, TC-03-22, TC-03-23, TC-03-24, TC-03-25, TC-03-26, TC-03-27, TC-03-28, TC-03-29, TC-03-38, TC-03-39, TC-03-42, TC-03-43, TC-03-47, TC-03-50, TC-03-53, TC-03-55, TC-03-56, TC-03-58, TC-03-65, TC-03-67, TC-03-68, TC-03-69, TC-03-70, TC-03-71, TC-03-76, TC-03-78, TC-03-79, TC-03-80, TC-03-82, TC-03-83, TC-03-84, TC-03-85, TC-03-86, TC-03-87, TC-03-88, TC-03-89, TC-03-90, TC-03-91, TC-03-92, TC-03-98, TC-03-99, TC-04-01, TC-04-02, TC-04-03, TC-04-04, TC-04-05, TC-04-06, TC-04-07, TC-04-08, TC-04-09, TC-04-10, TC-04-100, TC-04-101, TC-04-102, TC-04-103, TC-04-104, TC-04-105, TC-04-106, TC-04-107, TC-04-11, TC-04-116, TC-04-117, TC-04-118, TC-04-12, TC-04-13, TC-04-14, TC-04-145, TC-04-146, TC-04-15, TC-04-153, TC-04-154, TC-04-155, TC-04-156, TC-04-157, TC-04-158, TC-04-159, TC-04-16, TC-04-165, TC-04-166, TC-04-17, TC-04-18, TC-04-19, TC-04-198, TC-04-199, TC-04-20, TC-04-200, TC-04-201, TC-04-202, TC-04-203, TC-04-204, TC-04-205, TC-04-206, TC-04-207, TC-04-208, TC-04-209, TC-04-21, TC-04-210, TC-04-211, TC-04-22, TC-04-23, TC-04-24, TC-04-25, TC-04-26, TC-04-27, TC-04-28, TC-04-29, TC-04-30, TC-04-31, TC-04-32, TC-04-47, TC-04-48, TC-04-49, TC-04-50, TC-04-52, TC-04-54, TC-04-56, TC-04-57, TC-04-58, TC-04-61, TC-04-62, TC-04-63, TC-04-72, TC-04-75, TC-04-78, TC-04-81, TC-04-84, TC-04-88, TC-04-89, TC-04-92, TC-04-93, TC-04-94, TC-04-96, TC-04-97, TC-04-98, TC-04-99

## Notes
Reading hint: Automated means a test file in the repository carries the case id; it does not mean the test has run or passed. What ran, and where, is in test-certification.md. In this delivery nothing is deployed: the integration cases are written for the dev and test environments but were not run on them, the end-to-end journeys and synthetic probes ran only as dry runs against local stand-ins (labelled local-stand-in), and the stand-ins have no shared event bus and no sign-in service. The release set (priority P0 or P1) comes from the QA Architect's standard release gate, an assumed default the product owner has not confirmed (release gate: all P0 and P1 cases pass and no open critical or high defect). Four acceptance criteria have no case yet (defect D-17). The unit cases (294 designed) are not listed here; the unit tests ran locally to 100 percent line and branch coverage on 13 code services.
