# Component: fee-preview

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: no

## Purpose
Shows the commission and payout for the price just typed, next to the price field. Serves US-P1-11, US-P1-02, UX-10 (updates within 1 second) and the competitive position (one commission, shown before publishing).

## Anatomy
Heading 'What you will earn', rows: price, commission (rate and amount), payout; note on how it is calculated.

## Variants
| Variant | When to use |
|---|---|
| inline | Beside the price field on wide screens, below it at 360 px |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container `color.surface.subtle`, `radius.md`; rows use price-display; payout bold |  |
| empty | Before a price is entered: text 'Enter a price to see your fees' in `color.text.secondary` |  |
| error | If the rate cannot be loaded: text in `color.feedback.error` 'Fees will be shown when you publish' | Never blocks publishing |

## Accessibility
- Role: region with aria-live polite so changes are announced once per pause in typing
- Keyboard: not interactive
- Accessible name: 'Fee preview'
- Target size: not interactive
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.subtle`, `color.text.primary`, `color.text.secondary`, `color.feedback.error`, `space.2`, `space.4`, `radius.md`, `font.size.sm`, `font.size.md`, `font.weight.bold`.

## Reference markup
```html
<div data-component="fee-preview" role="region" aria-label="Fee preview" aria-live="polite" style="background: var(--color-surface-subtle); padding: var(--space-4); border-radius: var(--radius-md); color: var(--color-text-primary);"><p style="margin: 0; font-weight: var(--font-weight-bold);">What you will earn</p><p style="margin: 0; color: var(--color-text-secondary); font-size: var(--font-size-sm);">Price 20.00, commission 10% 2.00, payout 18.00</p></div>
```

## Composition
Contains price-display; sits beside text-input in the listing form.
