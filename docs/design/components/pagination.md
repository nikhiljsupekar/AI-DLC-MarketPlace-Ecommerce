# Component: pagination

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
Move through pages of a long list with a stated page size and total. Serves US-P1-06, US-P1-09, US-P2-01, US-P2-02, US-P2-09 and NFR-1/NFR-2 (50000 listings, so no unbounded lists).

## Anatomy
Navigation landmark, Previous link, page links (current marked), Next link, text 'Showing 1 to 24 of 1,240'.

## Variants
| Variant | When to use |
|---|---|
| full | Wide screens with page numbers |
| compact | At 360 px: Previous, 'Page 2 of 52', Next |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Links `color.text.link`; current page filled `color.action.primary` with `color.action.primary-text` and the text 'Page 2' |  |
| hover | Background `color.surface.subtle` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Background `color.surface.subtle`, shifted 1 px |  |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow on Previous at page 1 and Next at the last page | Shown as plain text, not removed |

## Accessibility
- Role: `nav` landmark labelled 'Pagination'; current link has aria-current page
- Keyboard: Tab between links; Enter follows
- Accessible name: 'Pagination' for the landmark; 'Page 3' or 'Next page' for the links
- Target size: 44 (`size.target-touch`) square, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.text.link`, `color.text.secondary`, `color.action.primary`, `color.action.primary-text`, `color.surface.subtle`, `color.border.subtle`, `color.focus.ring`, `space.1`, `space.2`, `radius.md`, `font.size.sm`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<nav data-component="pagination" aria-label="Pagination" style="display: flex; gap: var(--space-2); align-items: center; font-size: var(--font-size-sm);"><a href="#" style="min-height: var(--size-target-touch); color: var(--color-text-link);">Previous</a><a href="#" aria-current="page" style="min-width: var(--size-target-touch); min-height: var(--size-target-touch); background: var(--color-action-primary); color: var(--color-action-primary-text); border-radius: var(--radius-md); text-align: center;">2</a><a href="#" style="min-height: var(--size-target-touch); color: var(--color-text-link);">Next</a></nav>
```

## Composition
Below product grids and data-table.
