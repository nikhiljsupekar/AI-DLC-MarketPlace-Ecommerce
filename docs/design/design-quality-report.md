# Design Quality Report

Discovery lineage: step 6 of 6 | Upstream: design brief, guidelines, tokens, components, mockups | Date: 2026-10-08

**Overall: PASS** (7 of 7 automated checks passed)

## Automated checks
| Check | Result |
|---|---|
| Design brief | PASS |
| UX guidelines | PASS |
| Design tokens and contrast | PASS |
| Component library | PASS |
| Components required by the stories exist | PASS |
| Design system changelog | PASS |
| Mockups and screen inventory | PASS |

### Design brief: PASS
```text
OK. Brief carries all 31 stories, sources its context, and sets mode greenfield.
```

### UX guidelines: PASS
```text
OK. 16 guidelines, each protected, testable and sourced.
```

### Design tokens and contrast: PASS
```text
| Theme | Foreground | Background | Kind | Ratio | Needs | Result |
|---|---|---|---|---|---|---|
| light | text.primary | surface.default | text | 17.72:1 | 4.5:1 | PASS |
| light | text.secondary | surface.default | text | 10.44:1 | 4.5:1 | PASS |
| light | text.link | surface.default | text | 8.72:1 | 4.5:1 | PASS |
| light | border.default | surface.default | ui | 4.49:1 | 3.0:1 | PASS |
| light | focus.ring | surface.default | ui | 6.70:1 | 3.0:1 | PASS |
| light | action.primary | surface.default | ui | 6.70:1 | 3.0:1 | PASS |
| light | action.primary | surface.default | text | 6.70:1 | 4.5:1 | PASS |
| light | rating.star | surface.default | ui | 5.02:1 | 3.0:1 | PASS |
| light | text.primary | surface.subtle | text | 16.55:1 | 4.5:1 | PASS |
| light | text.secondary | surface.subtle | text | 9.75:1 | 4.5:1 | PASS |
| light | text.link | surface.subtle | text | 8.15:1 | 4.5:1 | PASS |
| light | border.default | surface.subtle | ui | 4.20:1 | 3.0:1 | PASS |
| light | focus.ring | surface.subtle | ui | 6.26:1 | 3.0:1 | PASS |
| light | action.primary | surface.subtle | ui | 6.26:1 | 3.0:1 | PASS |
| light | action.primary | surface.subtle | text | 6.26:1 | 4.5:1 | PASS |
| light | rating.star | surface.subtle | ui | 4.69:1 | 3.0:1 | PASS |
| light | text.primary | surface.raised | text | 17.72:1 | 4.5:1 | PASS |
| light | text.secondary | surface.raised | text | 10.44:1 | 4.5:1 | PASS |
| light | text.link | surface.raised | text | 8.72:1 | 4.5:1 | PASS |
| light | border.default | surface.raised | ui | 4.49:1 | 3.0:1 | PASS |
| light | focus.ring | surface.raised | ui | 6.70:1 | 3.0:1 | PASS |
| light | action.primary | surface.raised | ui | 6.70:1 | 3.0:1 | PASS |
| light | action.primary | surface.raised | text | 6.70:1 | 4.5:1 | PASS |
| light | rating.star | surface.raised | ui | 5.02:1 | 3.0:1 | PASS |
| light | action.primary-text | action.primary | text | 6.70:1 | 4.5:1 | PASS |
| light | action.primary-text | action.primary-hover | text | 8.72:1 | 4.5:1 | PASS |
| light | action.danger-text | action.danger | text | 6.47:1 | 4.5:1 | PASS |
| light | action.danger | surface.default | ui | 6.47:1 | 3.0:1 | PASS |
| light | feedback.error | surface.default | text | 6.47:1 | 4.5:1 | PASS |
| light | feedback.error | feedback.error-bg | text | 5.91:1 | 4.5:1 | PASS |
| light | text.primary | feedback.error-bg | text | 16.20:1 | 4.5:1 | PASS |
| light | feedback.success | surface.default | text | 5.01:1 | 4.5:1 | PASS |
| light | feedback.success | feedback.success-bg | text | 4.79:1 | 4.5:1 | PASS |
| light | text.primary | feedback.success-bg | text | 16.93:1 | 4.5:1 | PASS |
| light | feedback.warning | surface.default | text | 7.09:1 | 4.5:1 | PASS |
| light | feedback.warning | feedback.warning-bg | text | 6.84:1 | 4.5:1 | PASS |
| light | text.primary | feedback.warning-bg | text | 17.08:1 | 4.5:1 | PASS |
| light | feedback.info | surface.default | text | 8.72:1 | 4.5:1 | PASS |
| light | feedback.info | feedback.info-bg | text | 7.91:1 | 4.5:1 | PASS |
| light | text.primary | feedback.info-bg | text | 16.08:1 | 4.5:1 | PASS |
| dark | text.primary | surface.default | text | 18.37:1 | 4.5:1 | PASS |
| dark | text.secondary | surface.default | text | 11.95:1 | 4.5:1 | PASS |
| dark | text.link | surface.default | text | 9.56:1 | 4.5:1 | PASS |
| dark | border.default | surface.default | ui | 7.67:1 | 3.0:1 | PASS |
| dark | focus.ring | surface.default | ui | 9.56:1 | 3.0:1 | PASS |
| dark | action.primary | surface.default | ui | 7.26:1 | 3.0:1 | PASS |
| dark | action.primary | surface.default | text | 7.26:1 | 4.5:1 | PASS |
| dark | rating.star | surface.default | ui | 13.64:1 | 3.0:1 | PASS |
| dark | text.primary | surface.subtle | text | 16.55:1 | 4.5:1 | PASS |
| dark | text.secondary | surface.subtle | text | 10.76:1 | 4.5:1 | PASS |
| dark | text.link | surface.subtle | text | 8.62:1 | 4.5:1 | PASS |
| dark | border.default | surface.subtle | ui | 6.91:1 | 3.0:1 | PASS |
| dark | focus.ring | surface.subtle | ui | 8.62:1 | 3.0:1 | PASS |
| dark | action.primary | surface.subtle | ui | 6.54:1 | 3.0:1 | PASS |
| dark | action.primary | surface.subtle | text | 6.54:1 | 4.5:1 | PASS |
| dark | rating.star | surface.subtle | ui | 12.29:1 | 3.0:1 | PASS |
| dark | text.primary | surface.raised | text | 13.91:1 | 4.5:1 | PASS |
| dark | text.secondary | surface.raised | text | 9.05:1 | 4.5:1 | PASS |
| dark | text.link | surface.raised | text | 7.25:1 | 4.5:1 | PASS |
| dark | border.default | surface.raised | ui | 5.81:1 | 3.0:1 | PASS |
| dark | focus.ring | surface.raised | ui | 7.25:1 | 3.0:1 | PASS |
| dark | action.primary | surface.raised | ui | 5.50:1 | 3.0:1 | PASS |
| dark | action.primary | surface.raised | text | 5.50:1 | 4.5:1 | PASS |
| dark | rating.star | surface.raised | ui | 10.33:1 | 3.0:1 | PASS |
| dark | action.primary-text | action.primary | text | 7.26:1 | 4.5:1 | PASS |
| dark | action.primary-text | action.primary-hover | text | 9.56:1 | 4.5:1 | PASS |
| dark | action.danger-text | action.danger | text | 10.36:1 | 4.5:1 | PASS |
| dark | action.danger | surface.default | ui | 10.36:1 | 3.0:1 | PASS |
| dark | feedback.error | surface.default | text | 10.36:1 | 4.5:1 | PASS |
| dark | feedback.error | feedback.error-bg | text | 9.43:1 | 4.5:1 | PASS |
| dark | text.primary | feedback.error-bg | text | 16.71:1 | 4.5:1 | PASS |
| dark | feedback.success | surface.default | text | 14.01:1 | 4.5:1 | PASS |
| dark | feedback.success | feedback.success-bg | text | 10.62:1 | 4.5:1 | PASS |
| dark | text.primary | feedback.success-bg | text | 13.92:1 | 4.5:1 | PASS |
| dark | feedback.warning | surface.default | text | 13.64:1 | 4.5:1 | PASS |
| dark | feedback.warning | feedback.warning-bg | text | 11.87:1 | 4.5:1 | PASS |
| dark | text.primary | feedback.warning-bg | text | 15.98:1 | 4.5:1 | PASS |
| dark | feedback.info | surface.default | text | 9.56:1 | 4.5:1 | PASS |
| dark | feedback.info | feedback.info-bg | text | 8.31:1 | 4.5:1 | PASS |
| dark | text.primary | feedback.info-bg | text | 15.95:1 | 4.5:1 | PASS |
OK. 119 tokens valid; 80 contrast checks pass across 2 themes.
```

