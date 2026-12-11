# Product Requirements Document (PRD)

## Document Metadata

- **Product/Application:** FanMate
- **Document ID:** PRD-FANMATE
- **Version:** TBD
- **Status:** Draft
- **Owner:** TBD
- **Contributors:** TBD
- **Last Updated:** TBD

---

## 1. Executive Summary

FanMate is a mobile-friendly web app that gives fans one place to regroup, request a seat swap, report a lost item, check estimated waits with Queue Radar, and plan their departure with Exit Smart. The first release is a live pilot for invited adult ticket holders at one reserved-seat sporting event at an arena or stadium. Attendees open FanMate from an invitation without installing an app.

The mid-market retail organization will use the pilot to test all five journeys with real attendees. FanMate helps fans coordinate and see what happens next; venue staff retain control over official seat changes, item matching, and item release. Queue Radar uses attendee-reported waits to help fans decide where or when to queue. Exit Smart uses venue-approved guidance and available live transportation updates to help fans find a suitable exit, pickup point, or onward transportation option after the game.

If the venue can staff and rehearse the workflows, the pilot will also include Safety Companion. It gives invited attendees a way to contact the venue safety desk, find emergency calling shortcuts, and see official safety notices. The five existing journeys remain the launch requirements.

## 2. Problem Statement

In a crowded venue, friends or family can get separated and struggle to agree on where to regroup. Fans who bought tickets separately may want to sit together, but an informal swap does not change their assigned seats. Attendees who lose an item may not know how to report it or recover it. Without current wait estimates, fans may spend event time in lines they could have avoided. After the event, fans may be unsure which exit leads to their pickup point or preferred transportation. These are working hypotheses, not validated findings. One live game lets the team observe whether these problems arise, whether attendees complete each journey, and where staff intervention is needed.

Attendees who see suspicious activity or overcrowding, or need medical assistance, may not know how to reach venue safety staff or where to find official safety notices. Safety Companion addresses this as a conditional pilot feature, not as a replacement for emergency services or existing venue-wide alerts.

## 3. Product Vision

Make FanMate the event companion fans can turn to when plans change: one clear, visually appealing event home with five recognizable actions and a clear next step in each journey. Fans can regroup without being tracked, arrange a seat swap without bypassing venue rules, recover belongings without exposing reports to other attendees, check estimated waits before joining a line, and find their way from their venue section to their preferred onward transportation without sharing device location. The longer-term audience includes people attending concerts, festivals, and other large gatherings; this pilot tests only the reserved-seat sporting-event experience.

## 4. Goals and Success Measures

### 4.1 Goals

- Deliver all five journeys through one installation-free experience at one live game.
- Establish completion-rate baselines and document where attendees or staff get stuck.
- Demonstrate at least one verified real-world outcome per meetup, seat-swap, and lost-item journey, with no unauthorized seat changes or wrongful item releases attributable to the pilot.
- Measure how often Queue Radar provides a current estimate and whether attendees say it helped them avoid a line or choose a shorter one.
- Measure how often Exit Smart provides a recommendation and whether attendees say it helped them find their exit, pickup point, or onward transportation.

### 4.2 Success Measures

| ID | Measure | Baseline | Target | Measurement Method |
|---|---|---|---|---|
| KPI-001 | Verified reunions per shared meetup plan | Not established; measure during pilot | At least one verified reunion | Count shared plans and link them to attendee confirmation that the group actually reunited. Creating a plan alone does not count. |
| KPI-002 | Verified completed swaps per submitted swap proposal | Not established; measure during pilot | At least one verified swap | Count submitted proposals. Count a swap as complete only when both attendees consented, staff approved it, and the venue's ticketing record reflects the change. |
| KPI-003 | Verified item recoveries per submitted lost-item report | Not established; measure through venue follow-up | At least one verified recovery | Count submitted reports. Count a recovery only when venue staff verify ownership and record pickup; a possible match does not count. |
| KPI-004 | Unauthorized seat changes and wrongful item releases attributable to the pilot | No pre-pilot baseline | Zero of each | Reconcile FanMate activity with venue ticketing and pickup records and review any reported discrepancies with staff. |
| KPI-005 | Availability of current Queue Radar estimates | Not established; measure during pilot | Establish a baseline | Divide sampled open-location checks showing a current estimate by all sampled open-location checks, including those showing “No current estimate.” Report by location category and overall. |
| KPI-006 | Attendee-reported usefulness of Queue Radar estimates | Not established; measure during pilot | Establish a baseline | Ask attendees who saw an estimate whether it helped them avoid a line or choose a shorter one. Report affirmative responses out of all respondents to that question. Do not treat self-reported usefulness as measured time saved. |
| KPI-007 | Availability of Exit Smart recommendations | Not established; measure during pilot | Establish a baseline | Divide valid section-and-mode requests that display a recommendation by all valid section-and-mode requests. Count venue-approved recommendations whether or not live updates are available. |
| KPI-008 | Attendee-reported usefulness of Exit Smart recommendations | Not established; measure during pilot | Establish a baseline | Ask attendees who received a recommendation whether it helped them find their exit, pickup point, or onward transportation. Report affirmative responses out of all respondents to that question. Do not treat self-reported usefulness as independently verified navigation success. |

