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

    Scenario: A new drawer UI is opened for Add Work Order with header 
    Given I visit the mso home page 
    When  I click on add new job button 
    Then  I should see "Add a New Job" header

  Scenario: Closed work orders have View Details button under actions column
    Given I visit the mso home page 
    When  I click on closed jobs button 
    Then  I should see default 6 work order for "card" view
    When  I click on table view toggle button
    Then  I should see default 5 work order for "table" view
    And   I should see view details button under Actions column

  Scenario: RO# and Year text fields will provide individual warnings if the user includes any non-numeric text
    Given I visit the mso home page
    When  I click on add new job button
    And   I enter new job details:
          | ColorCode | RONumber | Make    |  Model | Year | Assignee     |
          | White     | 675gyyc  | Hyundai |  Venue | ty67 | Cody Painter |
    Then  I should see warnings for RONumber "RO Number must be numeric" 
    And   I should see warnings for year "Year must be a 4-digit number or empty"

  Scenario: 'ADD NEW JOB' button will be disabled/grayed out until all the work order details filled as expected
    Given I visit the mso home page
    When  I click on add new job button
    Then  I should see add new job submit button is "Disabled"
    When  I enter new job details:
          | ColorCode | RONumber | Make    |  Model | Year | Assignee     | 
          | White     | 675gyyc  | Hyundai |  Venue | 2020 | Cody Painter |
    Then  I should see add new job submit button is "Disabled"
    When  I enter new job details:
          | ColorCode | RONumber | Make     |  Model  | Year | Assignee     |
          | White     | 4534454  |  Hyundai |  Venue  | 2020 | Cody Painter |
    Then  I should see add new job submit button is "Enabled"

  @deleteWorkOrder
  Scenario: New work order created will display under my jobs in top for self
    Given I visit the mso home page
    When  I save my jobs counts
    And   I click on add new job button 
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    Then  my jobs count should increment by 1
    And   I click on table view toggle button
    Then  I "should" see new work order created within work order list:
          | ColorCode | RONumber   | Make    | Model | Year |
          | White     | <RONumber> | Hyundai | Venue | 1995 |

  @deleteWorkOrder
  Scenario: New work order created for others will not display under my jobs
    Given I visit the mso home page
    When  I click on add new job button
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | Test Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should not" see new work order created within work order list:
          | ColorCode | RONumber   | Make    | Model | Year |
          | White     | <RONumber> | Hyundai | Venue | 1995 |

  @deleteWorkOrder
  Scenario: Unassigned work order will display in unassigned work order tabs
    Given I visit the mso home page
    When  I click on add new job button
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | (Unassigned) |
    And   I click on add new job submit button
    And   I click on unassigned jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created within work order list:
          | ColorCode | RONumber   | Make    | Model | Year |
          | White     | <RONumber> | Hyundai | Venue | 1995 |  

  @deleteWorkOrder
  Scenario: All fields except RO# and Year fields accept either alpha or numeric text
    Given I visit the mso home page
    When  I click on add new job button 
    And   I enter new job details:
          | ColorCode | RONumber   | Make      |  Model   | Year | Assignee     |
          | White23A  | <RONumber> | 1Hyundai1 |  1Venue1 | 1909 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created within work order list:
          | ColorCode | RONumber   | Make      | Model    | Year |
          | White23A  | <RONumber> | 1Hyundai1 |  1Venue1 | 1909 |

  @deleteWorkOrder
  Scenario: Jobs details should display in every card layout
    Given I visit the mso home page
    And   I click on add new job button 
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1990 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    Then  I should see RO number along with other fields in every card layout

  @deleteWorkOrder
  Scenario: Paint Hrs should be 1-20 and delivery date should be 7 days from the current date for new job created
    Given I visit the mso home page
    When  I click on add new job button
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Creta | 1995 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I should see delivery date and paint hrs for the new job created

  @deleteWorkOrder
  Scenario: Formula Search Results screen should display upon start button clicked
    Given I visit the mso home page
    When  I click on add new job button
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Creta | 1992 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on table view toggle button
    And   I click on start button
    Then  I should see formula search results screen with header "Formula Search Results"

  Scenario: No new job is created if Add a New Job new drawer UI is closed
    Given I visit the mso home page
    When  I click on add new job button
    And   I enter new job details:
          | ColorCode | RONumber    | Make    |  Model | Year | Assignee     | 
          | White     | <RONumber>  | Hyundai |  Venue | 1995 | Cody Painter |
    And   I click on add new job close button
    And   I click on table view toggle button
    Then  I "should not" see new work order created within work order list:
          | ColorCode | RONumber    | Make    | Model | Year |
          | White     | <RONumber>  | Hyundai | Venue | 1995 |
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





  