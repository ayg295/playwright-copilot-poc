@desktop @settings @a11y
Feature: Auto Close and Min Ingredient Quantity
#======== Settings =================================================================
# User is redirected to Complete Batch screen
# Violation Alert and User is redirected to Complete Batch screen
# User should get Minimum Ingredient Quantity Alert when making too small batch
# User can adjust batch amount and continue batch creation when initial started with too small batch
# User can continue batch creation with Minimum Ingredient Quantity Alert when making too small batch
# No Violation Alert when Minimum Ingredient Quantity is 0 amount and User is redirected to Complete Batch screen
# User is redirected to Mix Batch screen
# No Violation Alert and verify continue and adjust options are not available
# No Violation Alert and User is redirected to Complete Batch screen
# No Violation Alert when Minimum Ingredient Quantity is 10 but disabled and User is redirected to Complete Batch screen
# Violation Alert and User is redirected to Mix Batch screen
#===================================================================================

  Rule: Auto Close Batch and Minimum Ingredient Quantity are enabled

    Background:
      Given I set the "SETTINGS_SERVICE" endpoint to "6977abe3eb4d408dc8302669"
      And I set the request payload "minIngredientQuantityAndAutoCloseBatchEnabled" from the json file "input/settings"
      When I send a "PATCH" request with Header
        | userId | 118840 |
      Then I should receive a 200 status code
      And I navigate to "batch/create/123456"

    Scenario: [T12855] User is redirected to Complete Batch screen
      When I make batch of 1 and "gal"
      And I wait for complete details page to load
      Then I should see a "Completed Mix" heading

    Scenario: [T12856] Violation Alert and User is redirected to Complete Batch screen
      When I make batch of 10 and "g"
      And I wait until I see Minimum Ingredient Quantity Alert
      Then I should see a "Minimum Ingredient Quantity" heading
      Then I should see minimum ingredient quantity alert "Ingredients in this batch are below your set Minimum Ingredient Quantity."
      When I select continue batch
      And I wait for complete details page to load
      Then I should see a "Completed Mix" heading
      Then the url contains "colorName=BARCELONA+RED+MET."

    Scenario: [T12857] User should get Minimum Ingredient Quantity Alert when making too small batch
      When I make batch of 1 and "g"
      And I wait until I see Minimum Ingredient Quantity Alert
      Then I should see a "Minimum Ingredient Quantity" heading
      Then I should see minimum ingredient quantity alert "Ingredients in this batch are below your set Minimum Ingredient Quantity."
      Then I should see "CONTINUE" button is visible
      Then I should see "ADJUST" button is visible

    Scenario: [T12858] User can adjust batch amount and continue batch creation when initial started with too small batch
      When I make batch of 1 and "g"
      And I wait until I see Minimum Ingredient Quantity Alert
      Then I should see a "Minimum Ingredient Quantity" heading
      Then I should see minimum ingredient quantity alert "Ingredients in this batch are below your set Minimum Ingredient Quantity."
      Then I should see "CONTINUE" button is visible
      Then I should see "ADJUST" button is visible
      When I select adjust batch
      Then the url contains "/batch/create/"
      When I make batch of 1 and "gal"
      And I wait for complete details page to load
      Then I should see a "Completed Mix" heading

    Scenario: [T12859] User can continue batch creation with Minimum Ingredient Quantity Alert when making too small batch
      When I make batch of 10 and "g"
      And I wait until I see Minimum Ingredient Quantity Alert
      Then I should see a "Minimum Ingredient Quantity" heading
      Then I should see minimum ingredient quantity alert "Ingredients in this batch are below your set Minimum Ingredient Quantity."
      Then I should see "CONTINUE" button is visible
      Then I should see "ADJUST" button is visible
      When I select continue batch
      And I wait for complete details page to load
      Then I should see a "Completed Mix" heading

    Scenario: [T12860] No Violation Alert when Minimum Ingredient Quantity is 0 amount and User is redirected to Complete Batch screen
      And I navigate to "settings/formula-batch"
      And I change and verify the minimum ingredient quantity amount to be for "0"
      Then I should see minimum ingredient quantity is "enabled"
      And I navigate to "batch/create/123456"
      When I make batch of 100 and "g"
      And I wait for complete details page to load
      Then I should see a "Completed Mix" heading
      Then the url contains "colorName=BARCELONA+RED+MET."

  Rule: Auto Close Batch and Minimum Ingredient Quantity options are disabled

    Background:
      Given I set the "SETTINGS_SERVICE" endpoint to "6977abe3eb4d408dc8302669"
      And I set the request payload "minIngredientQuantityAndAutoCloseBatchDisabled" from the json file "input/settings"
      When I send a "PATCH" request with Header
        | userId | 118840 |
      Then I should receive a 200 status code
      And I navigate to "batch/create/123456"

    Scenario: [T12861] User is redirected to Mix Batch screen
      When I make batch of 1 and "gal"
      And I wait until my Enter Actuals are loaded
      Then the url contains "colorName=BARCELONA+RED+MET."

    Scenario: [T12862] No Violation Alert and verify continue and adjust options are not available
      When I make batch of 10 and "g"
      Then I should not see minimum ingredient quantity alert
      Then I should see "CONTINUE" button is hidden
      Then I should see "ADJUST" button is hidden

  Rule: Auto Close Batch is enabled and Minimum Ingredient Quantity options is disabled

    Background:
      Given I set the "SETTINGS_SERVICE" endpoint to "6977abe3eb4d408dc8302669"
      And I set the request payload "minIngredientQuantityIs10gAndDisabledAndAutoCloseBatchEnabled" from the json file "input/settings"
      When I send a "PATCH" request with Header
        | userId | 118840 |
      Then I should receive a 200 status code
      And I navigate to "batch/create/123456"

    Scenario: [T12863] No Violation Alert and User is redirected to Complete Batch screen
      And I navigate to "batch/create/123456"
      When I make batch of 1000 and "g"
      And I wait for complete details page to load
      Then I should see a "Completed Mix" heading
      Then the url contains "colorName=BARCELONA+RED+MET."

    Scenario: [T12864] No Violation Alert when Minimum Ingredient Quantity is 10 but disabled and User is redirected to Complete Batch screen
      When I make batch of 10 and "g"
      And I wait for complete details page to load
      Then I should see a "Completed Mix" heading
      Then the url contains "colorName=BARCELONA+RED+MET."

  Rule: Auto Close Batch is disabled and Minimum Ingredient Quantity options is enabled

    Scenario: [T12865] Violation Alert and User is redirected to Mix Batch screen
      Given I navigate to "settings/formula-batch"
      And I should see a "Auto-Close Batch" heading
      When I "disable" auto close batch
      Then I should see auto close batch is "disabled"
      And I should see a "Minimum Ingredient Quantity" heading
      When I "enable" minimum ingredient quantity
      And I change and verify the minimum ingredient quantity amount to be for "100"
      Then I should see minimum ingredient quantity is "enabled"
      And I navigate to "batch/create/123456"
      When I make batch of 10 and "g"
      And I wait until I see Minimum Ingredient Quantity Alert
      When I select continue batch
      Then I wait until my Enter Actuals are loaded
