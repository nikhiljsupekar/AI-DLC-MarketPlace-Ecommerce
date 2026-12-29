# Design Brief: E-commerce Marketplace

Discovery lineage: step 1 of 6 | Upstream: docs/product/prd-ecommerce-marketplace.md, docs/product/journeys/p01-p04, docs/product/decision-log.md, docs/product/clarity-report.md, docs/product/design-handover-pack.md, docs/product/mvp-scope.md | Date: 2026-10-08

Status: draft. All 13 PM decisions (D1 to D13) are Proposed, not accepted by their owner, and the outcome statement was never confirmed. This brief works from the recommended defaults. Every place a default stands in for an undecided fact is marked DEFAULT and has a row in Open questions, so the design can change cheaply if an owner decides otherwise.

## Users and context of use
| Persona | Today or future | Tasks the UI must support | Environment and device | Source |
|---|---|---|---|---|
| P1 Seller | Today | Apply to sell, create a listing with photos and a fee preview, publish or unpublish, update price and stock, see and ship orders, answer returns, read payout statements | Mostly a desk with a laptop or desktop browser; also phone browser for order checks and shipping. Works in focused sessions of minutes (AS-5: first publish under 10 minutes). Not a design or technical expert; knows shop and parcel conventions | PRD section 4 and 13; journeys/p01-seller.md |
| P2 Customer | Today | Browse by category, search, filter and sort, read a product page with seller trust signals, build a cart across sellers, sign in, pay by hosted checkout, track orders, request cancel or return, rate | Phone (360 px) and laptop browsers; casual, interrupted use; any assistive technology a general public uses (screen reader, zoom, keyboard, voice). Knows the conventions of established shops | PRD section 4 and 13; journeys/p02-customer.md; NFR-14 |
| P3 Marketplace operator | Today | Set categories and commission, approve or reject sellers, remove rule-breaking listings, settle disputes, read the trade dashboard | Desk, laptop or desktop with wide screens (up to 1920 px); long daily sessions; high volume of repeated decisions, so density and keyboard speed matter | PRD section 4 and 13; journeys/p03-marketplace-operator.md |
| P4 Support agent | Future (about 100 disputes a month) | View the case queue, resolve or escalate a case | Desk, desktop browser; case-handling console. Stories are Could and have no written requirement (PRD gap G7) | PRD section 4; journeys/p04-support-agent.md |

## Surfaces and viewports
Source: PRD section 13 (UX inputs) and NFR-13, NFR-14; design handover pack, UX inputs.
| Surface | In scope | Viewports or form factors | Notes |
|---|---|---|---|
| Web storefront (customers) | yes | 360 px to 1920 px wide, desktop and mobile browsers, mobile-first | One responsive layout, three breakpoints verified (NFR-14: responsive test at 3 widths). Card entry is on the payment provider's hosted page (NFR-8), so checkout designs only the page around it |
| Web console (sellers and operator) | yes | 360 px to 1920 px wide; optimised for 1024 px and wider, usable at 360 px for order checks | One console with role-based navigation (handover pack question 5, recommended answer), so operator screens reuse seller console components. Tables reflow or scroll at narrow widths |
| Web console for support agents (P4) | no (later) | Desktop | Future persona, Could stories only; the console shell and data-table are built to be reusable |
| Native mobile | no | | Non-goal in PRD section 3 (decision D10, Proposed) |
| Email and notification content | no | | Notifications are NFR-17 (delivery time only); their wording and layout are not declared. Open question below |
| Other (terminal, documents) | no | | Not declared in the PRD |

## Accessibility target
Source: PRD section 13 and NFR-5; decision D13 (Proposed).
Target: WCAG 2.2 Level AA on every graphical surface. DEFAULT in the sense that D13 is Proposed, but it is also the plugin default and NFR-5 already states 0 failures in contrast, keyboard and target-size checks, so the design treats it as binding. WCAG 2.2 target size (2.5.8) means a minimum 24 by 24 CSS px; this design uses 44 px for primary touch targets.

