# Component: price-display

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: no

## Purpose
Shows a money amount in one format everywhere. Serves US-P1-02, US-P1-09, US-P1-11, US-P2-01, US-P2-02, US-P2-04; keeps D4 (one currency, may widen) in one place.

## Anatomy
Currency symbol, amount with 2 decimals, optional struck-through previous price, optional unit text ('per item').

## Variants
| Variant | When to use |
|---|---|
| default | Card and list price, `font.size.md` |
| large | Product page price, `font.size.xl` `font.weight.bold` |
| total | Totals in the cart and statements, bold, aligned right in tables |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Text `color.text.primary`; previous price `color.text.secondary` struck through and preceded by the word 'Was' | Currency and format come from one data setting |

## Accessibility
- Role: plain text; a struck-through previous price is wrapped in a `del` element with a visually hidden 'Was'
- Keyboard: not interactive
- Accessible name: the visible amount
- Target size: not interactive
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.text.primary`, `color.text.secondary`, `font.size.md`, `font.size.xl`, `font.weight.bold`, `space.1`.

## Reference markup
```html
<p data-component="price-display" data-variant="large" style="color: var(--color-text-primary); font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); margin: 0;">&euro;24.90</p>
```

## Composition
Inside product-card, cart-line-item, order-summary, fee-preview, data-table.
