# Project Setup Instructions

This file guides the development of a new application from directions, technology, development, build and observability points of view. It is read first by every skill of every AI-DLC plugin.

How it works:
- Fill in what you already know. A value written here is your decision: the skills use it and do not ask you again.
- Leave an entry blank when you want the skills to ask you or to use their defaults. A blank entry is not an answer.
- What you say in the conversation overrides this file for that run. An earlier role's recorded decision stays valid until you change it here or in the conversation.
- Keep the headings and the `Name:` form of the entries; skills look for them. Add your own lines freely under any section.
- Never write secrets, keys or passwords in this file.

## Product point of view
Direction: what the application is for and for whom.
- Product name:
- Vision (one sentence):
- Target users and personas:
- Business outcome and how it is measured:
- Goals:
- Non-goals:
- Launch constraints (dates, budget, regulation):
- Where the idea, research or requirements already live:

## Architect point of view
Technology direction: the shape of the system.
- Cloud provider (AWS or GCP):
- Scaling model (pay as usage grows, or pre-provisioned):
- Architecture style (serverless, microservices, other):
- Database preference:
- Security and compliance baseline:
- Integration and data residency constraints:
- Architecture decisions already made:

## Developer point of view
Development: how the code is written and tested.
- Backend language and runtime:
- Frontend framework (React or Angular):
- Repository layout:
- Coding standards and linters:
- Unit and integration test approach:
- Performance load (requests per minute and duration):
- Libraries or services to use or to avoid:

## QA point of view
Quality: how the product is proven.
- End-to-end framework (Playwright, Selenium or Cypress):
- Test environments and test data:
- Coverage and quality gates:
- Accessibility target:
- Synthetic monitoring approach:
- Defect severities and who triages:

## DevOps point of view
Build and release: how code reaches users.
- CI/CD platform:
- Environments and promotion order:
- Release branch:
- Production approver:
- Stage trigger (automatic after perf, or manual approval):
- Rollback policy (automatic on a failed production check, or manual):
- Infrastructure as code tool and state location:
- Secrets and credentials handling:

## SRE point of view
Observability: how the running product is watched and recovered.
- Availability target:
- Latency targets:
- Environments with alarms and dashboards (stage and prod, or all five environments):
- Notification channel (email, email and chat, or email, chat and a paging service):
- On-call responder:
- Error budget policy:
- MTTD target (minutes):
- MTTR target (minutes):
- Logging, metrics and tracing tools:
