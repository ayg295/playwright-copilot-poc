@order
Feature: Closed work order functionality - Chrome Browser

  Scenario: [T11218] For closed jobs, the details page is read-only and displays a RE-OPEN JOB button
    Given I visit the paintiq home page
    When  I click on closed jobs button
    And   I click on table view toggle button
    And   I click on view job button
    Then  I should see order details field as read-only
    And   I should see re-open jobs button

  Scenario: [T11219] "View Jobs" button is visible in Table view and work orders are selectable by clicking the job card (without buttons) in Card view
    Given I visit the paintiq home page
    When  I click on closed jobs button
    And   I click on table view toggle button
    Then  I "should" see view job button
    When  I click on card view toggle button   
    Then  I "should not" see view job button
    When  I open the card view layout and wait for order details
    Then  I should see order details field as read-only

  Scenario: [T11220] Details page opens up and action bar should not be visible for closed jobs
    Given I visit the paintiq home page
    When  I click on closed jobs button
    And   I click on table view toggle button
    And   I click on view job button
    Then  I should not see action bar displayed

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11221] User able to close work order present in My Jobs tab
    Given I visit the paintiq home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I open the card view layout and wait for order details
    And   I click on closed work order button
    Then  I should see "Job Closed!" message
    When  I click on closed jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view

  @deleteWorkOrder
  Scenario: [T11222] User able to close work order present in Other Jobs tab
    Given I visit the paintiq home page
    When  I click on add new job button in UI
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | (Unassigned) |
    And   I click on add new job submit button
    And   I click on other jobs button
    And   I click on card view toggle button
    And   I open the card view layout and wait for order details
    And   I click on closed work order button
    And   I click on closed jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11223] User able to reopen work order present in closed tab
    Given I visit the paintiq home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I open the card view layout and wait for order details
    And   I click on closed work order button
    Then  I should see "Job Closed!" message
    When  I click on closed jobs button
    And   I click on card view toggle button
    And   I open the card view layout and wait for order details
    And   I click on re-open jobs button
    Then  I should see "Job Re-Opened!" message