# Component: sort-control

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
Choose the order of results (relevance, price, rating). Serves US-P2-03.

## Anatomy
Label 'Sort by' and a select.

## Variants
| Variant | When to use |
|---|---|
| default | Above the results, right aligned on wide screens |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | As select |  |
| hover | As select |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | As select |  |
| disabled | Not applicable: sorting is available whenever results exist |  |

## Accessibility
- Role: native `select` with a visible label
- Keyboard: As select; the choice applies at once and the result count is announced in a live region
- Accessible name: 'Sort by'
- Target size: 44 (`size.target-touch`) high, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.border.default`, `color.text.primary`, `color.focus.ring`, `space.2`, `space.3`, `radius.md`, `font.size.sm`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<div data-component="sort-control" style="display: flex; gap: var(--space-2); align-items: center; font-size: var(--font-size-sm);"><label for="sort">Sort by</label><select id="sort" style="min-height: var(--size-target-touch); border: var(--size-border-width) solid var(--color-border-default); border-radius: var(--radius-md); background: var(--color-surface-default); color: var(--color-text-primary);"><option>Relevance</option><option>Price: low to high</option></select></div>
```

## Composition
Contains select; sits above the product grid next to the result count.
