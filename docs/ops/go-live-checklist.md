# Go-live checklist: from dev to real users on nikhilsupekar-ai.com

Written 2026-11-28. Status of the dev environment (project `aidlc-marketplace`): all 11 services, the gateway, the storefront and the console are deployed and work for browsing, sign-up, cart and the checkout form; paying, orders, shipping, returns and payouts are not testable yet. Owner: **You** = the business owner, **Me** = Claude working in this project, **Both** = needs the owner's account or decision plus work in the project. Legal and tax items need a professional (a chartered accountant and a lawyer); nothing here is legal advice.

Tick a box when it is done. The order is roughly the order of the long waits: start the **You** items in parts 1 and 2 first.

## 1. Business and money (long lead time)

- [ ] **You** Razorpay: create the account, work in Test mode first, generate the Test Key Id and Key Secret, ask whether Route (marketplace payouts) must be activated. (D5 decided: Razorpay with Route.)
- [ ] **You** Razorpay live: business verification (KYC), live mode and Route activation. Takes days to weeks.
- [x] **Both** Switch the marketplace currency from EUR to INR (D4) in the services, the frontends and the sample data. Done 2026-11-28 in dev (Terraform defaults of all environments, frontend fallback and rupee formatting, sample prices); stage and prod take it from the same defaults.
- [ ] **Both** Build the Razorpay adapter, the webhook translation and refunds; then seller onboarding to Route linked accounts (each seller verified, each payment split after the commission). See `docs/ops/payment-provider-comparison.md`.
- [ ] **You** Confirm with a chartered accountant how your marketplace is treated for GST (including tax collected at source by e-commerce operators) and invoicing, and what the sellers must provide.
- [ ] **You** Confirm with a lawyer: the seller agreement and buyer terms, the privacy policy (India's Digital Personal Data Protection Act, 2023 applies to personal data), the refund and return policy, grievance officer details and the other duties of marketplace operators under the Consumer Protection (E-Commerce) Rules, 2020. I can draft the texts for them to review.
- [ ] **You** Decide how sellers are admitted (who approves applications, what documents) and who the operators are.

## 2. Cloud account and domain

- [ ] **You** Upgrade the Google Cloud account from the free trial (it ends around early January 2027) so nothing stops. Keep the budget alert (₹1,000 a month today; raise it for production).
- [ ] **Both** Decide the project layout: separate **stage** and **production** projects (recommended) instead of everything in `aidlc-marketplace`; create them and link billing.
- [ ] **Both** Create what the Terraform expects in each new project (state bucket, Artifact Registry, enabled APIs): see `infra/README.md`, prerequisites.
- [ ] **Me** Create the production DNS records on Cloud DNS for `shop.nikhilsupekar-ai.com` and `console.nikhilsupekar-ai.com` (names to be confirmed by you) and let Google issue the certificates.
- [ ] **Me** Switch the load balancer on for the storefront and console in stage and prod (`use_load_balancer = true`): about ₹1,500 a month per forwarding rule, three per app.
- [ ] **Me** Put the real addresses into `cors_allowed_origins`, the gateway address and the sign-in address of the console.
- [ ] **You** Request quota increases if the new projects need them (a free trial and a new project have low limits).

## 3. Make it safe

- [ ] **Me** Remove everything that is dev only: the mail-to-log setting (`dev_mail_to_log`, it writes verification codes to the log), the placeholder payment secrets, the test accounts and sample products, and `infra/tools/grant-operator-dev.mjs`.
- [ ] **Both** A safe way to create the first operator (today only the dev script does it); decide who may hold the operator role.
- [ ] **Both** A real email service for verification and order emails (Identity Platform's own mails do not cover the marketplace's messages): choose a provider and set `EMAIL_GATEWAY_URL`.
- [ ] **Me** Production protections: Firestore delete protection and point-in-time recovery, Cloud Run settings, who can reach what (no public access except the gateway and the two sites).
- [ ] **Both** Decide the open items: Firestore as the database (OD-1), the public product photo bucket (SC-9 deviation), D1 to D13 of the product decisions.
- [ ] **Me** Fix the open defects and gaps (D-xx and G-xx of the QA and Developer registers) that matter for launch; rerun the API contract certification, which has never run against a real environment.
- [ ] **Me** Identity Platform: wire the sign-in check (blocking function) or keep the server-side claims, and review the MFA setting (SMS MFA may need a paid plan).

## 4. Repeatable and safe deployments

- [ ] **You** Put the code in a GitHub repository (the folder is not a git repository today).
- [ ] **Both** GitHub environments (dev, test, perf, stage, prod) with required reviewers for prod, workload identity federation for GitHub Actions, and the repository variables the 18 pipelines expect (`docs/ops/environment-config.md`).
- [ ] **Me** Add the first-run step the pipelines lack: create the service accounts before the services (finding 3 of `docs/ops/first-deployment-findings.md`).
- [ ] **You** Name the production approver (GitHub user or team).

## 5. Prove it works before launch

- [ ] **Me** Deploy everything to stage and run the full browser journeys, the contract checks and the production-style monitoring probes against it.
- [ ] **Both** A payment test with fake cards in Razorpay Test mode, including a refund and a failed payment; then one small real payment in live mode before opening.
- [ ] **Me** Performance test: search under one second on 50,000 listings (NFR-2, unproven).
- [ ] **Both** The SRE drills: the alarm drill, rollback and the game-day experiments (0 of 3 drills done; production readiness review stands at 10 of 14 gates).
- [ ] **Me** Keep one instance warm on the busiest services (cold starts of 5 to 15 seconds today; costs a few dollars per service per month: confirm the figure in the pricing calculator before switching on).

## 6. Run it

- [ ] **You** Real recipients for the alarms (email or chat) and who is on call; the 179 alarms exist but the recipient list is empty.
- [ ] **Me** Rerun the role validators so the documents match what is deployed (several still say nothing is deployed).
- [ ] **You** The final go-live decision, taken after the production readiness review says Ready.
- [ ] **Both** After launch: watch the alarms, the budget and the first real orders closely for the first days.
