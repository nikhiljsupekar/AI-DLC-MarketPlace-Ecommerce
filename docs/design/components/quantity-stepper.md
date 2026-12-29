# Component: quantity-stepper

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
Set a quantity of 1 or more. Serves US-P2-04 and US-P2-06 and UX-5 (cannot exceed stock).

## Anatomy
Decrease button, number input, increase button, stock hint text.

## Variants
| Variant | When to use |
|---|---|
| default | Product page and cart line |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Buttons secondary style, input as text-input number, hint `color.text.secondary` |  |
| hover | Button background `color.surface.subtle` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Button shifted 1 px |  |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow on decrease at 1 and increase at stock limit | The limit is also stated in text ('Only 3 left') |

## Accessibility
- Role: group labelled 'Quantity' with two native buttons and a number input
- Keyboard: Tab between controls; Up and Down arrows in the input change the value; Enter commits
- Accessible name: 'Decrease quantity' and 'Increase quantity' for the buttons; 'Quantity' for the input
- Target size: 44 (`size.target-touch`) each, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.default`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.focus.ring`, `space.1`, `space.2`, `radius.md`, `font.size.md`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<div data-component="quantity-stepper" role="group" aria-label="Quantity" style="display: inline-flex; gap: var(--space-1);"><button type="button" aria-label="Decrease quantity" style="min-width: var(--size-target-touch); min-height: var(--size-target-touch); border: var(--size-border-width) solid var(--color-border-default); background: var(--color-surface-default); color: var(--color-text-primary); border-radius: var(--radius-md);">&minus;</button><input type="number" value="1" min="1" aria-label="Quantity" style="width: 56px; text-align: center;"><button type="button" aria-label="Increase quantity" style="min-width: var(--size-target-touch); min-height: var(--size-target-touch); border: var(--size-border-width) solid var(--color-border-default); background: var(--color-surface-default); color: var(--color-text-primary); border-radius: var(--radius-md);">+</button></div>
```

## Composition
Contains button and text-input; used in the product page and cart-line-item.
