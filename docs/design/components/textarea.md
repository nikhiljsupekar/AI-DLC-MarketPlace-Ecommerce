# Component: textarea

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: yes

## Purpose
Multi-line text for descriptions, reasons and reviews. Serves US-P1-02, US-P2-10, US-P2-11, US-P3-02, US-P3-03, US-P3-04 and UX-16 (reason of at least 10 characters).

## Anatomy
Native textarea, character counter below (text, announced politely at limits).

## Variants
| Variant | When to use |
|---|---|
| default | Free text of 3 rows, resizable vertically |
| reason | Required reason for operator and return actions; shows 'At least 10 characters' until met |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Same as text-input, minimum height `space.8` plus padding |  |
| hover | Border `color.text.secondary` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Same as focus |  |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow, background `color.surface.subtle` | Not focusable |
| error | Border and icon `color.feedback.error`, message in form-field | Text and icon carry the meaning |

## Accessibility
- Role: native `textarea` element
- Keyboard: Tab focuses; Enter inserts a new line; Tab leaves
- Accessible name: the label of the enclosing form-field
- Target size: 44 (`size.target-touch`) minimum height, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.default`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.feedback.error`, `color.focus.ring`, `space.2`, `space.3`, `space.8`, `radius.md`, `font.size.md`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<textarea data-component="textarea" id="reason" rows="3" style="background: var(--color-surface-default); color: var(--color-text-primary); border: var(--size-border-width) solid var(--color-border-default); border-radius: var(--radius-md); padding: var(--space-2) var(--space-3); min-height: var(--space-8); font-size: var(--font-size-md);"></textarea>
```

## Composition
Inside form-field, modal-dialog (reasons) and the return and rating forms.
