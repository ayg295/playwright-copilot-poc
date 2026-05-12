@order @desktop @a11y
Feature: View Work Order

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11311] Jobs details should display in every card layout
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    Then I should see RO number with order detail headers

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11312] Paint Hrs should be 1-20 and delivery date should be 7 days from the current date for new job created
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on table view toggle button
    Then I should see delivery date and paint hrs for the new job created

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11313] Job order details screen should display upon view job button clicked
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on table view toggle button
    And I click on view job button
    Then I should see job order details screen "Order Details"

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11317] Jobs will display in the tab based on the assignee update
    Given I am on the PaintIQ home page
    When I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I update job details:
      | ColorCode | Make    | Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
      | Red       | Bentley |       | 1980 | (Unassigned) |              |       27 | 12345678TR |
    And I click the "Update" button
    And I click on order details form close button
    And I click the "My Jobs" tab
    And I click on table view toggle button
    Then I "should not" see new work order created with the given RO number for table view
    When I click the "Unassigned Jobs" tab
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view
    When I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I update job details:
      | ColorCode | Make    | Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
      | Red       | Bentley |       | 1980 | Cody Painter |              |       27 | AB12345678 |
    And I click the "Update" button
    And I click on order details form close button
    And I click the "My Jobs" tab
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view