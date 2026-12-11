Feature: FEAT-001 Event Access and Home

  @FEAT-001 @FAC-001
  Scenario: An eligible guest opens the configured event home
    Given an eligible guest has an active invitation to the Northstar Winter Classic
    When the guest requests a sign-in link from the invitation
    And opens the sign-in link delivered to their verified email address
    Then the event home shows the Northstar Winter Classic at Juniper Fieldhouse
    And the home offers Private Meetups, Seat Swaps, Lost & Found, Queue Radar, and Exit Smart

  @FEAT-001 @FAC-002
  Scenario: An unavailable invitation offers access help
    Given a signed-out guest has an invitation that the organizer has withdrawn
    When the guest requests a sign-in link from the invitation
    Then the page explains what to do if no sign-in email arrives
    And no sign-in email is sent
    And no event journey appears on the page or in navigation
    When the guest opens access help
    Then it advises the guest to contact the organizer if access has ended

  @FEAT-001 @FAC-002
  Scenario: An expired sign-in link offers a fresh start
    Given a signed-out guest has an active invitation and a sign-in link that has expired
    When the guest opens the expired sign-in link
    Then the page explains that the sign-in link is no longer available
    And advises the guest to reopen the original invitation to request a new sign-in link
    And no event journey appears on the page or in navigation

  @FEAT-001 @FAC-003
  Scenario: Safety Companion appears when enabled for the event
    Given Safety Companion is enabled for the Northstar Winter Classic
    And an eligible guest has an active invitation to that event
    When the guest signs in using a link requested from the invitation
    Then Safety Companion appears in event navigation
    And Safety Companion appears as an action on the event home

  @FEAT-001 @FAC-003
  Scenario: The five core journeys remain when Safety Companion is disabled
    Given Safety Companion is disabled for the Northstar Winter Classic
    And an eligible guest has an active invitation to that event
    When the guest signs in using a link requested from the invitation
    Then Safety Companion is absent from event navigation and the event home
    And Private Meetups, Seat Swaps, Lost & Found, Queue Radar, and Exit Smart remain available in navigation and on the event home

  @FEAT-001 @FAC-004
  Scenario: Signed-in ticketing staff see their assigned work queue
    Given a staff member is assigned to ticketing for the Northstar Winter Classic
    When the staff member signs in through the organization's staff sign-in provider and opens the event home
    Then the event navigation offers the Ticketing work queue
    And it does not offer any other staff work queue