Report raw counts alongside rates. If no one starts a meetup, seat-swap, or lost-item journey, record the rate as not measurable, not as zero; that journey has not met the outcome threshold. Keep unresolved cases visible and do not count them as completions. The pilot establishes baselines; it does not establish improvement over current venue processes.

## 5. Scope

### 5.1 In Scope

- One reserved-seat arena or stadium game, with an invited cohort of adult ticket holders and designated venue staff.
- One mobile web event home for private group meetups, private seat-swap proposals, lost-item reporting, Queue Radar, and Exit Smart.
- Venue staff approval and manual recording of swaps in the existing ticketing system, plus staff-led matching and ownership verification for lost property.
- Lost-item reporting through the venue’s existing post-event reporting window, with pickup under venue policy.
- Queue Radar coverage of all restrooms, food counters, and entrances open to attendees at the game, with current estimates based on invited attendees’ observed waits when enough recent reports agree.
- Exit Smart recommendations for post-event exits, applicable pickup points, and transportation options based on the attendee’s manually selected venue section and preferred transportation mode. Use venue-approved guidance and supplement it with current live updates from available transportation providers; a live feed is not required for launch.
- Safety Companion, only if the venue can staff and rehearse it: private suspicious-activity reports, medical assistance requests, and overcrowding reports sent to a staffed venue safety desk; separate shortcuts to call emergency services or venue help; and official safety notices for all invited attendees in FanMate. Venue staff use existing venue-wide channels to reach everyone else.

### 5.2 Out of Scope

- Live location sharing, public meetup groups, public seat listings, and seat swaps without both attendees’ consent and venue approval.
- Automated ticketing integration, ticket sales, and a public marketplace for swaps.
- Attendee-submitted found-item reports, public lost-item listings, and peer-to-peer pickup.
- Public enrollment, minors, native app installation, and multi-event rollout.
- FanMate dispatching emergency services or serving as the sole channel for venue-wide safety notices.

## 6. Personas and Users

### PERSONA-001 — Invited Attendee

- **Description:** An adult ticket holder invited to the pilot, attending alone or with people they know.
- **Primary Need:** Regroup, arrange an authorized swap, report and recover a lost item, check estimated waits, or find a suitable exit and onward transportation without leaving the event experience. If Safety Companion is enabled, reach venue safety staff, find emergency calling shortcuts, and see official safety notices.
- **Key Pain Point:** In a crowd, it is hard to coordinate, tell whether a plan or request is final, judge how long a line will take, or know where to go after the event.

### PERSONA-002 — Ticketing Staff

- **Description:** Designated venue staff who verify tickets, decide whether a swap can proceed, and record approved changes in the venue’s ticketing system.
- **Primary Need:** See both attendees’ consent for the exact swap and keep official seat assignments authoritative.
- **Key Pain Point:** A pending or unrecorded swap can be mistaken for permission to move.

### PERSONA-003 — Lost-and-Found Staff

- **Description:** Designated venue staff who review reports, match them against found inventory, and release property under venue policy.
- **Primary Need:** Obtain enough detail to match reports while keeping ownership verification and pickup under staff control.
- **Key Pain Point:** A plausible match does not prove ownership.

### PERSONA-004 — Venue Safety Staff

- **Description:** Designated venue staff who triage Safety Companion reports or are authorized to publish official safety notices when the feature is enabled.
- **Primary Need:** Receive attendee reports at the staffed safety desk and communicate official safety guidance through FanMate and existing venue-wide channels.
- **Key Pain Point:** A report submitted in an app can be mistaken for a confirmed response, and an invite-only notice cannot reach everyone at the venue.

## 7. Assumptions and Dependencies

### Assumptions

