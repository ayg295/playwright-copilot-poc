@order
Feature: Create and Edit Work Order Functionality - Chrome Browser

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
    And   I save my jobs counts
    When  I click on add new job button 
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    Then  my jobs count should increment by 1
    When  I click on table view toggle button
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
    Then  I "should not" see new work order created with the given RO number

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
    Then  I "should" see new work order created with the given RO number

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
    Then  I "should" see new work order created with the given RO number

  @createWorkOrder @deleteWorkOrder
  Scenario: Jobs details should display in every card layout
    Given I visit the mso home page
    When  I click on my jobs button
    Then  I should see RO number along with other fields in every card layout

  @createWorkOrder @deleteWorkOrder
  Scenario: Paint Hrs should be 1-20 and delivery date should be 7 days from the current date for new job created
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on table view toggle button
    Then  I should see delivery date and paint hrs for the new job created

  @createWorkOrder @deleteWorkOrder
  Scenario: Formula Search Results screen should display upon start button clicked
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on table view toggle button
    And   I click on start button
    Then  I should see formula search results screen with header "Formula Search Results"

  @createWorkOrder @deleteWorkOrder
  Scenario: Update jobs with all the fields displayed
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button 
    Then  I should see job details auto-populated: 
          | ColorCode  | Make    | Model | Year | Assignee     | 
          | White      | Hyundai | Venue | 1995 | Cody Painter |
    When  I update job details:
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN      |
          | Red       | Tata    |  Punch | 1980 | Cody Painter | 11/11/2026   |  27      | 12345678 |
    And   I click on update button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created within work order list:
          | ColorCode | RONumber   | Make    |  Model | Year | 
          | Red       | <RONumber> | Tata    |  Punch | 1980 |

   @createWorkOrder @deleteWorkOrder
   Scenario: Delivery Date is default to current date plus 7 days and does not change when edited
      Given I visit the mso home page
      When  I click on my jobs button
      And   I click on card view toggle button
      And   I click on edit work order card view button
      Then  Delivery Date should default to current date plus 7 days
      And   I store the Delivery Date as baseline
      When  I update job details:
            | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN      |
            | Red       | Tata    |  Punch | 1980 | Cody Painter | 11/11/2026   |  27      | 12345678 |
      And   I click on update button
      And   I click on my jobs button
      And   I click on card view toggle button
      And   I click on edit work order card view button
      Then  Delivery Date should not change from baseline

  @createWorkOrder @deleteWorkOrder
  Scenario: Update button will be disabled when all fields are empty
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number
    When  I click on card view toggle button
    And   I click on edit work order card view button 
    And   I update job details:
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN  |
          |           |         |        |      | Cody Painter |              |          |      |
    Then  I should see update button is "disabled"
    When  I update job details:
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN      |
          | Red       | Tata    |  Punch | 1980 | Cody Painter | 11/11/2026   |  27      | 12345678 |
    Then  I should see update button is "enabled"

  @createWorkOrder @deleteWorkOrder
  Scenario: Jobs will display in the tab based on the assignee update
    Given I visit the mso home page
    When  I click on card view toggle button
    And   I click on edit work order card view button 
    And   I update job details:
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN      |
          | Red       | Tata    |  Punch | 1980 | (Unassigned) | 11/11/2026   |  27      | 12345678 |
    And   I click on update button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should not" see new work order created with the given RO number
    When  I click on unassigned jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number
    When  I click on card view toggle button
    And   I click on edit work order card view button 
    And   I update job details:
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN      |
          | Red       | Tata    |  Punch | 1980 | Cody Painter | 11/11/2026   |  27      | 12345678 |
    And   I click on update button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number

  @createWorkOrder @deleteWorkOrder
  Scenario: Start button will display in Edit work order
    Given I visit the mso home page
    When  I click on card view toggle button
    And   I click on edit work order card view button
    Then  I should see start button 

  @createWorkOrder @deleteWorkOrder
  Scenario: Work order created is saved beyond a session
    Given I visit the mso home page
    When  I click on logout button
    Then  I should see the login screen
    When  I am on the Painters Hub login page
    And   I enter the username "CodyUser" and password "CodyPass"
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number

  @deleteWorkOrder
  Scenario: RO already exists warning will display when RO already present in the application
    Given I visit the mso home page
    When  I click on add new job button 
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | Cody Painter |
    And   I click on add new job submit button
    And   I click on add new job button
    And   I enter the same RO number again
    Then  I "should" see RO already exists warning "RO already exists."
    And   I should see add new job submit button is "Disabled"
    When  I enter a substring of the RO number
    Then  I "should not" see RO already exists warning "RO already exists."
    And   I should see add new job submit button is "Enabled"
    When  I enter a superstring of the RO number
    Then  I "should not" see RO already exists warning "RO already exists."
    And   I should see add new job submit button is "Enabled"




  