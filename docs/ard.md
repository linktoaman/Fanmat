# Architecture Requirements Document (ARD)

## Document Metadata

- **Product/Application:** FanMate
- **Document ID:** ARD-FANMATE
- **Version:** 1.3
- **Status:** Draft
- **Architecture Owner:** TBD — ARC-OQ-001
- **Contributors:** TBD — ARC-OQ-001
- **Last Updated:** TBD — ARC-OQ-001
- **Reference PRD:** `PRD.md`

---

## 1. Architecture Summary

FanMate is an invitation-only, mobile web app for one live reserved-seat sporting event. React and one modular FastAPI application share a public origin in the retail organization’s approved cloud, with managed PostgreSQL for private workflows and their history. The same event home leads to private meetups, mutually consented seat swaps, private lost-item reporting, Queue Radar estimates based on attendee-reported waits at open venue locations, and Exit Smart post-event departure recommendations based on venue-approved guidance and optional live transportation updates. Designated venue staff use role-specific work queues in the same application.

When enabled for a staffed and rehearsed pilot, Safety Companion adds private reports to a venue safety desk inbox, direct calling shortcuts, and official in-app safety notices. It does not dispatch emergency services or replace existing venue-wide notification channels.

FanMate records coordination, consent, staff attestations, and attendee-visible status. It does not change tickets or authorize physical release of property on its own. The venue’s ticketing and lost-and-found records remain authoritative. The critical architecture boundary is the manual handoff: a swap or pickup is not complete in FanMate until staff record the relevant venue reference and attest to the completed action.

## 2. Architecture Drivers

- PRD-FR-001 — Invited adult ticket holders enter in a mobile browser and reach all five journeys from one event home.
- PRD-FR-002 — Members coordinate around approved meetup points without live location sharing.
- PRD-FR-003 and PRD-FR-004 — Both attendees consent to the exact swap; staff verify and record the official change before FanMate confirms it.
- PRD-FR-005 and PRD-FR-006 — Reports and pickup instructions are private; venue policy controls reporting, ownership verification, and release.
- PRD-FR-007 and DEP-004 — List every open restroom, food counter, and entrance in the venue-confirmed inventory; accept observed waits from invited attendees and show a current estimate only when enough recent reports for that location agree.
- PRD-NFR-001 — Authorization applies to each private record and each staff action, not just to screen visibility.
- PRD-NFR-002 — Delete identifiable pilot data on the agreed schedule, subject to applicable retention obligations; retain only de-identified metrics otherwise.
- PRD-NFR-003 — Make all five required actions, the Safety Companion action when enabled, statuses and interrupted submissions understandable on the agreed mobile browsers. Unavailable or unconfirmed safety report delivery leads to the calling shortcuts.
- CON-001 through CON-006 — Keep all five journeys in one live pilot with no fixed date or budget; venue systems and policies remain authoritative, and a live transportation feed is not required for launch.
- KPI-001 through KPI-004 — Capture evidence of genuine outcomes and reconcile safety incidents without treating plans, proposed swaps, matches, or rehearsals as completions.
- KPI-005 and KPI-006 — Establish baselines for current estimate availability and attendee-reported usefulness without treating usefulness as measured time saved.
- PRD-FR-008 and DEP-005 — Use a manually selected venue section and transportation mode to retrieve venue-approved departure guidance without device location; distinguish current provider updates from the guidance and preserve the guidance when updates are unavailable.
- KPI-007 and KPI-008 — Establish baselines for Exit Smart recommendation availability and attendee-reported usefulness without treating usefulness as independently verified navigation success.
- PRD-FR-009, DEP-006 and CON-007 — Enable Safety Companion only after venue readiness is established. Deliver private suspicious-activity, medical assistance, and overcrowding reports to the staffed desk without deferred delivery; distinguish receipt from response and provide independent shortcuts to verified emergency and venue help numbers.
- PRD-FR-010 — Allow only authorized venue staff to publish official safety notices for all invited attendees; staff separately use existing venue-wide channels to reach others.

## 3. Architecture Principles

1. **Venue authority first.** Distinguish FanMate intent and status from official seats and physical release. If the venue outcome is uncertain, do not report completion.
2. **Private by default.** Collect only data needed for the pilot; enforce event, role, and record boundaries in the API.
3. Reuse established repository and platform patterns where appropriate.
4. Keep presentation, orchestration, domain, integration, and persistence concerns separated.

## 4. System Context

### 4.1 Actors

- **Invited attendee** — Signs in using the verified roster email, coordinates a meetup, consents to a swap, reports and tracks a lost item, checks estimates and submits observed waits in Queue Radar, or manually selects a section and transportation mode in Exit Smart and can give feedback on its guidance. When Safety Companion is enabled, can send private reports, use calling shortcuts, and see official safety notices without filing a report.
- **Ticketing staff** — Claim mutually accepted proposals, verify tickets, apply venue rules, update official seats, and record confirmation or reconcile an unclear outcome.
- **Lost-and-found staff** — Review reports, match against venue inventory, issue private pickup instructions, verify ownership in person, and record release.
- **Venue pilot lead** — Verifies roster eligibility and confirms event policies, staffing, attendee support procedures, and venue-approved departure guidance with venue operations.
- **Retail pilot engineering responder** — Monitors the system and leads technical incident response during the pilot and follow-up.
- **Venue safety staff** — Staff the safety desk and triage private reports if assigned to desk duty, or publish official notices if separately authorized. Venue staff disseminate notices through existing venue-wide channels outside FanMate.

### 4.2 External Systems

| ID | System | Purpose | Interface | Owner |
|---|---|---|---|---|
| EXT-001 | Organization identity provider | Sign in designated staff; FanMate grants event permissions separately | Federated browser sign-in; protocol/configuration TBD, ARC-OQ-004 | Retail identity team |
| EXT-002 | Approved email delivery service | Deliver attendee sign-in links and generic pickup prompts | Provider interface TBD, ARC-OQ-004 | Retail messaging team; service owner TBD, ARC-OQ-004 |
| EXT-003 | Venue ticketing tools | Verify tickets and record official seat assignments | Manual staff handoff; no application integration | Venue ticketing |
| EXT-004 | Venue found inventory and pickup records | Match property and retain authoritative verification and release evidence | Manual staff handoff; no application integration | Venue lost-and-found |
| EXT-005 | Approved cloud and monitoring tools | Host the pilot and receive operational telemetry | Managed platform and approved telemetry interfaces; specifics TBD, ARC-OQ-002 | Retail cloud and operations teams |
| EXT-006 | Venue-verified attendee roster | Establish adult ticket-holder eligibility and verified email | Controlled roster intake; transport/format TBD, ARC-OQ-003 | Venue pilot lead |
| EXT-007 | Authorized transportation provider feeds (optional) | Supply time-sensitive updates that supplement venue-approved departure guidance | Server-side feed interfaces, authorization and freshness rules TBD — ARC-OQ-015; no feed required for launch | Transportation providers; FanMate integration owner TBD — ARC-OQ-015 |
| EXT-008 | Device calling interface | Let attendees choose to call emergency services or venue help | User-initiated `tel:` link using the verified number for the stated destination; no application dispatch integration | Device platform; venue safety lead verifies numbers |
| EXT-009 | Existing venue-wide safety channels | Reach people outside the invited cohort | Manual venue staff dissemination; no application integration | Venue safety operations |

## 5. Technology Stack

| Layer | Technology | Version/Constraint | Rationale |
|---|---|---|---|
| Frontend | React | Use the repository-supported React stack | Standard frontend technology stack for generated applications. |
| Backend | FastAPI | Use the repository-supported FastAPI stack | Standard backend technology stack for generated applications. |
| Data | Managed PostgreSQL | Approved supported version TBD — ARC-OQ-002 | Transactions maintain consistency between workflow state, consent, seat claims, and history. |
| Hosting | Retail organization’s existing approved cloud | Same public origin for React and FastAPI; service selection and region TBD — ARC-OQ-002 | Keeps hosting, identity, and operations within approved organizational controls. |

## 6. Logical Architecture

### 6.1 Components

#### COMP-001 — React Event and Staff Application

- **Responsibility:** Present the mobile event home, private attendee journeys, Queue Radar, Exit Smart, and role-specific staff work queues. Display authoritative status returned by the API and actionable retry or venue-help instructions. Distinguish a labeled wait estimate, including zero, from “No current estimate.” In Exit Smart, accept manual section and mode selections without requesting device location; show only the result for the latest selection and distinguish venue guidance, no approved recommendation, and the availability of live updates. When enabled, present Safety Companion, its separate calling shortcuts, delivery status, and official notices, plus the inbox and publishing views for the respective authorized staff. On unavailable or unconfirmed delivery, offer both calling shortcuts without scheduling a retry.
- **Inputs:** Invitation and private links, user actions, API responses.
- **Outputs:** Same-origin API requests and accessible status views.
- **Dependencies:** COMP-002 through COMP-005, COMP-008, COMP-009; COMP-010 and EXT-008 for Safety Companion.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-002 — FastAPI Access and Event Module

- **Responsibility:** Admit verified roster identities, authenticate attendees and staff, enforce event roles and record access, and serve event configuration, including conditional Safety Companion availability and separate safety desk and notice-publishing permissions.
- **Inputs:** Verified roster, email link redemption, federated identity, event configuration, requests carrying an authenticated session.
- **Outputs:** Sessions, authorization decisions, and role-appropriate event information.
- **Dependencies:** COMP-006, COMP-007, EXT-001, EXT-006.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-003 — Meetup Module

- **Responsibility:** Manage private group membership and agreed plans using approved points; register reunion evidence once the capture method is settled.
- **Inputs:** Authorized group and plan actions, approved points, attendee reunion evidence.
- **Outputs:** Member-only plan and completion evidence for reporting.
- **Dependencies:** COMP-002, COMP-006.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-004 — Seat-Swap Module

- **Responsibility:** Bind proposals to intended recipients and consent to exact proposal versions; manage staff claims, confirmation, and reconciliation.
- **Inputs:** Proposals, consent decisions, staff actions, venue references and attestations.
- **Outputs:** Private attendee statuses, staff queue and claim state, reconciliation history.
- **Dependencies:** COMP-002, COMP-006; designated staff operate EXT-003 manually.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-005 — Lost-and-Found Module

- **Responsibility:** Enforce the reporting window, manage private report status and staff matching, and record verified pickup separately from matching.
- **Inputs:** Report details, venue policy, staff match decisions, pickup instructions, venue references and attestations.
- **Outputs:** Private status and instructions, pickup notification intent, recovery history.
- **Dependencies:** COMP-002, COMP-006, COMP-007; designated staff operate EXT-004 manually.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-006 — Persistence, History, and Pilot Reporting

- **Responsibility:** Store event-scoped data, enforce transactional invariants, support reconciliation and retention, and prepare de-identified pilot metrics, including Queue Radar and Exit Smart availability and attendee-reported usefulness. Persist Safety Companion inbox entries and official notices separately and apply their approved retention rules.
- **Inputs:** Authorized workflow writes, policy configuration, reconciliation and retention actions, Queue Radar availability samples and usefulness response counts, and Exit Smart valid request, recommendation display, and usefulness counts.
- **Outputs:** Committed state and history, reconciliation evidence, de-identified metrics.
- **Dependencies:** Managed PostgreSQL and organization-approved backup controls.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-007 — Email Adapter

- **Responsibility:** Send sign-in messages and generic pickup prompts. Keep delivery outcomes separate from workflow outcomes.
- **Inputs:** Roster email and sign-in link, or committed pickup notification intent.
- **Outputs:** Email requests and sanitized delivery status.
- **Dependencies:** COMP-002, COMP-005, COMP-006, EXT-002.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-008 — Queue Radar Module

- **Responsibility:** List every open location from the venue-confirmed inventory, accept observed waits from eligible attendees, and evaluate estimate eligibility and value separately for each location.
- **Inputs:** Event-scoped location inventory and open status, authorized observed-wait submissions, and agreed recency, report count, agreement, calculation, and report validation rules.
- **Outputs:** Open-location list, current estimates or an explicit no-current-estimate state, committed submission receipts, and status suitable for availability sampling.
- **Dependencies:** COMP-002, COMP-006.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-009 — Exit Smart Module

- **Responsibility:** Resolve each valid section-and-mode selection against approved event guidance. Use an optional server-side adapter to normalize relevant provider updates and assess freshness independently of the approved guidance. Supply recommendation availability and usefulness measurement inputs.
- **Inputs:** Authorized manual selections, event-scoped approved mappings, optional provider updates, and pilot feedback.
- **Outputs:** Approved exit, applicable pickup point and onward options, or an explicit no-approved-recommendation state; separate live update content or unavailable status; pilot measurement inputs.
- **Dependencies:** COMP-002, COMP-006; EXT-007 is optional and not a dependency for serving recommendations.
- **Repository Area:** TBD — ARC-OQ-002.

#### COMP-010 — Safety Companion Module

- **Responsibility:** Gate the feature by event readiness and report intake by live desk availability. Place accepted reports directly in the private staff inbox, expose delivery status without implying response or dispatch, serve verified contact numbers, and manage official notice publication separately from report intake.
- **Inputs:** Event enablement, desk availability, verified contact numbers, authorized report submissions and staff actions, and approved notice content.
- **Outputs:** Private desk inbox with report type and details, confirmed/unavailable/unconfirmed delivery states, calling destinations, and published event notices for invited attendees.
- **Dependencies:** COMP-002, COMP-006; staff use EXT-009 independently of in-app publication.
- **Repository Area:** TBD — ARC-OQ-002.

### 6.2 Data Flow

1. Venue staff verify the roster and provide approved event configuration. The attendee opens their invitation and proves control of the roster email through a short-lived, single-use link. Staff authenticate with EXT-001 and receive only assigned event permissions. React loads the event home and queues through same-origin requests.
2. For meetups, FastAPI validates membership and the proposed point against venue configuration. Only members see the agreed plan and venue-provided directions. If there is no agreement, show no plan; never request device location. Link genuine reunion evidence to the shared plan for KPI-001.
3. For swaps, a private link takes the intended eligible attendee to the exact proposal. Both consents must apply to the current exchange. Staff claim both seats before acting; while claimed, neither seat can be claimed in another proposal. Staff verify and update EXT-003, then enter the reference and attest to the completed change. If the result is unclear, retain both claims and show no FanMate confirmation until reconciliation. Revalidate other proposals against current official seat assignments before acting on them.
4. For lost items, FastAPI enforces the venue reporting cutoff. Staff match privately in EXT-004 and enter pickup instructions for the reporter. The app shows the status and emails a generic prompt. Staff verify ownership and record release under venue policy, then enter the reference and attest to completion in FanMate.
5. PostgreSQL commits each workflow transition with its history. Staff reconcile FanMate completions against the venue records and review discrepancies. Reporting includes raw counts, unresolved cases, and rates; a zero denominator produces a not-measurable rate. Rehearsal data does not count. De-identify the retained metrics before deleting source records on the agreed schedule.
6. For Queue Radar, the venue-confirmed inventory supplies all open restrooms, food counters, and entrances. The attendee selects a listed location and supplies an observed wait. FastAPI checks eligibility, location, and required input and confirms acceptance only after commit. It evaluates reports for each location independently and returns a labeled estimate only while the agreed rules are met; otherwise it returns “No current estimate,” without omitting the location. An already-open view must not continue to label an expired estimate as current.
7. For KPI-005, record whether each sampled open-location check had a current estimate, including checks returning “No current estimate.” Report the count with an estimate out of all sampled open-location checks by category and overall. For KPI-006, ask attendees who saw an estimate whether it helped them avoid a line or choose a shorter one; report affirmative responses out of all respondents to that question. Report raw counts and explicitly mark results not measurable when estimates or responses are insufficient; do not infer time saved. Sampling and feedback capture are TBD — ARC-OQ-013.
8. For Exit Smart, the venue supplies approved section-and-mode mappings. React submits the attendee’s current manual selection without device location. FastAPI checks eligibility and event-scoped identifiers and returns the matching approved guidance, or no recommendation if the valid selection has no approved mapping. It adds relevant provider updates only when current and labels affected live updates as unavailable when no feed is configured, a provider is unavailable, or an update is stale. React replaces the result when the selection changes and no longer labels an expired update as current.
9. For KPI-007, count all valid section-and-mode requests, including valid requests with no approved mapping, and count those for which the attendee view displays a recommendation, with or without live updates. Count displays rather than successful API responses and avoid double-counting retries or refreshes of the same request. For KPI-008, ask attendees who received a recommendation whether it helped them find their exit, pickup point, or onward transportation; report affirmative responses out of all respondents to that question. Report raw counts and mark the respective rates not measurable when no valid requests or no feedback responses exist. Do not infer verified navigation success. Capture and deduplication are TBD — ARC-OQ-016.
10. For Safety Companion, React shows the event home action only when the feature is enabled. It makes both verified calling shortcuts available without a submission or a desk round trip. When an eligible attendee submits one of the three report types, FastAPI checks current desk availability and commits the selected type and details directly to the authorized desk inbox before returning a receipt. If the desk is unstaffed or its availability cannot be established, refuse intake and show delivery unavailable. If delivery cannot be confirmed, show delivery unconfirmed, including when a response is lost after a possible commit. In either fallback state, offer both calling shortcuts and do not enqueue or automatically resend the report. Confirmed receipt means the report is in the desk inbox, not that staff have acted or help is on the way.
11. For safety notices, FastAPI checks the event’s notice-publishing permission and records the published notice and attributable action. All eligible attendees can read published event notices regardless of report history. Venue staff separately disseminate notices using existing venue-wide channels; FanMate publication is not evidence of venue-wide delivery.

## 7. Architecture Decisions

### ARD-DEC-001 — Same-Origin Modular Application

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-NFR-001, PRD-NFR-003

**Decision**

Serve React and one modular FastAPI application under the same public origin in the retail organization’s approved cloud. Use managed PostgreSQL and transactions for workflow consistency.

**Rationale**

