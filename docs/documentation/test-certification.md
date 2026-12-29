# Test Certification: E-commerce Marketplace

Discovery lineage: step 7 of 10 | Upstream: the QA Engineer's requirements validation, contract certification, coverage report, environment record and defect register, and the result files | Date: 2026-10-15

The last certification of the whole solution. The verdict is computed by rule from the QA Engineer's statuses and the classified result files: Certified only when every requirement is Verified, every operation Certified, every service passes the coverage gate, every environment was run and no High or Blocker defect is open. Notes below the tables are kept.

Requirement: REQ-1 E-commerce marketplace
Verdict: Not certified
Requirements: Not verified 108, Partially verified 46 of 154

## Reasons
- 154 of 154 requirements are not Verified
- 52 of 52 operations are not Certified against the contract
- environments not run: test, stage, prod
- 7 High or Blocker defects are open: D-01, D-03, D-11, D-12, D-13, D-15, D-18

## Results by kind of evidence
| Counts as | Files | Passed | Failed |
|---|---|---|---|
| Environment evidence | 0 | 0 | 0 |
| Dry run | 24 | 369 | 55 |
| Local run | 40 | 546 | 1 |
| Invalid | 0 | 0 | 0 |

## Result files
| Role | File | Level | Environment | Counts as | Passed | Failed | Skipped |
|---|---|---|---|---|---|---|---|
| Developer | account-and-seller-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | account-and-seller-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 24 | 0 | 7 |
| Developer | account-and-seller-service-unit-local.json | unit | local | Local run | 33 | 0 | 0 |
| Developer | audit-and-insight-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | audit-and-insight-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 9 | 0 | 4 |
| Developer | audit-and-insight-service-unit-local.json | unit | local | Local run | 26 | 0 | 0 |
| Developer | catalogue-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | catalogue-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 30 | 0 | 8 |
| Developer | catalogue-service-unit-local.json | unit | local | Local run | 33 | 0 | 0 |
| Developer | console-web-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | console-web-unit-local.json | unit | local | Local run | 83 | 0 | 0 |
| Developer | discovery-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | discovery-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 10 | 0 | 3 |
| Developer | discovery-service-unit-local.json | unit | local | Local run | 27 | 0 | 0 |
| Developer | inventory-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | inventory-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 5 | 0 | 3 |
| Developer | inventory-service-unit-local.json | unit | local | Local run | 27 | 0 | 0 |
| Developer | notification-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | notification-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 6 | 0 | 3 |
| Developer | notification-service-unit-local.json | unit | local | Local run | 26 | 0 | 0 |
| Developer | ordering-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | ordering-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 33 | 0 | 1 |
| Developer | ordering-service-unit-local.json | unit | local | Local run | 30 | 0 | 0 |
| Developer | payment-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | payment-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 8 | 0 | 2 |
| Developer | payment-service-unit-local.json | unit | local | Local run | 30 | 0 | 0 |
| Developer | reputation-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | reputation-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 6 | 0 | 1 |
| Developer | reputation-service-unit-local.json | unit | local | Local run | 27 | 0 | 0 |
| Developer | returns-and-disputes-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | returns-and-disputes-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 24 | 0 | 1 |
| Developer | returns-and-disputes-service-unit-local.json | unit | local | Local run | 31 | 0 | 0 |
| Developer | settlement-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | settlement-service-integration-local-stand-in.json | integration | local-stand-in | Dry run | 17 | 0 | 0 |
| Developer | settlement-service-unit-local.json | unit | local | Local run | 28 | 0 | 0 |
| Developer | storefront-web-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| Developer | storefront-web-unit-local.json | unit | local | Local run | 71 | 0 | 0 |
| QA Engineer | account-and-seller-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 24 | 0 | 7 |
| QA Engineer | account-and-seller-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | audit-and-insight-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 9 | 0 | 4 |
| QA Engineer | audit-and-insight-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | catalogue-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 30 | 0 | 8 |
| QA Engineer | catalogue-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | console-web-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | discovery-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 10 | 0 | 3 |
| QA Engineer | discovery-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | e2e-journey-local-stand-in.json | journey | local-stand-in | Dry run | 18 | 48 | 0 |
| QA Engineer | e2e-replay-local.json | replay | local | Local run | 48 | 1 | 0 |
| QA Engineer | inventory-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 5 | 0 | 3 |
| QA Engineer | inventory-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | notification-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 6 | 0 | 3 |
| QA Engineer | notification-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | ordering-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 33 | 0 | 1 |
| QA Engineer | ordering-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | payment-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 8 | 0 | 2 |
| QA Engineer | payment-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | reputation-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 6 | 0 | 1 |
| QA Engineer | reputation-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | returns-and-disputes-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 24 | 0 | 1 |
| QA Engineer | returns-and-disputes-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | settlement-service-contract-local-stand-in.json | contract | local-stand-in | Dry run | 17 | 0 | 0 |
| QA Engineer | settlement-service-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | storefront-web-coverage-local.json | coverage | local | Local run | 1 | 0 | 0 |
| QA Engineer | synthetic-probe-local-stand-in.json | probe | local-stand-in | Dry run | 7 | 7 | 0 |

