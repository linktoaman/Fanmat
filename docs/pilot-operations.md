# FanMate pilot operations

Use this runbook with the [PRD](prd.md), [ARD](ard.md), and
[release checks](release-checks.md). It covers one invited adult game, with
React and FastAPI served from one public origin. Venue systems remain the
authority for official seat assignments, found inventory, and property release.
The procedures below do not approve an environment, provider, or policy.

## Environments and deployment

| Environment | Data and access |
| --- | --- |
| Development | Synthetic data and local credentials only; local SQLite is suitable for bootstrap checks. |
| Test | Synthetic fixtures and dedicated test credentials and databases. Use isolated PostgreSQL for PostgreSQL-specific integration and concurrency checks. |
| Staging | Separate approved cloud resources, managed PostgreSQL, synthetic rehearsal data and test-only integrations. No production snapshots, identities, credentials, or attendee deliveries. |
| Pilot production | Managed PostgreSQL and approved integrations in the organization-approved cloud. Access is limited to the invited cohort, designated event staff, and authorized operators. |

- Separate network access, identities, keys, secrets, config, and monitoring and
  backup destinations by environment. Keep PostgreSQL off the public network;
  restrict connectivity to authorized workloads and scoped migration, backup,
  and restore identities. Confirm approved TLS, encryption at rest (including
  backups), key access and rotation, and secret delivery under ARC-OQ-002.
- Use approved infrastructure as code. Manage venue settings separately from
  code and secrets. Validate the event time zone, roster and event roles,
  approved meetup points, venue cutoffs, open-location inventory, and departure
  mappings. Authorize any inventory or guidance changes through venue operations.
  Keep Safety Companion off unless its separate release gate passes.
- Promote the same reviewed frontend and backend artifacts from staging.
  Record artifact IDs, environment/config revision, current and target Alembic
  revisions, and a tested rollback target. Verify the configured database is
  the intended managed PostgreSQL instance; do not deploy against the local
  SQLite fallback. Run [schema migrations](../backend/migrations/README.md)
  separately from startup using the restricted migration role.
- Before routing attendees, check the same-origin UI/API, database access and
  schema, event configuration, role isolation, and required integrations.
  `GET /api/health` proves process liveness only, not database, workflow, or
  venue readiness.

## Rollback, isolated restore, and reopening

1. Engineering declares the incident, records the time, halts promotion and
   pauses affected writes, workers, and exports as needed. Venue operations
   activates the agreed fallback and tells attendees how to get help.
2. Prefer switching to the previous **schema- and data-compatible** application
   and configuration. Check compatibility with both the deployed migration and
   persisted records before switching. Do not assume an application rollback
   reverses schema changes, restores deleted data safely, or undoes venue
   actions. Use only a rehearsed migration reversal or forward repair; if data
   recovery is needed, proceed with isolated restore.
3. Select an approved encrypted backup or point-in-time recovery point. Limit
   backup listing, reading, decryption, and restore to scoped operators; log
   access in restricted history and expire copies on the approved schedule.
   Restore to a restricted recovery network with dedicated credentials. Keep
   public and normal staff access, routine exports, worker execution, and
   provider egress disabled. Rehearse with synthetic snapshots in staging;
   only an authorized production recovery may handle live backups.
4. Fetch the authoritative deletion records (and approved exceptions) from the
   privacy-approved mechanism **outside the restored snapshot and its rollback
   boundary**. Confirm integrity and coverage from the recovery point through
   the reopening cutoff, including deletions due while service was down. Apply
   them repeatably to the restored data and linked copies, including history,
   reporting inputs, and regenerated exports. Reconcile inventoried copies and
   provider deletion status; never resend recovered work to a provider to
   reconstruct state. Record the replay checkpoint and verify that a repeat
   run leaves deleted data absent. Missing records, an unreconciled checkpoint,
   or failed checks block reopening. The storage, access, and retention of
   replay records themselves require ARC-OQ-006 approval; they must remain
   available while any backup that needs them can be restored.
5. While still isolated, verify known deleted test records are inaccessible
   through attendee and staff views/APIs and routine exports, including linked
   history. Check that lawful exceptions remain restricted and undeleted
   control records still work. For production recovery use restricted
   verification with no identifiable details in general release evidence.
   Reconcile in-flight claims, official seat changes, releases, and notification
   outcomes against their sources of truth before restarting staff workflows
   or outbound workers. Hold ambiguous seat claims for venue review; don't
   repeat completed external actions. If enabled, require confirmed current
   desk availability before reopening safety intake; do not replay unavailable
   or unconfirmed submissions or assume app notices reached venue channels.
