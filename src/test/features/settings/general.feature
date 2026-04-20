@desktop @settings @a11y
Feature: User Settings
#======== Settings =================================================================
#===================================================================================

  Background:
    Given I am on the PaintIQ home page
    When I select the "Preferences" from the left navigation menu
    Then I should be on the Settings page

  Scenario: I am on General Tab
    Then I should see a "General" heading
    Then I should see a "Printer Settings" heading

  Scenario: Timezone dropdown function
    When I select "(UTC -04:00) America/New_York" for "Timezone" on settings page
    Then I should be seeing following "Timezone" on settings
      | Header                        |
      | (UTC -04:00) America/New_York |
