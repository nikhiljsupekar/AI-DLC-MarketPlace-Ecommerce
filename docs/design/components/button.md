# Component: button

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: atom
Introduced: 1.0.0
Interactive: yes

## Purpose
Triggers one action. Serves every story with a primary action (for example US-P1-02, US-P2-08, US-P3-02) and guidelines UX-4 (one filled button per region), UX-1 (busy state) and UX-9 (verb-and-object labels).

## Anatomy
Container, optional leading icon, text label, optional busy indicator.

## Variants
| Variant | When to use |
|---|---|
| primary | The single main action of a form or table region; filled with `color.action.primary` |
| secondary | Other actions; outlined with `color.action.primary` on `color.surface.default` |
| danger | Destructive confirmation (unpublish, remove, reject); filled with `color.action.danger` |
| text | Low-emphasis action inside dense rows (for example Edit); link-coloured text with an underline |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Primary: background `color.action.primary`, text `color.action.primary-text`. Secondary: border `color.action.primary`, text `color.action.primary`. Danger: background `color.action.danger`, text `color.action.danger-text` |  |
| hover | Primary background `color.action.primary-hover`; other variants add `shadow.low` | Cursor changes; not the only cue |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px | Always visible, never removed |
| active | Hover colours, shifted 1 px down | Instant, no animation |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow | Exempt from contrast; not focusable. When the reason matters (checkout incomplete) use aria-disabled and put the reason in text next to it |
| busy | Label replaced by verb in progress (for example Placing your order), spinner with text, button inert | UX-1: shown within 1 second; not a separate interactive state |

## Accessibility
- Role: native `button` element (links that navigate use `a`)
- Keyboard: Enter and Space activate; Tab reaches it in reading order
- Accessible name: its visible text label; icon-only buttons are not allowed
- Target size: 44 (`size.target-touch`) high, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.action.primary`, `color.action.primary-hover`, `color.action.primary-text`, `color.action.danger`, `color.action.danger-text`, `color.surface.default`, `color.text.secondary`, `color.border.subtle`, `color.focus.ring`, `space.2`, `space.4`, `radius.md`, `font.size.md`, `font.weight.semibold`, `shadow.low`, `size.target-touch`, `size.focus-ring-width`, `motion.duration.fast`.

## Reference markup
```html
<button data-component="button" data-variant="primary" style="background: var(--color-action-primary); color: var(--color-action-primary-text); padding: var(--space-2) var(--space-4); border-radius: var(--radius-md); min-height: var(--size-target-touch); font-weight: var(--font-weight-semibold); border: 0;">Place order</button>
```

## Composition
Used in forms, dialogs, tables, cards, the cart and checkout.
