@complete @mobile
Feature: MSO User Settings
#======== Settings =================================================================
# User Settings
#===================================================================================

  Scenario: I visit the Settings page
    When I click the "Settings" icon on the sidebar
    Then I should be on the Settings page

  Scenario: I switch to the formula and batch tab
    When I click on the formula and batch tab
    Then I should be viewing the formula and batch settings

  Scenario: I fill out the UOM settings
    When I set the "primaryUom" setting to "g"
    And I set the "secondaryUom" setting to "g"
    And I set the "totalUom" setting to "g"