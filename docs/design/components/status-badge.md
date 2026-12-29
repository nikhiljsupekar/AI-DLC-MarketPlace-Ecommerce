# Component: status-badge

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: no

## Purpose
Shows the state of an order, listing, application or case. Serves US-P1-04, US-P1-06, US-P2-09, US-P3-02 and guideline UX-12 (never colour alone).

## Anatomy
Pill container, icon (16 px), text label.

## Variants
| Variant | When to use |
|---|---|
| success | Published, Delivered, Approved |
| warning | Pending, Awaiting shipment, Under review |
| error | Rejected, Removed, Failed |
| info | Shipped, In progress |
| neutral | Draft, Unpublished, Closed |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container the matching -bg token (for example `color.feedback.info-bg`), text and icon the matching feedback token (for example `color.feedback.info`), `radius.pill`; neutral uses `color.surface.subtle` and `color.text.primary` | Icon shapes differ per variant: tick, clock, cross, arrow, dot |

## Accessibility
- Role: plain text (no role); the label is the status
- Keyboard: not interactive
- Accessible name: the visible label
- Target size: not interactive
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.feedback.success`, `color.feedback.success-bg`, `color.feedback.warning`, `color.feedback.warning-bg`, `color.feedback.error`, `color.feedback.error-bg`, `color.feedback.info`, `color.feedback.info-bg`, `color.surface.subtle`, `color.text.primary`, `space.1`, `space.2`, `radius.pill`, `font.size.sm`, `font.weight.medium`, `size.icon-sm`.

## Reference markup
```html
<span data-component="status-badge" data-variant="warning" style="display: inline-flex; gap: var(--space-1); align-items: center; background: var(--color-feedback-warning-bg); color: var(--color-feedback-warning); padding: var(--space-1) var(--space-2); border-radius: var(--radius-pill); font-size: var(--font-size-sm); font-weight: var(--font-weight-medium);"><span aria-hidden="true">◷</span> Pending</span>
```

## Composition
Used in data-table cells, order-timeline, cart-line-item and listing rows.