One live event does not require independent deployment of the journeys. Same-origin delivery simplifies browser session handling; modular boundaries keep roles and workflows distinct.

**Consequences**

- The workflows share a deployment and failure domain; staging rehearsal and venue fallback cover the whole application.
- Domain modules own their transitions rather than letting clients or peer modules write workflow state directly.

**Alternatives Considered**

- Separate browser and API origins or separate services per journey: additional session and operational complexity without an established pilot need.

### ARD-DEC-002 — Roster-Bound Attendees and Event-Scoped Staff

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-NFR-001, PRD-FR-009, PRD-FR-010

**Decision**

Venue staff verify roster eligibility. FanMate signs attendees in with a short-lived, single-use link delivered to the roster email. Staff use organization-managed sign-in, with event-specific ticketing or lost-and-found assignments in FanMate. When Safety Companion is enabled, grant event-specific safety desk and notice-publishing permissions separately.

**Rationale**

Venue staff decide eligibility; the organization manages staff identities; FanMate enforces permissions for its own event workflows.

**Consequences**

- A group or swap link is not a substitute for sign-in, eligibility, or record authorization.
- The pilot needs a process for staff provisioning and revocation, including designated venue workers who need managed identities.

**Alternatives Considered**

- SMS or in-person attendee activation, or identity-provider-managed event roles: not selected for the pilot.

### ARD-DEC-003 — Manual Venue Authority with Reconciliation Evidence

- **Status:** Accepted
- **Related Requirements:** PRD-FR-004, PRD-FR-006, PRD-NFR-002

**Decision**

Require a venue record reference and staff attestation before FanMate marks a swap or pickup complete. Keep ticket evidence and ownership evidence in the venue systems.

**Rationale**

Staff can reconcile outcomes without a ticketing or inventory integration or copies of sensitive evidence.

**Consequences**

- FanMate cannot independently verify that the external action succeeded; reconciliation and staff training are required.
- A match is not release; staff approval is not a recorded seat change. The UI must distinguish both boundaries.

**Alternatives Considered**

- Attestation without a venue reference provides a weaker reconciliation trail. Attachments duplicate sensitive evidence. Automated venue integration is outside pilot scope.

### ARD-DEC-004 — Exclusive Staff Claims for Overlapping Swaps

- **Status:** Accepted
- **Related Requirements:** PRD-FR-003, PRD-FR-004

**Decision**

Allow overlapping proposals. Acquire exclusive claims for both seats in one PostgreSQL transaction before allowing staff to act on a proposal. Retain both claims while the official outcome is unclear; release them only after staff record a reconciled result. Recheck the proposal version, both consents, and claim ownership when advancing the workflow. A claimed proposal must not be edited or withdrawn in a way that releases seats mid-operation.

**Rationale**

Concurrency control belongs where staff begin an official change, not where attendees merely express interest.

**Consequences**

- No database transaction stays open across a human action in a venue tool; durable seat claims protect that interval.
- FanMate claims cannot lock the venue system. Staff must verify current official assignments before acting and route partial or uncertain updates to reconciliation rather than blindly retrying.

**Alternatives Considered**

- Blocking overlapping submissions is more restrictive for attendees; a single staff operator does not enforce the invariant across concurrent sessions.

### ARD-DEC-005 — In-App Status and a Generic Pickup Email

- **Status:** Accepted
- **Related Requirements:** PRD-FR-005, PRD-FR-006, PRD-NFR-001

**Decision**

Keep workflow updates in FanMate. In addition to sign-in email, send a generic prompt when pickup becomes available. The email contains no item details or pickup instructions and sends the attendee to authenticated FanMate.

**Rationale**

An attendee may not be checking the app after the event, but pickup details should remain private.

**Consequences**

- Email failure does not undo a committed pickup status. Log and monitor delivery failures without logging message content.
- ARC-OQ-004 tracks the delivery mechanism. Proposed design (assumption): persist the notification intent with the status change and retry delivery independently with a stable deduplication key.

**Alternatives Considered**

- In-app-only updates can be missed after the event; emailing all workflow changes adds delivery scope not selected for the pilot.

### ARD-DEC-006 — Scheduled Purge and Restore Safeguard

- **Status:** Accepted
- **Related Requirements:** PRD-NFR-002

**Decision**

After venue follow-up, purge identifiable data due for deletion from active systems and routine exports. Restrict backups until they expire on the agreed schedule, and reapply deletions in isolation before any restored data becomes accessible. Keep de-identified metrics; document and restrict required retention exceptions.

**Rationale**

Backup recovery must not make deleted records accessible again.

**Consequences**

- The restore runbook must use deletion information that remains available even when restoring an older snapshot; the privacy-approved mechanism is TBD in ARC-OQ-006.
- Privacy review checks indirect re-identification as well as direct identifiers, especially when the pilot produces few cases.

**Alternatives Considered**

- Destroying all backups at the active-data deletion deadline was not selected; restricted expiry allows the agreed recovery window.

### ARD-DEC-007 — Venue Location Inventory and Time-Bounded Estimates

- **Status:** Proposed
- **Related Requirements:** PRD-FR-007, PRD-NFR-001, PRD-NFR-003, DEP-004

**Decision**

Use venue-confirmed event configuration as the source of the open-location list, independently of whether reports exist. Evaluate current estimates server-side on read using the agreed rules for that event and location. Return a distinct state when no current estimate qualifies, and give the client a validity deadline for any current estimate so it can refresh or withdraw the value as reports age out.

**Rationale**

A complete venue inventory prevents locations with sparse reports from disappearing. Read-time evaluation allows estimates to expire even if no new reports arrive.

**Consequences**

- Recency, minimum report count, agreement, wait calculation, and repeated or implausible report handling are TBD — ARC-OQ-011.
- Venue inventory confirmation and in-game opening and closure updates are TBD — ARC-OQ-012.
- A failed refresh must not extend an estimate past its validity deadline. A qualifying estimate of zero is a value, not an absence of data.

**Alternatives Considered**

- Deriving the list from reports omits locations with no submissions. Persisting a last-known estimate without a freshness check can present a stale wait as current.

### ARD-DEC-008 — Venue-Approved Departure Guidance with Optional Live Updates

- **Status:** Proposed
- **Related Requirements:** PRD-FR-008, PRD-NFR-001, PRD-NFR-003, DEP-005, CON-006

**Decision**

Resolve venue-approved guidance from event configuration keyed by manually selected section and transportation mode. If the combination has no approved mapping, return no recommendation; do not construct an alternative route from a provider feed. Fetch configured feeds through an optional server-side adapter outside the recommendation request path. Show only relevant updates that meet agreed freshness rules, separately from the venue guidance, and return an explicit unavailable state for affected updates when a feed is not configured, is unavailable, or is stale.

**Rationale**

Venue approval governs the recommendation, and provider latency, failure, or absence must not prevent Exit Smart from serving it.

**Consequences**

- Venue approval and the process for event-day mapping changes are TBD — ARC-OQ-014. Feed selection, freshness, outage detection, and presentation of conflicting information are TBD — ARC-OQ-015. Provider data must not silently override venue-approved guidance.
- Return a validity deadline for each current update so React can refresh it or mark it unavailable on expiry without removing approved guidance. A failed refresh must not extend that deadline.

**Alternatives Considered**

- Blocking recommendation requests on a provider response makes departure guidance depend on an optional integration. Deriving routes from device location or provider data alone does not meet the approved scope.

### ARD-DEC-009 — Conditional Safety Intake with Direct Calling Fallback

- **Status:** Proposed
- **Related Requirements:** PRD-FR-009, PRD-NFR-001, PRD-NFR-002, PRD-NFR-003, DEP-006, CON-007

**Decision**

Use a default-off event feature flag for Safety Companion, enforced by FastAPI as well as React. Treat live desk availability as a separate, server-checked intake condition. Make a committed, immediately readable entry in the authorized desk inbox the delivery boundary; the report write is not a queue for future delivery. Do not queue unavailable or unconfirmed submissions for later delivery in the browser or backend. Provide independent, user-initiated calling shortcuts with verified numbers that remain usable from the loaded view without a successful report request.

**Rationale**

Feature readiness does not guarantee that the desk is staffed at submission time. A receipt confirms placement in the staffed desk inbox, not a human acknowledgment or response. Calling does not depend on FanMate delivering a report.

**Consequences**

- Staffing controls, the availability validity window, desk inbox monitoring and triage, and report fields and retention are TBD — ARC-OQ-017. Fail closed for intake if desk availability cannot be established; do not disable calling shortcuts or notice reads solely because the desk is unstaffed.
- A lost receipt may follow a successful commit; show unconfirmed, not received or dispatched. Do not automatically replay the submission or forward it on recovery. Use an event- and attendee-scoped submission key to prevent duplicate inbox entries for the same submission.

**Alternatives Considered**

- Background forwarding or offline replay could deliver a report after the attendee was told delivery was unavailable or unconfirmed. Automatic emergency dispatch is outside pilot scope.

### ARD-DEC-010 — Official Notice Publication Separate from Reports

- **Status:** Proposed
- **Related Requirements:** PRD-FR-010, PRD-NFR-001, DEP-006, CON-007

