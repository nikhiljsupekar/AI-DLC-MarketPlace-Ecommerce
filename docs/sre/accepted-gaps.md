# Accepted detection gaps

User decision: 2026-11-16, source: user (answer in the main session). The MTTD target stays at 5 minutes. The fastest page of the three solutions below detects a total outage later than that target, because of the delay of the metric they are paged on (Identity Platform consumed-API metric 1860 s, Cloud Load Balancing 270 s, Firestore 300 s). This is an accepted gap, not a pass: the finding stays in the Gaps section of docs/sre/detection-recovery-plan.md, in the count of solutions detected within the target and in the production readiness review. A faster page source (a synthetic probe or a log-based page) remains open, owner: SRE.

Format: `- service | computed seconds | reason`. An entry counts only while the computed seconds are exactly equal.

- identity-service | 1972 | Identity Platform consumed-API metric delayed 1860 s
- image-store | 382 | Cloud Load Balancing metric delayed 270 s
- marketplace-store | 412 | Firestore metric delayed 300 s