- ASM-001 — The pilot can collect attendee reunion confirmations and reconcile swap and pickup outcomes with staff without keeping identifiable analytics after the agreed deletion point (assumption; collection method in OQ-006).
- ASM-002 — A shared status view, with clear recovery steps when connectivity fails, is the minimum usable design; any extra notification or offline capability remains open (assumption; OQ-005).

### Dependencies

- DEP-001 — No venue or game is confirmed. Venue selection depends on commitments from ticketing and lost-and-found staff to run the pilot.
- DEP-002 — The selected venue must confirm approved meetup points, permitted swap rules, the authoritative ticketing workflow, reporting and pickup policies, and staffing coverage.
- DEP-003 — Product and venue teams must agree on a budget after venue confirmation, select a game only once staffing and workflows are ready, and agree on identifiable-data handling before collecting pilot data.
- DEP-004 — Queue Radar depends on a complete venue list of restrooms, food counters, and entrances open to attendees at the game. Estimate availability depends on invited attendees submitting enough recent reports that agree.
- DEP-005 — Exit Smart requires venue-approved post-event departure guidance for the pilot. Live information depends on available transportation provider feeds; lack of a feed does not block the pilot.
- DEP-006 — Enabling Safety Companion depends on a staffed venue safety desk, authorized notice publishers, verified emergency and venue contact numbers, and rehearsal of reporting, calling shortcuts, and notices across FanMate and existing venue-wide channels.

## 8. Functional Requirements

### PRD-FR-001 — Invitation Access and Event Home

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001

**Requirement**

The system shall let eligible attendees enter the pilot from a web invitation and reach all five journeys from one event home, without installing an app.

**Business Rationale**

A single entry point makes FanMate useful in the venue without requiring fans to find a separate tool for each problem.

**Acceptance Criteria**

1. An eligible attendee opens a valid invitation in a mobile browser, sees the pilot event, and can start each journey, including Queue Radar and Exit Smart, from the home screen.
2. A visitor without an eligible invitation cannot access pilot journeys or attendee records and sees how to get help with access.

### PRD-FR-002 — Private Meetup Plan

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001

**Requirement**

The system shall let eligible attendees create or join a private event group, agree on a venue-approved meetup point, and see the shared plan without sharing live location.

**Acceptance Criteria**

1. Invited group members can open the same plan and see the selected venue-approved point and its venue-provided directions or location description.
2. A nonmember cannot open the group or view its plan. The journey does not prompt for device location permission or display anyone’s live location.
3. If no meetup point has been agreed, group members see that no plan is set rather than being directed to an unconfirmed point.

### PRD-FR-003 — Private Swap Proposal and Mutual Consent

- **Priority:** Must
- **Feature:** FEAT-003
- **Persona:** PERSONA-001

**Requirement**

The system shall let an attendee propose a specific swap to another eligible attendee through a private link. Only the exact proposal both attendees consented to may proceed to staff review.

**Acceptance Criteria**

1. The intended recipient can review the proposed exchange and accept or decline it. No seat offer appears in a public listing, and an unauthorized visitor cannot view or act on the proposal.
2. A declined proposal or one missing either attendee’s consent cannot enter the staff approval workflow. A change to either proposed seat invalidates prior consent for that exchange.
3. Both attendees see that their original assignments remain in effect while the proposal is pending or if it does not proceed.

### PRD-FR-004 — Staff Verification and Official Swap Confirmation

- **Priority:** Must
- **Feature:** FEAT-003
- **Persona:** PERSONA-001, PERSONA-002

**Requirement**

The system shall let designated ticketing staff review mutually accepted swaps. Staff must verify both tickets, approve the swap under venue rules, and record it in the venue’s existing ticketing tools before they confirm it in FanMate.

**Acceptance Criteria**

1. An attendee cannot perform staff verification or mark a swap confirmed. A staff rejection or failed ticketing update leaves the swap unconfirmed and shows attendees that they must use their original seats.
2. In a test where staff approve a swap but have not recorded it in the venue system, both attendees still see it as unconfirmed.
3. After staff record the change and confirm it in FanMate, both attendees see a confirmed status and their respective new seat assignments. The FanMate confirmation can be reconciled against the venue ticketing record.

### PRD-FR-005 — Lost-Item Report and Status

- **Priority:** Must
- **Feature:** FEAT-004
- **Persona:** PERSONA-001, PERSONA-003

**Requirement**

The system shall let an eligible attendee submit a lost-item report through the venue’s reporting window and view its status privately.

