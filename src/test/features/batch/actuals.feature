@desktop @batch
Feature: Batch Actuals
#======== Batch ==================================================================
# Save/ Record Actuals & Alerts on Batch (GCP-16675)
# Add Batch note on Record Actuals Mix page T12851
#==================================================================================

  Background:
    Given I apply the "enabledOneApplicationBoothWithoutAutoClose" settings and navigate to make batch for formula "123456"

  Scenario: Save / Record Actuals & Alerts on Batch
    When I make batch of 100 and "gal"
    And I wait until my Enter Actuals are loaded
    Then I should see a Record Actuals typography heading
    When I click the "Edit" button
    And I enter a value 5% lower than the target amount in the first actuals field
    #GCP-16673
    Then I should see the Actual Total update to reflect the new value
    And I click the "Complete" button
    Then I should see the Ingredients Out of Range modal
    When I click the "Cancel" button
    When I enter a value 5% higher than the target amount in the first actuals field
    And I click the "Complete" button
    Then I should see the Ingredients Out of Range modal
    Then I click the "Cancel" button
    When I enter a non-numeric value "abc" in the first actuals field
    Then those characters should not be accepted in the actuals field
    When I enter 0 in the first actuals field
    And I click the "Complete" button
    Then I should see an alert message "Please finish entering your actual amounts in order to close batch"
    When I enter a blank value in the first actuals field
    And I click the "Complete" button
    Then I should see an alert message "Please finish entering your actual amounts in order to close batch"
    When I fill in the actual amounts with the target amounts
    #GCP-16673
    And I click the "Save" button
    Then I should see "Save" button is disabled
    Then the actual amount text field should not be visible
    #GCP-17832
    When I enter all zero values in the actuals fields
    And the actual total should be zero
    Then I should see "Complete" button is disabled
    When I fill in the actual amounts with the target amounts
    And I click the "Cancel" button
    Then I should see a "Canceling Batch" heading
    When I click the "Close" button
    Then I should not see the "Canceling Batch" heading
    When I click the "Cancel" button
    Then I should see a "Canceling Batch" heading
    When I click the "Confirm" button
    Then I should be navigated back to the Mix History page

  Scenario: Add Batch note on Record Actuals Mix page T12851
    When I make batch of 1 and "gal"
    And I wait until my Enter Actuals are loaded
    Then the url contains "colorName=BARCELONA+RED+MET."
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