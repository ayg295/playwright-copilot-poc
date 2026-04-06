@desktop @settings @a11y @local
Feature: User Settings
#======== Settings =================================================================

#===================================================================================

  Background:
    Given I visit the paintiq home page
    When I click the "Settings" icon on the sidebar
    Then I should be on the Settings page

  Scenario: I am on General Tab
    Then I should see a "Settings" heading
    Then I should see a "General" heading
    Then I should see a "Printer Settings" heading
