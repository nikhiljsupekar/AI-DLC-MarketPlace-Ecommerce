# Component: photo-uploader

Discovery lineage: step 4 of 6 | Upstream: design-brief.md, ux-guidelines.md, tokens/tokens.json | Date: 2026-10-08

Level: organism
Introduced: 1.0.0
Interactive: yes

## Purpose
Add, order and remove listing photos with their limits. Serves US-P1-03, NFR-18 (5 MB per image, 8 images), UX-1 (progress) and UX-9 (file-specific errors).

## Anatomy
Drop area with a 'Choose photos' button, limit text '8 photos, up to 5 MB each', thumbnail list with alt text field, Move earlier, Move later, Remove buttons, per-file progress and error.

## Variants
| Variant | When to use |
|---|---|
| empty | Only the drop area |
| filled | Thumbnails with controls; the first photo is labelled 'Main photo' |

## States
| State | Appearance (tokens) | Notes |
|---|---|---|
| default | Drop area dashed 1 px `color.border.default` on `color.surface.subtle` |  |
| hover | Drop area border `color.action.primary` when a file is dragged over |  |
| focus | 2 px outline (`size.focus-ring-width`) in `color.focus.ring`, offset 2 px on the Choose photos button and each thumbnail control |  |
| active | Controls show their own active state |  |
| disabled | Text `color.text.secondary`, border `color.border.subtle`, no shadow once 8 photos are added, with the text 'Maximum 8 photos reached' |  |
| uploading | Progress bar `color.action.primary` on `color.border.subtle` with text '60 percent' | UX-1 |
| error | File row with `color.feedback.error` text and icon: 'photo.jpg is over 5 MB. Choose a smaller file' | UX-9 |

## Accessibility
- Role: a native file input behind a button; thumbnail list is a `ul`; progress uses `progressbar`; errors in a live region
- Keyboard: Enter or Space on Choose photos opens the file chooser; reorder and remove are buttons reached by Tab (no drag-only action)
- Accessible name: 'Choose photos'; each control names its photo, for example 'Move Mug front view earlier'
- Target size: 44 (`size.target-touch`), at least 24
- Focus: visible indicator with at least 3:1 contrast against the surface (`color.focus.ring` meets 3:1 on every surface in both themes)

## Tokens
`color.surface.subtle`, `color.border.default`, `color.border.subtle`, `color.action.primary`, `color.feedback.error`, `color.text.primary`, `color.text.secondary`, `color.focus.ring`, `space.2`, `space.4`, `radius.md`, `font.size.sm`, `font.size.md`, `size.border-width`, `size.target-touch`, `size.focus-ring-width`.

## Reference markup
```html
<div data-component="photo-uploader" style="border: var(--size-border-width) dashed var(--color-border-default); background: var(--color-surface-subtle); border-radius: var(--radius-md); padding: var(--space-5); color: var(--color-text-primary);"><button type="button" style="min-height: var(--size-target-touch);">Choose photos</button><p style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">8 photos, up to 5 MB each</p></div>
```

## Composition
Contains button, alert, form-field (alt text), text-input.
