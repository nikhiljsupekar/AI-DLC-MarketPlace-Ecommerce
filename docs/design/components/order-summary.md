# Component: order-summary

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: no

## Purpose
Lists items, subtotals, delivery and total for the cart and checkout. Serves US-P2-06, US-P2-08 and UX-6.

## Anatomy
Heading, item rows (name, quantity, line total), delivery row, total row, optional note about the return rule.

## Variants
| Variant | When to use |
|---|---|
| cart | Cart page with the Checkout button below |
| checkout | Compact, stays reachable on the checkout page (collapsible at 360 px with the total always visible) |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container `color.surface.subtle`, rows divided by `color.border.subtle`, total bold using price-display total |  |
| loading | Rows replaced by skeleton blocks `color.surface.raised` with text 'Updating your total' | UX-1 |

## Accessibility
- Role: region labelled 'Order summary' with a `dl` or table of rows
- Keyboard: The collapse control at 360 px is a native disclosure button (Enter and Space)
- Accessible name: 'Order summary'
- Target size: 44 (`size.target-touch`) for the disclosure button only
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.subtle`, `color.surface.raised`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `space.2`, `space.3`, `space.4`, `radius.md`, `font.size.md`, `font.weight.bold`, `size.border-width`, `size.target-touch`.

## Reference markup
```html
<section data-component="order-summary" aria-label="Order summary" style="background: var(--color-surface-subtle); padding: var(--space-4); border-radius: var(--radius-md); color: var(--color-text-primary);"><h2 style="font-size: var(--font-size-lg);">Order summary</h2><p style="border-top: var(--size-border-width) solid var(--color-border-subtle); font-weight: var(--font-weight-bold);">Total 49.80</p></section>
```

## Composition
Contains price-display; sits beside the cart-line-item list and checkout form.
