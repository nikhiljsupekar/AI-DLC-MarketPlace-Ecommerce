# Component: alert

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: molecule
Introduced: 1.0.0
Interactive: yes

## Purpose
Tells the user about the result of an action or a problem on the page. Serves UX-1, UX-9, UX-10 and the feedback rules; used in 16 stories including US-P1-03, US-P2-08, US-P3-02.

## Anatomy
Container, icon, title (optional), message text, optional action link, optional close button.

## Variants
| Variant | When to use |
|---|---|
| error | Something failed: role alert |
| warning | Needs attention before continuing |
| success | Action completed: role status |
| info | Neutral fact or policy, for example the 14-day return rule |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container background the matching -bg token, left border 4 px in the matching feedback colour, text `color.text.primary`, icon and title in the feedback colour |  |
| hover | Close button background `color.surface.subtle` |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px on the close button or action link |  |
| active | Close button shifted 1 px |  |
| disabled | Not applicable: an alert is never inactive |  |

## Accessibility
- Role: `alert` for error and warning that appear without user action, `status` for success and info
- Keyboard: Tab reaches the action link and close button; Escape closes a dismissible alert
- Accessible name: title and message text; the close button is named 'Dismiss message'
- Target size: 44 (`size.target-touch`) for the close button, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.feedback.error`, `color.feedback.error-bg`, `color.feedback.success`, `color.feedback.success-bg`, `color.feedback.warning`, `color.feedback.warning-bg`, `color.feedback.info`, `color.feedback.info-bg`, `color.text.primary`, `color.surface.subtle`, `color.focus.ring`, `space.3`, `space.4`, `radius.md`, `font.size.md`, `font.weight.semibold`, `size.icon-md`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<div data-component="alert" data-variant="error" role="alert" style="background: var(--color-feedback-error-bg); color: var(--color-text-primary); border-left: 4px solid var(--color-feedback-error); padding: var(--space-3) var(--space-4); border-radius: var(--radius-md);"><strong style="color: var(--color-feedback-error);">We could not place your order.</strong> Your card was not charged. Try again, or use another card.</div>
```

## Composition
Placed at the top of a form or beside the field; contains button or link as its action.
