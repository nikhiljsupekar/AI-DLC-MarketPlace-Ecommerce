# Component: product-card

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
One product in a grid. Serves US-P2-01, US-P2-02, US-P2-03 and UX-8 (at most 5 pieces of information) and UX-13 (seller rating on the card).

## Anatomy
Image (fixed ratio), title link, price-display, seller-badge (compact), stock warning text when 5 or fewer remain.

## Variants
| Variant | When to use |
|---|---|
| default | Vertical card in a grid of 2 columns at 360 px, 3 to 4 on wide screens |
| skeleton | Loading placeholder of the same size |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container `color.surface.raised`, `radius.md`, `shadow.low`, title `color.text.primary` |  |
| hover | `shadow.high` and title underlined | Not the only cue |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px around the whole card via the title link |  |
| active | Shadow back to `shadow.low` |  |
| disabled | Not applicable: sold-out products show the text 'Out of stock' and stay linked |  |
| loading | Skeleton blocks `color.surface.subtle`, no motion if reduced motion is set | UX-1 |

## Accessibility
- Role: `article` containing a link on the title that covers the card (one link, with the seller name link outside the covering area)
- Keyboard: Tab reaches the title link, then the seller link; Enter follows
- Accessible name: title, then price and rating read from the text
- Target size: 44 (`size.target-touch`) minimum, the title link area is the whole card; seller link at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.raised`, `color.surface.subtle`, `color.text.primary`, `color.text.secondary`, `color.feedback.warning`, `color.focus.ring`, `space.2`, `space.3`, `radius.md`, `shadow.low`, `shadow.high`, `font.size.md`, `font.weight.medium`, `size.target-min`, `size.focus-ring-width`, `motion.duration.fast`.

## Reference markup
```html
<article data-component="product-card" style="background: var(--color-surface-raised); border-radius: var(--radius-md); box-shadow: var(--shadow-low); padding: var(--space-3); color: var(--color-text-primary);"><div aria-hidden="true">[image]</div><h3 style="font-size: var(--font-size-md); font-weight: var(--font-weight-medium);"><a href="#" style="color: var(--color-text-primary);">Ceramic mug</a></h3><p style="margin: 0;">&euro;24.90</p></article>
```

## Composition
Contains price-display and seller-badge; arranged in a product grid on category and search pages.