## Brand status
Source: PRD section 13 and gap G5 (no brand identity or name exists); decision D10 (Proposed).
Status: no brand: neutral default theme used as a placeholder. The product name is shown as "Marketplace" with a placeholder wordmark. Replace the palette, the wordmark and the type face in tokens.json when the product owner supplies an identity; components reference semantic tokens only, so no component spec changes.

## Design system mode
Source: PRD section 14 and the workspace handover file (docs/handover/handover.md, Mode: greenfield, no documentation baseline); no existing UI.
Mode: greenfield
Existing design system: none
Version: none
Rule: greenfield generates a new design system. Brownfield reuses the existing one unchanged and adds only the components and tokens the new stories need, recorded in the changelog.

## Existing design system inventory
Not applicable (greenfield).

## Themes
Source: PRD section 13 (light required, dark not decided); handover pack question 3.
| Theme | Required | Reason |
|---|---|---|
| light | yes | PRD section 13: light theme required. All mockups are drawn in light |
| dark | yes, tokens only | DEFAULT. PRD leaves dark undecided and the PM's recommended answer is light first with tokens defined so dark can be added. Plugin default is two themes. The design therefore defines dark tokens with contrast proven, but mockups and visual sign-off stay light. Dropping dark later removes one token theme and changes no component |

## Constraints
- English only and one currency (PRD section 13; decision D4, Proposed). Text must still not be hard-coded into widths, since D4 may widen; prices are displayed through one price-display component.
- No native mobile software (PRD section 3 non-goals).
- Card numbers are never entered in our UI: hosted checkout of one payment provider (decision D5 and NFR-8). The provider is not chosen (gap G4), so checkout designs a neutral frame for an embedded or redirected hosted page.
- Registration required before checkout, no guest checkout (decision D8, Proposed). Sign-in is part of the checkout path.
- Catalogue scale of 50000 listings and 500 concurrent users (decision D9, NFR-1, NFR-2): search and category pages must be paginated and show loading states; no screen assumes the full catalogue is loaded.
- Listing images: up to 5 MB per image and 8 images per listing (NFR-18); the photo-uploader shows the limits and every error.
- Returns policy: 14 days, buyer pays return shipping unless the item is faulty (decision D7, Proposed); return screens state the rule in plain words.
- Niche versus general marketplace is undecided (decision D1, Proposed; the journeys assume general browse and search). The design keeps category and brand-dependent parts flexible: category names, category count and imagery come from data, not from fixed layout; the home screen does not depend on a particular category set; no product-type-specific listing fields are fixed.
- Latency expectations (NFR-1 to NFR-3) require skeleton or loading states on every list and an order-in-progress state at checkout.
- Audit and trust: the operator's decisions are audited for 12 months (NFR-16), so operator action screens show who decided and when and ask for a reason on reject and remove.
- Notifications within 5 minutes (NFR-17); in-product status must not rely on the notification arriving.
- Legal wording (tax, consumer protection, data protection) is unreviewed (decision D6, gap G3); legal copy on the screens is placeholder text.

