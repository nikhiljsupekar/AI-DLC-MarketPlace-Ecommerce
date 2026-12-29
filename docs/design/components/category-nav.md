# Component: category-nav

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
Lets customers browse by category. Serves US-P2-01. Category names, count and imagery come from data because decision D1 (niche or general) is undecided.

## Anatomy
Navigation landmark, list of category links, optional 'All categories' link; tiles with image on the home page.

## Variants
| Variant | When to use |
|---|---|
| bar | Horizontal list below site-header on wide screens |
| menu | Disclosure menu 'Categories' at 360 px |
| tiles | Large tiles on the home page |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Links `color.text.primary`, current category underlined and aria-current |  |
| hover | Background `color.surface.subtle` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px |  |
| active | Background `color.surface.subtle` |  |
| disabled | Not applicable: empty categories are not shown |  |

## Accessibility
- Role: `nav` landmark labelled 'Categories'
- Keyboard: Tab between links; the menu variant opens with Enter or Space and closes with Escape returning focus to its button
- Accessible name: 'Categories' for the landmark; category name for each link
- Target size: 44 (`size.target-touch`) high, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.text.primary`, `color.surface.subtle`, `color.surface.default`, `color.border.subtle`, `color.focus.ring`, `space.2`, `space.4`, `radius.md`, `font.size.md`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<nav data-component="category-nav" aria-label="Categories" style="border-bottom: var(--size-border-width) solid var(--color-border-subtle);"><ul style="display: flex; gap: var(--space-4); list-style: none; padding: 0; margin: 0;"><li><a href="#" style="display: inline-block; min-height: var(--size-target-touch); color: var(--color-text-primary);">Home and kitchen</a></li></ul></nav>
```

## Composition
Placed under site-header; tiles variant on the home page.
