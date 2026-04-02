@desktop @batch
Feature: Create Batch Mix
#======== Batch ==================================================================
# Create Batch through formula compare
# Create Batch through formula search
# Shared User Menu Options
#==================================================================================

  Scenario: Paint IQ MVP: Save / Record Actuals & Alerts on Batch
    Given I visit the paintiq home page
    When I click the "Mix History" link on the navbar
    Then I should see a "Mix History" heading
    And I click the "Completed Batches" tab
    When I click the "Mix More" button on batch number "930239"
    Then I am navigated to the create batch page with the formula populated with mix ratio "16 : 16 : 1"
    And I add Total Amount to Mix 100
    And I select UOM as "gal"
    When I click Mix Batch button
    Then I should see a "Record Actuals" heading
    When I click the "Edit" button
    And I enter a value 5% lower than the target amount in the first actuals field
    And I click the "Completed" button
    Then I should see the Ingredients Out of Range modal
    When I click the "Cancel" button
    When I enter a value 5% higher than the target amount in the first actuals field
    And I click the "Completed" button
    Then I should see an alert message "Please finish entering your actual amounts in order to close batch"
    When I enter a non-numeric value "abc" in the first actuals field
    Then those characters should not be accepted in the actuals field
    When I enter 0 in the first actuals field
    And I click the "Completed" button 
    Then I should see an alert message "Please finish entering your actual amounts in order to close batch"
    When I enter a blank value in the first actuals field
    And I click the "Completed" button 
    Then I should see an alert message "Please finish entering your actual amounts in order to close batch"
    When I fill in the actual amounts with the target amounts
    And I click the "Save" button
    Then the "Save" button should be disabled

    

  