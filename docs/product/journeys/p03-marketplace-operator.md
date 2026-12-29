# Journey: P3 Marketplace operator

Discovery lineage: step 5 of 14 | Upstream: docs/product/personas.md, docs/product/opportunity-map.md | Date: 2026-10-08

Persona: P3 Marketplace operator - an administrator who keeps trade safe, approves sellers and settles problems.

## Iteration history
| Iteration | Change | Reason |
|---|---|---|
| 0 | Initial draft | Skill 05 |

## Journey J1: Keep the marketplace safe and healthy
Trigger: a seller applies, a listing is reported or the operator reviews trade. Outcome: only approved sellers trade, rule-breaking listings are removed and disputes are settled.

| Step | Persona action | System response | Stories |
|---|---|---|---|
| 1 | Set categories and commission | Rules applied to new listings and orders | US-P3-01 |
| 2 | Review seller applications | Seller approved or rejected and told | US-P3-02 |
| 3 | Remove a listing that breaks rules | Listing hidden and seller told | US-P3-03 |
| 4 | Settle a dispute | Refund or rejection recorded | US-P3-04 |
| 5 | Review trade figures | Dashboard of orders, sellers and disputes | US-P3-05 |

**US-P3-01 Set categories and commission** (Must) — As an operator, I want to define categories and the commission rate, so that listings are organised and the marketplace earns revenue.
- Given I am signed in as operator When I add a category or set a commission percentage Then new listings can use the category and new orders are charged the commission shown in the seller payout statement.
- Pain solved: OPP-7, unmanaged catalogue and no revenue rule.

**US-P3-02 Approve or reject a seller application** (Must) — As an operator, I want to review and decide seller applications, so that only trusted sellers list.
- Given a seller application is pending When I approve or reject it with a reason Then the seller is notified and only approved sellers can publish listings.
- Pain solved: OPP-7, bad actors listing goods.

**US-P3-03 Remove a rule-breaking listing** (Must) — As an operator, I want to hide a listing that breaks the rules, so that customers are protected.
- Given a listing has been reported or found in review When I remove it with a reason Then it disappears from browse and search, the seller is told why, and the action is logged.
- Pain solved: OPP-7, fraudulent or low-quality listings.

**US-P3-04 Settle a dispute** (Should) — As an operator, I want to review a disputed order and decide on a refund, so that both sides get a fair outcome.
- Given a customer and a seller disagree on an order When I review the order history and decide to refund or reject Then both are notified and the refund is made if decided.
- Pain solved: OPP-7, disputes left unsettled.

**US-P3-05 View trade dashboard** (Should) — As an operator, I want to see orders, sellers, listings and disputes over time, so that I can judge marketplace health.
- Given orders have been placed When I open the dashboard for a period Then I see counts of completed orders, active sellers, new listings, repeat customers and open disputes.
- Pain solved: OPP-7, no view of trade health.
