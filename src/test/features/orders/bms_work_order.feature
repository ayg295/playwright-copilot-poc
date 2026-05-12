@order @desktop @a11y
Feature: BMS created Work order in Paint IQ home page
  
  ## BMS api lag so 1 second wait before navigation
  Background:
    Given I am on the PaintIQ home page
    And I wait 1 seconds

  @bmsWorkOrder @deleteWorkOrder
  Scenario: [T11392] User see new WO created from BMS under Unassigned Jobs tab
    When I click the "Unassigned Jobs" tab
    Then I "should" see "initial" BMS work order displayed with the given RO number for card view
    And Home page work order fields match the BMS request with "Initial" data

  @bmsWorkOrder @deleteWorkOrder
  Scenario: [T11393] User can assign new WO created from BMS to self
    When I click the "Unassigned Jobs" tab
    And I click on "bms initial" card for details
    And I click on edit work order card view button
    Then I should see only Asgn. painter field is enabled
    When I select assignee as "Cody Painter"
    And I click the "Update" button
    And I click on order details form close button
    And I click the "My Jobs" tab
    Then I "should" see "initial" BMS work order displayed with the given RO number for card view

  @bmsWorkOrder @deleteWorkOrder
  Scenario: [T11394] User can assign new WO created from BMS to other
    When I click the "Unassigned Jobs" tab
    And I click on "bms initial" card for details
    And I click on edit work order card view button
    And I select assignee as "Test Painter"
    And I click the "Update" button
    And I click on order details form close button
    And I click the "My Jobs" tab
    Then I "should not" see "initial" BMS work order displayed with the given RO number for card view
    When I click the "Unassigned Jobs" tab
    Then I "should not" see "initial" BMS work order displayed with the given RO number for card view

  @bmsWorkOrderUpdated @deleteWorkOrder
  Scenario: [T11395] User can assign existing WO created from BMS to other
    When I click the "Unassigned Jobs" tab
    And I click on "bms updated" card for details
    And I click on edit work order card view button
    And I select assignee as "Test Painter"
    And I click the "Update" button
    And I click on order details form close button
    And I click the "My Jobs" tab
    Then I "should not" see "updated" BMS work order displayed with the given RO number for card view
    When I click the "Unassigned Jobs" tab
    Then I "should not" see "updated" BMS work order displayed with the given RO number for card view

  @bmsWorkOrderUpdated @deleteWorkOrder
  Scenario: [T11396] User can assign existing WO created from BMS to self
    When I click the "Unassigned Jobs" tab
    And I click on "bms updated" card for details
    And I click on edit work order card view button
    Then I should see only Asgn. painter field is enabled
    When I select assignee as "Cody Painter"
    And I click the "Update" button
    And I click on order details form close button
    And I click the "My Jobs" tab
    Then I "should" see "updated" BMS work order displayed with the given RO number for card view

  @bmsWorkOrderUpdated @deleteWorkOrder
  Scenario: [T11397] User sees existing WO updated when same RO exist
    When I click the "Unassigned Jobs" tab
    Then I "should" see "updated" BMS work order displayed with the given RO number for card view
    And Home page work order fields match the BMS request with "Updated" data
    And I should see only one work order card for the RO

  @bmsWorkOrderClosed @deleteWorkOrder
  Scenario: [T11470] User try to reopen work order which is closed in BMS
    When I click the "Closed Jobs" tab
    And I click on "bms closed" card for details
    Then I should not see re-open jobs button for that work order