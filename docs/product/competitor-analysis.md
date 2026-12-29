# Competitor Analysis: E-commerce Marketplace

Discovery lineage: step 6 of 14 | Upstream: product-strategy.md, journeys | Date: 2026-10-08

Evidence labels: VERIFIED, NOT STATED, UNVERIFIED (see the skill reference).

Market scope is unknown (unknown U1), so the set is global, general marketplaces plus the do-it-yourself alternative. Pages were read on 2026-10-08 from the US/global English versions; some prices appeared in local currency. Differences claimed from NOT STATED are hypotheses until the products are tried.

## Competitor set
| Type | Competitor | Why included |
|---|---|---|
| Direct | Etsy (seller side) | Established general marketplace where sellers list and customers order |
| Direct | Amazon seller programme | Largest marketplace; sets buyer expectations for choice, fulfilment and fees |
| Direct | eBay | Established marketplace for individual and business sellers (page could not be read) |
| Adjacent | Shopify | Sellers can run their own storefront instead of joining a marketplace |
| Methodology | Selling through personal contacts and social media | What small sellers do today (no web source) |

## Evidence
| ID | Claim | Source | Label |
|---|---|---|---|
| CL-1 | Etsy lists a listing fee (USD 0.20, active four months or until sold), a transaction fee, a payment processing fee and an Offsite Ads fee as separate selling fees | https://www.etsy.com/sell | VERIFIED |
| CL-2 | Etsy offers sellers shop statistics on performance and marketing tools for social media | https://www.etsy.com/sell | VERIFIED |
| CL-3 | Amazon offers an Individual plan at 0.99 per item sold and a Professional plan at 39.99 per month, plus category referral fees (for example 8 to 15 percent) with a minimum amount | https://sell.amazon.com/pricing | VERIFIED |
| CL-4 | Amazon lets sellers outsource storage and delivery through Fulfillment by Amazon, at added cost | https://sell.amazon.com/pricing | VERIFIED |
| CL-5 | Shopify sells monthly plans with no setup fees, adds third-party transaction fees when another payment provider is used, and can import marketplace orders | https://www.shopify.com/pricing | VERIFIED |
| CL-6 | The Etsy selling page does not state that sellers are individually approved before they can list | https://www.etsy.com/sell | NOT STATED |
| CL-7 | The Shopify pricing page does not state a shared storefront where buyers browse many sellers together | https://www.shopify.com/pricing | NOT STATED |
| CL-8 | The eBay seller fees page returned an error (404) and could not be read | https://www.ebay.com/sellercenter/fees | UNVERIFIED |

## Capability matrix
| Capability | Etsy | Amazon | Shopify | This product |
|---|---|---|---|---|
| Sellers list into a shared buyer audience | Yes (CL-1) | Yes (CL-3) | Not stated (CL-7) | Planned (US-P1-04, US-P2-01) |
| Fee types a seller sees | Four separate fees (CL-1) | Plan fee plus referral fee (CL-3) | Plan plus payment fees (CL-5) | One commission, preview before publishing (US-P1-11) |
| Seller performance statistics | Yes (CL-2) | Not stated | Not stated | Planned, Could (US-P1-12) |
| Operator-run fulfilment | Not stated | Yes, optional (CL-4) | Not stated | Not in scope; seller ships (US-P1-07) |
| Individual approval of sellers | Not stated (CL-6) | Not stated | Not applicable | Planned (US-P3-02) |

## Problems competitors leave open
| ID | Open problem | Evidence ids | Our response |
|---|---|---|---|
| X1 | Small sellers face several separate fees and cannot easily see what a sale nets them (hypothesis) | CL-1, CL-3 | One commission and a fee preview, US-P1-11 and US-P3-01 |
| X2 | Strengths to match: sellers expect performance statistics (hypothesis that a basic view is enough for the first release) | CL-2 | Basic listing performance view, US-P1-12 |
| X3 | Seller vetting is not stated on the pages read, so curated trust may differentiate (hypothesis, DIF-1) | CL-6 | Seller approval, US-P3-02, and moderation, US-P3-03 |
| X4 | Strength to match: buyers expect delivery to be reliable; operator-run fulfilment is a strength of one competitor and is out of scope here | CL-4 | Tracking reference and order status, US-P1-07 and US-P2-09; gap recorded in the unknowns register |

## Refinement loop
Stop rule: at most 3 iterations; unresolved items become gaps.
| Iteration | Gaps found | Journey changes | New stories | Checker result |
|---|---|---|---|---|
| 1 | Fee clarity for sellers (X1) | Added step 10 to P1 journey | US-P1-11 | OK, 31 stories |
| 2 | Seller performance statistics (X2) | Added step 11 to P1 journey | US-P1-12 | OK, 31 stories |
| 3 | No further gaps that cite a persona pain; X3 and X4 are covered by existing stories | None | None | OK, 31 stories |

## Corrections made during analysis
- Earlier assumption that no marketplace separates fees for sellers was not tested; the pages show that competitors charge several fee types (CL-1, CL-3), so the commission-only model is a differentiator hypothesis, not a fact.
- The eBay page could not be read, so eBay is excluded from every conclusion above (CL-8).

## Sources
| # | Title / organisation | URL | Date accessed |
|---|---|---|---|
| 1 | Sell on Etsy / Etsy | https://www.etsy.com/sell | 2026-10-08 |
| 2 | Amazon selling plans and fees / Amazon | https://sell.amazon.com/pricing | 2026-10-08 |
| 3 | Shopify pricing / Shopify | https://www.shopify.com/pricing | 2026-10-08 |
| 4 | eBay seller fees (error 404) / eBay | https://www.ebay.com/sellercenter/fees | 2026-10-08 |