## Requirements
| Requirement | Kind | Status | Missing | Defect |
|---|---|---|---|---|
| FR-1 | FR | Not verified | Developer status is Partially met; contract violations for createSellerApplication; journey result of TC-04-50 on test (only a dry run exists); failed: TC-04-52; failed: TC-04-75; failed: TC-04-89 | D-16 |
| FR-3 | FR | Not verified | Developer status is Partially met; contract certification of createListing, getListing, listCategories, updateListing; journey result of TC-04-49 on test (only a dry run exists); journey result of TC-04-54 on test (only a dry run exists); journey result of TC-04-72 on test (only a dry run exists); journey result of TC-04-84 on test (only a dry run exists); failed: TC-04-92 | D-16 |
| FR-5 | FR | Not verified | Developer status is Partially met; contract violations for createListingPhoto; failed: TC-04-81 | D-16 |
| FR-7 | FR | Not verified | Developer status is Partially met; contract certification of listListings, publishListing, unpublishListing; failed: TC-04-56; failed: TC-04-57; failed: TC-04-78; probe result of TC-04-198 on production (only a dry run exists); failed: TC-04-199 | D-16 |
| FR-10 | FR | Not verified | Developer status is Partially met; contract violations for updateStock; failed: TC-04-58; failed: TC-04-102 | D-16 |
| FR-12 | FR | Not verified | Developer status is Partially met; contract certification of getSellerOrder, listNotifications, listSellerOrders; failed: TC-04-61 | D-16 |
| FR-14 | FR | Not verified | Developer status is Partially met; contract violations for createShipment; failed: TC-04-62; failed: TC-04-63 | D-16 |
| FR-16 | FR | Not verified | Developer status is Partially met; contract certification of createRequestDecision, getRequest, listRequests; failed: TC-04-51; failed: TC-04-66 | D-16 |
| FR-18 | FR | Not verified | Developer status is Partially met; contract certification of getPayoutStatement, listPayoutStatements; failed: TC-04-69; journey result of TC-04-111 on test (only a dry run exists) | D-16 |
| FR-19 | FR | Partially verified | Developer status is Partially met; contract certification of getFeePreview, getListing, listCommissions; journey result of TC-04-83 on test (only a dry run exists) | D-03 |
| FR-20 | FR | Not verified | Developer status is Partially met; contract certification of listCategories, listProducts; failed: TC-03-38; failed: TC-03-39; journey result of TC-03-65 on test (only a dry run exists); journey result of TC-03-67 on test (only a dry run exists); journey result of TC-03-70 on test (only a dry run exists); failed: TC-03-169 | D-16 |
| FR-21 | FR | Not verified | Developer status is Partially met; contract certification of listProducts; failed: TC-03-42; failed: TC-03-43; failed: TC-03-170 | D-16 |
| FR-23 | FR | Not verified | Developer status is Partially met; contract certification of listProducts; failed: TC-03-44 | D-16 |
| FR-25 | FR | Not verified | Developer status is Partially met; contract certification of getProduct; failed: TC-03-47; failed: TC-03-171 | D-16 |
| FR-26 | FR | Not verified | Developer status is Partially met; contract certification of getProduct, getReputation; failed: TC-03-48 | D-16 |
| FR-27 | FR | Not verified | Developer status is Partially met; contract certification of createCart, createCartItem, deleteCartItem, getCart, updateCartItem; failed: TC-03-50 | D-16 |
| FR-30 | FR | Not verified | Developer status is Partially met; contract certification of confirmEmailVerification, createAccount, deleteAccount, getAccount, getCart; failed: TC-03-53; failed: TC-03-82 | D-16 |
| FR-33 | FR | Not verified | Developer status is Partially met; contract violations for confirmPayment; failed: TC-03-55; failed: TC-03-56; failed: TC-03-68; failed: TC-03-90; failed: TC-03-172 | D-16 |
| FR-37 | FR | Not verified | Developer status is Partially met; contract certification of getOrder, listOrders; failed: TC-03-58; failed: TC-03-92 | D-16 |
| FR-39 | FR | Not verified | Developer status is Partially met; contract certification of createRequest, getRequest, listRequests; failed: TC-03-61; failed: TC-03-66 | D-16 |
| FR-41 | FR | Not verified | Developer status is Partially met; contract certification of createRating; failed: TC-03-63 | D-16 |
| FR-43 | FR | Not verified | Developer status is Partially met; contract violations for createCommission; journey result of TC-02-35 on test (only a dry run exists); journey result of TC-02-40 on test (only a dry run exists); journey result of TC-02-45 on test (only a dry run exists); journey result of TC-02-61 on test (only a dry run exists) | D-07 |
| FR-46 | FR | Not verified | Developer status is Partially met; contract violations for createSellerApplicationDecision; failed: TC-02-38; failed: TC-02-48; failed: TC-02-49 | D-16 |
| FR-49 | FR | Not verified | Developer status is Partially met; contract violations for createListingRemoval; failed: TC-02-42; failed: TC-02-52; probe result of TC-02-158 on staging (only a dry run exists) | D-16 |
| FR-52 | FR | Not verified | Developer status is Partially met; contract violations for createDisputeDecision; failed: TC-02-36; failed: TC-02-37; failed: TC-02-55 | D-16 |
| FR-54 | FR | Partially verified | Developer status is Partially met; contract certification of getTradeFigures; journey result of TC-02-58 on test (only a dry run exists); probe result of TC-02-157 on production (only a dry run exists) | D-12 |
| FR-55 | FR | Partially verified | Developer status is Partially met | D-18 |
| FR-56 | FR | Partially verified | Developer status is Partially met | D-18 |
| FR-57 | FR | Partially verified | Developer status is Partially met | D-18 |
| FR-58 | FR | Partially verified | Developer status is Partially met; journey result of TC-01-02 on test (only a dry run exists); probe result of TC-01-67 on production (only a dry run exists) | D-12 |
| FR-59 | FR | Partially verified | Developer status is Partially met | D-18 |
| NFR-1 | NFR | Not verified | Developer status is Not met; failed: TC-03-173; journey result of TC-04-200 on staging (only a dry run exists) | D-16 |
| NFR-2 | NFR | Not verified | Developer status is Not met; failed: TC-03-174 | D-16 |
| NFR-3 | NFR | Not verified | Developer status is Not met; failed: TC-03-175 | D-16 |
| NFR-4 | NFR | Partially verified | probe result of TC-01-69 on production (only a dry run exists); probe result of TC-02-162 on production (only a dry run exists); probe result of TC-03-176 on production (only a dry run exists); probe result of TC-04-203 on production (only a dry run exists) | D-12 |
| NFR-5 | NFR | Not verified | failed: TC-02-168; journey result of TC-03-185 on test (only a dry run exists); journey result of TC-04-209 on test (only a dry run exists) | D-09 |
| NFR-6 | NFR | Not verified | failed: TC-03-181; failed: TC-04-206 | D-16 |
| NFR-7 | NFR | Partially verified | Developer status is Not met | D-18 |
| NFR-8 | NFR | Partially verified | Developer status is Partially met | D-18 |
| NFR-9 | NFR | Partially verified | Developer status is Not met | D-18 |
| NFR-10 | NFR | Not verified | failed: TC-03-182; failed: TC-04-207 | D-16 |
| NFR-11 | NFR | Not verified | failed: TC-01-70; failed: TC-01-74; failed: TC-02-163; failed: TC-02-170; failed: TC-03-177; failed: TC-03-188; failed: TC-04-204; failed: TC-04-211 | D-16 |
| NFR-12 | NFR | Partially verified | Developer status is Partially met | D-18 |
| NFR-13 | NFR | Not verified | failed: TC-02-169; journey result of TC-03-186 on test (only a dry run exists); failed: TC-04-210 | D-10 |
| NFR-14 | NFR | Not verified | failed: TC-02-169; journey result of TC-03-186 on test (only a dry run exists); failed: TC-04-210 | D-10 |
| NFR-15 | NFR | Not verified | failed: TC-03-178; failed: TC-03-189 | D-16 |
| NFR-16 | NFR | Partially verified | Developer status is Partially met | D-18 |
| NFR-17 | NFR | Not verified | failed: TC-02-161; failed: TC-03-187; failed: TC-04-202 | D-16 |
| NFR-18 | NFR | Partially verified | Developer status is Partially met | D-18 |
| US-P1-01 | Story | Not verified | Developer status is Partially met; contract violations for createSellerApplication; journey result of TC-04-50 on test (only a dry run exists); failed: TC-04-52; failed: TC-04-75; failed: TC-04-89 | D-16 |
| US-P1-02 | Story | Not verified | Developer status is Partially met; contract certification of createListing, getListing, listCategories, updateListing; journey result of TC-04-49 on test (only a dry run exists); journey result of TC-04-54 on test (only a dry run exists); journey result of TC-04-72 on test (only a dry run exists); journey result of TC-04-84 on test (only a dry run exists); failed: TC-04-92 | D-16 |
| US-P1-03 | Story | Not verified | Developer status is Partially met; contract violations for createListingPhoto; failed: TC-04-81 | D-16 |
| US-P1-04 | Story | Not verified | Developer status is Partially met; contract certification of listListings, publishListing, unpublishListing; failed: TC-04-56; failed: TC-04-57; failed: TC-04-78; probe result of TC-04-198 on production (only a dry run exists); failed: TC-04-199 | D-16 |
| US-P1-05 | Story | Not verified | Developer status is Partially met; contract violations for updateStock; failed: TC-04-58; failed: TC-04-102 | D-16 |
| US-P1-06 | Story | Not verified | Developer status is Partially met; contract certification of getSellerOrder, listNotifications, listSellerOrders; failed: TC-04-61 | D-16 |
| US-P1-07 | Story | Not verified | Developer status is Partially met; contract violations for createShipment; failed: TC-04-62; failed: TC-04-63 | D-16 |
| US-P1-08 | Story | Not verified | Developer status is Partially met; contract certification of createRequestDecision, getRequest, listRequests; failed: TC-04-51; failed: TC-04-66 | D-16 |
| US-P1-09 | Story | Not verified | Developer status is Partially met; contract certification of getPayoutStatement, listPayoutStatements; failed: TC-04-69; journey result of TC-04-111 on test (only a dry run exists) | D-16 |
| US-P1-10 | Story | Partially verified | Developer status is Partially met | D-18 |
| US-P1-11 | Story | Partially verified | Developer status is Partially met; contract certification of getFeePreview, getListing, listCommissions; journey result of TC-04-83 on test (only a dry run exists) | D-03 |
| US-P1-12 | Story | Partially verified | Developer status is Partially met | D-18 |
| US-P2-01 | Story | Not verified | Developer status is Partially met; contract certification of listCategories, listProducts; failed: TC-03-38; failed: TC-03-39; journey result of TC-03-65 on test (only a dry run exists); journey result of TC-03-67 on test (only a dry run exists); journey result of TC-03-70 on test (only a dry run exists); failed: TC-03-169 | D-16 |
| US-P2-02 | Story | Not verified | Developer status is Partially met; contract certification of listProducts; failed: TC-03-42; failed: TC-03-43; failed: TC-03-170 | D-16 |
| US-P2-03 | Story | Not verified | Developer status is Partially met; contract certification of listProducts; failed: TC-03-44 | D-16 |
| US-P2-04 | Story | Not verified | Developer status is Partially met; contract certification of getProduct; failed: TC-03-47; failed: TC-03-171 | D-16 |
| US-P2-05 | Story | Not verified | Developer status is Partially met; contract certification of getProduct, getReputation; failed: TC-03-48 | D-16 |
| US-P2-06 | Story | Not verified | Developer status is Partially met; contract certification of createCart, createCartItem, deleteCartItem, getCart, updateCartItem; failed: TC-03-50 | D-16 |
| US-P2-07 | Story | Not verified | Developer status is Partially met; contract certification of confirmEmailVerification, createAccount, deleteAccount, getAccount, getCart; failed: TC-03-53; failed: TC-03-82 | D-16 |
| US-P2-08 | Story | Not verified | Developer status is Partially met; contract violations for confirmPayment; failed: TC-03-55; failed: TC-03-56; failed: TC-03-68; failed: TC-03-90; failed: TC-03-172 | D-16 |
| US-P2-09 | Story | Not verified | Developer status is Partially met; contract certification of getOrder, listOrders; failed: TC-03-58; failed: TC-03-92 | D-16 |
| US-P2-10 | Story | Not verified | Developer status is Partially met; contract certification of createRequest, getRequest, listRequests; failed: TC-03-61; failed: TC-03-66 | D-16 |
| US-P2-11 | Story | Not verified | Developer status is Partially met; contract certification of createRating; failed: TC-03-63 | D-16 |
| US-P2-12 | Story | Partially verified | Developer status is Partially met | D-18 |
| US-P3-01 | Story | Not verified | Developer status is Partially met; contract violations for createCommission; journey result of TC-02-35 on test (only a dry run exists); journey result of TC-02-40 on test (only a dry run exists); journey result of TC-02-45 on test (only a dry run exists); journey result of TC-02-61 on test (only a dry run exists) | D-07 |
| US-P3-02 | Story | Not verified | Developer status is Partially met; contract violations for createSellerApplicationDecision; failed: TC-02-38; failed: TC-02-48; failed: TC-02-49 | D-16 |
| US-P3-03 | Story | Not verified | Developer status is Partially met; contract violations for createListingRemoval; failed: TC-02-42; failed: TC-02-52; probe result of TC-02-158 on staging (only a dry run exists) | D-16 |
| US-P3-04 | Story | Not verified | Developer status is Partially met; contract violations for createDisputeDecision; failed: TC-02-36; failed: TC-02-37; failed: TC-02-55 | D-16 |
| US-P3-05 | Story | Partially verified | Developer status is Partially met; contract certification of getTradeFigures; journey result of TC-02-58 on test (only a dry run exists); probe result of TC-02-157 on production (only a dry run exists) | D-12 |
| US-P4-01 | Story | Partially verified | Developer status is Partially met; journey result of TC-01-02 on test (only a dry run exists); probe result of TC-01-67 on production (only a dry run exists) | D-12 |
| US-P4-02 | Story | Partially verified | Developer status is Partially met | D-18 |
| P1-NFR-1 | Design NFR | Partially verified | Developer status is Not met; journey result of TC-04-200 on staging (only a dry run exists) | D-11 |
| P1-NFR-2 | Design NFR | Not verified | Developer status is Not met; failed: TC-04-201 | D-16 |
| P1-NFR-3 | Design NFR | Not verified | failed: TC-04-202 | D-16 |
| P1-NFR-4 | Design NFR | Partially verified | probe result of TC-04-203 on production (only a dry run exists) | D-12 |
| P1-NFR-5 | Design NFR | Not verified | failed: TC-04-204; failed: TC-04-211 | D-16 |
| P1-NFR-6 | Design NFR | Partially verified | Developer status is Not met | D-18 |
| P1-NFR-7 | Design NFR | Not verified | failed: TC-04-206 | D-16 |
| P1-NFR-8 | Design NFR | Not verified | failed: TC-04-207 | D-16 |
| P1-NFR-9 | Design NFR | Partially verified | Developer status is Partially met | D-18 |
| P1-NFR-10 | Design NFR | Partially verified | journey result of TC-04-209 on test (only a dry run exists) | D-03 |
| P1-NFR-11 | Design NFR | Not verified | failed: TC-04-210 | D-10 |
| P2-NFR-1 | Design NFR | Not verified | Developer status is Not met; failed: TC-03-173 | D-16 |
| P2-NFR-2 | Design NFR | Not verified | Developer status is Not met; failed: TC-03-174 | D-16 |
| P2-NFR-3 | Design NFR | Not verified | Developer status is Not met; failed: TC-03-175 | D-16 |
| P2-NFR-4 | Design NFR | Partially verified | probe result of TC-03-176 on production (only a dry run exists) | D-12 |
| P2-NFR-5 | Design NFR | Not verified | failed: TC-03-177; failed: TC-03-188 | D-16 |
| P2-NFR-6 | Design NFR | Not verified | failed: TC-03-178; failed: TC-03-189 | D-16 |
| P2-NFR-7 | Design NFR | Partially verified | Developer status is Partially met | D-18 |
| P2-NFR-8 | Design NFR | Partially verified | Developer status is Not met | D-18 |
| P2-NFR-9 | Design NFR | Not verified | failed: TC-03-181 | D-16 |
| P2-NFR-10 | Design NFR | Not verified | failed: TC-03-182 | D-16 |
| P2-NFR-11 | Design NFR | Not verified | failed: TC-03-183 | D-16 |
| P2-NFR-12 | Design NFR | Partially verified | Developer status is Partially met | D-18 |
| P2-NFR-13 | Design NFR | Partially verified | journey result of TC-03-185 on test (only a dry run exists) | D-03 |
| P2-NFR-14 | Design NFR | Partially verified | journey result of TC-03-186 on test (only a dry run exists) | D-03 |
| P2-NFR-15 | Design NFR | Not verified | failed: TC-03-187 | D-16 |
| P3-NFR-1 | Design NFR | Partially verified | Developer status is Not met; journey result of TC-02-159 on staging (only a dry run exists) | D-11 |
| P3-NFR-2 | Design NFR | Partially verified | Developer status is Not met; journey result of TC-02-160 on staging (only a dry run exists) | D-11 |
| P3-NFR-3 | Design NFR | Not verified | failed: TC-02-161 | D-16 |
| P3-NFR-4 | Design NFR | Partially verified | probe result of TC-02-162 on production (only a dry run exists) | D-12 |
| P3-NFR-5 | Design NFR | Not verified | failed: TC-02-163; failed: TC-02-170 | D-16 |
| P3-NFR-6 | Design NFR | Partially verified | Developer status is Not met | D-18 |
| P3-NFR-7 | Design NFR | Partially verified | Developer status is Partially met | D-18 |
| P3-NFR-8 | Design NFR | Partially verified | Developer status is Partially met | D-18 |
| P3-NFR-9 | Design NFR | Not verified | failed: TC-02-167 | D-16 |
| P3-NFR-10 | Design NFR | Not verified | failed: TC-02-168 | D-09 |
| P3-NFR-11 | Design NFR | Not verified | failed: TC-02-169 | D-10 |
| P4-NFR-1 | Design NFR | Partially verified | Developer status is Not met; journey result of TC-01-68 on staging (only a dry run exists) | D-11 |
| P4-NFR-2 | Design NFR | Partially verified | probe result of TC-01-69 on production (only a dry run exists) | D-12 |
| P4-NFR-3 | Design NFR | Not verified | failed: TC-01-70; failed: TC-01-74 | D-16 |
| P4-NFR-4 | Design NFR | Partially verified | journey result of TC-01-71 on staging (only a dry run exists) | D-11 |
| P4-NFR-5 | Design NFR | Partially verified | Developer status is Not met | D-18 |
| P4-NFR-6 | Design NFR | Partially verified | Developer status is Partially met | D-18 |
| US-P1-01-AC1 | Criterion | Not verified | contract violations for createSellerApplication; journey result of TC-04-50 on test (only a dry run exists); failed: TC-04-52; failed: TC-04-75; failed: TC-04-89 | D-16 |
| US-P1-02-AC1 | Criterion | Not verified | contract certification of createListing, getListing, listCategories, updateListing; journey result of TC-04-49 on test (only a dry run exists); journey result of TC-04-54 on test (only a dry run exists); journey result of TC-04-72 on test (only a dry run exists); journey result of TC-04-84 on test (only a dry run exists); failed: TC-04-92 | D-16 |
| US-P1-03-AC1 | Criterion | Not verified | contract violations for createListingPhoto; failed: TC-04-81 | D-16 |
| US-P1-04-AC1 | Criterion | Not verified | contract certification of listListings, publishListing, unpublishListing; failed: TC-04-56; failed: TC-04-57; failed: TC-04-78; probe result of TC-04-198 on production (only a dry run exists); failed: TC-04-199 | D-16 |
| US-P1-05-AC1 | Criterion | Not verified | contract violations for updateStock; failed: TC-04-58; failed: TC-04-102 | D-16 |
| US-P1-06-AC1 | Criterion | Not verified | contract certification of getSellerOrder, listNotifications, listSellerOrders; failed: TC-04-61 | D-16 |
| US-P1-07-AC1 | Criterion | Not verified | contract violations for createShipment; failed: TC-04-62; failed: TC-04-63 | D-16 |
| US-P1-08-AC1 | Criterion | Not verified | contract certification of createRequestDecision, getRequest, listRequests; failed: TC-04-51; failed: TC-04-66 | D-16 |
| US-P1-09-AC1 | Criterion | Not verified | contract certification of getPayoutStatement, listPayoutStatements; failed: TC-04-69; journey result of TC-04-111 on test (only a dry run exists) | D-16 |
| US-P1-10-AC1 | Criterion | Not verified | no case or evidence applies | D-17 |
| US-P1-11-AC1 | Criterion | Partially verified | contract certification of getFeePreview, getListing, listCommissions; journey result of TC-04-83 on test (only a dry run exists) | D-03 |
| US-P1-12-AC1 | Criterion | Not verified | no case or evidence applies | D-17 |
| US-P2-01-AC1 | Criterion | Not verified | contract certification of listCategories, listProducts; failed: TC-03-38; failed: TC-03-39; journey result of TC-03-65 on test (only a dry run exists); journey result of TC-03-67 on test (only a dry run exists); journey result of TC-03-70 on test (only a dry run exists); failed: TC-03-169 | D-16 |
| US-P2-02-AC1 | Criterion | Not verified | contract certification of listProducts; failed: TC-03-42; failed: TC-03-43; failed: TC-03-170 | D-16 |
| US-P2-03-AC1 | Criterion | Not verified | contract certification of listProducts; failed: TC-03-44 | D-16 |
| US-P2-04-AC1 | Criterion | Not verified | contract certification of getProduct; failed: TC-03-47; failed: TC-03-171 | D-16 |
| US-P2-05-AC1 | Criterion | Not verified | contract certification of getProduct, getReputation; failed: TC-03-48 | D-16 |
| US-P2-06-AC1 | Criterion | Not verified | contract certification of createCart, createCartItem, deleteCartItem, getCart, updateCartItem; failed: TC-03-50 | D-16 |
| US-P2-07-AC1 | Criterion | Not verified | contract certification of confirmEmailVerification, createAccount, deleteAccount, getAccount, getCart; failed: TC-03-53; failed: TC-03-82 | D-16 |
| US-P2-08-AC1 | Criterion | Not verified | contract violations for confirmPayment; failed: TC-03-55; failed: TC-03-56; failed: TC-03-68; failed: TC-03-90; failed: TC-03-172 | D-16 |
| US-P2-09-AC1 | Criterion | Not verified | contract certification of getOrder, listOrders; failed: TC-03-58; failed: TC-03-92 | D-16 |
| US-P2-10-AC1 | Criterion | Not verified | contract certification of createRequest, getRequest, listRequests; failed: TC-03-61; failed: TC-03-66 | D-16 |
| US-P2-11-AC1 | Criterion | Not verified | contract certification of createRating; failed: TC-03-63 | D-16 |
| US-P2-12-AC1 | Criterion | Not verified | no case or evidence applies | D-17 |
| US-P3-01-AC1 | Criterion | Not verified | contract violations for createCommission; journey result of TC-02-35 on test (only a dry run exists); journey result of TC-02-40 on test (only a dry run exists); journey result of TC-02-45 on test (only a dry run exists); journey result of TC-02-61 on test (only a dry run exists) | D-07 |
| US-P3-02-AC1 | Criterion | Not verified | contract violations for createSellerApplicationDecision; failed: TC-02-38; failed: TC-02-48; failed: TC-02-49 | D-16 |
| US-P3-03-AC1 | Criterion | Not verified | contract violations for createListingRemoval; failed: TC-02-42; failed: TC-02-52; probe result of TC-02-158 on staging (only a dry run exists) | D-16 |
| US-P3-04-AC1 | Criterion | Not verified | contract violations for createDisputeDecision; failed: TC-02-36; failed: TC-02-37; failed: TC-02-55 | D-16 |
| US-P3-05-AC1 | Criterion | Partially verified | contract certification of getTradeFigures; journey result of TC-02-58 on test (only a dry run exists); probe result of TC-02-157 on production (only a dry run exists) | D-12 |
| US-P4-01-AC1 | Criterion | Partially verified | journey result of TC-01-02 on test (only a dry run exists); probe result of TC-01-67 on production (only a dry run exists) | D-12 |
| US-P4-02-AC1 | Criterion | Not verified | no case or evidence applies | D-17 |