## Component needs
One row per story marked yes under "Needs a screen?". Greenfield: every name is a planned component. Component names are the spec file names. Pages use `site-header` for the storefront and `console-shell` for the seller and operator consoles.
| Story | Components needed | Notes |
|---|---|---|
| US-P1-01 | console-shell, form-field, text-input, checkbox, button, alert, status-badge | Seller application form; after submit shows application status (pending operator approval, decision D11) |
| US-P1-02 | console-shell, stepper, form-field, text-input, textarea, select, button, alert, price-display | Stepped listing form (details, photos, price and fee, review) with live preview. NFR-5 and NFR-9 name this story |
| US-P1-03 | photo-uploader, alert, button | Up to 8 images and 5 MB each, with reorder, remove, and per-file error |
| US-P1-04 | console-shell, data-table, status-badge, button, modal-dialog | Publish or unpublish with confirmation |
| US-P1-05 | console-shell, data-table, text-input, button, alert | Inline edit of price and stock; stock never negative |
| US-P1-06 | console-shell, data-table, status-badge, empty-state, pagination | New orders list with all four list states |
| US-P1-07 | console-shell, data-table, text-input, button, status-badge, alert | Mark shipped with optional tracking reference |
| US-P1-08 | console-shell, data-table, button, modal-dialog, status-badge, alert | Accept or decline a cancellation or return request with a reason |
| US-P1-09 | console-shell, data-table, price-display, pagination, empty-state | Payout statement lines and totals |
| US-P1-11 | fee-preview, price-display, text-input | Fee preview next to the price field (handover pack question 2) |
| US-P2-01 | site-header, category-nav, breadcrumb, product-card, price-display, seller-badge, pagination, empty-state | Category pages and home; category set comes from data (D1) |
| US-P2-02 | site-header, search-bar, product-card, price-display, pagination, empty-state, alert | Empty result shows message, suggestions and popular categories (handover pack question 6) |
| US-P2-03 | filter-panel, sort-control, checkbox, select, button, product-card | Filter by price, category, rating; filters collapse into a dialog on narrow screens |
| US-P2-04 | site-header, breadcrumb, product-gallery, price-display, seller-badge, rating, quantity-stepper, button, alert | Stock state shown; trust signals next to the price (question 4) |
| US-P2-05 | seller-badge, rating | Seller name, rating and number of orders on card and page |
| US-P2-06 | site-header, cart-line-item, quantity-stepper, order-summary, button, empty-state, alert | Items grouped by seller; empty cart state |
| US-P2-07 | site-header, form-field, text-input, button, alert | Register and sign in; password rules visible; errors identified in text |
| US-P2-08 | site-header, stepper, form-field, text-input, select, radio-group, order-summary, button, alert | Single scrolling page of address, delivery summary and hosted payment frame at 360 px (question 1); in-progress and failure states |
| US-P2-09 | site-header, data-table, order-timeline, status-badge, empty-state, pagination | Order list and order detail; status from paid to delivered |
| US-P2-10 | form-field, select, textarea, button, alert, status-badge | Request cancel or return with reason; rule from D7 stated |
| US-P2-11 | rating, textarea, form-field, button, alert | Rating control usable by keyboard and screen reader |
| US-P3-01 | console-shell, data-table, form-field, text-input, button, modal-dialog, alert | Categories and commission rate; confirmation before a rate change |
| US-P3-02 | console-shell, data-table, status-badge, button, modal-dialog, textarea, alert | Approve or reject with a reason; audited (NFR-16) |
| US-P3-03 | console-shell, data-table, button, modal-dialog, textarea, status-badge, alert | Remove a listing with a reason; seller notified |
| US-P3-04 | console-shell, order-timeline, data-table, button, modal-dialog, textarea, status-badge | Dispute case with both sides' statements and a decision |
| US-P3-05 | console-shell, stat-card, data-table, empty-state | Trade dashboard with counts; any chart must have a text or table equivalent |