### Component library: PASS
```text
OK. 33 component specs complete and consistent with the tokens.
```

### Components required by the stories exist: PASS
```text
Mode: greenfield. 33 components needed by the stories.
REUSE alert  (stories: US-P1-01, US-P1-02, US-P1-03, US-P1-05, US-P1-07, US-P1-08, US-P2-02, US-P2-04, US-P2-06, US-P2-07, US-P2-08, US-P2-10, US-P2-11, US-P3-01, US-P3-02, US-P3-03)
REUSE breadcrumb  (stories: US-P2-01, US-P2-04)
REUSE button  (stories: US-P1-01, US-P1-02, US-P1-03, US-P1-04, US-P1-05, US-P1-07, US-P1-08, US-P2-03, US-P2-04, US-P2-06, US-P2-07, US-P2-08, US-P2-10, US-P2-11, US-P3-01, US-P3-02, US-P3-03, US-P3-04)
REUSE cart-line-item  (stories: US-P2-06)
REUSE category-nav  (stories: US-P2-01)
REUSE checkbox  (stories: US-P1-01, US-P2-03)
REUSE console-shell  (stories: US-P1-01, US-P1-02, US-P1-04, US-P1-05, US-P1-06, US-P1-07, US-P1-08, US-P1-09, US-P3-01, US-P3-02, US-P3-03, US-P3-04, US-P3-05)
REUSE data-table  (stories: US-P1-04, US-P1-05, US-P1-06, US-P1-07, US-P1-08, US-P1-09, US-P2-09, US-P3-01, US-P3-02, US-P3-03, US-P3-04, US-P3-05)
REUSE empty-state  (stories: US-P1-06, US-P1-09, US-P2-01, US-P2-02, US-P2-06, US-P2-09, US-P3-05)
REUSE fee-preview  (stories: US-P1-11)
REUSE filter-panel  (stories: US-P2-03)
REUSE form-field  (stories: US-P1-01, US-P1-02, US-P2-07, US-P2-08, US-P2-10, US-P2-11, US-P3-01)
REUSE modal-dialog  (stories: US-P1-04, US-P1-08, US-P3-01, US-P3-02, US-P3-03, US-P3-04)
REUSE order-summary  (stories: US-P2-06, US-P2-08)
REUSE order-timeline  (stories: US-P2-09, US-P3-04)
REUSE pagination  (stories: US-P1-06, US-P1-09, US-P2-01, US-P2-02, US-P2-09)
REUSE photo-uploader  (stories: US-P1-03)
REUSE price-display  (stories: US-P1-02, US-P1-09, US-P1-11, US-P2-01, US-P2-02, US-P2-04)
REUSE product-card  (stories: US-P2-01, US-P2-02, US-P2-03)
REUSE product-gallery  (stories: US-P2-04)
REUSE quantity-stepper  (stories: US-P2-04, US-P2-06)
REUSE radio-group  (stories: US-P2-08)
REUSE rating  (stories: US-P2-04, US-P2-05, US-P2-11)
REUSE search-bar  (stories: US-P2-02)
REUSE select  (stories: US-P1-02, US-P2-03, US-P2-08, US-P2-10)
REUSE seller-badge  (stories: US-P2-01, US-P2-04, US-P2-05)
REUSE site-header  (stories: US-P2-01, US-P2-02, US-P2-04, US-P2-06, US-P2-07, US-P2-08, US-P2-09)
REUSE sort-control  (stories: US-P2-03)
REUSE stat-card  (stories: US-P3-05)
REUSE status-badge  (stories: US-P1-01, US-P1-04, US-P1-06, US-P1-07, US-P1-08, US-P2-09, US-P2-10, US-P3-02, US-P3-03, US-P3-04)
REUSE stepper  (stories: US-P1-02, US-P2-08)
REUSE text-input  (stories: US-P1-01, US-P1-02, US-P1-05, US-P1-07, US-P1-11, US-P2-07, US-P2-08, US-P3-01)
REUSE textarea  (stories: US-P1-02, US-P2-10, US-P2-11, US-P3-02, US-P3-03, US-P3-04)
```

