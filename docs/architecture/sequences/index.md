# Top Journeys: E-commerce Marketplace

Discovery lineage: step 5 of 9 | Upstream: mvp-scope.md, journeys | Date: 2026-10-08

Selected by `select_top_journeys.py` from the Product Manager's MVP scope: stories ranked by MoSCoW bucket then RICE, journeys ranked by their best story. The ranking rests on the Product Manager's RICE scores, which are judgement and unvalidated; all PM decisions are Proposed. The support agent journey (P4-J1) has only Could stories and is not selected.

## Top journeys
| Rank | Journey | Persona | Best story | Sequence file |
|---|---|---|---|---|
| 1 | P2-J1 | P2 | US-P2-04 | `seq-01-customer-browse-and-pay.md` |
| 2 | P1-J1 | P1 | US-P1-04 | `seq-02-seller-publish-and-ship.md` |
| 3 | P3-J1 | P3 | US-P3-01 | `seq-03-operator-commission-and-approval.md` |

## Assumptions
- The hosted payment page of the payment provider is shown as an external actor, not a container of this system, because the provider is not chosen (D5 Proposed, PRD gap G4); embed or redirect is open and does not change the order of messages.
- Each diagram covers the stories of its journey that cross containers most; the persona designs hold the full process.
