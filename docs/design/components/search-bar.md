# Component: search-bar

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
Keyword search from every storefront page. Serves US-P2-02, NFR-2 (results within 1 second) and UX-14 (no-result help).

## Anatomy
Search landmark, label (visible on wide screens, visually hidden at 360 px but present), text-input, submit button with text 'Search', optional clear button.

## Variants
| Variant | When to use |
|---|---|
| header | Inside site-header; collapses to a button 'Search' that opens the field at 360 px |
| page | Large, on the home and no-result pages |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Input as text-input; button primary |  |
| hover | As button and text-input hover |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px on the focused part |  |
| active | As button active |  |
| disabled | Not applicable: search is always available |  |

## Accessibility
- Role: `search` landmark containing a native form
- Keyboard: Enter submits; Escape clears the field when it has text; Tab moves between input and buttons
- Accessible name: 'Search products' for the landmark and input
- Target size: 44 (`size.target-touch`) high, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.border.default`, `color.text.primary`, `color.action.primary`, `color.action.primary-text`, `color.focus.ring`, `space.2`, `space.3`, `space.4`, `radius.md`, `font.size.md`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<form data-component="search-bar" role="search" style="display: flex; gap: var(--space-2);"><label for="q" style="position: absolute; left: -9999px;">Search products</label><input id="q" type="search" placeholder="Search products" style="flex: 1; min-height: var(--size-target-touch); border: var(--size-border-width) solid var(--color-border-default); border-radius: var(--radius-md); padding: 0 var(--space-3); background: var(--color-surface-default); color: var(--color-text-primary);"><button type="submit" style="min-height: var(--size-target-touch); background: var(--color-action-primary); color: var(--color-action-primary-text); border: 0; border-radius: var(--radius-md); padding: 0 var(--space-4);">Search</button></form>
```

## Composition
Contains text-input and button; placed in site-header and the no-result empty-state.
