# Component: stepper

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: no

## Purpose
Shows the steps of a multi-step flow and the current one. Serves US-P1-02 (listing form steps) and US-P2-08 (checkout parts) and UX-8 (6 fields per step).

## Anatomy
Ordered list of steps, each with number, label and state text (Done, Current, Next).

## Variants
| Variant | When to use |
|---|---|
| horizontal | At 768 px and wider |
| compact | At 360 px: 'Step 2 of 4: Photos' |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Done steps show a tick and 'Done' in `color.feedback.success`; current step has a filled `color.action.primary` circle and the text 'Current step'; next steps `color.text.secondary` | Not colour alone: text on every step |

## Accessibility
- Role: `ol` with aria-current step on the current item
- Keyboard: not interactive; completed steps may link back when the flow allows (they are then ordinary links)
- Accessible name: 'Step 2 of 4: Photos, current step'
- Target size: not interactive (linked completed steps have at least 24 px)
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.action.primary`, `color.action.primary-text`, `color.feedback.success`, `color.text.primary`, `color.text.secondary`, `color.border.default`, `space.2`, `space.4`, `radius.pill`, `font.size.sm`, `font.weight.medium`, `size.target-min`.

## Reference markup
```html
<ol data-component="stepper" style="display: flex; gap: var(--space-4); list-style: none; padding: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary);"><li style="color: var(--color-feedback-success);">1 Details (Done)</li><li aria-current="step" style="color: var(--color-text-primary); font-weight: var(--font-weight-medium);">2 Photos (Current step)</li><li>3 Price and fees</li></ol>
```

## Composition
Placed at the top of the listing form and checkout.
