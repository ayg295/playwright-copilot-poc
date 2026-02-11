@complete @mobile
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
    Then I should be viewing the formula and batch settings

  Scenario: [T11336] I fill out the UOM settings
    When I set the "primaryUom" setting to "g"
    And I set the "secondaryUom" setting to "g"
    And I set the "totalUom" setting to "g"
#===================================================================================
# Formula and Batch Tab/application booths
#===================================================================================

  Scenario: [T11337] User can view application booths in formula and batch tab under settings
    Then I see application booths section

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

  Scenario: [T11447] Disable Auto Close Batch
    And I should be seeing "Auto-Close Batch" Heading
    When I "disable" auto close batch
    Then I should see auto close batch is "disabled"
# Future work to see if the it redirects to enter actuals when disabled

  Scenario: [T11448] Enable Auto Close Batch
    And I should be seeing "Auto-Close Batch" Heading
    When I "enable" auto close batch
    Then I should see auto close batch is "enabled"
# Future work to see if actual amounts matching to target amounts on Batch Details when enabled

  Scenario: [T11458] Disable Minimum Ingredient Quantity
    And I should be seeing "Minimum Ingredient Quantity" Heading
    When I "disable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "disabled"
# Future work to see no minimum alert on create batch

  Scenario: [T11459] Enable Minimum Ingredient Quantity
    And I should be seeing "Minimum Ingredient Quantity" Heading
    When I "enable" minimum ingredient quantity
    Then I should see minimum ingredient quantity is "enabled"
# Future work to see to see minimum alert on create batch
