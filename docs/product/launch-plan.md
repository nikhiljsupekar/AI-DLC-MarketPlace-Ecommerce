# Launch Plan: E-commerce Marketplace

Discovery lineage: step 12 of 14 | Upstream: mvp-scope.md, roadmap.md, success-measures.md, decision-log.md | Date: 2026-10-08

All dates follow the roadmap's Now items (last target 2027-05-31) and the ASSUMPTION of 32 person-months of capacity (decision D12, Proposed). They are targets, not commitments, until the product owner accepts D12 and names the team.

## Tier
Tier: 1 new product with a new audience on both sides (sellers and customers), real payments and personal data, and no earlier users to fall back on

## Audiences and channels
| ID | Audience | Channel | Message | Owner |
|---|---|---|---|---|
| AU-1 | Invited pilot sellers (target 20 from the chosen niche, see D1) | Personal email and a seller onboarding call | List your first products in one session and sell to a new audience for one clear commission | Product owner |
| AU-2 | Invited pilot customers (waitlist from the demand test AS-2) | Email to the waitlist | Browse products from approved sellers and order in one visit | Product Manager |
| AU-3 | Marketplace operator and anyone who handles disputes | Internal briefing and a written procedure | How to approve sellers, remove listings and settle disputes | Marketplace operator |
| AU-4 | Payment provider and legal adviser | Direct contact | Confirm account approval, terms and compliance before real payments | Product owner |
| AU-5 | Delivery team (designer, architect, developers, testers) | Handover documents and a kickoff meeting | What the minimum product contains and what is out of scope | Product Manager |

## Readiness checklist
| ID | Item | Owner | Due | Status |
|---|---|---|---|---|
| RDY-1 | Collect baselines for MS-1 to MS-8 (event log running with all measures) | Product Manager | 2027-05-14 | open |
| RDY-2 | Seller pilot and waitlist demand test finished and the result recorded for AS-1 and AS-2 | Product owner | 2026-12-15 | open |
| RDY-3 | Legal review of terms, return policy and data protection finished (D6, D7) | Product owner | 2027-02-26 | open |
| RDY-4 | Payment provider account approved and refund flow tested (D5) | Product owner | 2027-04-16 | open |
| RDY-5 | Rollback procedure tested in the stage environment, including a restore drill (NFR-11) | Engineering lead | 2027-05-07 | open |
| RDY-6 | Help pages for sellers and customers and the operator procedure written | Product Manager | 2027-05-14 | open |
| RDY-7 | Alerting on order failures running and the alarm drill done (NFR-15) | Engineering lead | 2027-05-21 | open |
| RDY-8 | Load, security and accessibility checks passed against NFR-1 to NFR-9 | QA lead | 2027-05-24 | open |
| RDY-9 | Pilot sellers approved and their first listings published | Marketplace operator | 2027-05-28 | open |

## Rollout and rollback
Rollout method: phased, starting with a closed pilot of about 20 invited sellers and invited customers because payments and orders cannot be reversed easily and a failure should reach few people before the opening is widened.
Rollback trigger: more than 2% of order attempts fail for 10 minutes, or one confirmed case of a card number or password stored in readable form, or any order accepted beyond available stock; on a trigger the opening stops, new orders are paused and open orders are completed or refunded by hand.

## Post-launch review
Post-launch review: 2027-07-15
Measures reviewed: MS-1, MS-2, MS-3, MS-4, MS-5, MS-6, MS-7, MS-8
