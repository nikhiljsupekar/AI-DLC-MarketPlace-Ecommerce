# UX Guidelines: E-commerce Marketplace

Discovery lineage: step 2 of 6 | Upstream: design-brief.md | Date: 2026-10-08

Status: not validated with real users (gap G1: this role cannot run user tests; PM gap G2: no seller or customer research). Numeric thresholds are design defaults and are reviewed after the pilot. Rules do not depend on the niche decision (D1, Proposed): category names, counts and imagery come from data.

## How to use these guidelines
Each guideline protects a persona or story, has a rule a reviewer can check, and names its source. Reviews cite guideline ids. Personas: P1 Seller, P2 Customer, P3 Marketplace operator, P4 Support agent (future). N = heuristics page https://www.nngroup.com/articles/ten-usability-heuristics/.

## Principles
| ID | Guideline | Rationale | Protects | Testable rule | Source |
|---|---|---|---|---|---|
| UX-1 | Every wait shows its state: loading, in progress, done or failed | Lists on a 50000-listing catalogue and a payment round trip take visible time (NFR-1 to NFR-3); customers who see no sign abandon or double-submit | US-P2-02, US-P2-08, US-P1-03 | Any list, search or upload that takes longer than 1 second shows a skeleton or progress indicator within 1 second; the Pay button is disabled and labelled "Placing your order" from click until the result, so the order cannot be submitted twice | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-2 | Use the marketplace's own words and the words shoppers already know | Sellers and customers are not specialists and expect shop conventions | P1, P2 | Every label, button and message uses a term from the glossary in Content and tone; no label contains an internal word such as "SKU", "entity", "payload" or a status code | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-3 | Every destructive or commitment step can be undone or confirmed, and every flow can be left | Sellers unpublish by slip; customers change their mind before paying | US-P1-04, US-P2-06, US-P2-08, US-P3-03 | Removing a cart item offers Undo for at least 8 seconds; unpublish, listing removal and rejection each open a confirmation dialog that names the item and has a Cancel button; every checkout and listing step has a visible Back or Cancel control | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-4 | Same situation, same pattern, across storefront and consoles | The operator console reuses the seller console (brief, surfaces); one habit must serve both | P1, P3 | Every list of records uses the data-table component with the same column order of identifier, status, date, action; the primary action of a screen is always one filled button at the end of its form or at the top right of its table; no screen has two filled buttons in the same region | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-5 | Prevent errors before they happen | A wrong price, a negative stock or an unfinished address costs a seller or customer money (NFR-10) | US-P1-02, US-P1-05, US-P2-08 | Price accepts only numbers with at most 2 decimals and above 0; stock rejects values below 0 and shows the limit; the checkout Pay button stays disabled until address and delivery option are complete; required fields are marked in text and not by colour alone | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-6 | Show options and facts on the screen, do not make people remember | Customers compare products across tabs and sellers across a cart | US-P2-04, US-P2-05, US-P2-06, US-P2-03 | The product page shows price, stock state, delivery information and seller name with rating in the first screen at 360 px without opening anything; the cart shows seller, price, quantity and line total for every item; active filters are listed as removable chips above the results | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-7 | Give frequent users shortcuts without hiding the basic path | The operator decides many approvals a day; sellers return daily | P3, P1, US-P3-02 | Every table row action is reachable by keyboard alone; the seller application queue and the order list support selecting a row and acting with no more than 2 key presses after focus; search and filter on every console list persist when returning from a detail page | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-8 | Show only what the task needs on each screen | The first-time seller must publish in under 10 minutes (AS-5); checkout must be one pass (AS-6) | US-P1-02, US-P2-08, US-P2-01 | The listing form shows at most 6 fields per step; checkout has no navigation links except Back and the logo; a product card shows at most 5 pieces of information: image, title, price, seller rating and stock warning | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-9 | Say what went wrong, why and what to do, in plain words | Upload, payment and validation failures are expected, most of all in hosted payment and 5 MB image limits (NFR-18) | US-P1-03, US-P2-08, US-P2-07, US-P1-02 | Every error message has three parts: what happened, why if known, and the next step; no message shows a code or stack text; the message sits next to the field or file it concerns and the first failing field receives focus; the photo-uploader names the file and the limit ("photo.jpg is over 5 MB. Choose a smaller file") | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-10 | Explain rules where they apply | Fees, delivery, returns and approval status are the questions that stop sellers and buyers; help away from the task is not read | US-P1-11, US-P2-10, US-P1-01, US-P2-04 | The fee preview appears within the price step, next to the price field, and updates within 1 second of a price change; the 14-day return rule (D7) appears on the product page and on the return request in one sentence; the seller application status page states who decides and what happens next | https://www.nngroup.com/articles/ten-usability-heuristics/ |
| UX-11 | Meet WCAG 2.2 Level AA on every surface | Accessibility target from the brief and NFR-5 (0 failures in contrast, keyboard and target-size checks) | P1, P2, P3, US-P2-08, US-P1-02, US-P3-02 | Text contrast at least 4.5:1 and large text and UI components at least 3:1 in every theme; every control is reachable and operable by keyboard with a visible focus indicator; interactive targets are at least 24 by 24 CSS px and primary touch targets at least 44 px; every image has alt text or is marked decorative; every form field has a programmatic label | https://www.w3.org/WAI/standards-guidelines/wcag/ |
| UX-12 | Status is never colour alone | Order, listing and application states are scanned across lists, and colour-blind users are common among all personas | P1, P2, P3, US-P2-09, US-P1-04 | Every status badge shows a text label and an icon as well as a colour; the order timeline marks the current step with text "Current step" and not with colour alone | https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html |
| UX-13 | Trust signals sit with the decision they support | A new marketplace has no reputation (AS-2); buyers need reasons to trust unknown sellers | US-P2-04, US-P2-05, US-P2-01 | Seller name, rating and number of ratings appear on the product card and next to the price on the product page; a seller with no ratings shows the words "New seller" and never a zero or empty stars; an approved seller shows an "Approved by Marketplace" badge only if the operator approved it | https://baymard.com/blog/ecommerce-product-page-design |
| UX-14 | Every list has four states: loading, empty, error, partial | Handover pack question 7; order lists, listing lists and result pages are shown to people with no data yet (new marketplace) | US-P1-06, US-P2-02, US-P2-09, US-P3-02, P1 | Each list screen has a mockup or specification for loading, empty, error and partial states; the empty state has a heading, one sentence and one action; search with no result offers a spelling suggestion and at least 3 category links | https://www.nngroup.com/articles/empty-state-interface-design/ |
| UX-15 | The layout works from 360 px to 1920 px with no loss of function | NFR-14; half of storefront visits are expected on phones | P2, US-P2-01, US-P2-08, US-P1-06 | At 360, 768 and 1280 px there is no horizontal page scroll; every action available at 1280 px is available at 360 px; tables at 360 px scroll inside their own container or reflow to cards; text can be zoomed to 200 percent without loss | https://www.w3.org/WAI/WCAG22/Understanding/reflow.html |
| UX-16 | Decisions that affect other people are recorded and need a reason | Operator actions are audited for 12 months (NFR-16); sellers must understand rejection or removal | P3, US-P3-02, US-P3-03, US-P3-04 | Reject, remove and dispute decisions require a reason of at least 10 characters before the confirm button is enabled; each decided row shows who decided and when | https://www.nngroup.com/articles/ten-usability-heuristics/ |

