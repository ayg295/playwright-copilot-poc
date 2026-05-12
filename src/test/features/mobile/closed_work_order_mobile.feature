@mobile @order @a11y
Feature: Closed work order - Mobile

  Scenario: [T11263] For closed jobs, the details page is read-only and displays a RE-OPEN JOB button
    Given I am on the PaintIQ home page
    When I click the "Closed Jobs" tab
    And I click on "first" card for details
    Then I should see order details dialog and heading fields
    And I should see a "button" named "Re-Open Job"

  Scenario: [T11264] Details page opens up and action bar should not be visible for closed jobs
    Given I am on the PaintIQ home page
    When I click the "Closed Jobs" tab
    And I click on "first" card for details
    Then I should not see action bar displayed

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11265] User able to close work order present in My Jobs tab
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on "<RONumber>" card for details
    And I click on closed work order button
    Then I should see "Job Closed!" message
    When I click on the back button on orders
    And I click the "Closed Jobs" tab
    Then I "should" see new work order created with the given RO number for card view

  @deleteWorkOrder
  Scenario: [T11266] User able to close work order present in Other Jobs tab
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Year | Assignee     |
      | White     | <RONumber> | Hyundai | 1995 | (Unassigned) |
    And I click on add new job submit button
    And I click the "Unassigned Jobs" tab
    And I click on "<RONumber>" card for details
    And I click on closed work order button
    And I click on the back button on orders
    And I click the "Closed Jobs" tab
    Then I "should" see new work order created with the given RO number for card view

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11267] User able to reopen work order present in closed tab
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on "<RONumber>" card for details
    And I click on closed work order button
    Then I should see "Job Closed!" message
    When I click on the back button on orders
    And I click the "Closed Jobs" tab
    And I click on "<RONumber>" card for details
    And I click on re-open jobs button
    Then I should see "Job Re-Opened!" message

  @bmsWorkOrderClosed @deleteWorkOrder
  Scenario: [T11471] User try to reopen work order which is closed in BMS
    Given I am on the PaintIQ home page
    And I wait 1 seconds
    When  I click the "Closed Jobs" tab
    And I click on "bms closed" card for details
    Then I should not see re-open jobs button for that work order

