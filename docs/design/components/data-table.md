# Component: data-table

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: organism
Introduced: 1.0.0
Interactive: yes

## Purpose
Show records in consoles and order lists with sorting and row actions. Serves 12 stories (US-P1-04 to US-P1-09, US-P2-09, US-P3-01 to US-P3-05), UX-4 (same column order), UX-7 and UX-14.

## Anatomy
Caption, header row with sort buttons, body rows (identifier, status-badge, date, other columns, action), footer with pagination, empty, loading and error regions.

## Variants
| Variant | When to use |
|---|---|
| default | Full table at 768 px and wider |
| cards | At 360 px each row becomes a labelled stack inside a list; no content is dropped |
| editable | Cells for price and stock edit in place with Save and Cancel (US-P1-05) |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Header `color.surface.subtle` `font.weight.semibold`, rows `color.surface.default`, dividers `color.border.subtle` |  |
| hover | Row background `color.surface.subtle` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px on sort buttons and row actions |  |
| active | Selected row has a 4 px left border `color.action.primary` and aria-selected |  |
| disabled | Not applicable: rows that cannot be acted on show the reason in the action cell |  |
| loading | Skeleton rows; caption says 'Loading orders' | UX-14 |
| empty | empty-state inside the table area | UX-14 |
| error | alert error with Try again | UX-14 |

## Accessibility
- Role: native `table` with caption, th scope, aria-sort on the sorted header
- Keyboard: Tab to sort buttons and row actions; Enter or Space sort; row actions reachable without a mouse (UX-7)
- Accessible name: caption, for example 'New orders'; sort buttons 'Sort by date'
- Target size: 44 (`size.target-touch`) for row actions, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.action.primary`, `color.focus.ring`, `space.2`, `space.3`, `space.4`, `font.size.sm`, `font.size.md`, `font.weight.semibold`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<table data-component="data-table" style="width: 100%; border-collapse: collapse; color: var(--color-text-primary);"><caption style="text-align: left; font-weight: var(--font-weight-semibold);">New orders</caption><thead style="background: var(--color-surface-subtle);"><tr><th scope="col">Order</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col">Action</th></tr></thead><tbody><tr style="border-bottom: var(--size-border-width) solid var(--color-border-subtle);"><td>1042</td><td>Awaiting shipment</td><td>3 Oct 2026</td><td><button type="button" style="min-height: var(--size-target-touch);">Mark as shipped</button></td></tr></tbody></table>
```

## Composition
Contains status-badge, button, pagination, empty-state, alert, text-input (editable).
