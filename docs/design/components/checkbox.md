# Component: checkbox

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: yes

## Purpose
Choose any number of options or agree to a statement. Serves US-P1-01 (agree to seller terms) and US-P2-03 (filters).

## Anatomy
Native checkbox, visible 24 px box, label text to its right, optional hint.

## Variants
| Variant | When to use |
|---|---|
| default | Single statement or filter option |
| group | Fieldset with legend for several options |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Box 1 px `color.border.default` on `color.surface.default`; checked fills `color.action.primary` with a tick drawn in `color.action.primary-text` |  |
| hover | Box border `color.text.primary` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Box background `color.surface.subtle` |  |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow | Not focusable |

## Accessibility
- Role: native `input type=checkbox` inside a label
- Keyboard: Space toggles; Tab moves between boxes
- Accessible name: the label text; the whole label is clickable
- Target size: 44 (`size.target-touch`) row height with a 24 px box, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.default`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.action.primary`, `color.action.primary-text`, `color.focus.ring`, `space.2`, `radius.sm`, `size.border-width`, `size.icon-lg`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<label data-component="checkbox" style="display: flex; gap: var(--space-2); align-items: center; min-height: var(--size-target-touch); color: var(--color-text-primary);"><input type="checkbox" style="width: var(--size-icon-lg); height: var(--size-icon-lg); accent-color: var(--color-action-primary);"> I agree to the seller terms</label>
```

## Composition
Inside form-field groups and filter-panel.
