# Component: stat-card

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: no

## Purpose
Shows one number with its label and period on the trade dashboard. Serves US-P3-05; any chart that uses it has a table equivalent.

## Anatomy
Label, value, period text, optional change text with arrow icon.

## Variants
| Variant | When to use |
|---|---|
| default | Number and label |
| with-change | Adds 'up 4% from last week' as text |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container `color.surface.raised`, `shadow.low`, value `font.size.xl` `font.weight.bold` `color.text.primary`, label `color.text.secondary` |  |
| empty | Value shows 0 and the sentence 'No data for this period' |  |

## Accessibility
- Role: plain text in a `dl` pairing label and value
- Keyboard: not interactive
- Accessible name: label then value read together
- Target size: not interactive
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.raised`, `color.text.primary`, `color.text.secondary`, `space.2`, `space.4`, `radius.md`, `shadow.low`, `font.size.sm`, `font.size.xl`, `font.weight.bold`.

## Reference markup
```html
<dl data-component="stat-card" style="background: var(--color-surface-raised); box-shadow: var(--shadow-low); border-radius: var(--radius-md); padding: var(--space-4); margin: 0;"><dt style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">Orders this month</dt><dd style="color: var(--color-text-primary); font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); margin: 0;">1,042</dd></dl>
```

## Composition
Grouped in a dashboard grid with data-table.