**Acceptance Criteria**

1. An attendee who submits the venue-required details within the reporting window receives confirmation, can reopen their report, and can see its status. Authorized staff can review the submitted details.
2. If required details are missing, the form identifies what needs to be supplied and does not show a successful submission.
3. After the venue’s reporting window closes, FanMate does not accept a new report and displays the venue’s applicable instructions for late inquiries.

### PRD-FR-006 — Staff Matching and Verified Pickup

- **Priority:** Must
- **Feature:** FEAT-004
- **Persona:** PERSONA-001, PERSONA-003

**Requirement**

The system shall let designated lost-and-found staff record a match against venue found inventory, share pickup instructions with the reporter, and record recovery only after staff verify ownership and release the item under venue policy.

**Acceptance Criteria**

1. Staff can record that a report has no match or that pickup is available. Only the reporting attendee sees the pickup instructions; neither the report nor found inventory is published to other attendees.
2. A match does not mark the report recovered. Without staff verification and recorded release, the report remains unrecovered, including when a claimant cannot prove ownership.
3. After verified pickup, the reporter sees the recovered status and staff can reconcile it with the venue’s pickup record.

### PRD-FR-007 — Queue Radar

- **Priority:** Must
- **Feature:** FEAT-005
- **Persona:** PERSONA-001

**Requirement**

The system shall list every restroom, food counter, and entrance open to attendees at the pilot game. Invited attendees shall be able to submit observed waits for listed locations. Queue Radar shall display a current wait estimate only when enough recent attendee reports for that location agree under the rules defined in OQ-007.

**Business Rationale**

Attendees can use current wait estimates to decide where or when to queue and spend less of the event in line.

**Acceptance Criteria**

1. Comparing Queue Radar with the venue’s list of open locations shows that every restroom, food counter, and entrance on that list is present, even when no estimate is available.
2. An invited attendee can select a listed location, enter an observed wait, and receive confirmation when the report is accepted. A submission missing the location or observed wait is not accepted and identifies what is missing. An uninvited visitor cannot submit a report.
3. When reports for a location meet the agreed recency, minimum report count, and agreement rules, the location shows the resulting wait, labeled as an estimate. Reports for another location do not contribute to it.
4. A location shows “No current estimate” when it has no reports, too few recent reports, or reports that do not agree under the agreed rules. When reports age out and the location no longer qualifies, the previous estimate is no longer shown as current. An estimated wait of zero, when supported by qualifying reports, remains distinct from “No current estimate.”

### PRD-FR-008 — Exit Smart

- **Priority:** Must
- **Feature:** FEAT-006
- **Persona:** PERSONA-001

**Requirement**

The system shall let eligible attendees manually select their venue section and preferred transportation mode and receive post-event recommendations based on venue-approved departure guidance. Recommendations shall identify a suitable exit, an applicable pickup point, and onward transportation options as applicable to the selected mode. The system shall supplement the venue guidance with current updates from available transportation providers without requesting device location or depending on a live feed to provide recommendations.

**Business Rationale**

Attendees can see where to exit and where to go next, reducing confusion when the event ends.

**Acceptance Criteria**

1. An eligible attendee can select a venue section and transportation mode without a device location permission prompt. Changing either selection to another combination with different venue-approved guidance displays the recommendation for the new combination.
2. For a combination with approved guidance, the recommendation shows the venue-approved exit and onward transportation option, including the approved pickup point where applicable. If there is no approved recommendation for the selected combination, the system indicates that none is available instead of presenting an unapproved route.
3. When a relevant provider update is available and meets the agreed freshness rules, it appears alongside and is distinguishable from the venue-approved guidance.
4. With no provider feed configured, a provider outage, or a stale update, the recommendation still displays the venue-approved guidance for that selection and labels the affected live updates as unavailable. A stale update is not shown as current.

### PRD-FR-009 — Safety Companion Reporting and Emergency Contacts

- **Priority:** Conditional pilot feature; required if Safety Companion is enabled
- **Feature:** FEAT-007
- **Persona:** PERSONA-001, PERSONA-004

**Requirement**

When Safety Companion is enabled, invited attendees shall be able to privately report suspicious activity, request medical assistance, and report overcrowding. All three types shall go to the staffed venue safety desk for triage. Safety Companion shall provide separate shortcuts to call emergency services or venue help without submitting a report first. If the desk is unstaffed or FanMate cannot confirm delivery, FanMate shall show that delivery is unavailable or unconfirmed, offer both calling shortcuts, and not queue the report for later delivery.