## Contract
| Operation | Service | Status | Missing |
|---|---|---|---|
| createAccount | account-and-seller-service | Not certified | the UI replay failed |
| confirmEmailVerification | account-and-seller-service | Partly certified | exchanges recorded on test |
| getAccount | account-and-seller-service | Partly certified | exchanges recorded on test |
| deleteAccount | account-and-seller-service | Partly certified | exchanges recorded on test |
| createSellerApplication | account-and-seller-service | Not certified | 1 violation(s) of the contract |
| listSellerApplications | account-and-seller-service | Partly certified | exchanges recorded on test |
| getSellerApplication | account-and-seller-service | Partly certified | exchanges recorded on test |
| createSellerApplicationDecision | account-and-seller-service | Not certified | 3 violation(s) of the contract |
| listAuditEntries | audit-and-insight-service | Partly certified | exchanges recorded on test |
| getTradeFigures | audit-and-insight-service | Partly certified | exchanges recorded on test |
| listCategories | catalogue-service | Partly certified | exchanges recorded on test |
| createCategory | catalogue-service | Partly certified | exchanges recorded on test |
| createListing | catalogue-service | Partly certified | exchanges recorded on test |
| listListings | catalogue-service | Partly certified | exchanges recorded on test |
| getListing | catalogue-service | Partly certified | exchanges recorded on test |
| updateListing | catalogue-service | Partly certified | exchanges recorded on test |
| createListingPhoto | catalogue-service | Not certified | 2 violation(s) of the contract |
| publishListing | catalogue-service | Partly certified | exchanges recorded on test |
| unpublishListing | catalogue-service | Partly certified | exchanges recorded on test |
| createListingRemoval | catalogue-service | Not certified | 3 violation(s) of the contract |
| listProducts | discovery-service | Partly certified | exchanges recorded on test |
| getProduct | discovery-service | Partly certified | exchanges recorded on test |
| getStock | inventory-service | Partly certified | exchanges recorded on test |
| updateStock | inventory-service | Not certified | 1 violation(s) of the contract |
| listNotifications | notification-service | Partly certified | exchanges recorded on test |
| createCart | ordering-service | Partly certified | exchanges recorded on test |
| getCart | ordering-service | Partly certified | exchanges recorded on test |
| createCartItem | ordering-service | Partly certified | exchanges recorded on test |
| updateCartItem | ordering-service | Partly certified | exchanges recorded on test |
| deleteCartItem | ordering-service | Partly certified | exchanges recorded on test |
| createOrder | ordering-service | Partly certified | exchanges recorded on test |
| listOrders | ordering-service | Partly certified | exchanges recorded on test |
| getOrder | ordering-service | Partly certified | exchanges recorded on test |
| listSellerOrders | ordering-service | Partly certified | exchanges recorded on test |
| getSellerOrder | ordering-service | Partly certified | exchanges recorded on test |
| createShipment | ordering-service | Not certified | 1 violation(s) of the contract |
| getPayment | payment-service | Partly certified | exchanges recorded on test |
| confirmPayment | payment-service | Not certified | 1 violation(s) of the contract |
| getReputation | reputation-service | Partly certified | exchanges recorded on test |
| createRating | reputation-service | Partly certified | exchanges recorded on test |
| createRequest | returns-and-disputes-service | Partly certified | exchanges recorded on test |
| listRequests | returns-and-disputes-service | Partly certified | exchanges recorded on test |
| getRequest | returns-and-disputes-service | Partly certified | exchanges recorded on test |
| createRequestDecision | returns-and-disputes-service | Partly certified | exchanges recorded on test |
| listDisputes | returns-and-disputes-service | Partly certified | exchanges recorded on test |
| getDispute | returns-and-disputes-service | Partly certified | exchanges recorded on test |
| createDisputeDecision | returns-and-disputes-service | Not certified | 1 violation(s) of the contract |
| getFeePreview | settlement-service | Partly certified | exchanges recorded on test |
| listCommissions | settlement-service | Partly certified | exchanges recorded on test |
| createCommission | settlement-service | Not certified | 1 violation(s) of the contract |
| listPayoutStatements | settlement-service | Partly certified | exchanges recorded on test |
| getPayoutStatement | settlement-service | Partly certified | exchanges recorded on test |

