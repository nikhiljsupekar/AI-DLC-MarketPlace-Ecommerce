# Security Baseline: E-commerce Marketplace

Discovery lineage: step 3 of 9 | Upstream: architecture-choices.md, domain-model.md, PRD | Date: 2026-10-08

Cloud: GCP. Style: Serverless. Primary database: Firestore (derived, not yet confirmed by the user; open decision OD-1). Basis: CIS Controls Implementation Group 1 (essential cyber hygiene), the cloud's default controls and OWASP risk classes. Cost tiers are indicative from provider documentation, not quotes.

Data held (from the PRD and the domain model): account email addresses and salted password hashes, seller names, contact and payout details, delivery addresses, orders, ratings and operator audit entries. No card numbers are held: card entry happens on the payment provider's hosted page (D5, Proposed; NFR-8), so the system keeps only the provider's reference and outcome. The data is personal but not health or card data, so the baseline is adequate for the pilot; if D5 changes to own card handling the baseline is not enough and the work stops for a decision.

## Controls
| ID | Control | Layer | Risk class | CIS IG1 theme | Provider service | Cost tier | Verification | Applies to |
|---|---|---|---|---|---|---|---|---|
| SC-1 | Require multi-factor sign-in for every human administrator of the cloud project and grant each function its own least-privilege service account, never a primary role | Identity | access control | Access Control Management | Cloud IAM | free | IAM policy report lists no owner or editor role on any service account and multi-factor sign-in on every administrator | All personas |
| SC-2 | Authenticate customers, sellers and operators with a managed identity service: email verified before first sign-in, passwords held only as salted hashes by the service, operator accounts require a second factor (NFR-7) | Identity | authentication | Account Management | Identity Platform | low | Test registers an account and sign-in is refused until the email is verified; data inspection finds no readable password (NFR-7) | P1, P2, P3 |
| SC-3 | Check the role of the caller on every request to a seller or operator function, on the server, from signed claims (NFR-9) | Identity | access control | Access Control Management | Identity Platform | free | Automated authorisation test set of 30 cases shows 0 successful access attempts (NFR-9) | P1, P3 |
| SC-4 | Encrypt stored data at rest with the provider's default encryption | Data protection | cryptography | Data Protection | Firestore | free | Database configuration shows encryption at rest enabled; no setting disables it | All personas |
| SC-5 | Encrypt seller payout details and delivery addresses with a key we control, so a leak of stored data alone does not reveal them | Data protection | cryptography | Data Protection | Cloud Key Management Service | low | Stored payout field is unreadable without the key; key use appears in audit logs | P1, P2 |
| SC-6 | Accept only encrypted connections, TLS 1.2 or higher, on every public address (NFR-6) | Data protection | cryptography | Data Protection | Cloud Run | free | Security scan of the stage environment shows TLS 1.2 or higher on 100% of connections and plain connections refused | All personas |
| SC-7 | Keep card numbers out of storage and logs: card entry only on the payment provider's hosted page, log fields are allow-listed (NFR-8) | Data protection | design | Data Protection | Cloud Logging | low | Log scan and data inspection find 0 card numbers (NFR-8) | P2 |
| SC-8 | Delete a customer's personal data within 30 days of a verified request, on a schedule that checks for due requests (NFR-12) | Data protection | design | Data Protection | Cloud Scheduler | low | Deletion test removes the personal data of a test account and an audit record exists (NFR-12) | P2 |
| SC-9 | Expose only the storefront and the console through one public entry; internal functions accept calls only from named service accounts and data stores have no public access | Network | misconfiguration | Secure Configuration | API Gateway | low | Policy check finds no internal function open to all callers and no public data store endpoint | All personas |
| SC-10 | Limit request rates and set quotas per caller at the entry to blunt guessing of passwords and scraping of listings | Network | access control | Secure Configuration | API Gateway | low | Load test over the quota receives refusals while normal traffic passes | All personas |
| SC-11 | Keep the platform's audit history of changes to accounts and resources | Logging | logging and monitoring | Audit Log Management | Cloud Audit Logs | free | Logs viewer shows a recent Admin Activity event (written always and cannot be disabled) | All personas |
| SC-12 | Record every operator decision (approve, reject, remove, settle, change commission) with operator, subject, reason of at least 10 characters and time, and keep it for 12 months (NFR-16) | Logging | logging and monitoring | Audit Log Management | Cloud Logging | low | Retention configuration check shows 12 months or more; an action without a reason is refused in a test | P3 |
| SC-13 | Alert the on-call responder when more than 2% of order attempts fail within 5 minutes (NFR-15) | Logging | logging and monitoring | Audit Log Management | Cloud Monitoring | low | Alarm drill in the stage environment notifies the responder within 5 minutes | P2 |
| SC-14 | Keep scheduled backups and point-in-time recovery of the database, recovery point 24 hours and recovery time 4 hours (NFR-11) | Backup | integrity | Data Recovery | Firestore | low | Restore drill into a scratch database in the stage environment completes within 4 hours | All personas |
| SC-15 | Keep the payment provider's signing secret and other secrets out of code and configuration files | Secrets | misconfiguration | Secure Configuration | Secret Manager | low | Repository secret scan finds none; secrets are read at run time only by the named service account | All personas |
| SC-16 | Scan code, dependencies and container images for known vulnerabilities in every build and review the findings before release | Vulnerability management | vulnerable components | Continuous Vulnerability Management | Security Command Center | free | Scan report is attached to each release and has no open high finding | All personas |
| SC-17 | Validate every input at the entry and again in the function that uses it; build queries from parameters and escape output | Application | injection | Application Software Security | Cloud Run | free | Malformed and hostile input is rejected in the test suite | All personas |
| SC-18 | Accept a payment confirmation only when its signature is valid and treat repeated notifications as one, so payment is taken exactly once and cannot be forged | Application | integrity | Application Software Security | Secret Manager | low | A tampered notification is rejected and a replayed one creates no second payment in the test suite | P2 |
| SC-19 | Reserve stock inside one transaction so an order never exceeds the available stock (NFR-10) | Application | integrity | Application Software Security | Firestore | free | Concurrency test of 100 simultaneous orders for the last unit sells exactly one (NFR-10) | P1, P2 |

## Paid exceptions
| Control | Why a paid control is needed | Cheaper option considered |
|---|---|---|
| none | No control needs a paid tier in this baseline | not applicable |

## What this baseline does not cover
- It is not a security assessment: no penetration test and no threat modelling session were run (gap AG4).
- It does not map to a compliance regime. Hosted card entry (D5) is expected to keep payment-card rules light, but no mapping or assessment was made; the payment provider's own security is outside it. Tax, consumer-protection and data-protection law are not reviewed (D6, PRD gap G3).
- It does not cover physical security or the people and process side of security, such as staff screening, incident response roles and support procedures.
- A web application firewall (Cloud Armor) and a managed denial-of-service defence are not included because they carry a standing charge; rate limits at the entry (SC-10) are the cheaper option and the residual risk is accepted for the pilot.
- Data Access audit logs are off by default and chargeable, so reads of personal data are not logged beyond the operator audit trail (SC-12).
- Data residency and the region are not decided (assumed one region of the pilot country); email delivery for notifications has no chosen service, and its security is to be added when it is chosen.
- Cost tiers are indicative; real bills depend on usage and are not quotes (gap AG1). The database choice is not yet confirmed (OD-1), and SC-4, SC-14 and SC-19 rest on it.
