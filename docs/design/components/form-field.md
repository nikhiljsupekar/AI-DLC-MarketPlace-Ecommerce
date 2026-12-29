# Component: form-field

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: no

## Purpose
Wraps one input with its label, hint and error message so every field is built the same way. Serves UX-2, UX-5, UX-9 and every form story (US-P1-01, US-P1-02, US-P2-07, US-P2-08, US-P3-01).

## Anatomy
Label (always visible, above the control), required marker as text '(required)', control slot, hint text, error text with icon.

## Variants
| Variant | When to use |
|---|---|
| default | Label above control |
| inline-group | Several related controls (for example card expiry) share one label |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Label `color.text.primary` `font.weight.medium`; hint `color.text.secondary` `font.size.sm` |  |
| error | Error message `color.feedback.error` with an error icon, placed below the control and linked by aria-describedby | UX-9: what happened, why, next step |
| disabled | Label and hint `color.text.secondary` | Control inside is disabled |

## Accessibility
- Role: native `label` for the control; error text in an element referenced by aria-describedby; summary errors use role alert
- Keyboard: No keys of its own; clicking the label focuses the control
- Accessible name: the label text; the required marker is text, not colour
- Target size: not interactive
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.text.primary`, `color.text.secondary`, `color.feedback.error`, `space.1`, `space.2`, `font.size.sm`, `font.size.md`, `font.weight.medium`.

## Reference markup
```html
<div data-component="form-field" style="display: grid; gap: var(--space-1);"><label for="title" style="color: var(--color-text-primary); font-weight: var(--font-weight-medium);">Title (required)</label><input id="title" aria-describedby="title-hint"><p id="title-hint" style="color: var(--color-text-secondary); font-size: var(--font-size-sm); margin: 0;">Up to 80 characters</p></div>
```

## Composition
Contains one of text-input, textarea, select, checkbox or radio-group.
