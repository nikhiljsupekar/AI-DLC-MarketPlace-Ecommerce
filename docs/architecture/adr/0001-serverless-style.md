# ADR 0001: Serverless style from the pay-as-usage-grows model

Status: Accepted (the user's answer of 2026-10-08: "Pay as usage grows")

## Context
The marketplace is a pilot with no volume data: 500 concurrent users and 50000 listings are a Proposed default (D9), and the riskiest assumptions about demand are untested. Traffic is likely uneven. The user chose a system whose cost follows usage rather than reserved capacity.

## Decision
Use a serverless architecture: compute that is billed by use and scales to zero when idle, with usage-priced managed data and messaging. This follows the user's rule that "Pay as the usage grows" gives a serverless style (Cloud Run request-based billing, https://cloud.google.com/run/pricing).

## Consequences
- Idle cost is near zero and capacity follows load without planning.
- Cold starts and per-request limits must be handled in the persona designs and the performance targets (NFR-1 to NFR-3).
- Long-running work is split into short steps joined by messages.
- Sustained high load may later make reserved capacity cheaper; that would be a new decision and a new answer.
