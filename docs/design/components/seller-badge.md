# Component: seller-badge

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: no

## Purpose
Shows who sells an item and the trust signals: name, approval, rating, number of orders. Serves US-P2-01, US-P2-04, US-P2-05 and UX-13.

## Anatomy
Seller name (a link), 'Approved by Marketplace' marker with icon, rating, count of ratings.

## Variants
| Variant | When to use |
|---|---|
| compact | Name and rating on product-card |
| full | Name, approval marker, rating, count and number of orders on the product page |
| new | Name and the words 'New seller' when there are no ratings |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Name `color.text.link` underlined; approval marker `color.feedback.success` with tick icon and text; counts `color.text.secondary` |  |
| new | Words 'New seller' in `color.text.secondary`, never a zero or empty stars | UX-13 |

## Accessibility
- Role: a link for the name; all else plain text
- Keyboard: the name link is reached by Tab; Enter follows it
- Accessible name: seller name followed by rating text, for example 'Acme Goods, rated 4.6 out of 5 from 120 ratings'
- Target size: not interactive as a whole (the name link has at least 24 px)
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.text.link`, `color.text.secondary`, `color.feedback.success`, `space.1`, `space.2`, `font.size.sm`, `font.weight.medium`, `size.icon-sm`, `size.target-min`.

## Reference markup
```html
<p data-component="seller-badge" data-variant="full" style="margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary);"><a href="#" style="color: var(--color-text-link); min-height: var(--size-target-min);">Acme Goods</a> <span style="color: var(--color-feedback-success);">✓ Approved by Marketplace</span> 4.6 out of 5 (120 ratings)</p>
```

## Composition
Contains rating (display variant); used in product-card, product page, cart-line-item.
