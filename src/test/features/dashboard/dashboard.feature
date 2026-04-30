@desktop @dashboard @a11y
Feature: Dashboard Functionality - Chrome Browser

  Scenario: [T11224] Collision Core Logo, logged in user initials and 3 work order header tabs
    Given I am on the PaintIQ home page
    Then I should see Collision core logo in PaintIQ Application
    And The user initials should match the logged-in user name "Cody Painter"
    And I should see 3 job header tabs
  #TO-DO: Re-enable the below test cases once figure out the work order dropdown loading issue
  # Scenario: [T11225] Default work order will display per page
  #   Given I am on the PaintIQ home page
  #   Then I should see default 6 work order
  #   When I click on table view toggle button
  #   Then I should see default 5 work order

  Scenario: [T11226] A new drawer UI is opened for Add Work Order with header
    Given I am on the PaintIQ home page
    When I click on add new job button
    Then I should see "Add a New Job" header
#TO-DO: Re-enable the below test cases once figure out the work order dropdown loading issue
  # Scenario: [T11227] Closed work orders have View Jobs button under actions column
  #   Given I am on the PaintIQ home page
  #   When I click on closed jobs button
  #   Then I should see default 6 work order
  #   When I click on table view toggle button
  #   Then I should see default 5 work order
  #   And I should see view jobs button under Actions column

  Scenario: [T11228] No new job is created if Add a New Job new drawer UI is closed
    Given I am on the PaintIQ home page
    When I click on add new job button
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Model    | Year | Assignee     |
      | White     | <RONumber> | Hyundai | Santa Fe | 1995 | Cody Painter |
    And I click on add new job close button
    And I click on table view toggle button
    Then I should not see new work order created within work order list:
      | ColorCode | RONumber   | Make    | Model    | Year |
      | White     | <RONumber> | Hyundai | Santa Fe | 1995 |
    When I click on logout button
    Then I should see the login screen

  @noSSlogin
  Scenario: [T11229] Message "No open jobs to display. Click the '+ New Job' button above to create one" seen on first Login
    Given I am on the PaintIQ login page
    When I enter the username 'DistributorUser' and password 'DistributorPass'
    And I select "Clooney Collision Repair" as my organization
    Then user should be signed in to distributor successfully
    When I click on table view toggle button
    Then I should see "No open jobs to display. Click the '+ New Job' button above to create one." message when no work order created
    When I click on logout button
    Then I should see the login screen

  Scenario: Validate Mix History Dashboard
    Given I am on the PaintIQ home page
    And I select the "Mix History" from the left navigation menu
    Then I should see a "Mix History" heading
    Then there is at least one "COMPLETED" batch
    When I click the "Cancelled Batches" tab
    Then there is at least one "CANCELLED" batch
    When I click the "Open Batches" tab
    Then there is at least one "OPEN" batch
