@dashboard
Feature: Dashboard Functionality - Chrome Browser

  Scenario: Collision Core Logo, logged in user initials and 3 work order header tabs
    Given I visit the mso home page
    Then  I should see Collision core logo in Painters Hub Application
    And   The user initials should match the logged-in user name 
    And   I should see 3 job header tabs

  Scenario: Default work order will display per page for table and card view
    Given I visit the mso home page
    Then  I should see default 6 work order for "card" view
    When  I click on next page
    Then  I should see default 6 work order for "card" view
    When  I click on table view toggle button
    Then  I should see default 5 work order for "table" view
    When  I click on next page
    Then  I should see default 5 work order for "table" view    
    When  I click on logout button
    Then  I should see the login screen

  @login
  Scenario: Message "No open jobs to display. Click the '+ New Job' button above to create one" seen on first Login
    Given I am on the Painters Hub login page
    When  I enter the username 'DistributorUser' and password 'DistributorPass'
    Then  user should be signed in successfully
    When  I click on table view toggle button
    Then  I should see "No open jobs to display. Click the '+ New Job' button above to create one." message when no work order created
    When  I click on logout button
    Then  I should see the login screen





  