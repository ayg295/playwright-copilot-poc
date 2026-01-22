@dashboard
Feature: Dashboard Functionality - Chrome Browser

  Scenario: [T11224] Collision Core Logo, logged in user initials and 3 work order header tabs
    Given I visit the paintiq home page
    Then I should see Collision core logo in Painters Hub Application
    And The user initials should match the logged-in user name "Cody Painter"
    And I should see 3 job header tabs

  Scenario: [T11225] Default work order will display per page for table and card view
    Given I visit the paintiq home page
    Then I should see default 6 work order for "card" view
    When I click on next page
    Then I should see default 6 work order for "card" view
    When I click on table view toggle button
    Then I should see default 5 work order for "table" view
    When I click on next page
    Then I should see default 5 work order for "table" view

  Scenario: [T11226] A new drawer UI is opened for Add Work Order with header
    Given I visit the paintiq home page
    When I click on add new job button in UI
    Then I should see "Add a New Job" header

  Scenario: [T11227] Closed work orders have View Jobs button under actions column
    Given I visit the paintiq home page
    When I click on closed jobs button
    Then I should see default 6 work order for "card" view
    When I click on table view toggle button
    Then I should see default 5 work order for "table" view
    And I should see view jobs button under Actions column

  Scenario: [T11228] No new job is created if Add a New Job new drawer UI is closed
    Given I visit the paintiq home page
    When I click on add new job button in UI
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Model | Year | Assignee     |
      | White     | <RONumber> | Hyundai | Venue | 1995 | Cody Painter |
    And I click on add new job close button
    And I click on table view toggle button
    Then I "should not" see new work order created within work order list:
      | ColorCode | RONumber   | Make    | Model | Year |
      | White     | <RONumber> | Hyundai | Venue | 1995 |
    When I click on logout button
    Then I should see the login screen

  @noSSlogin
  Scenario: [T11229] Message "No open jobs to display. Click the '+ New Job' button above to create one" seen on first Login
    Given I am on the Painters Hub login page
    When I enter the username 'DistributorUser' and password 'DistributorPass'
    Then user should be signed in successfully
    When I click on table view toggle button
    Then I should see "No open jobs to display. Click the '+ New Job' button above to create one." message when no work order created
    When I click on logout button
    Then I should see the login screen
