# ADR 0005: Keyword search over stored tokens for the pilot

Status: Proposed (Architect default, 2026-10-08; to be tested against NFR-2 in the stage environment)

## Context
Search must answer within 1 second for 95% of searches on 50000 listings, with server-side search, filter and sort (NFR-2, D9). Firestore has no native full-text search and no other search product is in the GCP catalogue used for this chain.

## Decision
Each product document in Discovery stores normalised tokens of its title and description. A keyword search matches tokens, then filters by category, price range and rating and sorts, in pages of 24 on the server. Matching is exact on tokens plus prefix of the last token; no fuzzy matching or relevance ranking beyond a simple order is promised.

## Consequences
- No extra service to pay for or run; fits the pay-as-usage-grows rule.
- Search quality is basic; typos and synonyms are not handled.
- If the load test fails NFR-2 or search quality is judged too low, a new decision on a search product is required, and the catalogue of allowed services must change first.
- Search index writes add cost to each listing change.
