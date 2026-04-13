@order @desktop @a11y @local
Feature: View Work Order

  @deleteWorkOrder
  Scenario: [T11309] Other work order will display in Other work order tabs
    Given I visit the paintiq home page
    When I click on add new job button
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Model    | Year | Assignee     |
      | White     | <RONumber> | Hyundai | Santa Fe | 1995 | (Unassigned) |
    And I click on add new job submit button
    And I click on other jobs button
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11311] Jobs details should display in every card layout
    Given I visit the paintiq home page
    When I click on my jobs button
    Then I should see RO number along with other fields in every card layout

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11312] Paint Hrs should be 1-20 and delivery date should be 7 days from the current date for new job created
    Given I visit the paintiq home page
    When I click on my jobs button
    And I click on table view toggle button
    Then I should see delivery date and paint hrs for the new job created

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11313] Job order details screen should display upon view job button clicked
    Given I visit the paintiq home page
    When I click on my jobs button
    And I click on table view toggle button
    And I click on view job button
    Then I should see job order details screen "Order Details"

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11317] Jobs will display in the tab based on the assignee update
    Given I visit the paintiq home page
    When I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I update job details:
      | ColorCode | Make    | Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
      | Red       | Bentley |       | 1980 | (Unassigned) |              |       27 | 12345678TR |
    And I click on update button
    And I click on order details form close button
    And I click on my jobs button
    And I click on table view toggle button
    Then I "should not" see new work order created with the given RO number for table view
    When I click on other jobs button
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view
    When I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I update job details:
      | ColorCode | Make    | Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
      | Red       | Bentley |       | 1980 | Cody Painter |              |       27 | AB12345678 |
    And I click on update button
    And I click on order details form close button
    And I click on my jobs button
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view
