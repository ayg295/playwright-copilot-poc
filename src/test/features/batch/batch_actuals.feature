@desktop @batch
Feature: Batch Actuals
#======== Batch ==================================================================
# Save/ Record Actuals & Alerts on Batch
#==================================================================================

  Scenario: GCP-16675 Paint IQ MVP: Save / Record Actuals & Alerts on Batch    
    Given I visit the paintiq home page
    When I select the "Mix History" from the left navigation menu
    Then I should see a "Mix History" heading
    And I click the "Completed Batches" tab
    When I click the "Mix More" icon on batch number "930239"
    Then I add Total Amount to Mix 100
    And I set UOM to "gal"
    Then I select application booth "A2"
    When I click the "Manual Mix" button
    And I wait 5 seconds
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
    Then the "Save" button should be disabled
    And the "Actual Amount" text field should not be visible
    #GCP-17832
    When I enter all zero values in the actuals fields
    And the actual total should be zero
    Then the "Complete" button should be disabled
    When I fill in the actual amounts with the target amounts
    And I click the "Cancel" button
    Then I should see a "Canceling Batch" heading
    When I click the "Close" button
    Then I should not see the "Canceling Batch" heading
    When I click the "Cancel" button
    Then I should see a "Canceling Batch" heading
    When I click the "Confirm" button
    Then I should be navigated back to the Mix History page


    

  