# Component: modal-dialog

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: organism
Introduced: 1.0.0
Interactive: yes

## Purpose
Confirms a destructive or consequential step and collects a reason. Serves US-P1-04, US-P1-08, US-P3-01 to US-P3-04, UX-3 and UX-16.

## Anatomy
Backdrop, dialog container, title, body text naming the item, optional reason textarea, Cancel and confirm buttons.

## Variants
| Variant | When to use |
|---|---|
| confirm | Title, sentence, Cancel and a specific verb button |
| reason | Adds a required reason textarea; the confirm button stays disabled until 10 characters |
| form | Hosts a short form such as the mobile filters |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Container `color.surface.raised`, `radius.lg`, `shadow.high`; the backdrop dims the page with an overlay element whose opacity is set in CSS, not a token colour with alpha |  |
| hover | Buttons use their own hover |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px; focus starts on the first control (Cancel for destructive dialogs) and is trapped |  |
| active | Buttons use their own active state |  |
| disabled | Confirm button disabled until requirements are met, reason stated in text |  |

## Accessibility
- Role: `dialog` with aria-modal true, labelled by its title
- Keyboard: Tab and Shift+Tab cycle inside; Escape closes (same as Cancel); focus returns to the triggering control
- Accessible name: the dialog title
- Target size: 44 (`size.target-touch`) for buttons, at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.raised`, `color.surface.default`, `color.text.primary`, `color.focus.ring`, `space.4`, `space.5`, `radius.lg`, `shadow.high`, `font.size.lg`, `font.weight.semibold`, `size.container-max`, `size.target-touch`, `size.focus-ring-width`, `motion.duration.normal`.

## Reference markup
```html
<div data-component="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title" style="background: var(--color-surface-raised); color: var(--color-text-primary); border-radius: var(--radius-lg); box-shadow: var(--shadow-high); padding: var(--space-5); max-width: 480px;"><h2 id="dlg-title" style="font-size: var(--font-size-lg);">Unpublish Ceramic mug?</h2><p>Customers will no longer see this listing. You can publish it again at any time.</p><button type="button">Cancel</button> <button type="button">Unpublish listing</button></div>
```

## Composition
Contains button, textarea, form-field; opened from data-table row actions and forms.