**Decision**

Use a separate publication path and store for official safety notices. Require event-specific publishing permission for publication and expose only published notices to invited attendees, without a report prerequisite. Use existing venue-wide channels through a separate staff-operated procedure; do not infer venue-wide dissemination from in-app publication.

**Rationale**

A private report is not an official notice, and an invitation-only application cannot reach everyone at the venue.

**Consequences**

- Publisher provisioning, correction and withdrawal rules, in-app notice presentation, and the venue-wide dissemination procedure are TBD — ARC-OQ-018. Attribute publication actions in restricted history.

**Alternatives Considered**

- Promoting attendee reports directly to notices would bypass the publisher boundary. Using only FanMate would exclude people outside the invited cohort.

## 8. API and Integration Architecture

The route names, version prefix, and HTTP conventions below are proposed (assumption; ARC-OQ-008). The workflow and authorization rules apply regardless of final naming.

### ARD-API-001 — Access and Event Home

- **Type:** REST
- **Operation/Topic:** `POST /api/v1/auth/attendee/link`, `POST /api/v1/auth/attendee/redeem`, `GET /api/v1/event`
- **Provider:** COMP-002
- **Consumers:** COMP-001
- **Authentication:** Roster-bound link redemption for attendees; organization-managed federation for staff; authenticated session for event access.
- **Versioning:** Proposed `/api/v1`; staff federation uses the approved identity provider’s contract.

**Request/Input Contract**

Link initiation identifies the invitation; redemption submits the single-use credential. Staff federation provides a verified stable identity; FanMate looks up event assignments.

**Response/Output Contract**

A successful redemption establishes a session. Event access returns only authorized event information, available actions, and venue help guidance. Eligible attendees receive access to Queue Radar and Exit Smart alongside the other three journeys. Include the Safety Companion action only when enabled; omitting it must not affect access to the five required journeys.

**Error Handling**

Do not reveal roster membership through link initiation. Reject expired, used, revoked, or otherwise invalid links and offer a usable recovery path. Consume a link atomically; replay must not establish a new session.

### ARD-API-002 — Private Groups and Meetup Plans

- **Type:** REST
- **Operation/Topic:** `POST /api/v1/groups`, `POST /api/v1/groups/join`, `GET /api/v1/groups/{group_id}`, `POST /api/v1/groups/{group_id}/plan-actions`
- **Provider:** COMP-003
- **Consumers:** COMP-001
- **Authentication:** Eligible attendee session; record membership for reads and plan actions, with a private invitation for joining.
- **Versioning:** Proposed `/api/v1`.

**Request/Input Contract**

Group creation or authorized join; plan action with an approved point identifier and current plan revision. Reunion capture is TBD in ARC-OQ-009.

**Response/Output Contract**

Member-only plan state, venue directions when a point is agreed, or an explicit no-plan state.

**Error Handling**

Do not disclose a group to nonmembers. Reject unavailable points or stale plan actions and direct authorized users to the latest plan. Retried creation or join must not duplicate groups or membership.

### ARD-API-003 — Swap Proposal, Consent, and Venue Confirmation

- **Type:** REST
- **Operation/Topic:** `POST /api/v1/swaps`, `GET /api/v1/swaps/{swap_id}`, `POST /api/v1/swaps/{swap_id}/actions`
- **Provider:** COMP-004
- **Consumers:** COMP-001
- **Authentication:** Exact proposal participants for attendee actions; assigned ticketing staff for venue actions.
- **Versioning:** Proposed `/api/v1`; consent binds to the proposal revision, not the API version.

**Request/Input Contract**

Intended recipient, proposed seats and proposal revision; consent or decline; staff claim, rejection, confirmation or reconciliation. Completion requires the venue record reference and attestation.

**Response/Output Contract**

Private proposal status with explicit guidance that a pending swap is not permission to move. Confirmed status includes each participant’s new assignment. Uncertain external outcomes direct attendees to venue help without claiming an official change.

**Error Handling**

Reject stale consent, invalid transitions, and conflicting claims; repeated confirmation cannot duplicate the history or outcome. A failed or uncertain external update is not automatically retried. Staff reconcile EXT-003 before removing holds in uncertain cases.

### ARD-API-004 — Lost-Item Report, Matching, and Release

- **Type:** REST
- **Operation/Topic:** `POST /api/v1/lost-reports`, `GET /api/v1/lost-reports/{report_id}`, `POST /api/v1/lost-reports/{report_id}/actions`
- **Provider:** COMP-005
- **Consumers:** COMP-001
- **Authentication:** Reporter for private attendee access; assigned lost-and-found staff for review, matching, and release actions.
- **Versioning:** Proposed `/api/v1`.

**Request/Input Contract**

Venue-required report fields; staff match decision and pickup instructions; venue reference and release attestation after verifying ownership and recording pickup. Exact fields TBD in ARC-OQ-005.

**Response/Output Contract**

Submission receipt and private report status. Pickup instructions are visible to the reporter, not other attendees. Matching and recovered are distinct states.

**Error Handling**

Identify missing fields, reject new reports after the configured cutoff with late-inquiry guidance, and reject a recovery action lacking verification and a release record. Retried submission must not create a duplicate report; repeated release recording must not create a second recovery.

### ARD-API-005 — Email Delivery

- **Type:** Queue (proposed internal delivery contract; assumption, ARC-OQ-004)
- **Operation/Topic:** `email.sign-in`, `email.pickup-available`
- **Provider:** COMP-007, backed by EXT-002
- **Consumers:** COMP-002 and COMP-005 request delivery; invited attendees receive messages.
- **Authentication:** Approved workload credentials for provider calls. Possessing a pickup email grants no record access.
- **Versioning:** Internal payload follows the application release; provider contract TBD — ARC-OQ-004.

**Request/Input Contract**

Purpose and authorized destination, plus an expiring sign-in credential for sign-in only or a non-sensitive app link for a pickup prompt. Pickup jobs are created only from a committed pickup-available transition.

**Response/Output Contract**

Delivery acceptance or failure recorded using a non-sensitive correlation reference; delivery does not imply receipt or change workflow status.

**Error Handling**

Distinguish transient from permanent delivery failures. Bound retries, avoid sending expired links, and deduplicate pickup prompts where supported. Do not include personal data or credentials in delivery logs.

### ARD-API-006 — Queue Radar Locations and Wait Reports

- **Type:** REST
- **Operation/Topic:** `GET /api/v1/queue-radar/locations`, `POST /api/v1/queue-radar/reports`
- **Provider:** COMP-008
- **Consumers:** COMP-001
- **Authentication:** Eligible attendee session for reads and submissions in the current event.
- **Versioning:** Proposed `/api/v1`.

**Request/Input Contract**

List locations for the authenticated event. A submission requires the selected open location identifier and observed wait. The server binds the report to the authenticated event and attendee. Wait units, recency inputs, and repeated or implausible report rules are TBD — ARC-OQ-011.

**Response/Output Contract**

Return every open location with identifier, display name, category, and either a current estimate with its validity deadline or an explicit no-current-estimate state. Zero is a valid estimate, not the no-estimate state. Do not return individual reports or reporter identity in the location list. Confirm a submission only after it commits; acceptance does not guarantee an estimate.

**Error Handling**

Identify a missing location or observed wait, reject a location not open in the current event, and deny access to ineligible callers. A retry of the same submission must not create an extra report or inflate the qualifying count; policy for distinct repeated observations is TBD — ARC-OQ-011.

### ARD-API-007 — Exit Smart Selections and Recommendations

- **Type:** REST
- **Operation/Topic:** `GET /api/v1/exit-smart/options`, `POST /api/v1/exit-smart/recommendations`
- **Provider:** COMP-009
- **Consumers:** COMP-001
- **Authentication:** Eligible attendee session in the current event.
- **Versioning:** Proposed `/api/v1`.

**Request/Input Contract**

Return selection options for the authenticated event. A recommendation request supplies manually selected section and mode identifiers; the server validates them against the current event. Device location is not an input. The pilot measurement contract for correlating valid requests, displayed recommendations, and usefulness responses is TBD — ARC-OQ-016.

**Response/Output Contract**

For a valid selection, return the venue-approved exit, onward options, and pickup point where applicable, or an explicit no-approved-recommendation state. Return live updates separately from guidance, with a validity deadline for current updates and an explicit unavailable state for affected updates. The client associates the response with its selection and ignores responses superseded by a newer selection.

**Error Handling**

Identify missing or unsupported section or mode inputs and reject ineligible callers. A valid combination without approved guidance is not an input error. An unconfigured, unavailable, or stale feed must not cause a recommendation request to fail or return an unapproved route.

### ARD-API-008 — Safety Reports, Desk Inbox, and Calling Contacts

- **Type:** REST
- **Operation/Topic:** `GET /api/v1/safety-companion/contacts`, `POST /api/v1/safety-companion/reports`, `GET /api/v1/safety-companion/desk/reports`
- **Provider:** COMP-010
- **Consumers:** COMP-001
- **Authentication:** Enabled event and eligible attendee session for contacts and submissions; enabled event and assigned safety desk permission for inbox reads.
- **Versioning:** Proposed `/api/v1`.

