# Component: filter-panel

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: organism
Introduced: 1.0.0
Interactive: yes

## Purpose
Narrow results by price, category and rating. Serves US-P2-03 and UX-6 (active filters visible as chips).

## Anatomy
Heading, price min and max inputs, category checkbox group, rating radio group, Apply and Clear buttons, active-filter chips row above results.

## Variants
| Variant | When to use |
|---|---|
| sidebar | Left of results at 1024 px and wider |
| dialog | Opens in a modal-dialog from a 'Filters (2)' button at narrower widths |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container `color.surface.default`; groups separated by `color.border.subtle` |  |
| hover | Group headings underline |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Controls show their own active state |  |
| disabled | Apply is disabled while nothing changed, with text 'No changes' |  |
| loading | Results area shows skeleton cards; panel stays usable | UX-1 |

## Accessibility
- Role: `form` labelled 'Filters'; groups are fieldsets; chips are buttons named 'Remove filter Price under 20'
- Keyboard: Tab through controls; Enter applies; chip buttons activate with Enter or Space
- Accessible name: 'Filters' for the form; legend for each group
- Target size: 44 (`size.target-touch`), at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.surface.subtle`, `color.focus.ring`, `space.2`, `space.4`, `radius.pill`, `font.size.md`, `font.size.sm`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<form data-component="filter-panel" aria-label="Filters" style="color: var(--color-text-primary); border-right: var(--size-border-width) solid var(--color-border-subtle); padding: var(--space-4);"><fieldset><legend>Price</legend><label>Min <input type="number"></label> <label>Max <input type="number"></label></fieldset><button type="submit" style="min-height: var(--size-target-touch);">Apply filters</button></form>
```

## Composition
Contains checkbox, text-input, radio-group, button; opens inside modal-dialog at narrow widths.
