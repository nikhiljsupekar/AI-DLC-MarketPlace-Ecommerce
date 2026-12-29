# Component: cart-line-item

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
One item in the cart: image, name, seller, price, quantity and remove. Serves US-P2-06 and guidelines UX-3 (Undo for 8 seconds) and UX-6.

## Anatomy
Image thumbnail, name link, seller-badge (compact), price-display, quantity-stepper, line total, Remove text button, stock warning alert.

## Variants
| Variant | When to use |
|---|---|
| default | Rows grouped under a seller heading |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Row on `color.surface.default`, divider `color.border.subtle` |  |
| hover | Row background `color.surface.subtle` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px on each control |  |
| active | Controls show their own active state |  |
| disabled | Not applicable: a line is never inactive; unavailable items show an alert and a Remove action |  |
| removed | Row replaced by the sentence 'Ceramic mug removed' and an Undo button for at least 8 seconds | UX-3 |

## Accessibility
- Role: list item in a list of cart items
- Keyboard: Tab through name, quantity, Remove; Enter activates Remove and then focus moves to Undo
- Accessible name: item name for the row; 'Remove Ceramic mug' for the button
- Target size: 44 (`size.target-touch`) for Remove and stepper controls, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.text.link`, `color.focus.ring`, `space.2`, `space.4`, `font.size.md`, `font.weight.medium`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<li data-component="cart-line-item" style="display: grid; grid-template-columns: 72px 1fr auto; gap: var(--space-4); padding: var(--space-4) 0; border-bottom: var(--size-border-width) solid var(--color-border-subtle); color: var(--color-text-primary);"><span aria-hidden="true">[image]</span><a href="#" style="color: var(--color-text-link); font-weight: var(--font-weight-medium);">Ceramic mug</a><button type="button" style="min-height: var(--size-target-touch); background: none; border: 0; color: var(--color-text-link);">Remove</button></li>
```

## Composition
Contains seller-badge, price-display, quantity-stepper, button, alert.