## Coverage
| Service | Lines | Branches | Status |
|---|---|---|---|
| account-and-seller-service | 100.00% (1048 of 1048) | 100.00% (517 of 517) | Pass |
| audit-and-insight-service | 100.00% (904 of 904) | 100.00% (459 of 459) | Pass |
| catalogue-service | 100.00% (1041 of 1041) | 100.00% (508 of 508) | Pass |
| discovery-service | 100.00% (882 of 882) | 100.00% (483 of 483) | Pass |
| inventory-service | 100.00% (871 of 871) | 100.00% (474 of 474) | Pass |
| notification-service | 100.00% (921 of 921) | 100.00% (458 of 458) | Pass |
| ordering-service | 100.00% (1189 of 1189) | 100.00% (609 of 609) | Pass |
| payment-service | 100.00% (956 of 956) | 100.00% (505 of 505) | Pass |
| reputation-service | 100.00% (839 of 839) | 100.00% (448 of 448) | Pass |
| returns-and-disputes-service | 100.00% (999 of 999) | 100.00% (524 of 524) | Pass |
| settlement-service | 100.00% (899 of 899) | 100.00% (439 of 439) | Pass |
| console-web | 100.00% (480 of 480) | 100.00% (219 of 219) | Pass |
| storefront-web | 100.00% (337 of 337) | 100.00% (183 of 183) | Pass |

