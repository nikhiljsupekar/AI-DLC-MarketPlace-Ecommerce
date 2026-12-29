# Component: rating

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: yes

## Purpose
Shows a rating out of 5, or collects one. Serves US-P2-04, US-P2-05 (display) and US-P2-11 (input) and UX-13.

## Anatomy
Five star icons, numeric text '4.6 out of 5', count of ratings. The input variant is a radio group of five choices.

## Variants
| Variant | When to use |
|---|---|
| display | Read-only, not focusable, text always present |
| input | Five labelled radio choices '1 star' to '5 stars' drawn as stars |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Filled stars `color.rating.star`, empty stars outline `color.border.default`; number in `color.text.primary` | Display variant has only this state |
| hover | Input: stars up to the pointer filled with `color.rating.star` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px around the focused choice |  |
| active | Input: chosen star filled and the sentence 'You rated 4 out of 5' shown |  |
| disabled | Not applicable: a rating that cannot be given is not shown |  |

## Accessibility
- Role: display: plain text with an image role and text alternative; input: radio group
- Keyboard: input: arrows move and select a star, Tab enters and leaves
- Accessible name: display: '4.6 out of 5 from 120 ratings'; input: legend 'Your rating' and each choice '3 stars'
- Target size: 44 (`size.target-touch`) per star in the input variant, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.rating.star`, `color.border.default`, `color.text.primary`, `color.text.secondary`, `color.focus.ring`, `space.1`, `font.size.sm`, `size.icon-md`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<span data-component="rating" data-variant="display" role="img" aria-label="4.6 out of 5 from 120 ratings" style="color: var(--color-rating-star); font-size: var(--font-size-md);">★★★★☆ <span style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">4.6 (120)</span></span>
```

## Composition
Inside seller-badge, product-card and the rating form.
