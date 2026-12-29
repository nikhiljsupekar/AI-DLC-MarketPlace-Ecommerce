# Component: radio-group

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
Choose exactly one of 2 to 4 options, all visible. Serves US-P2-08 (delivery option) and UX-6 (show options, do not hide them).

## Anatomy
Fieldset with legend, radio inputs with labels and optional price or time text.

## Variants
| Variant | When to use |
|---|---|
| stacked | Default, vertical list |
| card | Each option a bordered row with price on the right (delivery options) |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Circle 1 px `color.border.default`; selected shows a filled dot `color.action.primary`; card variant selected border `color.action.primary` and 2 px width |  |
| hover | Row background `color.surface.subtle` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Row background `color.surface.subtle` |  |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow | Not focusable; reason in text |

## Accessibility
- Role: native radio inputs in a `fieldset` with `legend` (role radiogroup)
- Keyboard: Tab enters the group; arrows move and select; Space selects the focused option
- Accessible name: legend for the group, label for each option
- Target size: 44 (`size.target-touch`) row height, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.default`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.action.primary`, `color.focus.ring`, `space.2`, `space.3`, `radius.md`, `size.border-width`, `size.icon-lg`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<fieldset data-component="radio-group" style="border: var(--size-border-width) solid var(--color-border-subtle); border-radius: var(--radius-md); padding: var(--space-3);"><legend style="color: var(--color-text-primary);">Delivery</legend><label style="display: flex; gap: var(--space-2); min-height: var(--size-target-touch); align-items: center;"><input type="radio" name="delivery" checked> Standard</label></fieldset>
```

## Composition
Inside the checkout page; uses the same label pattern as checkbox.
