# Component: empty-state

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: no

## Purpose
Fills a list that has no data: heading, one sentence, one action. Serves UX-14 and every list story (US-P1-06, US-P2-02, US-P2-09, US-P3-05).

## Anatomy
Icon (decorative), heading, one sentence, one action (button or link), optional suggestions list.

## Variants
| Variant | When to use |
|---|---|
| first-use | New seller or customer with nothing yet |
| no-results | Search or filter with no match; shows spelling suggestion and at least 3 category links |
| error | The list failed to load; heading says so and the action is Try again |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Centred in the list area, heading `font.size.lg` `color.text.primary`, sentence `color.text.secondary`, icon `color.text.secondary` (aria-hidden) | Wording rules in the UX guidelines |

## Accessibility
- Role: plain text with a heading element; the error variant has role alert
- Keyboard: not interactive; its action is a button or link
- Accessible name: the heading
- Target size: not interactive
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.text.primary`, `color.text.link`, `color.text.secondary`, `space.4`, `space.5`, `space.6`, `font.size.lg`, `font.size.md`, `font.weight.semibold`, `size.icon-lg`.

## Reference markup
```html
<section data-component="empty-state" data-variant="first-use" style="text-align: center; padding: var(--space-6) var(--space-4); color: var(--color-text-secondary);"><h2 style="color: var(--color-text-primary); font-size: var(--font-size-lg);">No orders yet</h2><p>Orders appear here when a customer buys one of your listings.</p><a href="#" style="color: var(--color-text-link);">View your listings</a></section>
```

## Composition
Inside data-table, product grids and order lists.
