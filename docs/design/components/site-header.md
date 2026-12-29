# Component: site-header

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: organism
Introduced: 1.0.0
Interactive: yes

## Purpose
Storefront top bar on every customer page. Serves US-P2-01, US-P2-02, US-P2-04, US-P2-06 to US-P2-09; carries the placeholder wordmark (brand status).

## Anatomy
Skip link, wordmark link, search-bar, account link ('Sign in' or the name), orders link, cart link with item count in text.

## Variants
| Variant | When to use |
|---|---|
| full | 768 px and wider |
| compact | At 360 px: wordmark, search button, cart; account and orders in a menu button 'Menu' |
| checkout | Wordmark and 'Secure checkout' text only (UX-8) |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container `color.surface.default`, bottom border `color.border.subtle`, links `color.text.primary` |  |
| hover | Links underlined |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Links underlined, shifted 1 px |  |
| disabled | Not applicable: header controls are always available |  |

## Accessibility
- Role: `header` landmark with a `nav` for account links; the first focusable item is a 'Skip to main content' link
- Keyboard: Tab in reading order; the menu button opens with Enter or Space, Escape closes and returns focus
- Accessible name: 'Marketplace home' for the wordmark; 'Cart, 2 items' for the cart link
- Target size: 44 (`size.target-touch`), at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.border.subtle`, `color.text.primary`, `color.text.link`, `color.focus.ring`, `space.2`, `space.4`, `font.size.md`, `font.size.lg`, `font.weight.bold`, `size.container-max`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<header data-component="site-header" style="background: var(--color-surface-default); border-bottom: var(--size-border-width) solid var(--color-border-subtle); padding: var(--space-2) var(--space-4); display: flex; gap: var(--space-4); align-items: center;"><a href="#main" style="position: absolute; left: -9999px;">Skip to main content</a><a href="#" aria-label="Marketplace home" style="color: var(--color-text-primary); font-size: var(--font-size-lg); font-weight: var(--font-weight-bold);">Marketplace</a><a href="#" style="color: var(--color-text-primary); min-height: var(--size-target-touch);">Cart (2 items)</a></header>
```

## Composition
Contains search-bar; category-nav and breadcrumb sit directly below it.
