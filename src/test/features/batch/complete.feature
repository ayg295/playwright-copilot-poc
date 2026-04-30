@desktop @batch
Feature: Complete Batch
#======== Batch ==================================================================
# I verify the actions menu list for a completed batch
# I View Batch Details for a Completed batch
# I Select Mix More on Completed batch without RO will navigate to create batch page with mix ratio if mix ratio available
# I Select Mix More on completed batch with RO will navigate to create batch page with RO number
# Add a Batch Note on Mix History page for Completed batch
# Add Batch note on Completed Mix page T12875
# Verifying list of option available on Completed Batch Details page
#==================================================================================

  Scenario: [T11250] I verify the actions menu list for a completed batch
    Given I navigate to "batch/mix-history/closed"
    Then I should see a "Mix History" heading
    Then there is at least one "COMPLETED" batch
    When I select the "Actions" "button" for batch number "930239"
    Then I should be seeing following dropdown options
      | Options            |
      | View Batch Details |
      | View Label         |
      | View Batch Notes   |

  Scenario: [T11251] I View Batch Details for a Completed batch
    Given I navigate to "batch/mix-history/closed"
    Then I should see a "Mix History" heading
    Then there is at least one "COMPLETED" batch
    And I select the "Actions" "button" for batch number "930239"
    When I click the "View Batch Details" menuitem
    And I wait for complete details page to load
    Then I should see a "Completed Mix" heading

  Scenario: [T11252] I Select Mix More on Completed batch without RO will navigate to create batch page with mix ratio if mix ratio available
    Given I navigate to "batch/mix-history/closed"
    Then I should see a "Mix History" heading
    Then there is at least one "COMPLETED" batch
    When I select the "Mix More" "icon" for batch number "930239"
    Then I am navigated to the create batch page with mix ratio "16 : 16 : 1"

  Scenario: [T11253] I Select Mix More on completed batch with RO will navigate to create batch page with RO number visible
    Given I navigate to "batch/mix-history/closed"
    Then I should see a "Mix History" heading
    Then there is at least one "COMPLETED" batch
    When I select the "Mix More" "icon" for batch number "930239"
    Then I am navigated to the create batch page with mix ratio "16 : 16 : 1" and RO '123456'

  Scenario: Add a Batch Note on Mix History page for Completed batch
    Given I navigate to "batch/mix-history/closed"
    Then I should see a "Mix History" heading
    Then there is at least one "COMPLETED" batch
    When I select the "Actions" "button" for batch number "930239"
    And I click the "View Batch Notes" menuitem
    Then I should see the Batch Notes flyout
    When I enter 1000 characters into the note input field
    Then I should see 1000 characters in the note input field
    When I enter 999 characters into the note input field
    Then I should see 999 characters in the note input field
    When I enter 1001 characters into the note input field
    Then I should see 1000 characters in the note input field
    When I enter "This is a test note" into the note input field
    And I click the "Save" button
    Then I should see "This is a test note" in the note field

  Scenario: Add Batch note on Completed Mix page T12875
    Given I apply the "enabledOneApplicationBoothWithAutoClose" settings and navigate to make batch for formula "123456"
    When I make batch of 1 and "gal"
    And I wait for complete details page to load
    Then I should see a "Completed Mix" heading
    When I click the "Batch Notes" button
    Then I should see the Batch Notes flyout
    When I enter 1000 characters into the note input field
    Then I should see 1000 characters in the note input field
    When I enter 999 characters into the note input field
    Then I should see 999 characters in the note input field
    When I enter 1001 characters into the note input field
    Then I should see 1000 characters in the note input field
    When I enter "This is a test note" into the note input field
    And I click the 'Save' button
    Then I should see "This is a test note" in the note field

  Scenario: [T11253] Verifying list of option available on Completed Batch Details page
    Given I apply the "enabledOneApplicationBoothWithAutoClose" settings and navigate to make batch for formula "123456"
    When I make batch of 1 and "gal"
    And I wait for complete details page to load
    Then I should see a "Completed Mix" heading
    Then I should be seeing following buttons visible
      | Buttons         |
      | GO TO DASHBOARD |
      | MIX MORE        |
      | PRINT LABEL     |
      | Batch Notes     |
