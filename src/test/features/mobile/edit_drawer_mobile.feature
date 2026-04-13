@mobile @a11y @local
Feature: Edit Work Order Functionality - Chrome Browser

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11275] User see "Cancel" and "Update" action buttons in Edit Work Order Form and validate Cancel button functionality
    Given I visit the paintiq home page
    When I click on my jobs button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    Then I should see update and cancel button
    When I click on cancel button
    Then I should see job order details screen "Order Details"

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11276] User able to update new RO# successfully into manually created Work Order
    Given I visit the paintiq home page
    When I click on my jobs button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button 
    And I enter the following RO number "32193921321"
    Then I should see a warning stating "Replacing RO#. Linked work stays."
    And I should see a warning stating "Replacing job with new RO#. Don't worry, existing work remains linked. Replace?"
    When I click on replace RO button
    Then I should see job order details screen "Order Details" 
    And I should see "Job Updated!" message
    When I click on back to dashboard button
    Then I "should" see new work order created with the given RO number for card view