## Story inventory
Produced by `scripts/extract_stories.py`. Screen ids are planned here and confirmed by step 5 (`05-create-ui-mockups`). Priority is the PM's MoSCoW value; the five Could stories are deferred with no written requirement (PRD gap G7), so they get no screen in this release.
| Story | Persona file | Title | Priority | Needs a screen? | Screen(s) |
|---|---|---|---|---|---|
| US-P1-01 | p01-seller.md | Register as a seller | Must | yes | SCR-10 |
| US-P1-02 | p01-seller.md | Create a product listing | Must | yes | SCR-11 |
| US-P1-03 | p01-seller.md | Add product photos | Must | yes | SCR-11 |
| US-P1-04 | p01-seller.md | Publish or unpublish a listing | Must | yes | SCR-12 |
| US-P1-05 | p01-seller.md | Update price and stock | Must | yes | SCR-12 |
| US-P1-06 | p01-seller.md | See new orders | Must | yes | SCR-13 |
| US-P1-07 | p01-seller.md | Mark an order shipped | Must | yes | SCR-13 |
| US-P1-08 | p01-seller.md | Respond to a cancellation or return request | Should | yes | SCR-14 |
| US-P1-09 | p01-seller.md | View payout statement | Should | yes | SCR-15 |
| US-P1-10 | p01-seller.md | Upload listings in bulk | Could | no: deferred Could story with no written requirement (PRD G7, roadmap Later) | none |
| US-P1-11 | p01-seller.md | See fees before publishing | Should | yes | SCR-11 |
| US-P1-12 | p01-seller.md | See listing performance | Could | no: deferred Could story with no written requirement (PRD G7, roadmap Later) | none |
| US-P2-01 | p02-customer.md | Browse by category | Must | yes | SCR-01 |
| US-P2-02 | p02-customer.md | Search by keyword | Must | yes | SCR-02 |
| US-P2-03 | p02-customer.md | Filter and sort results | Should | yes | SCR-02 |
| US-P2-04 | p02-customer.md | View a product page | Must | yes | SCR-03 |
| US-P2-05 | p02-customer.md | See seller reputation | Should | yes | SCR-03 |
| US-P2-06 | p02-customer.md | Add to cart | Must | yes | SCR-04 |
| US-P2-07 | p02-customer.md | Create an account and sign in | Must | yes | SCR-05 |
| US-P2-08 | p02-customer.md | Check out and pay | Must | yes | SCR-06 |
| US-P2-09 | p02-customer.md | Track an order | Must | yes | SCR-07 |
| US-P2-10 | p02-customer.md | Request a cancellation or return | Should | yes | SCR-08 |
| US-P2-11 | p02-customer.md | Rate a purchase | Should | yes | SCR-09 |
| US-P2-12 | p02-customer.md | Save products to a wishlist | Could | no: deferred Could story with no written requirement (PRD G7, roadmap Later) | none |
| US-P3-01 | p03-marketplace-operator.md | Set categories and commission | Must | yes | SCR-16 |
| US-P3-02 | p03-marketplace-operator.md | Approve or reject a seller application | Must | yes | SCR-17 |
| US-P3-03 | p03-marketplace-operator.md | Remove a rule-breaking listing | Must | yes | SCR-18 |
| US-P3-04 | p03-marketplace-operator.md | Settle a dispute | Should | yes | SCR-19 |
| US-P3-05 | p03-marketplace-operator.md | View trade dashboard | Should | yes | SCR-20 |
| US-P4-01 | p04-support-agent.md | View the case queue | Could | no: deferred Could story with no written requirement (PRD G7); future persona, console not in this release | none |
| US-P4-02 | p04-support-agent.md | Resolve or escalate a case | Could | no: deferred Could story with no written requirement (PRD G7); future persona, console not in this release | none |

## Open questions
| Question | Owner | Needed by |
|---|---|---|
| Brand name, wordmark, palette and type face (DEFAULT: neutral placeholder; PRD gap G5) | Product owner | Before visual sign-off |
| Is a dark theme wanted in the first release? (DEFAULT: tokens defined and contrast proven, mockups light only) | Product owner | Before front-end build starts |
| Accept decisions D1 to D13 (all Proposed). D1 niche versus general changes category imagery, home layout and listing fields; D4 changes currency and language handling; D5 changes the checkout frame | Product owner | Before the Architect fixes the domain model |
| Which payment provider, and does its hosted page embed or redirect? (PRD gap G4) | Product owner and Architect | Before checkout mockup sign-off |
| Do transactional emails and notifications need designed templates? (NFR-17 only sets delivery time) | Product Manager | Before notification build |
| Legal wording for terms, returns, privacy on the screens (PRD gap G3, decision D6) | Product owner with legal adviser | Before pilot opens |
| Should the five deferred Could stories (bulk upload, listing performance, wishlist, case queue, resolve or escalate case) get screens later? | Product Manager | When roadmap items RM-5 to RM-8 enter Now |
| Is the outcome statement confirmed? The design assumes a two-sided marketplace with operator-approved sellers | Product owner | Before the design brief is accepted |
