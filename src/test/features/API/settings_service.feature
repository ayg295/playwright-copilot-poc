@api @settingsapi @serviceapi
Feature: Settings Service API

  Background:
    Given I set the "SETTINGS_SERVICE" endpoint to "6977abe3eb4d408dc8302669"

  Scenario: [T11443] Disable Auto Close Batch
    And I set the request payload "autoCloseDisabled" from the json file "input/settings"
    When I send a "PATCH" request with Header
      | userId | 118840 |
    Then I should receive a 200 status code
    Then the response should be empty "false"

  Scenario: [T11444] Enable Auto Close Batch
    And I set the request payload "autoCloseEnabled" from the json file "input/settings"
    When I send a "PATCH" request with Header
      | userId | 118840 |
    Then I should receive a 200 status code
    Then the response should be empty "false"

  Scenario: [T11456] Disable Minimum Ingredient Quantity
    And I set the request payload "minIngredientQuantityDisable" from the json file "input/settings"
    When I send a "PATCH" request with Header
      | userId | 118840 |
    Then I should receive a 200 status code
    Then the response should be empty "false"

  Scenario: [T11457] Enable Minimum Ingredient Quantity
    And I set the request payload "minIngredientQuantityEnabled" from the json file "input/settings"
    When I send a "PATCH" request with Header
      | userId | 118840 |
    Then I should receive a 200 status code
    Then the response should be empty "false"
