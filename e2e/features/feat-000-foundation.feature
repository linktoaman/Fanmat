Feature: FEAT-000 Application Foundation

  @FEAT-000 @FAC-001
  Scenario: The running FanMate API reports its service status
    Given the FanMate FastAPI service is running
    When a client sends a GET request to /api/health
    Then the API responds with HTTP 200
    And the JSON response reports the service status as "ok"