## Environments
| Environment | Status | Real evidence |
|---|---|---|
| test | Not run: the test environment is not deployed (deployment record: Not deployed, gap G-02); defect D-03 | none |
| stage | Not run: the stage environment is not deployed (DevOps responsibility); defect D-11 | none |
| prod | Not run: the prod environment is not deployed (DevOps responsibility); defect D-12 | none |

## Open defects
| ID | Severity | Owner | Status | Finding |
|---|---|---|---|---|
| D-01 | High | Developer | Open | No CORS between the two frontends and the API: neither the API infrastructure (no cors_configuration) nor the handlers (no Access-Control-Allow-Origin) allow the web origin, so a browser would block every call from the deployed UI (Developer gap G-28) |
| D-03 | High | Developer | Open | The test environment is not deployed (Developer gaps G-02, G-01), so no contract exchange was recorded on Test: the 5 operations without violations stay Partly certified, and no operation can be Certified |
| D-06 | Medium | API Architect | Open | Internal service-to-service routes (/internal/v1/audit-entries, /internal/v1/payments and similar) are exchanged in the integration tests but are in no OpenAPI document, so their contract cannot be certified (Developer gap G-14) |
| D-07 | Low | QA Engineer | Open | The Developer's negative integration cases send requests that deliberately violate the request schema (reason shorter than 10 characters or missing, terms not accepted, PDF or oversized photo, stock below zero, empty tracking reference, missing payment signature header) so the recording proxy flags 9 operations (createSellerApplication, createSellerApplicationDecision, createListingRemoval, createListingPhoto, updateStock, createShipment, confirmPayment, createDisputeDecision, createCommission) and they stay Not certified |
| D-08 | Medium | Developer | Open | The sign-in screen of the storefront sends a registration as soon as the person switches to the registration form: the "Create an account" button is a submit button, so its click also submits the empty form and POST /v1/accounts goes out with an empty email, password and name (the API refuses it and the screen shows an error before the person typed anything) |
| D-09 | Medium | Developer | Open | Reason dialogs of the console do not take focus when they open, so the keyboard cannot reach them and Escape does not close them (the dialog listens for Escape on its own element while the focus stays on the button that opened it): a keyboard-only operator cannot cancel the dialog |
| D-10 | Medium | Developer | Open | Console screens overflow horizontally: /removals by 284 px at 360 px and 96 px at 768 px, /listings by 254 px and 66 px, /categories by 13 px at 360 px (wide data tables), against NFR-13 (no horizontal scrolling from 360 px to 1920 px) |
| D-11 | High | DevOps | Open | The stage environment is not deployed (DevOps responsibility; nothing is deployed anywhere), so no end-to-end journey and no probe has run on stage |
| D-12 | High | DevOps | Open | The prod environment is not deployed (DevOps responsibility), so no production probe has run; the first production run needs the user's approval |
| D-13 | High | DevOps | Open | The alarm drill was not run: stage is not deployed, so the alerts of infra/synthetic-monitoring have never fired and no notification has arrived |
| D-14 | Medium | QA Engineer | Open | Terraform is not installed on the build machine, so infra/synthetic-monitoring was checked statically only (no terraform fmt, validate or plan) and was never applied |
| D-15 | High | DevOps | Open | Nothing starts the stage and prod suites yet: qa-synthetic.yml and the stage run of qa-e2e.yml run only when DevOps calls them after its deployments, and none of the 15 QA workflows has ever run (no repository settings, no cloud project, no credentials) |
| D-16 | Medium | Developer | Open | In the dry run against the local stand-ins 48 of the 66 journey tests fail. 34 fail while they set up their data: the 11 stand-ins share no event bus and no data (a published listing never reaches inventory and search, a payment never reaches the order) and the synthetic applicants have no accounts. Two are UI findings (D-09, D-10). The other 12 need what the stand-ins do not offer: a confirmation code and a sign-in service, a catalogue of 50000 listings, notifications to measure, HTTPS, the two drill reports, a payout statement, a category with an extra field (gap G-15), a real photo upload link |
| D-17 | Medium | QA Architect | Open | Four acceptance criteria of the Product Manager's stories have no QA case and no evidence at any level (the rows of kind Criterion that say "no case or evidence applies" in docs/qe/requirements-validation.md), so nothing can verify them |
| D-18 | High | Developer | Open | Roll-up: requirements that the Developer reports as Partially met (106) or Not met (17) stay at most Partially verified, whatever the QA evidence, until the Developer's gaps G-01 to G-28 are closed (nothing is deployed, no integration run on Test, no performance run, design gaps such as G-14 to G-21 and G-28) |

## Notes
Reading hint: the verdict is Not certified and follows the rule; it is not softened here. The only green gate is unit coverage: 100 percent line and branch on 13 code services, run locally (Local run rows, 546 passed, 1 failed in the replay file e2e-replay-local.json: 48 of 49 passed). Every journey, probe, contract and integration result is a Dry run against local stand-ins (369 passed, 55 failed), not evidence from Test, stage or prod; the stand-ins have no shared event bus and no sign-in service. There is no environment evidence at all: Test, stage and prod are Not run and nothing is deployed (D-03, D-11, D-12). Contract: Certified 0, Partly certified 42, Not certified 10 of 52 operations. Requirements: Verified 0, Partially verified 46, Not verified 108 of 154. The alarm drill, the restore drill, the 500-user load ramp and the 50000-listing search run (NFR-2) were not run. The defects D-02, D-04 and D-05 are closed on the stand-ins only and need reconfirming on Test. The statuses are the QA Engineer's, recomputed here from the same evidence; this is not a release recommendation.