### Design system changelog: PASS
```text
OK. Changelog consistent: 1 releases, newest 1.0.0, 33 components accounted for.
```

### Mockups and screen inventory: PASS
```text
OK. 79 mockups; all 31 stories have a screen or a stated reason.
```

## Design system changes in this release
## 1.0.0 - 2026-10-08
Mode: greenfield
Stories: US-P1-01, US-P1-02, US-P1-03, US-P1-04, US-P1-05, US-P1-06, US-P1-07, US-P1-08, US-P1-09, US-P1-11, US-P2-01, US-P2-02, US-P2-03, US-P2-04, US-P2-05, US-P2-06, US-P2-07, US-P2-08, US-P2-09, US-P2-10, US-P2-11, US-P3-01, US-P3-02, US-P3-03, US-P3-04, US-P3-05
- Added component: alert
- Added component: breadcrumb
- Added component: button
- Added component: cart-line-item
- Added component: category-nav
- Added component: checkbox
- Added component: console-shell
- Added component: data-table
- Added component: empty-state
- Added component: fee-preview
- Added component: filter-panel
- Added component: form-field
- Added component: modal-dialog
- Added component: order-summary
- Added component: order-timeline
- Added component: pagination
- Added component: photo-uploader
- Added component: price-display
- Added component: product-card
- Added component: product-gallery
- Added component: quantity-stepper
- Added component: radio-group
- Added component: rating
- Added component: search-bar
- Added component: select
- Added component: seller-badge
- Added component: site-header
- Added component: sort-control
- Added component: stat-card
- Added component: status-badge
- Added component: stepper
- Added component: text-input
- Added component: textarea
- Added token: initial neutral placeholder set (119 tokens, light and dark themes, 80 contrast checks pass); no brand supplied (PRD gap G5)
- Approvals: none required (first release, no breaking change)

