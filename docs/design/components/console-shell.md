# Component: console-shell

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: template
Introduced: 1.0.0
Interactive: yes

## Purpose
Frame of the seller and operator consoles: header, role-based navigation and content area. Serves 13 console stories (US-P1-01 to US-P1-09, US-P3-01 to US-P3-05), UX-4 and the handover pack answer that operators reuse the seller console.

## Anatomy
Skip link, top bar (wordmark, role label, user menu, sign out), side navigation (seller items or operator items), page title, content slot.

## Variants
| Variant | When to use |
|---|---|
| seller | Navigation: Listings, Orders, Returns, Payouts |
| operator | Navigation: Seller applications, Listings, Categories and commission, Disputes, Dashboard |
| support | Reserved for the future support console; not used in this release |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Top bar `color.surface.default`; side navigation `color.surface.subtle`; current item has a 4 px left border `color.action.primary`, `font.weight.semibold` and aria-current page |  |
| hover | Item background `color.surface.default` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Item background `color.surface.default` |  |
| disabled | Not applicable: items the role cannot use are not shown (UX patterns) |  |

## Accessibility
- Role: `header`, `nav` labelled 'Console' and `main` landmarks
- Keyboard: Tab in reading order; at 360 px the navigation is a disclosure button 'Menu' (Enter or Space opens, Escape closes)
- Accessible name: 'Console' for the navigation; page title for main
- Target size: 44 (`size.target-touch`), at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.default`, `color.surface.subtle`, `color.border.subtle`, `color.text.primary`, `color.text.secondary`, `color.action.primary`, `color.focus.ring`, `space.2`, `space.4`, `space.5`, `font.size.md`, `font.size.xl`, `font.weight.semibold`, `size.container-max`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<div data-component="console-shell" data-variant="seller" style="display: grid; grid-template-columns: 220px 1fr; min-height: 100vh; color: var(--color-text-primary); background: var(--color-surface-default);"><nav aria-label="Console" style="background: var(--color-surface-subtle); padding: var(--space-4);"><a href="#" aria-current="page" style="display: block; min-height: var(--size-target-touch); border-left: 4px solid var(--color-action-primary); padding-left: var(--space-2); font-weight: var(--font-weight-semibold); color: var(--color-text-primary);">Listings</a></nav><main style="padding: var(--space-5);"><h1 style="font-size: var(--font-size-xl);">Your listings</h1></main></div>
```

## Composition
Hosts data-table, form-field, stepper, stat-card and the console screens.