## Interaction patterns
| Situation | Pattern to use | Where it applies (story) | Do not |
|---|---|---|---|
| Multi-field creation by a first-time seller | Stepped form (stepper) with live preview and Back on every step | US-P1-02, US-P1-03, US-P1-11 | Put all fields on one long page or hide the fee until after publishing |
| Checkout on a phone | Single scrolling page: address, delivery summary, hosted payment frame, with an order summary that stays reachable | US-P2-08 | Split into more than one page, or ask for card details in our own fields (NFR-8) |
| Confirm a destructive action | Modal dialog naming the item with Cancel and a specific verb button ("Unpublish listing") | US-P1-04, US-P3-03 | Use "OK" or "Yes", or confirm harmless actions |
| Reversible small action | Immediate action with an Undo message (remove from cart) | US-P2-06 | Ask for confirmation |
| Large lists | Pagination with a stated page size and count, filters as chips | US-P2-02, US-P2-03, US-P1-06 | Infinite scroll that hides the footer and loses position |
| Record lists in consoles | data-table with sort on the column header and row actions at the end | US-P1-04, US-P1-06, US-P3-02 | Use cards for tabular records on wide screens |
| Order or case progress | Order timeline: list of steps with date and the current step in text | US-P2-09, US-P3-04 | Show status as a colour or a progress bar without text |
| Inline field edits | Edit in place with Save and Cancel, result announced | US-P1-05 | Open a new page for one value |
| Role-based navigation | One console shell; the seller sees seller items and the operator sees operator items | US-P1-04, US-P3-01 | Show items the signed-in role cannot use |