## WCAG 2.2 criteria covered
| Criterion | Method | Limit |
|---|---|---|
| 1.4.3 Contrast (Minimum) | Automated: every declared text pair in every theme (check_tokens) | Token pairs only; real compositions on images or gradients are not checked |
| 1.4.11 Non-text Contrast | Automated: declared UI component, border and focus pairs (check_tokens) | Declared pairs only |
| 2.5.8 Target Size (Minimum) | Automated: size.target-min and each interactive spec's Target size at least 24 px (check_tokens, check_components) | Specified size, not the rendered size |
| 3.1.1 Language of Page | Automated: <html lang> in each mockup (check_mockups) | Mockups only |
| 2.4.2 Page Titled | Automated: <title> in each mockup (check_mockups) | Mockups only |
| 1.1.1 Non-text Content | Automated: alt present on images in mockups (check_mockups) | Presence, not quality of the text |
| 1.3.1, 2.1.1, 4.1.2 Structure, keyboard, name/role/value | Specified: role, keyboard and accessible name per interactive component (check_components) | Specification only; behaviour of the built UI is not verified |

## Needs human or tool review (not covered by automation)
- 1.4.1 Use of Colour: needs a human look at each screen
- 1.4.4 Resize Text and 1.4.10 Reflow: need rendering at zoom and narrow widths
- 2.4.7 Focus Visible and 2.4.11 Focus Not Obscured: need the built UI
- 3.3.x Error identification and suggestion: wording needs human review
- Screen reader behaviour and cognitive load: need assistive-technology and user testing
- Real-user usability: not possible for an agent (gap G1)

