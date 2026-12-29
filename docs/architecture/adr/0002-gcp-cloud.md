# ADR 0002: GCP as the cloud

Status: Accepted (the user's answer of 2026-10-08: "GCP")

## Context
The solution must run on exactly one cloud. The user chose GCP. The payment provider's hosted page (D5, Proposed) sits outside the cloud and is reached by redirect or embed.

## Decision
Use Google Cloud Platform for every component: compute, data, storage, messaging, identity, security, observability and delivery. Do not mix clouds.

## Consequences
- All later documents name Google Cloud services only (catalogue in the architecture skills).
- Data residency follows the region chosen later; none is stated yet, so a single region of the pilot country is assumed (gap).
- A later move to another cloud would be a new decision and would redo every persona design.