**Request/Input Contract**

A submission supplies the selected type (suspicious activity, medical assistance, or overcrowding), venue-approved details, and a submission key. FastAPI derives event and attendee identity from the session and checks current desk availability at intake. Required detail fields and the authorized desk availability control are TBD — ARC-OQ-017.

**Response/Output Contract**

Contacts returns separate verified numbers for emergency services and venue help regardless of desk staffing. A confirmed receipt requires a committed, readable entry in the authorized desk inbox with the selected type and details. Return report details only through authorized desk access; the attendee receives their submission outcome, not the inbox. Receipt is not dispatch or confirmed staff response.

**Error Handling**

Deny ineligible calls and direct calls when disabled. Reject invalid input with accessible field errors. Refuse intake and signal unavailable delivery if the desk is not staffed or desk availability cannot be established. If the API or client cannot establish whether an attempted delivery succeeded, surface unconfirmed delivery rather than success. For either fallback state, React offers both calling shortcuts without enrolling the report in deferred delivery or automatically resending it.

### ARD-API-009 — Official Safety Notices

- **Type:** REST
- **Operation/Topic:** `GET /api/v1/safety-companion/notices`, `POST /api/v1/safety-companion/notices`
- **Provider:** COMP-010
- **Consumers:** COMP-001
- **Authentication:** Enabled event and eligible attendee session for attendee reads; enabled event and event-specific notice-publishing permission for publication.
- **Versioning:** Proposed `/api/v1`.

**Request/Input Contract**

List published notices for the authenticated event. Publication accepts notice content from an authorized publisher; it is not an action on a safety report. Correction and withdrawal contracts are TBD — ARC-OQ-018.

**Response/Output Contract**

Return published notices to invited attendees regardless of report history. Confirm publication only after commit, with attributable history. The status means published in FanMate, not disseminated via a venue-wide channel.

**Error Handling**

Deny publication by attendees or staff without publishing permission. Reject invalid input and calls outside the enabled authorized event; do not expose unpublished content to attendees.

## 9. Data Architecture

Classifications below are proposed pending confirmation against the organization’s data policy (assumption; ARC-OQ-006). Access restrictions and retention obligations apply regardless of classification labels.

### DATA-001 — Event Configuration

- **Purpose:** Store event identity, approved meetup points and directions, help instructions, venue workflow windows, and the venue-confirmed Queue Radar inventory with stable location identifiers, names, categories, and open status. Store the Safety Companion enablement flag and verified emergency and venue help numbers for enabled events; keep live desk availability separate from enablement.
- **System of Record:** Venue policy and the venue-confirmed location list are authoritative; FanMate stores their configured representation.
- **Classification:** Internal.
- **Retention:** Per approved pilot policy; purge any identifiable fields under ARD-DEC-006.
- **Key Relationships:** Scopes roster, staff roles, groups, swaps, reports, Queue Radar locations, and Exit Smart departure guidance.

### DATA-002 — Roster, Roles, and Authentication State

- **Purpose:** Establish eligibility, event permissions, and session/link lifecycle.
- **System of Record:** Venue roster for eligibility, EXT-001 for staff identity, PostgreSQL for FanMate roles and application auth state.
- **Classification:** Restricted.
- **Retention:** Expire sessions and link credentials under approved settings; purge identifiable records under ARD-DEC-006.
- **Key Relationships:** Event and identity map to membership, proposal parties, report ownership, or staff actions. Safety desk access and notice publication are separate event-scoped permissions.

### DATA-003 — Private Meetup Group and Evidence

- **Purpose:** Store membership, agreed plan, and reunion evidence.
- **System of Record:** FanMate PostgreSQL.
- **Classification:** Confidential.
- **Retention:** Purge identifiable records under ARD-DEC-006; retain only de-identified metrics unless retention is required.
- **Key Relationships:** Event, group members, venue-approved point, shared plan, and any reunion confirmation.

### DATA-004 — Swap Proposal, Consent, Claims, and Attestation

- **Purpose:** Track exact consent, guard concurrent work, and reconcile the confirmed exchange.
- **System of Record:** PostgreSQL for proposals, claims, consent, and attestations; EXT-003 for official assignments.
- **Classification:** Restricted.
- **Retention:** Purge identifiable records under ARD-DEC-006, including references that can be linked to a person.
- **Key Relationships:** Proposal version, participants, both seats, responsible staff, venue record reference, and workflow history.

### DATA-005 — Lost Report, Match, Pickup, and Notification Intent

- **Purpose:** Track private reports, match status, instructions, verified release, and generic pickup notification intent.
- **System of Record:** PostgreSQL for FanMate reports and statuses; EXT-004 for inventory, ownership evidence, and physical release.
- **Classification:** Restricted.
- **Retention:** Purge identifiable records and notification data under ARD-DEC-006; settle provider-side retention in ARC-OQ-006.
- **Key Relationships:** Event, reporter, staff, report state, venue reference, and notification intent.

### DATA-006 — Workflow History and De-identified Pilot Metrics

- **Purpose:** Trace actions, reconcile outcomes, and establish pilot baselines, including Queue Radar availability counts by location category and overall and attendee-reported usefulness counts, and Exit Smart valid request, recommendation display, and usefulness counts.
- **System of Record:** FanMate for workflow history and metrics; venue records provide independent reconciliation evidence.
- **Classification:** Restricted while linkable to people; Internal for reviewed de-identified aggregates.
- **Retention:** Purge identifiable audit/history and measurement inputs under ARD-DEC-006 except for documented obligations; retain de-identified metrics under the approved policy.
- **Key Relationships:** History links actor, event, and workflow transition before purge; retained metrics have no link back to identifiable records. Exit Smart measurement uses only the correlation needed for counting and feedback eligibility, not attendee selection histories.

### DATA-007 — Queue Radar Wait Reports

- **Purpose:** Store accepted observed waits, server receipt timestamps, and only the attendee linkage needed for report qualification and repeat handling. Current estimates are derived from qualifying reports, not authoritative venue wait records.
- **System of Record:** FanMate PostgreSQL for accepted reports; DATA-001 supplies the venue-confirmed locations.
- **Classification:** Restricted while linkable to attendees.
- **Retention:** Purge identifiable reports and any identifiable measurement inputs under ARD-DEC-006; retain only reviewed de-identified metrics unless retention is required.
- **Key Relationships:** Scope reports by event and location; restrict any link to the eligible attendee. Reports for another event or location do not contribute to the estimate.

### DATA-008 — Exit Smart Departure Guidance and Provider Update State

- **Purpose:** Store supported venue sections and transportation modes and approved mappings to exits, applicable pickup points, and onward options. Keep optional normalized provider update state separate, with source, applicability, freshness, and availability metadata.
- **System of Record:** The venue is authoritative for approved mappings; FanMate stores the event configuration in PostgreSQL. EXT-007 supplies supplemental updates only.
- **Classification:** Internal for event configuration and normalized provider update state.
- **Retention:** Retain guidance per approved event configuration policy; expire or discard provider state under the agreed feed rules. Do not persist attendee selection history as part of the guidance data.
- **Key Relationships:** DATA-001 scopes supported options and approved mappings to the event. An approved mapping is keyed by section and mode; optional provider updates are associated with relevant onward options or pickup points, not with attendees.

### DATA-009 — Safety Desk Availability and Private Reports

- **Purpose:** Record event-scoped desk availability and its validity, and keep delivered reports with their type, approved details, receipt timestamp, and minimum linkage for authorization and deduplication. A committed report is the desk inbox entry, not a pending forwarding job.
- **System of Record:** The venue safety desk is authoritative for staffing; FanMate PostgreSQL is authoritative for committed app inbox entries.
- **Classification:** Restricted, including potentially sensitive medical and incident details.
- **Retention:** Agree on data handling before collection; purge identifiable records and associated history under ARD-DEC-006 subject to approved obligations. Do not persist undelivered submissions in a deferred delivery store.
- **Key Relationships:** Event, desk availability, submitting attendee, submission key, report type, and authorized desk staff. No automatic relationship to notice publication.

### DATA-010 — Official Safety Notices

- **Purpose:** Store official event notice content, publication state and time, and attributable publication history separately from safety reports.
- **System of Record:** FanMate PostgreSQL for publication in FanMate; the venue controls official content and dissemination outside FanMate.
- **Classification:** Internal for audience-approved notice content; Restricted for identifiable staff history.
- **Retention:** Apply the approved notice retention policy and purge identifiable history under ARD-DEC-006, subject to documented obligations.
- **Key Relationships:** Event, authorized publisher, publication action, and invited attendee audience; no report history required for reads.

### Data Migration

- **Required:** No.
- **Approach:** Configure the pilot event, including the venue-confirmed Queue Radar location inventory and venue-approved Exit Smart departure guidance, and provision the verified roster and designated staff. Do not migrate venue ticketing, inventory, or pickup records. PostgreSQL schema changes are deployment work, not venue data migration.

## 10. Security Architecture

### ARD-SEC-001 — Identity and Record-Level Authorization

- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-007, PRD-FR-008, PRD-NFR-001

The implementation must:

- Enforce eligibility, event membership, record ownership or membership, and event-specific staff permissions server-side. Deny access by default and enforce the same policy on direct API requests.
- Bind swap links to the intended eligible recipient and check group membership before disclosing plans. Verify organization-managed staff identity before checking the local role assignment.
- Require an eligible attendee session for Queue Radar reads and writes, and verify that the reported location belongs to the attendee’s event and is open.
- Require an eligible attendee session for Exit Smart and validate section and mode within the authenticated event. Use only authorized provider feeds and keep any provider credentials server-side.

The implementation must not:

- Treat possession of a group or swap link as sufficient authorization; offer public group, seat, or lost-item listings; or request live location.
- Expose raw wait reports or reporter identities in attendee-facing Queue Radar results.
- Request device location for Exit Smart or send attendee identities, selections, or feedback to transportation providers.

### ARD-SEC-002 — Staff-Only Outcome Transitions

- **Related Requirements:** PRD-FR-003, PRD-FR-004, PRD-FR-006, PRD-NFR-001

The implementation must:

- Enforce consent revisions, seat claims, current workflow state, applicable staff role, and venue reconciliation evidence at the action boundary. Record state and attributable history together.

The implementation must not:

- Let an attendee perform staff actions, show a merely approved or uncertain swap as confirmed, or treat a possible match as ownership verification or release.

### ARD-SEC-003 — Data Minimization, Retention, and Recovery

- **Related Requirements:** PRD-FR-006, PRD-FR-007, PRD-FR-008, PRD-FR-009, PRD-FR-010, PRD-NFR-002

The implementation must:

- Enforce the venue-agreed deletion and backup expiry schedules, subject to applicable obligations. Document exceptions and restrict access; verify purge and restore behavior before pilot launch using test records.
- Restrict pickup instructions to the reporter and assigned staff performing the workflow. Keep routine exports and provider data in the retention inventory.
- Include identifiable Queue Radar reports and any identifiable Queue Radar or Exit Smart measurement inputs in the retention inventory and deletion and restore tests.
- Include Safety Companion reports, reporter linkage, and identifiable safety staff history in the retention inventory and deletion and restore tests when the feature is enabled.

The implementation must not:

- Store ticket or ownership evidence copies in FanMate, email sensitive workflow details, or expose restored identifiable data before deletions are reapplied.

### ARD-SEC-004 — Release Security Gates

- **Related Requirements:** PRD-NFR-001, PRD-NFR-002

The implementation must:

- Scan application dependencies and release images, produce an SBOM for the release, and block release on unresolved High or Critical findings.

The implementation must not:

- Release an unscanned artifact or one that fails the agreed security gates.

### ARD-SEC-005 — Safety Report Privacy and Notice Authority

- **Related Requirements:** PRD-FR-009, PRD-FR-010, PRD-NFR-001, PRD-NFR-002

The implementation must:

- Enforce Safety Companion enablement, eligibility, event scope, and applicable permissions server-side. Restrict inbox records to designated safety desk staff and scope submission outcomes to the submitting attendee.
- Require separate event-scoped authorization for notice publication and attribute publishing actions in restricted history. Allow invited attendees to read published notices without a report.

The implementation must not:

- Expose safety report content or reporter identity to unrelated attendees, unauthorized staff, or general telemetry; allow an uninvited visitor to submit; or let a report submission create a notice.

### Security Controls

- **Authentication:** Single-use, expiring roster-email links; verified organization federation for staff. Proposed web baseline (assumption; ARC-OQ-004): high-entropy hashed link credentials, secure HTTP-only session cookies, CSRF protection for mutations, and rate limiting on sign-in actions.
- **Authorization:** Enforce event, role and record checks in FastAPI for reads and mutations. Revoked event assignments must stop authorizing requests. Test staff role separation and attempts to access another attendee’s records.
- **Secrets Management:** Proposed baseline (assumption; ARC-OQ-002): approved managed secret storage, workload identities where available, access restricted by environment and service, and no credentials in source or telemetry.
- **Encryption:** Proposed baseline (assumption; ARC-OQ-002): TLS in transit, including managed database and external service connections; platform-managed encryption at rest for database, backups and other stored pilot data. Key policy TBD.
- **Audit Logging:** Capture actor, event, action, time, workflow revision and outcome for privileged and workflow-critical transitions. Store authorized reconciliation references in application history, not general telemetry. Apply retention to linkable history.
- **Dependency/CVE Scanning:** Dependency and release-image scans required; unresolved High or Critical findings block release.
- **SBOM:** Required for the pilot release; approved tool and format TBD — ARC-OQ-010.

## 11. Reliability, Performance, and Scalability

### ARD-OPS-001 — Core API Performance

- **Target:** At the agreed peak load, at least 95% of core API requests complete within 1 second and fewer than 1% return server errors. Peak concurrency, traffic mix, and measurement window are TBD — ARC-OQ-007.
- **Validation Method:** Run a representative staging load test with access and event home, shared plans, swap proposals and staff actions, lost report submission and status, Queue Radar location reads and wait submissions, and Exit Smart options and recommendation requests. Measure p95 latency and the 5xx rate for the agreed request mix and report results by operation. Include staff/attendee contention; distinguish approved API performance from venue Wi-Fi and human processing time. If Safety Companion will be enabled, include report intake, desk inbox reads, and notice publication and reads in the representative traffic mix.

### ARD-OPS-002 — Recovery and Venue Fallback

- **Target:** Meet the organization-approved pilot recovery-time and data-loss targets. Numeric RTO and RPO are TBD — ARC-OQ-007 and must be recorded before rehearsal. Agree on venue fallback before launch.
- **Validation Method:** In staging, rehearse release rollback and isolated restore. Measure elapsed time to usable service against RTO and the gap between latest committed and recoverable state against RPO. Verify deleted data stays inaccessible, reconcile in-flight external actions before further staff processing, and rehearse directing attendees to venue support during an outage.

### ARD-OPS-003 — Safe Retries and Concurrent Workflow Actions

- **Target:** No duplicate committed outcome on replay, no simultaneous staff claims sharing a seat, and no successful submission message before the underlying change commits in the acceptance scenarios.
- **Validation Method:** Run concurrent claim and version checks against PostgreSQL. Test retries after a response is lost, older-client actions, partial or unclear venue updates, repeated confirmation and release actions, duplicate notification processing, and replay of the same wait submission without inflating the report count. Confirm that stale or unclear swaps do not reserve new seats for attendees in FanMate.

### ARD-OPS-004 — Exit Smart Without Live Feeds

- **Target:** A missing, slow, unavailable, or stale provider feed must not block venue-approved recommendations or cause an expired update to be shown as current.
- **Validation Method:** Rehearse with no feed configured and with simulated slow, unavailable, and stale feeds. Verify approved recommendations remain accessible within the core API target, affected updates display as unavailable, and an already-open view withdraws expired updates without losing the venue guidance.

### ARD-OPS-005 — Safety Companion Readiness and Delivery Fallback

- **Target:** When enabled, report receipt means a committed entry in the staffed desk inbox, not response or dispatch. Unavailable or unconfirmed delivery must lead to both calling shortcuts without deferred delivery or automatic replay. Safety Companion readiness must not block the five required journeys.
- **Validation Method:** Rehearse all three report types with the staffed desk; repeat with the desk unstaffed and with failures that prevent confirmation, including a lost response after commit. Restore staffing and connectivity and verify that neither the browser nor the backend sends a deferred report. Verify each shortcut independently on supported mobile devices and rehearse official notice publication in FanMate and separate dissemination through an existing venue-wide channel. Verify the five journeys with Safety Companion disabled.

## 12. Observability

- **Logging:** Use the organization’s approved tools. Capture component, request correlation, outcome, and actionable error category. Keep protected workflow history separate from routine operational logs.
- **Metrics:** Track core request volume, latency and 5xx rates, authentication and email delivery failures, stuck claims and pending reconciliation, and lost-and-found queue health. Distinguish optional Exit Smart feed failures or stale updates from recommendation service failures. Publish de-identified KPI counts, rates, and unresolved cases separately from operational telemetry. Include Queue Radar availability by location category and overall, and usefulness responses with their denominator and any not-measurable results. Include Exit Smart valid requests, recommendation displays, and usefulness responses with their denominators and any not-measurable results. When Safety Companion is enabled, track desk availability and observable delivery failures separately from confirmed inbox writes; do not count inbox writes as responses or in-app publication as venue-wide delivery.
- **Tracing:** Proposed baseline (assumption; ARC-OQ-008): propagate correlation IDs across FastAPI modules, database operations and email delivery without capturing sensitive payloads. Venue actions are correlated through restricted workflow history, not automated traces.
- **Alerting:** Use the named pilot engineering responder and approved monitoring throughout the game and follow-up. Engineering handles technical incidents; venue staff handle ticketing, property, and attendee support. Confirm thresholds, escalation contacts, and coverage in ARC-OQ-007. If Safety Companion is enabled, agree on escalation for loss of desk coverage or intake failures; technical alerts are not emergency dispatch or a substitute for desk triage.
- **Sensitive Data Restrictions:** Omit email addresses, tokens, ticket and item details, ownership evidence, pickup instructions, raw references, attendee-linked wait observations and feedback, Exit Smart selections and feedback linked to attendees, safety report details and reporter identities, and request bodies from general logs, traces, and alerts. Keep diagnostic and audit access restricted and on the agreed retention schedule.

