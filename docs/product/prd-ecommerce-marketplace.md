# Product Requirements Document: E-commerce Marketplace

Discovery lineage: step 13 of 14 | Upstream: all earlier product artifacts | Date: 2026-10-08 | Version: 0.1

Status: draft for the UI/UX Designer. Every decision is Proposed and no assumption has been tested with real sellers or customers. Measured clarity and open gaps are in section 11 and `clarity-report.md`.

## 1. Problem
Independent sellers who have goods to sell lack an affordable, ready audience, and customers must search many separate shops to find, compare and buy. The only supplied evidence is one sentence from the requester (EV-1, strength weak); every other claim in the opportunity map is an ASSUMPTION (EV-2 to EV-5). The agent could not interview users (gap PG1).

## 2. Product
A two-sided marketplace in which approved sellers list products and customers browse, search and order them in one visit, with an operator who approves sellers and keeps trade safe. Strategy: diagnosis, the crux is reaching the first sellers and buyers without a niche advantage over established marketplaces; guiding policy, start narrow and complete one trade loop (operator-collected payment, seller ships, sellers added by approval) before widening; coherent actions, a guided listing flow, fast browse and search, one-pass checkout with visible order status, seller approval and moderation, and holding growth features until repeat orders are measured.

## 3. Goals and non-goals
Goals: sellers get a product in front of customers within one working session; customers go from first visit to a placed order in one visit; both sides return. Success measures MS-1 to MS-8, with the outcome measure MS-1 (completed orders per month and share of customers with a second order within 60 days; target 1000 orders per month and 25% repeat within 60 days by month 6 after the pilot starts; no baseline yet). Non-goals: selling the operator's own stock, operator-run delivery, native mobile software, advertising and loyalty programmes, and many countries or currencies in the first release.

## 4. Personas
| ID | Persona | When | Journey file |
|---|---|---|---|
| P1 | Seller | Today | `journeys/p01-seller.md` |
| P2 | Customer | Today | `journeys/p02-customer.md` |
| P3 | Marketplace operator | Today | `journeys/p03-marketplace-operator.md` |
| P4 | Support agent | Future (about 100 disputes a month) | `journeys/p04-support-agent.md` |

