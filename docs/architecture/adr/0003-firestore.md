# ADR 0003: Firestore as the primary database

Status: Proposed (derived on the user's instruction on 2026-10-08; asked on 2026-10-08 whether to accept it, the user answered "Not yet"; confirmation is open decision OD-1)

## Context
A serverless design on GCP needs a store whose cost follows use. Firestore is the only serverless database in the catalogue for GCP. Access is mostly by identifier and owner; browse and search read a copy shaped for the query; stock needs consistent concurrent updates (NFR-10); audit entries are appended and kept 12 months (NFR-16). Firestore has no native full-text search and limited ad hoc querying.

## Decision
Use Firestore as the primary database for every bounded context, with documents owned by one context each. Stock changes and order placement use transactions. Discovery keeps its own read-only product documents with normalised keyword tokens. Trade figures come from counters maintained from events.

## Consequences
- Cost follows operations and storage; there is no instance to size or pay for while idle.
- Query patterns must be designed up front; a new filter may need a new index and a changed document shape.
- Keyword search is limited to token matching (ADR-0005); a better search needs a new decision.
- The user must confirm or change this choice; the access patterns are assumptions (gap AG2).
