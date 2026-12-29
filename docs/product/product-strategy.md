# Product Strategy: E-commerce Marketplace

Discovery lineage: step 3 of 14 | Upstream: outcome-statement.md, opportunity-map.md | Date: 2026-10-08

## Diagnosis
A marketplace has two sides that each need the other: sellers list only where buyers are, and buyers visit only where there is enough choice. The idea names both sides but nothing about niche, geography, payment or fulfilment, and the market already holds large general marketplaces that a new entrant cannot out-spend on choice or price. Evidence is a single sentence; everything else is ASSUMPTION.
Crux: reach the first set of sellers and buyers who complete real orders, without a niche or an advantage that makes people choose a new marketplace over established ones.

## Guiding policy
Start narrow and complete one trade loop before widening. Serve one country, one currency and a small set of product categories, make listing a product and placing an order work end to end with payment collected by the operator and shipping done by the seller, and add sellers by approval so listing quality stays high. This rules out selling the operator's own stock, running delivery, supporting many countries or currencies, and any growth feature before repeat orders are seen.

## Coherent actions
| ID | Action | Follows from policy | Owner | Reinforces |
|---|---|---|---|---|
| ACT-1 | Make listing a product a short, guided task for an approved seller | Complete one trade loop; add sellers by approval | Product Manager | ACT-2 |
| ACT-2 | Make browse, search and filter by category the fastest route to a product page with a clear price and seller | Complete one trade loop; small set of categories | Product Manager | ACT-1, ACT-3 |
| ACT-3 | Make checkout one pass with operator-collected payment and visible order status for both sides | Payment collected by the operator; seller ships | Product Manager | ACT-2, ACT-4 |
| ACT-4 | Approve sellers and moderate listings before and after publication | Add sellers by approval so quality stays high | Marketplace operator | ACT-1, ACT-3 |
| ACT-5 | Hold wider categories, countries and growth features until repeat orders are measured | Widen only after the loop works | Product Manager | ACT-4 |

## Differentiators
| ID | Differentiator | Evidence or hypothesis | Source |
|---|---|---|---|
| DIF-1 | Curated, approved sellers give higher trust than open marketplaces | hypothesis | hypothesis |
| DIF-2 | A listing flow short enough for a seller to publish a first product in one session | hypothesis | hypothesis |
| DIF-3 | Both sellers and customers can be served from one place (two-sided trade) | evidence | supplied: requirements.md |

## What we will not do
- Sell the operator's own stock, because the policy completes the seller-to-customer loop first.
- Run delivery or warehousing, because sellers ship their own orders under the policy.
- Support many countries or currencies in the first release, because the policy starts narrow.
- Advertising, loyalty and recommendation features, because growth features wait for measured repeat orders.