## 5. Functional requirements
Each story is in exactly one row. A row names the requirements of `requirements.md` that it groups (54 requirements in all, FR-1 to FR-54). Rows FR-55 and later are placeholders for deferred stories that have no written requirement yet. Phase 1 is Now, 2 is Next, 3 is Later on the roadmap.
| ID | Requirement | Stories | Priority | Phase |
|---|---|---|---|---|
| FR-1 | FR-1 to FR-2 in requirements.md: Register as a seller | US-P1-01 | Must | 1 |
| FR-3 | FR-3 to FR-4 in requirements.md: Create a product listing | US-P1-02 | Must | 1 |
| FR-5 | FR-5 to FR-6 in requirements.md: Add product photos | US-P1-03 | Must | 1 |
| FR-7 | FR-7 to FR-9 in requirements.md: Publish or unpublish a listing | US-P1-04 | Must | 1 |
| FR-10 | FR-10 to FR-11 in requirements.md: Update price and stock | US-P1-05 | Must | 1 |
| FR-12 | FR-12 to FR-13 in requirements.md: See new orders | US-P1-06 | Must | 1 |
| FR-14 | FR-14 to FR-15 in requirements.md: Mark an order shipped | US-P1-07 | Must | 1 |
| FR-16 | FR-16 to FR-17 in requirements.md: Respond to a cancellation or return request | US-P1-08 | Should | 2 |
| FR-18 | FR-18 in requirements.md: View payout statement | US-P1-09 | Should | 2 |
| FR-19 | FR-19 in requirements.md: See fees before publishing | US-P1-11 | Should | 2 |
| FR-20 | FR-20 in requirements.md: Browse by category | US-P2-01 | Must | 1 |
| FR-21 | FR-21 to FR-22 in requirements.md: Search by keyword | US-P2-02 | Must | 1 |
| FR-23 | FR-23 to FR-24 in requirements.md: Filter and sort results | US-P2-03 | Should | 2 |
| FR-25 | FR-25 in requirements.md: View a product page | US-P2-04 | Must | 1 |
| FR-26 | FR-26 in requirements.md: See seller reputation | US-P2-05 | Should | 2 |
| FR-27 | FR-27 to FR-29 in requirements.md: Add to cart | US-P2-06 | Must | 1 |
| FR-30 | FR-30 to FR-32 in requirements.md: Create an account and sign in | US-P2-07 | Must | 1 |
| FR-33 | FR-33 to FR-36 in requirements.md: Check out and pay | US-P2-08 | Must | 1 |
| FR-37 | FR-37 to FR-38 in requirements.md: Track an order | US-P2-09 | Must | 1 |
| FR-39 | FR-39 to FR-40 in requirements.md: Request a cancellation or return | US-P2-10 | Should | 2 |
| FR-41 | FR-41 to FR-42 in requirements.md: Rate a purchase | US-P2-11 | Should | 2 |
| FR-43 | FR-43 to FR-45 in requirements.md: Set categories and commission | US-P3-01 | Must | 1 |
| FR-46 | FR-46 to FR-48 in requirements.md: Approve or reject a seller application | US-P3-02 | Must | 1 |
| FR-49 | FR-49 to FR-51 in requirements.md: Remove a rule-breaking listing | US-P3-03 | Must | 1 |
| FR-52 | FR-52 to FR-53 in requirements.md: Settle a dispute | US-P3-04 | Should | 2 |
| FR-54 | FR-54 in requirements.md: View trade dashboard | US-P3-05 | Should | 2 |
| FR-55 | Deferred, no requirement written in this release (MoSCoW Could): Upload listings in bulk | US-P1-10 | Could | 3 |
| FR-56 | Deferred, no requirement written in this release (MoSCoW Could): See listing performance | US-P1-12 | Could | 3 |
| FR-57 | Deferred, no requirement written in this release (MoSCoW Could): Save products to a wishlist | US-P2-12 | Could | 3 |
| FR-58 | Deferred, no requirement written in this release (MoSCoW Could): View the case queue | US-P4-01 | Could | 3 |
| FR-59 | Deferred, no requirement written in this release (MoSCoW Could): Resolve or escalate a case | US-P4-02 | Could | 3 |

## 6. Non-functional requirements
| ID | Quality attribute | Target | How verified | Driver |
|---|---|---|---|---|
| NFR-1 | Performance | within 2 seconds for 95% of requests at 500 concurrent users | Load test in the stage environment | US-P2-01, US-P2-02, US-P2-04 |
| NFR-2 | Performance | within 1 second for 95% of searches on a catalogue of 50000 listings | Load test in the stage environment | US-P2-02 |
| NFR-3 | Performance | within 5 seconds for 95% of orders | Load test in the stage environment | US-P2-08 |
| NFR-4 | Availability | 99.5% per calendar month | Uptime monitoring over 30 days | US-P2-01, US-P2-08 |
| NFR-5 | Accessibility | 0 failures in contrast, keyboard and target-size checks | Automated accessibility scan and design quality report | US-P1-02, US-P2-08, US-P3-02 |
| NFR-6 | Security | TLS 1.2 or higher on 100% of connections | Security scan of the stage environment | US-P1-01, US-P2-07, US-P2-08 |
| NFR-7 | Security | 0 passwords stored in readable form | Code review and data inspection | US-P2-07 |
| NFR-8 | Security | 0 card numbers stored or logged | Data inspection and log scan | US-P2-08 |
| NFR-9 | Security | 0 successful access attempts in the authorisation test set of 30 cases | Automated authorisation tests | US-P1-02, US-P3-02, US-P3-03 |
| NFR-10 | Data integrity | 0 oversold orders in a test of 100 simultaneous orders for the last unit | Concurrency test | US-P2-08, US-P1-05 |
| NFR-11 | Reliability | recovery point of 24 hours and recovery time of 4 hours | Restore drill in the stage environment | US-P2-08, US-P1-06 |
| NFR-12 | Privacy | within 30 days of the request | Deletion test and audit record | US-P2-07 |
| NFR-13 | Portability | 8 browser versions with 0 blocking defects | Cross-browser end-to-end test run | US-P2-01, US-P2-08, US-P1-02 |
| NFR-14 | Portability | widths from 360 px to 1920 px | Responsive test at 3 widths | US-P2-01, US-P2-04, US-P1-02 |
| NFR-15 | Operability | within 5 minutes when more than 2% of order attempts fail | Alarm drill in the stage environment | US-P2-08 |
| NFR-16 | Auditability | 12 months | Retention configuration check | US-P3-02, US-P3-03, US-P3-04 |
| NFR-17 | Notification | within 5 minutes for 95% of notifications | Test of 100 notifications in the stage environment | US-P1-06, US-P1-07, US-P3-02 |
| NFR-18 | Capacity | up to 5 MB per image and 8 images per listing | Upload test with boundary files | US-P1-03 |

