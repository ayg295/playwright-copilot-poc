@complete @mobile
Feature: User Settings
#======== Settings =================================================================
# User Settings
#===================================================================================

  Scenario: [T11334] I visit the Settings page
    When I click the "Settings" icon on the sidebar
    Then I should be on the Settings page

  Scenario: [T11335] I switch to the formula and batch tab
    When I click on the formula and batch tab
    Then I should be viewing the formula and batch settings

  Scenario: [T11336] I fill out the UOM settings
    When I set the "primaryUom" setting to "g"
    And I set the "secondaryUom" setting to "g"
    And I set the "totalUom" setting to "g"
#===================================================================================
# Formula and Batch Tab/application booths
#===================================================================================

  Scenario: [T11337] User can view application booths in formula and batch tab under settings
    Given I visit the paintiq home page
    When I click on settings icon on the sidebar
    And I click on the formula & batch tab
    Then I see application booths section

  Scenario: [T11338] User can see add application booth dialog when clicking add booth button
    Given I visit the paintiq home page
    When I click on settings icon on the sidebar
    And I click on the formula & batch tab
    And I click on add booth button in application booths section
    Then I see add application booths text in dialog with cancel, add buttons and booth name input field

  Scenario: [T11339] User can add a new application booth
    Given I visit the paintiq home page
    When I click on settings icon on the sidebar
    And I click on the formula & batch tab
    And I click on add booth button in application booths section
    And I enter booth name as "A2"
    And I click on add button in add application booths dialog
    Then I see "A2" added in application booths list
