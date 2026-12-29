# Journey: P4 Support agent (future persona)

Discovery lineage: step 5 of 14 | Upstream: docs/product/personas.md, docs/product/opportunity-map.md | Date: 2026-10-08

Persona: P4 Support agent - FUTURE persona. Trigger: order volume exceeds what the operator can handle alone (ASSUMPTION: about 100 disputes a month). Not in the first release.

## Iteration history
| Iteration | Change | Reason |
|---|---|---|
| 0 | Initial draft | Skill 05 |

## Journey J1: Resolve a customer or seller case
Trigger: a case is opened by a customer or seller. Outcome: the case is answered or resolved within the agreed time.

| Step | Persona action | System response | Stories |
|---|---|---|---|
| 1 | Open the case queue | Cases listed by age and urgency | US-P4-01 |
| 2 | Resolve a case | Reply, refund within limit or escalation recorded | US-P4-02 |

**US-P4-01 View the case queue** (Could) — As a support agent, I want to see open cases oldest first, so that none waits too long.
- Given cases are open When I open the queue Then I see each case with age, type and parties, oldest first.
- Pain solved: OPP-7, disputes left unsettled at volume.

**US-P4-02 Resolve or escalate a case** (Could) — As a support agent, I want to reply, refund within my limit or escalate to the operator, so that cases are closed correctly.
- Given I have opened a case When I reply, refund up to my limit or escalate Then the decision is recorded, both parties are notified and a refund above my limit is blocked.
- Pain solved: OPP-5 and OPP-7, trust depends on problems being settled.