**Acceptance Criteria**

1. When the feature is enabled, an invited attendee can open Safety Companion from the event home. When it is not enabled, the Safety Companion action is absent and the five required journeys remain accessible.
2. In a rehearsal, a submission of each of the three types appears at the safety desk with the selected type and submitted details. Unrelated attendees cannot view the submission, and uninvited visitors cannot submit one.
3. On a supported mobile device, each calling shortcut opens the device’s calling interface with the verified number for its stated destination. Neither shortcut requires a report or confirmation from the desk.
4. In a rehearsal with the desk unstaffed, FanMate shows that report delivery is unavailable and offers both calling shortcuts. When delivery cannot be confirmed, FanMate shows that delivery is unconfirmed, does not show the report as received, and offers both calling shortcuts. In neither case does FanMate queue the report or automatically send it once staffing or connectivity returns. A confirmed delivery does not say that help has been dispatched.

### PRD-FR-010 — Official Safety Notices

- **Priority:** Conditional pilot feature; required if Safety Companion is enabled
- **Feature:** FEAT-007
- **Persona:** PERSONA-001, PERSONA-004

**Requirement**

When Safety Companion is enabled, authorized venue staff shall be able to publish official safety notices in FanMate for all invited attendees at the pilot event. Venue staff shall use existing venue-wide channels to reach people outside FanMate.

**Acceptance Criteria**

1. An authorized staff member can publish a test notice, and invited attendees can see the published notice in FanMate regardless of whether they have submitted a safety report.
2. An attendee or staff member without notice-publishing permission cannot publish a safety notice. Submitting a safety report does not publish it as a notice.
3. In rehearsal, venue staff demonstrate dissemination of a test notice through an existing venue-wide channel for people who cannot access FanMate. Publishing in FanMate alone does not count as venue-wide delivery.

## 9. Non-Functional Requirements

### PRD-NFR-001 — Restricted Access

- **Category:** Security
- **Priority:** Must

**Requirement**

The system shall enforce invitation eligibility and restrict private records and staff actions to the people authorized for each workflow.

**Acceptance Criteria**

1. Direct requests by an uninvited visitor or unrelated attendee do not expose a group, swap, or lost-item report or let that person change it.
2. An attendee cannot approve a swap, confirm an official seat change, or record item release. A designated staff member can perform only the staff actions authorized for their role.

### PRD-NFR-002 — Data Retention and Deletion

- **Category:** Privacy
- **Priority:** Must

**Requirement**

The system shall delete identifiable FanMate pilot data on a schedule agreed with the venue after lost-and-found follow-up, subject to applicable retention obligations, and retain only de-identified pilot metrics except where retention is required.

**Acceptance Criteria**

1. A retention check confirms that identifiable records due for deletion are no longer available through attendee or staff access or routine pilot exports. Any required exception has a documented basis and restricted access.
2. Retained pilot metrics contain no direct attendee identifiers and do not link back to identifiable pilot records.

### PRD-NFR-003 — Mobile Usability and Accessibility

- **Category:** Accessibility
- **Priority:** Should

**Requirement**

The system shall present a modern, consistent event home and clearly distinguish the five required actions, the Safety Companion action when enabled, request statuses, and next steps on mobile. The usability checks below are proposed pilot defaults (assumption; OQ-005).

**Acceptance Criteria**

1. On the agreed mobile browser and device set, all primary attendee actions can be reached without horizontal scrolling or installing an app.
2. Status and form errors use text, not color alone; form fields and primary controls have accessible names.
3. An interrupted submission does not show success unless the system received it; the screen tells the attendee how to check or retry. For Safety Companion, use the calling fallback in PRD-FR-009 when delivery is unavailable or unconfirmed.

## 10. User Journeys

### JOURNEY-001 — Regroup at the Game

1. An attendee opens FanMate, creates or joins a private event group, and shares a venue-approved meetup point.
2. Group members open the shared plan and follow the venue’s directions without sharing live location.
3. The group reunites in person; attendee confirmation provides evidence of the outcome.

**Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-NFR-001, PRD-NFR-003

### JOURNEY-002 — Arrange an Authorized Seat Swap

1. An attendee sends a private link to a specific eligible attendee. Both consent to the same exchange.
2. Ticketing staff verify both tickets, approve the exchange under venue rules, and record it in the venue’s existing tools.
3. Staff confirm in FanMate. Only then do attendees see the new seats as confirmed.

