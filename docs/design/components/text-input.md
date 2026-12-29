# Component: text-input

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: yes

## Purpose
Single-line text, number, email and password entry. Serves US-P1-01, US-P1-02, US-P1-05, US-P2-07, US-P2-08 and guidelines UX-5 (prevent errors), UX-9 (error text beside the field) and UX-11.

## Anatomy
Native input box, optional prefix or suffix text (for example the currency), error state border and icon. The label and message belong to form-field.

## Variants
| Variant | When to use |
|---|---|
| text | Names, addresses, tracking references |
| number | Price and stock; shows inputmode numeric and the allowed range |
| password | Shows a text Show or Hide toggle (a button), never icon-only |
| search | Used inside search-bar only |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Background `color.surface.default`, 1 px border (`size.border-width`) `color.border.default`, text `color.text.primary` |  |
| hover | Border `color.text.secondary` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px; border stays `color.border.default` | Focus indicator is outside the border |
| active | Same as focus while typing |  |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow, background `color.surface.subtle` | Not focusable; reason shown in the hint text |
| error | Border and icon `color.feedback.error`, error text in form-field below, aria-invalid true | Text and icon carry the meaning, not colour alone (UX-12) |

## Accessibility
- Role: native `input` element
- Keyboard: Tab focuses; typing edits; Enter submits the form
- Accessible name: the visible label of the enclosing form-field, linked by for and id
- Target size: 44 (`size.target-touch`) high, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.default`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.feedback.error`, `color.focus.ring`, `space.2`, `space.3`, `radius.md`, `font.size.md`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<input data-component="text-input" id="price" type="text" inputmode="decimal" style="background: var(--color-surface-default); color: var(--color-text-primary); border: var(--size-border-width) solid var(--color-border-default); border-radius: var(--radius-md); padding: var(--space-2) var(--space-3); min-height: var(--size-target-touch); font-size: var(--font-size-md);">
```

## Composition
Always inside form-field. Also inside search-bar, quantity-stepper (number) and data-table (inline edit).
