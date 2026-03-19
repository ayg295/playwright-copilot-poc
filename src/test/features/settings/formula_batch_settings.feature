@desktop @settings
Feature: User Settings
#======== Settings =================================================================
# I switch to the formula and batch tab
# I fill out the UOM settings
# User can view application booths in formula and batch tab under settings
# User can see add application booth dialog when clicking add booth button
# User can add a new application booth
#===================================================================================

  Background:
    Given I visit the paintiq home page
    When I click the "Settings" icon on the sidebar
    Then I should be on the Settings page
    And I click on the formula and batch tab

  Scenario: [T11335] I switch to the formula and batch tab
    Then I should see a "Settings" heading
    Then I should be viewing the formula and batch settings

  Scenario: [T11336] I fill out the UOM settings
    When I set the "primaryUom" setting to "g"
    And I set the "secondaryUom" setting to "g"
    And I set the "totalUom" setting to "g"

  Scenario: [T11337] User can view application booths in formula and batch tab under settings
    Then I should see application booths section

  Scenario: [T11338] User can see add application booth dialog when clicking add booth button
    When I click on add booth button in application booths section
    Then I see add application booths text in dialog with cancel, add buttons and booth name input field
  # Ignore until we can implement deleting the test data via API

  @ignore
  Scenario: [T11339] User can add a new application booth
    When I click on add booth button in application booths section
    And I enter booth name as "A2"
    And I click on add button in add application booths dialog
    Then I see "A2" added in application booths list

  Scenario: [T11259] User set one application booths as active
    Then I should see application booths section
    And I make all application booths inactive
    And I make 1 application booths active

  Scenario: [T11261] User sets three application booths as active
    Then I should see application booths section
    And I make all application booths inactive
    And I make 3 application booths active

  Scenario: [T11447] Disable Auto Close Batch
    And I should see a "Auto-Close Batch" heading
    When I "disable" auto close batch
    Then I should see auto close batch is "disabled"

  Scenario: [T11448] Enable Auto Close Batch
    And I should see a "Auto-Close Batch" heading
    When I "enable" auto close batch
    Then I should see auto close batch is "enabled"

  Scenario: [T11458] Disable Minimum Ingredient Quantity
    And I should see a "Minimum Ingredient Quantity" heading
    When I "disable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "disabled"

  Scenario: [T11459] Enable Minimum Ingredient Quantity
    And I should see a "Minimum Ingredient Quantity" heading
    When I "enable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "enabled"

  Scenario: [T11539] Change Minimum Ingredient Quantity when enabled
    And I should see a "Minimum Ingredient Quantity" heading
    When I "enable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "enabled"
    And I change and verify the minimum ingredient quantity amount to be for "10"

  Scenario: [T11540] Amount field is disabled when Minimum Ingredient Quantity option is disabled
    And I should see a "Minimum Ingredient Quantity" heading
    When I "disable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "disabled"
    Then minimum ingredient quantity field is disabled