## Content and tone
- Voice: plain, short, second person, active verbs. No jargon, no exclamation marks, no humour in errors or payment text.
- Glossary: "listing" (never "product entry" or "SKU") for what a seller publishes; "product" for what the customer sees; "order" (never "transaction"); "seller" (never "vendor" or "merchant"); "customer" in consoles and "you" on the storefront; "commission" (never "take rate"); "payout" (never "settlement") for seller money; "return" for a customer sending goods back; "dispute" only for a case the operator settles; "approved seller" (never "verified").
- Error message shape: what happened, why if known, what to do next. Example: "We could not place your order. Your card was not charged. Try again, or use another card."
- Empty-state wording: heading names what is missing; one sentence says why or how it fills; one action. Example: "No orders yet. Orders appear here when a customer buys one of your listings. View your listings."
- Button labels: a verb and the object ("Publish listing", "Mark as shipped", "Place order").
- Category names, counts and imagery come from data; no copy names a particular category (decision D1 is Proposed).
- Legal copy (terms, returns, privacy) is placeholder text until the legal review (gap G3).

## Feedback and errors
- Success: confirmation on the same screen within 1 second as a message in the live region ("Listing published"); the next likely action is offered. Order placement ends on a confirmation screen with an order number.
- In progress: a skeleton or spinner with text within 1 second; actions longer than 5 seconds show text explaining the wait (NFR-3: orders within 5 seconds for 95 percent).
- Failure: a message next to the cause and a summary at the top of the form for several errors; focus moves to the first error; entered data is kept.
- Failure of payment: states whether the card was charged; never leaves the customer without a next step.
- Messages that appear without user action are announced to assistive technology (live region); none disappears in under 8 seconds if it needs an action.

## Review checklist
Map each Nielsen heuristic to the guideline ids that cover it. A heuristic with no guideline is a gap or an explicit not applicable.
| Heuristic | Guideline ids |
|---|---|
| 1 Visibility of system status | UX-1, UX-14, UX-12 |
| 2 Match between system and the real world | UX-2, UX-13 |
| 3 User control and freedom | UX-3 |
| 4 Consistency and standards | UX-4, UX-15 |
| 5 Error prevention | UX-5, UX-16 |
| 6 Recognition rather than recall | UX-6 |
| 7 Flexibility and efficiency of use | UX-7 |
| 8 Aesthetic and minimalist design | UX-8 |
| 9 Help users recognise, diagnose and recover from errors | UX-9 |
| 10 Help and documentation | UX-10 |
| Accessibility target (WCAG 2.2 AA, brief) | UX-11, UX-12, UX-15 |
