@order @desktop @a11y @local
Feature: Edit Work Order Functionality - Chrome Browser

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11230] User see "Cancel" and "Update" action buttons in Edit Work Order Form and validate Cancel button functionality
    Given I visit the paintiq home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button 
    Then  I should see update and cancel button
    When  I click on cancel button
    Then  I should see job order details screen "Order Details"

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11231] User able to update new RO# successfully into manually created Work Order
    Given I visit the paintiq home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button 
    And   I append extra digit "154" to the RO number
    Then  I should see replace RO warning message "Replacing RO#. Linked work stays."
    And   I should see replace RO notification message "Replacing job with new RO#. Don't worry, batches/readings will remain linked. Replace?"
    When  I click on replace RO button
    Then  I should see job order details screen "Order Details" 
    And   I should see "Job Updated!" message
    When  I click on order details form close button
    And   I click on my jobs button
    And   I click on table view toggle button 
    Then  I "should" see new work order created with the given RO number for table view
