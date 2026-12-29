# Component: order-timeline

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: no

## Purpose
Shows the history and status of an order or dispute with dates. Serves US-P2-09, US-P3-04 and UX-12 (current step in text).

## Anatomy
Ordered list of events: status-badge, date and time, short description; the next expected step in `color.text.secondary`.

## Variants
| Variant | When to use |
|---|---|
| order | Paid, Shipped, Delivered with tracking reference |
| case | Request, seller reply, operator decision with who and when |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Vertical line `color.border.default`, markers filled for past events, ring for the current step labelled 'Current step', text `color.text.primary` |  |
| empty | Only the first event with the sentence 'We will show updates here' |  |

## Accessibility
- Role: `ol`; current item has aria-current step
- Keyboard: not interactive
- Accessible name: each event reads as 'Shipped, 3 Oct 2026, tracking reference ...'
- Target size: not interactive
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.border.default`, `color.action.primary`, `color.text.primary`, `color.text.secondary`, `space.2`, `space.4`, `font.size.sm`, `font.size.md`, `font.weight.medium`, `size.border-width`, `size.icon-sm`.

## Reference markup
```html
<ol data-component="order-timeline" style="list-style: none; padding: 0; border-left: var(--size-border-width) solid var(--color-border-default); color: var(--color-text-primary);"><li style="padding: 0 var(--space-4) var(--space-4);">Paid, 1 Oct 2026</li><li aria-current="step" style="padding: 0 var(--space-4); font-weight: var(--font-weight-medium);">Shipped, 3 Oct 2026 (Current step)</li></ol>
```

## Composition
Contains status-badge; used on the order detail and dispute screens.
