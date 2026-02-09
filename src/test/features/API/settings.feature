Feature: Settings Service API

  Background:
    Given I set the "SETTINGS_SERVICE" endpoint to "formula-batch"

  Scenario: Disable the Auto Close Batch
    And I set the request payload "autoCloseDisabled" from the json file "input/settings"
    When I send "post" request
    Then I should receive a 200 status code

  Scenario: Enable the Auto Close Batch
    And I set the request payload "autoCloseEnabled" from the json file "input/settings"
    When I send "post" request
    Then I should receive a 200 status code
