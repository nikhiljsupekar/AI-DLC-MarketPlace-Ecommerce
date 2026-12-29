# Component: select

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: yes

## Purpose
Choose one option from a list of 4 or more. Serves US-P1-02 (category), US-P2-03 (sort), US-P2-08 (country), US-P2-10 (reason). Categories come from data (decision D1 undecided).

## Anatomy
Native select element, caret icon, current value text.

## Variants
| Variant | When to use |
|---|---|
| default | Option list from data |
| compact | Inside sort-control and table filters; same target size |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | As text-input with a caret in `color.text.primary` |  |
| hover | Border `color.text.secondary` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Open list uses the browser's native listbox | Native control keeps platform accessibility |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow, background `color.surface.subtle` | Not focusable |
| error | Border and icon `color.feedback.error`, message in form-field |  |

## Accessibility
- Role: native `select` element
- Keyboard: Space or Enter or arrows open; arrows change; Enter selects; Escape closes
- Accessible name: the label of the enclosing form-field
- Target size: 44 (`size.target-touch`) high, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.default`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.feedback.error`, `color.focus.ring`, `space.2`, `space.3`, `radius.md`, `font.size.md`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<select data-component="select" id="category" style="background: var(--color-surface-default); color: var(--color-text-primary); border: var(--size-border-width) solid var(--color-border-default); border-radius: var(--radius-md); padding: var(--space-2) var(--space-3); min-height: var(--size-target-touch); font-size: var(--font-size-md);"><option>Choose a category</option></select>
```

## Composition
Inside form-field, sort-control and filter-panel.
