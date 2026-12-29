# Component: breadcrumb

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
Shows the path category to product and lets the user go up a level. Serves US-P2-01 and US-P2-04; category names come from data (D1).

## Anatomy
Navigation landmark, ordered list of links, separators, current page as plain text.

## Variants
| Variant | When to use |
|---|---|
| default | Collapses to 'Back to <parent>' at 360 px |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Links `color.text.link` underlined, separators `color.text.secondary`, current page `color.text.primary` |  |
| hover | Link text `color.action.primary-hover` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Link text `color.action.primary-hover` |  |
| disabled | Not applicable: the current page is plain text, not a disabled link |  |

## Accessibility
- Role: `nav` landmark labelled 'Breadcrumb' containing an `ol`; current item has aria-current page
- Keyboard: Tab moves between links; Enter follows
- Accessible name: 'Breadcrumb' for the landmark; link text for each item
- Target size: 24 (`size.target-min`) high minimum, 44 at 360 px via padding
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.text.link`, `color.text.secondary`, `color.text.primary`, `color.action.primary-hover`, `color.focus.ring`, `space.2`, `font.size.sm`, `size.target-min`, `size.focus-ring-width`.

## Reference markup
```html
<nav data-component="breadcrumb" aria-label="Breadcrumb" style="font-size: var(--font-size-sm);"><ol style="display: flex; gap: var(--space-2); list-style: none; padding: 0; margin: 0;"><li><a href="#" style="color: var(--color-text-link); min-height: var(--size-target-min);">Home</a></li><li aria-current="page" style="color: var(--color-text-primary);">Ceramic mug</li></ol></nav>
```

## Composition
Placed under site-header on category and product pages.