**Related Requirements:** PRD-FR-001, PRD-FR-003, PRD-FR-004, PRD-NFR-001

### JOURNEY-003 — Recover a Lost Item

1. An attendee submits a private report during the venue’s reporting window.
2. Venue staff compare the report with found inventory and share pickup instructions if they identify a match.
3. At pickup, staff verify ownership and release the item under venue policy, then record the recovery.

**Related Requirements:** PRD-FR-001, PRD-FR-005, PRD-FR-006, PRD-NFR-001, PRD-NFR-002

### JOURNEY-004 — Check Waits With Queue Radar

1. An attendee opens Queue Radar from the event home and browses open restrooms, food counters, and entrances.
2. The attendee sees a current estimate where enough recent reports agree and “No current estimate” elsewhere. Available estimates help the attendee decide where or when to queue.
3. An attendee who observes a wait can submit it for that location. The report contributes to the estimate only under the agreed recency and agreement rules.

**Related Requirements:** PRD-FR-001, PRD-FR-007, PRD-NFR-001, PRD-NFR-002, PRD-NFR-003

### JOURNEY-005 — Plan a Departure With Exit Smart

1. An attendee opens Exit Smart from the event home and selects their venue section and preferred transportation mode without sharing device location.
2. The attendee sees venue-approved guidance for a suitable exit, applicable pickup point, and onward transportation. Current provider updates supplement the guidance when available; otherwise the app labels live updates as unavailable.
3. The attendee uses the guidance to leave the venue and can report whether it helped them find their exit, pickup point, or onward transportation through the pilot feedback process.

**Related Requirements:** PRD-FR-001, PRD-FR-008, PRD-NFR-001, PRD-NFR-003

### JOURNEY-006 — Get Help and See Safety Notices

1. If Safety Companion is enabled, an invited attendee opens it from the event home. They can use a calling shortcut directly or choose to report suspicious activity, request medical assistance, or report overcrowding.
2. In-app submissions go to the staffed venue safety desk for triage. A delivery confirmation is not confirmation that someone is on the way. If delivery is unavailable or unconfirmed, FanMate shows that status and offers shortcuts to call venue help or emergency services without queuing the report for later delivery.
3. When authorized venue staff publish an official safety notice, invited attendees can see it in FanMate. Staff use existing venue-wide channels to reach others.

**Related Requirements:** PRD-FR-009, PRD-FR-010, PRD-NFR-001, PRD-NFR-002, PRD-NFR-003

## 11. Feature Breakdown

### FEAT-001 — Event Access and Home

- **Summary:** Installation-free invitation entry and a shared event home for the five journeys, with Safety Companion accessible when enabled.
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-FR-009, PRD-NFR-001, PRD-NFR-003
- **Expected Spec File:** `specs/FEAT-001-event-access-and-home.spec.md`

### FEAT-002 — Private Meetups

- **Summary:** Private event groups and shared plans using venue-approved meetup points.
- **Priority:** Must
- **Related Requirements:** PRD-FR-002, PRD-NFR-001, PRD-NFR-002
- **Expected Spec File:** `specs/FEAT-002-private-meetups.spec.md`

### FEAT-003 — Authorized Seat Swaps

- **Summary:** Private proposals, mutual consent, and staff confirmation after the official ticketing change.
- **Priority:** Must
- **Related Requirements:** PRD-FR-003, PRD-FR-004, PRD-NFR-001, PRD-NFR-002
- **Expected Spec File:** `specs/FEAT-003-authorized-seat-swaps.spec.md`

### FEAT-004 — Lost and Found

- **Summary:** Private lost-item reporting, staff matching, and ownership-verified pickup.
- **Priority:** Must
- **Related Requirements:** PRD-FR-005, PRD-FR-006, PRD-NFR-001, PRD-NFR-002
- **Expected Spec File:** `specs/FEAT-004-lost-and-found.spec.md`

### FEAT-005 — Queue Radar

- **Summary:** Lists every open restroom, food counter, and entrance and shows a wait estimate only when enough recent attendee reports agree.
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-FR-007, PRD-NFR-001, PRD-NFR-002, PRD-NFR-003
- **Expected Spec File:** `specs/FEAT-005-queue-radar.spec.md`

### FEAT-006 — Exit Smart

- **Summary:** Suggests venue-approved exits, pickup points, and transportation options based on a manually selected section and mode, with live provider updates when available.
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-FR-008, PRD-NFR-001, PRD-NFR-003
- **Expected Spec File:** `specs/FEAT-006-exit-smart.spec.md`

