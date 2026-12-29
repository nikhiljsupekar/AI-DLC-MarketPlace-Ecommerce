# ADR 0004: Keep the payment provider and the category model replaceable

Status: Proposed (Architect default, 2026-10-08; depends on Product Manager decisions D1 and D5, both Proposed)

## Context
D5 (hosted checkout of one established payment provider) and D1 (a niche of related categories in one country) are Proposed and not accepted. Each affects the domain model and checkout most. The provider is not chosen (PRD gap G4) and whether its page is embedded or redirected is open. NFR-8 forbids storing or logging card numbers.

## Decision
Payment is one bounded context behind an anticorruption layer: only it knows the provider, and it stores only the provider's reference and outcome. Payment confirmation arrives as a signed notification from the provider and is processed idempotently. Categories and the extra fields of listings are data in Catalogue, not fixed in code or layout, so a niche or general catalogue needs no structural change.

## Consequences
- Choosing or changing the provider, or going from embed to redirect, changes one context and the checkout frame only.
- Category changes do not need a release.
- One extra translation layer and one extra document type per boundary are accepted as cost.
- If D5 or D1 is decided otherwise, this record is revisited; own card handling is rejected by NFR-8.