## 13. Deployment Architecture

- **Environments:** Isolated development, test, staging, and pilot production, with separate data, credentials and configuration. Use non-live test and rehearsal data outside production.
- **Deployment Model:** React and one modular FastAPI deployment share a public origin in the approved cloud. Use managed PostgreSQL with restricted connectivity; integrate with approved identity, email and monitoring services. Enable server-side connections to authorized transportation providers only when a feed is configured; no feed is required for deployment or launch. Service topology and capacity settings TBD — ARC-OQ-002 and ARC-OQ-007.
- **Configuration Management:** Control environment settings and venue configuration separately from application code. Validate approved points, venue time zone and reporting cutoff before opening invitations. Before pilot rehearsal, reconcile the Queue Radar inventory against the venue’s complete open-location list and confirm the process for applying in-game opening and closure updates. Verify in rehearsal that nonqualifying reports do not produce estimates. Confirm venue approval of Exit Smart mappings and the process for event-day changes, then rehearse guidance and venue support with no feed and with unavailable or stale updates. Store secrets through approved controls rather than in event configuration. Keep Safety Companion off by default. Before enabling it for the event, confirm staffed coverage, provision desk staff and authorized publishers, verify both contact numbers, approve data handling, and pass the rehearsal in ARD-OPS-005. If readiness is not established, leave it disabled without delaying the required journeys.
- **Rollback:** Rehearse in staging. Roll back to a compatible release; do not assume application rollback reverses schema changes or actions already made in venue systems. Restore in isolation if needed and reconcile claims and completed actions before resuming affected workflows. If Safety Companion intake is affected, require current desk availability before reopening intake; recovery must not replay unconfirmed or unavailable submissions or assume that an in-app notice reached venue-wide channels.
- **Infrastructure as Code:** Use organization-approved tooling to manage isolated environments and restrict access; tool and applicable standards TBD — ARC-OQ-002.

## 14. Testing Architecture

Required test levels:

- **Unit tests** — Cover consent binding, allowed transitions, role checks, reporting cutoff, and outcome counting rules. Cover Queue Radar recency boundaries, minimum count, agreement, wait calculation, repeat and plausibility rules once agreed, per-location isolation, and a qualifying zero wait. Cover Exit Smart event-scoped section-and-mode mapping, no approved combination, provider relevance, and freshness boundaries. Cover Safety Companion enablement, desk availability and expiry, delivery states, report type validation, and the separate publication permission.
- **Integration tests** — Verify PostgreSQL transaction boundaries, both-seat claim contention, repeated writes, history consistency, and isolated restore with deletion replay. Verify committed wait receipts, no inflated counts on replay, event and location isolation, and estimate expiry without new reports. Verify that optional provider errors and timeouts leave approved guidance available and that expired provider state is not returned as current. Verify that Safety Companion receipt follows inbox commit, replay cannot duplicate a committed inbox entry, refusal leaves no pending delivery, and recovery does not forward unsent reports. Verify report and notice persistence are separate.
- **Contract tests** — Verify React/FastAPI contracts and approved identity and email adapter behavior. Verify configured transportation feed adapter contracts and the distinct guidance and live update states in the Exit Smart API. Rehearse the manual ticketing and lost-and-found handoffs rather than simulating a nonexistent venue API. Verify Safety Companion delivery states, separate contact destinations, report fields in the authorized desk inbox, and the published-only attendee notice contract.
- **End-to-end tests** — Exercise invitation, shared meetup, official swap, verified pickup, Queue Radar and Exit Smart on agreed browsers; cover no agreed plan, declined or conflicting swap, failed venue update, failed ownership verification, closed reporting, and interrupted submissions. Compare Queue Radar with the complete venue list, including locations with no reports. Verify field-specific errors for a missing location or wait, a confirmation after an accepted report, a labeled estimate for agreeing reports, and “No current estimate” for no reports, too few reports, disagreement, or age-out, including in an already-open view. Verify that zero is distinct from no estimate and rehearse opening and closure updates. Verify Exit Smart is reachable from the event home, never prompts for location, and shows the latest section and mode selection even when responses arrive out of order. Check the approved exit, applicable pickup point and onward option, and verify that an unmapped valid combination shows no recommendation. Show relevant fresh updates separately from guidance; check that no feed, outage, and staleness display an unavailable label without removing the approved guidance, including when an update expires in an already-open view. Verify Safety Companion appears only when enabled and the five required journeys remain accessible when it is disabled. Exercise ARD-OPS-005, checking that all three report types arrive with submitted details, confirmation does not imply dispatch, and both shortcuts open the device calling interface with the correct verified numbers without a report or desk confirmation. Verify an authorized publisher can publish a test notice and invited attendees can see it without filing a report. Check accessible names, text statuses and mobile layout under PRD-NFR-003.
- **Security tests** — Verify invite replay rejection, cross-attendee isolation, least privilege across staff roles, event revocation, outbound email privacy, telemetry redaction, and non-disclosure of deleted data after restore. Verify Queue Radar denies uninvited reads and submissions and does not expose raw reports or reporter identity. Verify Exit Smart denies ineligible and cross-event requests and sends no attendee identities, selections, or feedback to providers. Verify uninvited, disabled-event, and cross-event Safety Companion calls are denied; unrelated attendees and unauthorized staff cannot read reports; and attendees and staff lacking notice-publishing permission cannot publish. Verify a report cannot appear as a notice and report details are not included in routine telemetry.
- **Performance tests** — Validate ARD-OPS-001 at agreed peak load and run the recovery and retry scenarios in ARD-OPS-002 and ARD-OPS-003. Verify feed failure isolation under ARD-OPS-004.
- **Pilot reporting validation** — Verify availability counts include sampled open locations without estimates and roll up by category and overall. Verify usefulness counts use respondents to the question who saw an estimate, and that insufficient estimates or responses are reported as not measurable rather than zero or time saved. Verify Exit Smart counts all valid section-and-mode requests in the denominator, counts only displayed recommendations in the numerator regardless of live update availability, and does not double-count retried requests or display events. Verify usefulness counts use respondents who received a recommendation, and that zero valid requests or responses make the respective rate not measurable. Do not report usefulness as verified navigation success.

Minimum quality expectations:

- **Coverage Threshold:** At least 80% line coverage for backend domain and authorization code. Report the measured scope explicitly.
- **Blocking Security Severity:** No unresolved High or Critical findings in dependency or image scans; produce the release SBOM.
- **Required Build/Lint Checks:** Frontend and backend build and lint checks pass. Record results and test evidence for release review; commands and evidence format TBD — ARC-OQ-010.

## 15. Architecture Constraints

- ARC-CON-001 — The implementation must follow the mandated technology stack in Section 5: React for the frontend and FastAPI for the backend.
- ARC-CON-002 — Host in the organization’s approved cloud using managed PostgreSQL and one public origin. The pilot serves one reserved-seat sporting event, invited adults, and designated staff, without native installation or live location.
- ARC-CON-003 — Keep official ticketing, found inventory, ownership evidence, and release authority in existing venue systems. Do not add automated ticketing integration, public listings, or peer-to-peer pickup.
- ARC-CON-004 — Venue policy governs reporting, verification and pickup. Agree on identifiable-data handling before collection. Applicable retention obligations override scheduled deletion where required; otherwise keep only de-identified metrics after purge and approved backup expiry.
- ARC-CON-005 — Do not assume a venue, date, or budget. Confirm venue and staff commitments, agree on budget, and select a game only after staff and workflows are ready.
- ARC-CON-006 — All five journeys are required. Prove staging recovery, access isolation, security gates, and venue fallback before live operation. Do not treat speculative offline enhancements or broader notifications as required pilot scope.
- ARC-CON-007 — Exit Smart must work from venue-approved departure guidance without any live transportation provider feed; feed absence does not block launch.
- ARC-CON-008 — Enable Safety Companion only after the venue demonstrates staffing and rehearsal readiness; otherwise launch with the existing five journeys. FanMate must not dispatch emergency services or be the sole channel for venue-wide safety notices.

## 16. Risks and Trade-offs

