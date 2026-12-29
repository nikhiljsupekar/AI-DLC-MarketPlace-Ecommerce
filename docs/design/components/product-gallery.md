# Component: product-gallery

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: organism
Introduced: 1.0.0
Interactive: yes

## Purpose
Show up to 8 product images on the product page. Serves US-P2-04 and NFR-14.

## Anatomy
Large image, thumbnail buttons, 'Image 2 of 5' text, previous and next buttons at narrow widths.

## Variants
| Variant | When to use |
|---|---|
| thumbnails | Wide screens, thumbnails beside or below the main image |
| swipe | At 360 px: previous and next buttons plus swipe; swiping is never the only way |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Main image on `color.surface.subtle`; current thumbnail has a 2 px `color.action.primary` border and aria-current |  |
| hover | Thumbnail border `color.text.secondary` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Thumbnail selected |  |
| disabled | Previous disabled on the first image and next on the last |  |
| empty | One placeholder with the text 'No photo yet' (alt text describes it) |  |

## Accessibility
- Role: group labelled 'Product images'; thumbnails are buttons with aria-current
- Keyboard: Tab reaches thumbnails; Enter or Space shows an image; Left and Right arrows change the image when the main image has focus
- Accessible name: each thumbnail 'Show image 2: <alt text>'
- Target size: 44 (`size.target-touch`), at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.subtle`, `color.action.primary`, `color.text.secondary`, `color.text.primary`, `color.focus.ring`, `space.2`, `space.3`, `radius.md`, `font.size.sm`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<div data-component="product-gallery" role="group" aria-label="Product images" style="background: var(--color-surface-subtle); border-radius: var(--radius-md); padding: var(--space-3);"><div role="img" aria-label="Ceramic mug, front view" style="min-height: 240px;">[image]</div><p style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">Image 1 of 3</p></div>
```

## Composition
Placed on the product page beside price-display, seller-badge and quantity-stepper.
