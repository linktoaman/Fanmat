# FanMate pilot release checks

Use this checklist for release candidates, not as proof that checks have
passed. The [ARD](ard.md) sets the technical gates, the [PRD](prd.md) sets
the pilot scope, and the [operations runbook](pilot-operations.md) describes
deployment, recovery, and data handling.

## Decisions that block the next step

Record the decision, named approver, date, and approved reference for each
applicable gate. An open decision blocks its dependent activity; synthetic
bootstrap checks do not close these gates.

| Gate | Close before | Record and obtain approval from |
| --- | --- | --- |
| ARC-OQ-001 | Architecture sign-off | ARD version, ownership and sign-off; product and architecture leads. |
| ARC-OQ-002 | Provisioning | Approved cloud/services, region, supported PostgreSQL, IaC and key/secret controls; platform and engineering leads. |
| ARC-OQ-006 | Pilot data collection; approve restore controls before recovery rehearsal | Classifications, applicable obligations, deletion and backup expiry deadlines, provider retention, exception controls, de-identification review, isolated restore and snapshot-independent replay; privacy and platform leads. |
| ARC-OQ-007 | Staging performance and recovery rehearsal | Peak concurrency, operation mix and measurement window, numeric RTO/RPO, monitoring and alerts, named engineering/venue responders and backups, fallback and coverage through follow-up; platform, engineering and venue operations leads. |
| ARC-OQ-008 | Contract and acceptance testing | Routes/payloads, browser and accessibility matrix, correlation/tracing approach and interrupted-request UX; engineering and QA leads. |
| ARC-OQ-010 | Release-gate verification | Approved build, lint, coverage, scan and SBOM tools, formats and evidence handling; engineering, QA and security reviewers. |

Close applicable venue and feature decisions on the [ARD schedule](ard.md#17-open-architecture-questions), including the approved roster and invitations, manual handoffs, outcome capture, Queue Radar rules and inventory, and Exit Smart mappings. Confirm venue and staff commitments before budget approval; select the game only after staff and workflows are ready. Do not require a live feed; close ARC-OQ-015 before testing one. Close ARC-OQ-017 and ARC-OQ-018 before a Safety Companion rehearsal; keep it off unless its enablement gate passes.

## Required candidate evidence

| Check | Pass condition and evidence to attach |
| --- | --- |
| Build and lint | Frontend and backend build/compile and lint pass. Record the approved commands, tool versions, status, and report locations for both stacks. |
| Tests and coverage | Attach applicable unit, PostgreSQL integration, contract, browser/accessibility, security, and pilot reporting results. Require at least **80% line coverage for backend domain and authorization code**. Record included paths, exclusions, covered/total lines, and the report. A bootstrap-only run or a repository-wide percentage does not prove the required scope. |
| Dependency and image scans | Scan dependencies and every release image; tie reports to the lockfiles, candidate and image digests. No unresolved **High or Critical** findings. Record disposition and rerun affected checks against fixed artifacts. |
| SBOM | Produce the release software bill of materials with the approved generator and format. Attach it with artifact IDs/digests so reviewers can match it to the scanned and deployed candidate. |
| Performance | At agreed peak staging load, core API **p95 ≤ 1 second** and **5xx rate < 1%** (ARD-OPS-001). Attach load configuration, the measurement window, dataset/setup, counts, aggregate and per-operation results, and timeout/transport failure counts. |
| Recovery and privacy | Attach the staging compatible rollback and isolated-restore exercise, deletion replay and non-disclosure test results, measured RTO/RPO versus approved targets, and venue reconciliation and fallback results. |
| Readiness | Verify invited and staff access isolation, event configuration, integration readiness, the five required journeys and their failure paths, and privacy and telemetry controls. Attach venue staffing and fallback rehearsal evidence. Record Safety Companion as disabled or attach separate enablement evidence. |

### Performance procedure

Run against synthetic staging data on managed PostgreSQL with a representative
mix of access/event-home calls, shared plans, swap proposals and staff actions,
lost-report submission and status, Queue Radar reads and wait submissions,
and Exit Smart options and recommendations. Include attendee/staff contention
and, if enabling Safety Companion, report intake, desk reads, and notice
publication and reads. Exercise slow, stale, and unavailable transportation
feeds separately; approved guidance must remain available with no feed.

Measure API requests at the same stated observation point throughout the
agreed window. Report p95 from request durations (not an average of endpoint
p95s) and 5xx count divided by the eligible request count, both for the mix
and by operation. Write down the denominator and treatment of timeouts and
transport failures in the approved measurement plan; report those failures
separately rather than hiding them as exclusions. Separate API performance
from venue Wi-Fi and staff handling time. Liveness checks are not a proxy for
core workflow performance.

### Rehearsal procedure

- Rehearse switching to the compatible rollback target. Restore a snapshot
  that predates a known synthetic deletion; replay records from outside that
  snapshot before reopening. Verify no deleted parent, linked history or
  export is accessible and a permitted control record still works. Exercise
  the blocked-reopen path for missing replay evidence. Measure RTO and RPO
  as defined in the operations runbook and compare with approved targets.
- Exercise interrupted requests and safe retries, overlapping seat claims,
  ambiguous venue updates, duplicate notification work and repeated wait
  submissions. Reconcile against authoritative venue records before resuming
  affected workflows. Verify venue help when the app is unavailable, Queue
  Radar inventory changes and estimate withholding, and Exit Smart guidance
  for missing, stale or unavailable updates.
- If enabling Safety Companion, demonstrate staffed intake for all three
  report types, an unstaffed desk, unavailable and unconfirmed delivery
  (including a lost response after commit), no deferred replay, and both
  verified calling shortcuts. Demonstrate authorized in-app notice
  publication and a separate venue-wide channel. A committed inbox receipt
  is not dispatch. If the gate fails, keep the feature disabled and verify
  the five required journeys still work.

## Submit the release decision

Use the approved access-controlled evidence location (ARC-OQ-010). For each
check record the candidate commit and artifact IDs, configuration and schema
revisions, environment, date, operator, expected and observed result,
pass/fail or justified not-applicable status, and evidence reference. Remove
secrets and personal or venue record details; keep restricted audit and
reconciliation evidence separate. Record decision references, unresolved
findings, and remediation owners and recheck dates.

Engineering and QA confirm build, test, recovery and performance evidence;
security confirms scans and SBOM; privacy confirms retention and replay
controls; venue operations confirms staffing, rehearsal and fallback. Record
named approvals and the go/no-go decision. Missing or failing mandatory
evidence or open applicable decisions mean no launch. Re-run affected checks
after artifact or configuration changes. A local build or HTTP smoke check
does not substitute for pilot release evidence.