## 7. Scope and phasing
MVP scope: 31 stories scored with RICE and bucketed with MoSCoW against an assumed capacity of 32 person-months (decision D12, Proposed). Effort split: Must 17, Should 8.5, Could 4, Won't 1; Must effort is 57.6% of delivered effort (limit 60%) and 53% of capacity. The five Won't and Could stories without requirements are US-P1-10, US-P1-12, US-P2-12, US-P4-01 and US-P4-02. Roadmap: Now holds the seller and demand test (RM-1, target 2026-12-15) and the core trade loop (RM-2 to RM-4, last target 2027-05-31); Next holds returns, ratings, filters, payouts, dashboard and disputes; Later holds bulk upload, listing statistics, support agents and wishlist. Launch plan: tier 1, phased rollout starting with a closed pilot of about 20 sellers, rollback when more than 2% of order attempts fail for 10 minutes or a card number or password is found stored in readable form or an order exceeds available stock, post-launch review on 2027-07-15. Dates are targets built on assumed capacity.

## 8. Decisions
All decisions are Proposed and none is settled. The working default behind this PRD is the recommended option.
| Decision | Choice | Status |
|---|---|---|
| D1 General or niche | A one niche of related categories in one country (note: the journeys were drafted for general browse and search, which still works in a niche) | Proposed |
| D2 How the operator earns | A commission per order | Proposed |
| D3 Payment and shipping | A operator collects payment, seller ships | Proposed |
| D4 Countries, currencies, languages | A one country, one currency, one language | Proposed |
| D5 Payment provider approach | A hosted checkout of one established provider | Proposed |
| D6 Tax, consumer and data-protection rules | A legal review before the pilot opens | Proposed |
| D7 Return and cancellation policy | A 14-day returns, buyer pays return shipping unless faulty | Proposed |
| D8 Guest checkout | A registration required | Proposed |
| D9 Volume to design for | A pilot scale of 500 concurrent users and 50000 listings | Proposed |
| D10 Brand and devices | A responsive web with a neutral design and a brand placeholder | Proposed |
| D11 Seller admission | A operator approves each seller first | Proposed |
| D12 Capacity | A 32 person-months | Proposed |
| D13 Accessibility target | A WCAG 2.2 Level AA | Proposed |

## 9. Competitive position
Evidence labels from `competitor-analysis.md`. Match: sellers see statistics of shop performance (CL-2, VERIFIED) and expect reliable delivery, which one competitor supports with optional operator-run fulfilment (CL-4, VERIFIED, out of scope here). Differentiate: one commission with a fee preview instead of several fee types (CL-1, CL-3, VERIFIED; our advantage is a hypothesis) and curated, approved sellers (CL-6 NOT STATED on the pages read; hypothesis DIF-1). eBay could not be read (CL-8, UNVERIFIED) and is excluded from conclusions.