| ID | Risk/Trade-off | Impact | Mitigation |
|---|---|---|---|
| ARC-RISK-001 | Manual ticketing update and FanMate confirmation can disagree | Attendees may act on incorrect assignment information; competing proposals may be processed against stale seats | Hold both seats when outcome is unclear, verify actual assignments, reconcile with reference and attestation, and rehearse partial updates. |
| ARC-RISK-002 | Venue identity, staffing or manual workflows are not ready | One or more journeys cannot operate safely | Gate event selection on commitments and rehearse staff provisioning, handoffs, Queue Radar inventory updates, Exit Smart departure guidance updates, and fallback. |
| ARC-RISK-003 | Congested venue connectivity or email delivery delays | Attendees may miss instructions or retry a committed action | Provide clear status and safe retries, keep status in-app, and rehearse venue help when app access fails. |
| ARC-RISK-004 | Restore or export reintroduces identifiable data | Retention obligations can be breached | Restrict backups and exports, restore in isolation, reapply deletions, and verify access before reopening. |
| ARC-RISK-005 | Too few live cases or overly granular metrics | Baselines may be inconclusive or aggregates may identify people | Report counts and uncertainty, exclude rehearsals, and review retained aggregates for re-identification. |
| ARC-RISK-006 | Staff conflate a match with authority to release | Property may be released to the wrong claimant | Separate the match and recovery actions, enforce staff attestation and reference, and reconcile with venue release records. |
| ARC-RISK-007 | Sparse or conflicting wait reports leave open locations without current estimates | Queue Radar may offer limited guidance even with complete location coverage | Keep all open locations visible, withhold estimates that do not qualify, and measure availability by location category and overall. |
| ARC-RISK-008 | Missing or stale transportation provider updates are mistaken for current information | Attendees may make departure decisions based on outdated or unavailable information | Keep venue guidance visible, label affected live updates as unavailable, enforce validity deadlines, and rehearse missing, unavailable, and stale feed cases before launch. |
| ARC-RISK-009 | An attendee mistakes an unconfirmed safety submission for receipt or receipt for a response | The attendee may delay calling for help | Distinguish unavailable, unconfirmed, and committed inbox receipt; never imply dispatch; offer both verified calling shortcuts and rehearse the fallback before enablement. |
| ARC-RISK-010 | Staff publish a safety notice only in FanMate | People outside the invited cohort may miss official guidance | Rehearse separate dissemination through an existing venue-wide channel and do not treat the app publish result as venue-wide delivery. |

## 17. Open Architecture Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| ARC-OQ-001 | Who owns, contributes to, and approves the ARD? Record version, last-updated date and approval names/dates. | Product lead and architecture lead | Open | TBD — before architecture sign-off |
| ARC-OQ-002 | Which approved cloud services, region, PostgreSQL version, IaC tool, key and secret controls, and repository paths apply? Confirm the proposed security baselines. | Retail platform and engineering leads | Open | TBD — before provisioning |
| ARC-OQ-003 | Which venue, cohort size, roster intake mechanics, link lifetime, group access expiry, and invite revocation process apply? Confirm the approved budget and game after the venue and readiness gates. | Product lead and venue lead | Open | TBD — venue commitment before budget; roster decisions before invitations |
| ARC-OQ-004 | Which identity federation and email provider contracts, staff provisioning and revocation procedures, session settings, and email retry/deduplication mechanism apply? Confirm the proposed auth and email delivery designs. | Retail identity, messaging and engineering leads | Open | TBD — before integration testing |
| ARC-OQ-005 | What venue config governs meetup approval and directions, swap cutoffs and withdrawals, attendee guidance during reconciliation, report fields and time zone, late inquiries, ownership checks, and pickup instructions? Confirm seat and release references can be reconciled without copying evidence. | Venue operations, ticketing and lost-and-found leads | Open | TBD — before staff rehearsal |
| ARC-OQ-006 | What data classifications, applicable obligations, purge and backup deadlines, provider retention, exception approvals, and deletion replay mechanism apply? How will de-identification and restore isolation be checked? | Privacy lead and retail platform lead | Open | TBD — before collecting pilot data |
| ARC-OQ-007 | What is the peak load and request mix, numerical RTO/RPO, approved monitoring and alert thresholds, on-call coverage, and tested venue fallback? | Retail platform lead, engineering lead, and venue operations | Open | TBD — before staging performance and recovery rehearsal |
| ARC-OQ-008 | Confirm API routes and payloads, mobile browser and accessibility test matrix, tracing approach, and interrupted-request UX. Proposed route names, web controls and telemetry conventions are assumptions until confirmed. | Engineering and QA leads | Open | TBD — before contract and acceptance testing |
| ARC-OQ-009 | How will attendees confirm genuine reunions, and how will staff close and reconcile cases, collect participant feedback, and distinguish live from rehearsal outcomes? | Product lead and venue staff leads | Open | TBD — before pilot rehearsal |
| ARC-OQ-010 | Which approved build, lint, coverage, scan and SBOM tools and evidence formats apply? | Engineering lead, QA lead and security reviewer | Open | TBD — before release-gate verification |
| ARC-OQ-011 | What recency inputs and window, minimum count, agreement rule, wait units and calculation, and repeated or implausible report handling apply to Queue Radar? Confirm estimate expiry and refresh behavior. (PRD OQ-007) | Product and engineering leads | Open | TBD — before Queue Radar acceptance testing |
| ARC-OQ-012 | Who confirms the complete venue location inventory, and what controlled configuration process reflects openings and closures during the game? (PRD OQ-008) | Product lead and venue operations | Open | TBD — before pilot rehearsal |
| ARC-OQ-013 | When and how will open-location availability be sampled and usefulness feedback captured from attendees who saw an estimate? Confirm what makes a result not measurable and how to pass de-identified counts into pilot reporting. (PRD OQ-009) | Product lead | Open | TBD — before pilot rehearsal |
| ARC-OQ-014 | Which sections and modes are supported, who approves the mappings, and what configuration process handles event-day changes and combinations without approved guidance? (PRD OQ-010) | Product lead and venue operations | Open | TBD — before pilot rehearsal |
| ARC-OQ-015 | Which feeds, if any, are authorized? Confirm the feed interfaces, freshness and outage rules, and how to present conflicts without overriding venue guidance. (PRD OQ-011) | Product and engineering leads, with venue operations | Open | TBD — before testing live updates; feed availability does not block launch |
| ARC-OQ-016 | When and how will Exit Smart capture valid requests, deduplicate displayed recommendations, and solicit usefulness feedback from attendees who received a recommendation while minimizing linkable data? (PRD OQ-012) | Product lead | Open | TBD — before pilot rehearsal |
| ARC-OQ-017 | What desk coverage, availability controls and expiry, triage procedure, delivery confirmation, report fields, verified calling numbers, and privacy or retention rules apply to Safety Companion? (PRD OQ-014) | Venue safety lead and privacy lead | Open | TBD — before Safety Companion rehearsal |
| ARC-OQ-018 | Who can publish, correct, or withdraw official safety notices, how will they be presented to invited attendees, and which existing venue-wide channels and staff procedures will be rehearsed? (PRD OQ-015) | Venue safety lead and product lead | Open | TBD — before Safety Companion rehearsal |

## 18. Feature Mapping

| Feature | Relevant Components | Decision IDs | Interface IDs | Security IDs |
|---|---|---|---|---|
| FEAT-001 — Event Access and Home | COMP-001, COMP-002, COMP-006, COMP-007 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-006, ARD-DEC-009 | ARD-API-001, ARD-API-005 | ARD-SEC-001, ARD-SEC-003, ARD-SEC-004 |
| FEAT-002 — Private Meetups | COMP-001, COMP-002, COMP-003, COMP-006 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-006 | ARD-API-001, ARD-API-002 | ARD-SEC-001, ARD-SEC-003, ARD-SEC-004 |
| FEAT-003 — Authorized Seat Swaps | COMP-001, COMP-002, COMP-004, COMP-006 | ARD-DEC-002, ARD-DEC-003, ARD-DEC-004, ARD-DEC-006 | ARD-API-001, ARD-API-003 | ARD-SEC-001, ARD-SEC-002, ARD-SEC-003, ARD-SEC-004 |
| FEAT-004 — Lost and Found | COMP-001, COMP-002, COMP-005, COMP-006, COMP-007 | ARD-DEC-002, ARD-DEC-003, ARD-DEC-005, ARD-DEC-006 | ARD-API-001, ARD-API-004, ARD-API-005 | ARD-SEC-001, ARD-SEC-002, ARD-SEC-003, ARD-SEC-004 |
| FEAT-005 — Queue Radar | COMP-001, COMP-002, COMP-006, COMP-008 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-006, ARD-DEC-007 | ARD-API-001, ARD-API-006 | ARD-SEC-001, ARD-SEC-003, ARD-SEC-004 |
| FEAT-006 — Exit Smart | COMP-001, COMP-002, COMP-006, COMP-009 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-006, ARD-DEC-008 | ARD-API-001, ARD-API-007 | ARD-SEC-001, ARD-SEC-003, ARD-SEC-004 |
| FEAT-007 — Safety Companion | COMP-001, COMP-002, COMP-006, COMP-010 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-006, ARD-DEC-009, ARD-DEC-010 | ARD-API-001, ARD-API-008, ARD-API-009 | ARD-SEC-001, ARD-SEC-003, ARD-SEC-004, ARD-SEC-005 |

## 19. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Solution Architect | TBD — ARC-OQ-001 | Pending | TBD — ARC-OQ-001 |
| Security Reviewer | TBD — ARC-OQ-001 | Pending | TBD — ARC-OQ-001 |
| Engineering Lead | TBD — ARC-OQ-001 | Pending | TBD — ARC-OQ-001 |