### FEAT-007 — Safety Companion

- **Summary:** Sends private safety reports and medical assistance requests to a staffed venue safety desk, provides separate calling shortcuts, and displays official safety notices to invited attendees.
- **Priority:** Conditional pilot feature; not a launch requirement
- **Related Requirements:** PRD-FR-009, PRD-FR-010, PRD-NFR-001, PRD-NFR-002, PRD-NFR-003
- **Expected Spec File:** `specs/FEAT-007-safety-companion.spec.md`

## 12. Constraints

- CON-001 — One live pilot, one reserved-seat sporting event, and an invited adult cohort. Access is via a mobile-friendly web app.
- CON-002 — The venue’s existing ticketing system remains authoritative. Staff must record a swap there before FanMate shows a confirmation.
- CON-003 — Venue policy governs reporting windows, ownership verification, and pickup. Applicable retention obligations override scheduled deletion where required.
- CON-004 — No fixed budget or date is established. Confirm venue commitments first, agree on budget, and choose a game only when staff and workflows are ready.
- CON-005 — All five journeys are required for this pilot. Enhancements such as additional notifications or offline features are Could candidates, not committed scope (OQ-005).
- CON-006 — Exit Smart must work from venue-approved departure guidance without any live provider feed. The absence of a feed does not block launch.
- CON-007 — Enable Safety Companion only if the venue can staff and rehearse its workflows. Otherwise launch with the existing five journeys. FanMate does not replace emergency services or the venue’s existing safety notification channels.

## 13. Risks

Impact and likelihood are draft assessments (assumption).

| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| RISK-001 | Venue workflows or staffing cannot support all five journeys | High | Medium | Secure commitments and rehearse staff workflows before selecting a game. |
| RISK-002 | Few genuine swap or lost-item cases arise | High | Medium | Report raw counts and staff observations. Use practice cases to verify readiness, but never count them as pilot outcomes. |
| RISK-003 | A pending or conflicting swap is mistaken for an official change | High | Medium | Require mutual consent, display pending status clearly, and reconcile confirmations with official ticketing records. |
| RISK-004 | A plausible item match leads to the wrong person receiving it | High | Medium | Keep matching and pickup distinct; require staff ownership verification and a release record. |
| RISK-005 | Congested venue connectivity prevents attendees from checking plans or status | Medium | Medium | Rehearse interrupted submissions and agree on venue support and fallback instructions before launch. |
| RISK-006 | Sparse or conflicting attendee reports leave many Queue Radar locations without a current estimate | TBD | TBD | Keep open locations visible, withhold estimates that do not meet the agreed rules, and measure availability by location category. |
| RISK-007 | Missing or stale provider updates may be mistaken for current transportation information | TBD | TBD | Keep venue-approved guidance visible, label live updates as unavailable when they are missing or stale, and rehearse those cases before launch. |
| RISK-008 | An attendee mistakes an unconfirmed safety submission for receipt or a confirmed receipt for a response | TBD | TBD | Distinguish receipt from response, provide separate calling shortcuts, and rehearse the agreed fallback before enabling Safety Companion. |
| RISK-009 | People outside the invited cohort miss a safety notice if staff publish it only in FanMate | TBD | TBD | Rehearse dissemination through the venue’s existing channels alongside FanMate publication. |

