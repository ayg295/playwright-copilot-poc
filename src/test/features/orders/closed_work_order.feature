@order @desktop @a11y
Feature: Closed work order

  Scenario: [T11218] For closed jobs, the details page is read-only and displays a RE-OPEN JOB button
    Given I am on the PaintIQ home page
    When I click the "Closed Jobs" tab
    And I click on "343329" card for details
    Then I should see order details dialog and heading fields
    And I should see a "button" named "Re-Open Job"

  Scenario: [T11219] "View Jobs" button is visible in Table view and work orders are selectable by clicking the job card (without buttons) in Card view
    Given I am on the PaintIQ home page
    When I click the "Closed Jobs" tab
    And I click on table view toggle button
    Then I should see a "button" named "View Job"
    When I click on card view toggle button
    Then I should not see a "button" named "View Job"
    When I click on "first" card for details
    Then I should see order details dialog and heading fields

  Scenario: [T11220] Details page opens up and action bar should not be visible for closed jobs
    Given I am on the PaintIQ home page
    When I click the "Closed Jobs" tab
    And I click on table view toggle button
    And I click on view job button
    Then I should not see action bar displayed

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11221] User able to close work order present in My Jobs tab
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on closed work order button
    Then I should see "Job Closed!" message
    When I click the "Closed Jobs" tab
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view

  @deleteWorkOrder
  Scenario: [T11222] User able to close work order present in Other Jobs tab
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Model    | Year | Assignee     |
      | White     | <RONumber> | Hyundai | Santa Fe | 1995 | (Unassigned) |
    And I click on add new job submit button
    And I click the "Unassigned Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on closed work order button
    And I click the "Closed Jobs" tab
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11223] User able to reopen work order present in closed tab
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on closed work order button
    Then I should see "Job Closed!" message
    When I click the "Closed Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on re-open jobs button
    Then I should see "Job Re-Opened!" message