## Manual review added after the generated checks
Method: heuristic review of the mockups against Nielsen's 10 heuristics, plus a rendering test of all 79 mockups in Chromium (Playwright for Python) at 360, 768 and 1920 px that measured horizontal page scroll and the height of buttons, inputs and selects. Result of the rendering test: no horizontal page scroll and no control under 24 px high (one console table page overflowed at 360 px during testing, was fixed in the mockup layout and retested). This test is not part of the generated checks and does not replace them.
| Heuristic | Finding | Guideline | Status |
|---|---|---|---|
| 1 Visibility of system status | Loading, in-progress (checkout) and upload states are drawn | UX-1, UX-14 | No issue |
| 2 Match with the real world | Glossary words used (listing, order, payout, approved seller) | UX-2 | No issue |
| 3 User control and freedom | Undo shown on cart removal; Cancel on every dialog; Back on listing steps | UX-3 | No issue |
| 4 Consistency and standards | One table, one dialog and one status-badge pattern across consoles | UX-4 | No issue |
| 5 Error prevention | Confirm buttons disabled until a 10 character reason; Place order disabled while busy | UX-5, UX-16 | No issue |
| 6 Recognition rather than recall | Seller rating and stock on card and page; active filters as chips | UX-6 | No issue |
| 7 Flexibility and efficiency | Keyboard path is specified in component specs, not provable in static mockups | UX-7 | Needs built UI review |
| 8 Aesthetic and minimalist design | Product card has 5 items; listing steps have at most 3 fields | UX-8 | No issue |
| 9 Recover from errors | Error variants show what happened, why and next step | UX-9 | No issue |
| 10 Help and documentation | Fee preview, return rule and approval status shown where used | UX-10 | No issue |
| Deviation | Tables scroll at 360 px in mockups; data-table spec says rows stack as cards | UX-15 | Accepted (UX-15 allows both); Architect builds the card variant |
| Deviation | Media-query breakpoints are repeated as numbers in mockups | none | Architect generates them from tokens |

## Open design questions
| Question | Owner | Needed by |
|---|---|---|
| Brand name, wordmark, palette and type face (neutral placeholder used; PRD gap G5) | Product owner | Before visual sign-off |
| Is a dark theme wanted in release 1? (tokens defined, mockups light only) | Product owner | Before front-end build starts |
| Accept decisions D1 to D13, all Proposed (D1, D4 and D5 change the design most) | Product owner | Before the Architect fixes the domain model |
| Payment provider and whether its hosted page embeds or redirects (PRD gap G4) | Product owner and Architect | Before checkout sign-off |
| Designed templates for emails and notifications | Product Manager | Before notification build |
| Legal wording on screens (PRD gap G3, D6) | Product owner with legal adviser | Before the pilot opens |
| Screens for the 5 deferred Could stories | Product Manager | When RM-5 to RM-8 enter Now |
| Outcome statement confirmation | Product owner | Before the design brief is accepted |
| Real-user validation of any screen (gap G1, no research per PRD gap G2) | Product owner | Before the pilot opens |