## 14. Open Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| OQ-001 | Which venue will commit staff, what budget will be approved after confirmation, and which game will be selected once staff and workflows are ready? | Product lead and venue lead | Open | Before launch commitment |
| OQ-002 | How large is the cohort, how are adult ticket holders and invite recipients verified, and when do invitations and group access expire? | Product lead and venue lead | Open | Before invitations are issued |
| OQ-003 | Which meetup points and directions will be published, and what swap rules, review cutoffs, overlapping requests, withdrawals, and failed updates will staff handle? | Venue operations and ticketing leads | Open | Before staff rehearsal |
| OQ-004 | What report fields, reporting window, ownership checks, and pickup instructions apply? What privacy obligations, deletion schedule, and retention exceptions apply to pilot records? | Venue lost-and-found lead and privacy lead | Open | Before collecting pilot data |
| OQ-005 | Which browsers, accessibility and performance criteria, connectivity fallback, and notification channels are needed for attendees and staff? | Product and engineering leads, with venue operations | Open | Before pilot acceptance testing |
| OQ-006 | How will the pilot capture reunion confirmations, reconcile staff records, collect participant feedback, and close measurement for still-open cases? | Product lead and venue staff leads | Open | Before pilot rehearsal |
| OQ-007 | What counts as a recent report, how many reports are required, what counts as agreement, and how is the displayed wait calculated? How should repeated or implausible reports be handled? | Product and engineering leads | Open | Before Queue Radar acceptance testing |
| OQ-008 | Who confirms the complete list of open locations, and how will changes to openings and closures be reflected during the game? | Product lead and venue operations | Open | Before pilot rehearsal |
| OQ-009 | When and how will the pilot sample estimate availability and ask attendees whether an estimate helped them avoid a line or choose a shorter one? | Product lead | Open | Before pilot rehearsal |
| OQ-010 | Which venue sections and transportation modes will Exit Smart support? Who approves the mappings to exits, pickup points, and onward options, and how will event-day changes or combinations without approved guidance be handled? | Product lead and venue operations | Open | Before pilot rehearsal |
| OQ-011 | Which transportation provider feeds, if any, are available and authorized for the pilot, what counts as a current update for each feed, and how should conflicting provider and venue information be presented? | Product and engineering leads, with venue operations | Open | Before testing any live updates; feed availability does not block launch |
| OQ-012 | When and how will the pilot capture valid recommendation requests and ask attendees whether the guidance helped them find their exit, pickup point, or onward transportation? | Product lead | Open | Before pilot rehearsal |
| OQ-013 | What should Safety Companion show when the desk is unstaffed or delivery cannot be confirmed? Should an unsent report be discarded or may the attendee save a draft for manual retry? | Product lead and venue safety lead | Resolved | Show delivery as unavailable or unconfirmed, do not queue the report for later delivery, and offer shortcuts to call venue help or emergency services (PRD-FR-009). |
| OQ-014 | What desk coverage, triage procedures, delivery confirmation, report fields, calling numbers, and privacy or retention rules apply to safety reports and medical assistance requests? | Venue safety lead and privacy lead | Open | Before Safety Companion rehearsal |
| OQ-015 | Who may publish, correct, or withdraw official safety notices, how are invited attendees notified in FanMate, and which existing venue-wide channels will staff use? | Venue safety lead and product lead | Open | Before Safety Companion rehearsal |

## 15. Release and Rollout Considerations

- **Target Release:** A live limited pilot at one reserved-seat sporting event. No game date is committed.
- **Rollout Approach:** Confirm a venue and staff commitments, agree on budget, rehearse the five journeys and their failure paths, then choose the game once staff and workflows are ready. Confirm the Queue Radar location list and verify that estimates are withheld when reports do not qualify. Confirm the Exit Smart departure guidance and verify that it works with no provider feed and that stale or unavailable updates are labeled accordingly. Invite the approved adult cohort. Keep lost-item reporting open through the venue’s window, then review outcomes after venue follow-up.
- **Migration Considerations:** No ticketing migration or integration is planned. Staff continue to use their existing ticketing and lost-and-found processes as the source of truth, and FanMate records are deleted on the agreed schedule.
- **Training/Support Considerations:** Rehearse venue-approved meetup guidance, swap verification and recording, lost-item matching and pickup, and Exit Smart departure guidance with designated staff. Give attendees a clear way to reach venue help when a journey cannot proceed in FanMate.
- **Safety Companion Readiness:** Enable only if venue staff can cover the safety desk and complete rehearsal of all three report types, the unstaffed or unconfirmed delivery fallback, both calling shortcuts, and publication through FanMate and existing venue-wide channels. If readiness is not established, leave Safety Companion disabled without delaying the five-feature pilot.

## 16. Definition of Product Success

The product is successful when:

- The live pilot produces at least one verified in-person reunion, one authorized swap recorded in official ticketing tools, and one item returned after ownership verification.
- The team records completion-rate baselines with counts and documents unresolved cases and workflow friction.
- Staff review finds no unauthorized seat changes or wrongful item releases attributable to the pilot.
- All Must-priority requirements are accepted.
- Required quality, security, and compliance outcomes are evidenced.
- The team reports Queue Radar estimate availability and attendee-reported usefulness, including when too few estimates or responses make a result not measurable.
- The team reports Exit Smart recommendation availability and attendee-reported usefulness, including when no valid requests or no feedback responses make a rate not measurable.

## 17. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Product Owner | TBD | Pending | TBD |
| QA Manager | Aman | Pending | 2026-12-11 |
| QA Engineer | Narendra Modi | Pending | 2026-12-11 |