## 10. Risks
- AS-1 and AS-2 (sellers will list, customers will choose a new marketplace; risk 25 each) are untested and need people; mitigated by roadmap item RM-1 before the full build.
- AS-3 (commission is viable, risk 20) and AS-4 (sellers ship on time, risk 16) are untested; mitigated by the pilot of about 20 sellers.
- Payment, tax and consumer-protection rules are unknown (U5, U6, U7); mitigated by decisions D5 to D7 and readiness items RDY-3 and RDY-4.
- Capacity and dates are assumptions (D12); mitigated by stating all dates as targets.
- More than half of the high-risk assumptions are untested, so the plan is fragile until the pilot results are in.

## 11. Clarity and gaps
Clarity 83.1% (strict 83.1%), 49 of 59 counted items clear, computed by `clarity.py` (see `clarity-report.md`). The counted unknowns U1 to U10 are all still Open because the decisions that answer them (D1 to D10) are Proposed, not accepted by their owner, so they are not counted as clear. Gaps remaining, each with owner and revisit trigger:
- G1: all 13 decisions are Proposed (owner: product owner; revisit before the design brief is accepted).
- G2: no real seller or customer research and the riskiest assumptions untested (owner: product owner; revisit at the start of RM-1).
- G3: no legal review of tax, consumer-protection and data-protection rules (owner: product owner with legal adviser; revisit before the pilot opens).
- G4: payment provider not chosen (owner: product owner and Architect; revisit after D4 is accepted).
- G5: brand identity and name do not exist (owner: product owner; revisit at the start of the design phase).
- G6: team, budget and dates not supplied (owner: product owner; revisit before any date is communicated).
- G7: five stories (US-P1-10, US-P1-12, US-P2-12, US-P4-01, US-P4-02) have no written requirement because they are Could or Won't (owner: Product Manager; revisit when RM-5 to RM-8 enter Now).
- G8: competitor refinement stopped after 3 iterations; eBay was not readable (owner: Product Manager; revisit when a competitor page can be read).

## 12. Assumptions
All eight assumptions of the register are Open: AS-1 (sellers will list), AS-2 (customers will choose a new marketplace), AS-3 (commission is viable), AS-4 (sellers can ship on time), AS-5 (a first product can be published in under 10 minutes), AS-6 (a customer can order in one visit), AS-7 (one operator can handle approvals), AS-8 (one web application serves mobile and desktop browsers).

## 13. UX inputs for the UI/UX Designer
- Surfaces today and later: today two web surfaces, a customer storefront and a console for sellers and the operator, in desktop and mobile browsers from 360 px to 1920 px wide (NFR-13, NFR-14); later possibly a console for support agents (P4); no native mobile application (non-goal, decision D10 Proposed).
- Accessibility target: WCAG 2.2 Level AA on every graphical surface (NFR-5, decision D13 Proposed).
- Brand identity: none defined (gap G5, decision D10); use a neutral default theme with a brand placeholder until the product owner supplies a name and identity.
- Themes: light theme required; whether to prepare a dark theme is not decided (question for the designer, gap).
- Languages: English only, one currency (decision D4 Proposed).

## 14. Handover to the UI/UX Designer
Contract items: the PRD (this document), the refined journeys in `journeys/`, the decision log, the clarity report, the MVP scope and the design handover pack. Questions for the designer: which surfaces need dedicated mobile layouts for checkout, how listing photos and the fee preview should be laid out for a first-time seller, whether a dark theme is worth preparing in the first release, how trust signals (seller rating, approval) should appear on product pages, and which operator screens can share the seller console components.

## 15. Sources
| # | Title / organisation | URL | Date accessed |
|---|---|---|---|
| 1 | Sell on Etsy / Etsy | https://www.etsy.com/sell | 2026-10-08 |
| 2 | Amazon selling plans and fees / Amazon | https://sell.amazon.com/pricing | 2026-10-08 |
| 3 | Shopify pricing / Shopify | https://www.shopify.com/pricing | 2026-10-08 |
| 4 | eBay seller fees (error 404, unverified) / eBay | https://www.ebay.com/sellercenter/fees | 2026-10-08 |
| 5 | Gherkin reference / Cucumber | https://cucumber.io/docs/gherkin/reference/ | 2026-10-08 |