6. Capture the recovery point, replay checkpoint, sanitized verification
   results, time to usable service (RTO), and gap between latest committed and
   recoverable state (RPO). Engineering signs off on compatibility and recovery,
   privacy confirms deletion/access checks, and venue operations confirms
   reconciliation and communications before reopening. Keep fallback active if
   a gate fails; restrict and expire recovery copies per the approved schedule.

## Retention inventory and purge

Start with ARD `DATA-001`–`DATA-010`. Inventory all copies, not just primary
tables: roster, event roles and auth state, group and reunion records, swap
consent/claims and attestations, lost-item reports and notification intent,
wait observations, Exit Smart measurement inputs, and (if enabled) safety
reports, notice history and reporter or staff linkage. Include attributable
workflow and diagnostic history, replicas, caches, backups, routine exports
and staging areas for those exports. Inventory held data and deletion options
for identity, email, hosting/monitoring, any authorized transportation feed,
and venue handoffs. Distinguish FanMate copies and linkable references from
venue-owned source records; do not copy ticket or ownership evidence.

Before a later module collects data, its owner registers each record and
history type, its source and copies/providers, linkage and classification,
permitted access, retention trigger and deadline, purge/expiry and replay
methods, exception owner, and verification evidence. Review the inventory with
privacy and platform leads when stores, exports, or integrations change.

1. After the approved measurement window and venue follow-up, derive needed
   aggregates in restricted access **before** source purge. Separate live
   outcomes from rehearsals and distinguish confirmed outcomes from plans or
   unresolved cases. Remove direct IDs, link keys, free text, and overly precise
   dimensions. Review small cohorts, rare combinations, repeated releases, and
   differencing across totals and breakdowns; combine or suppress cells and
   their revealing complements as needed. Retain or share only reviewed
   de-identified aggregates. Mark unsafe or insufficient results not measurable.
2. Register each required retention exception with its basis, scope, owner,
   approval, restricted access, review/expiry, and final disposition. Keep
   excepted material out of routine exports and analytics. Deadlines, small-cell
   policy, and exception process are decisions under ARC-OQ-006, not defaults.
3. By the approved deadline, purge identifiable sources and linkable history,
   derived copies and routine exports; verify provider deletion or approved
   expiry. Preserve only the minimum approved deletion evidence needed for
   replay. Keep backups restricted until expiry. Verify non-disclosure and log
   completion, exceptions, and failures without putting identifiers in general
   evidence. Escalate incomplete deletions to privacy and platform owners.

## Telemetry and incident ownership

- Use an allowlist: timestamp, environment/release, component, templated
  operation, duration, status/outcome, bounded error category, and for logs or
  traces an opaque request correlation ID generated or validated at trusted
  ingress. Never use request IDs as metric labels. Confirm propagation across
  FastAPI, database timings, and email adapter boundaries under ARC-OQ-008.
  Verify redaction at collection and export; exclude raw URLs/query strings,
  bodies, cookies, tokens, personal or venue record identifiers, ticket, item,
  pickup, and safety details, raw exceptions, and attendee-linked observations,
  selections, or feedback.
- Monitor request volume, latency and 5xx, auth/email failures, stuck claims,
  pending reconciliation, and lost-and-found queue health. Distinguish optional
  feed faults and staleness from recommendation errors. If enabled, track desk
  availability, intake failures and confirmed inbox writes separately; a write
  is not a response, and an app notice is not venue-wide delivery.
- Keep attributable history in a separate, restricted store and access path.
  Capture authorized actor, event, action, time, workflow revision, outcome,
  and only the approved reconciliation references for privileged or critical
  actions. Apply the same inventory, access, retention and replay controls to
  that history. Keep de-identified outcome reporting separate from telemetry.
- Before rehearsal, fill the restricted duty roster with actual names,
  backups, contact channels, coverage windows (game and follow-up), and paging
  and handoff rules. Engineering owns triage, mitigation, and recovery; venue
  operations owns attendee communications and routes seat and property cases
  to named ticketing and lost-and-found leads. Name a platform backup and a
  privacy escalation contact; if Safety Companion is enabled, name the venue
  safety lead and backup. Missing coverage blocks the relevant rehearsal.
- Rehearse loss of app access, connectivity and ambiguous submissions. Direct
  attendees to approved venue help; staff use existing ticketing, property and
  venue communication channels. Keep approved departure guidance available
  without a feed. If safety intake cannot be confirmed, direct users to both
  verified calling shortcuts; do not defer delivery or imply dispatch. Use an
  existing venue-wide channel separately from in-app publication. Engineering
  and venue leads record handoffs, fallback results and restoration decisions
  in the release evidence.
