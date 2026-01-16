@order
Feature: Create and Edit Work Order Functionality - Chrome Browser

  Scenario: RO# and Year text fields will provide individual warnings if the user includes any non-numeric text
    Given I visit the mso home page
    When  I click on add new job button in UI
    And   I enter new job details:
          | ColorCode | RONumber | Make    |  Model | Year | Assignee     |
          | White     | 675gyyc  | Hyundai |  Venue | ty67 | Cody Painter |
    Then  I should see warnings for RONumber "Valid input: Numeric only" 
    And   I should see warnings for year "Valid input: 4-digit number"

   Scenario: 'ADD NEW JOB' button will be disabled/grayed out until all the work order details filled as expected
    Given I visit the mso home page
    When  I click on add new job button in UI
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
    When  I click on add new job button in UI 
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | Cody Painter |
    And   I click on add new job submit button
    Then  I should see "Job Created!" message
    When  I click on my jobs button
    Then  my jobs count should increment by 1
    When  I click on table view toggle button
    Then  I "should" see new work order created within work order list:
          | ColorCode | RONumber   | Make    | Model | Year |
          | White     | <RONumber> | Hyundai | Venue | 1995 |

  @deleteWorkOrder
  Scenario: New work order created for others will not display under my jobs
    Given I visit the mso home page
    When  I click on add new job button in UI
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | Test Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should not" see new work order created with the given RO number for table view

  @deleteWorkOrder
  Scenario: Other work order will display in Other work order tabs
    Given I visit the mso home page
    When  I click on add new job button in UI
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | (Unassigned) |
    And   I click on add new job submit button
    And   I click on other jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view

  @deleteWorkOrder
  Scenario: All fields except RO# and Year fields accept either alpha or numeric text
    Given I visit the mso home page
    When  I click on add new job button in UI 
    And   I enter new job details:
          | ColorCode | RONumber   | Make      |  Model   | Year | Assignee     |
          | White23A  | <RONumber> | 1Hyundai1 |  1Venue1 | 1909 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view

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
  Scenario: Job order details screen should display upon view job button clicked
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on table view toggle button
    And   I click on view job button
    Then  I should see job order details screen "Order Details"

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
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
          | Red       | Tata    |  Punch | 1980 | Cody Painter |              |  27      | 1234567890 |
    And   I click on update button
    Then  I should see "Job Updated!" message
    When  I click on order details form close button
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
      And   I update job details:
            | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
            | Red       | Tata    |  Punch | 1980 | Cody Painter |              |  27      | 12345678HY |
      And   I click on update button
      And   I click on order details form close button
      And   I click on my jobs button
      And   I click on table view toggle button
      Then  I should see delivery date and paint hrs for the new job created

  @createWorkOrder @deleteWorkOrder
  Scenario: Update work order will work when only Assgn. Painter field selected
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view
    When  I click on card view toggle button
    And   I click on edit work order card view button 
    And   I update job details:
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN  |
          |           |         |        |      | Cody Painter |              |          |      |
    Then  I should see update button is "enabled"

  @createWorkOrder @deleteWorkOrder
  Scenario: Jobs will display in the tab based on the assignee update
    Given I visit the mso home page
    When  I click on card view toggle button
    And   I click on edit work order card view button 
    And   I update job details:
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
          | Red       | Tata    |  Punch | 1980 | (Unassigned) |              |  27      | 12345678TR |
    And   I click on update button
    And   I click on order details form close button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should not" see new work order created with the given RO number for table view
    When  I click on other jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view
    When  I click on card view toggle button
    And   I click on edit work order card view button 
    And   I update job details:
          | ColorCode | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
          | Red       | Tata    |  Punch | 1980 | Cody Painter |              |  27      | AB12345678 |
    And   I click on update button
    And   I click on order details form close button
    And   I click on my jobs button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view 

  @createWorkOrder @deleteWorkOrder
  Scenario: Work order created is saved beyond a session
    Given I visit the mso home page
    When  I click on logout button
    Then  I should see the login screen
    When  I am on the Painters Hub login page
    And   I enter the username "CodyUser" and password "CodyPass"
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view

  @deleteWorkOrder
  Scenario: RO already exists warning will display when RO already present in the application
    Given I visit the mso home page
    When  I click on add new job button in UI 
    And   I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | Cody Painter |
    And   I click on add new job submit button
    And   I click on add new job button in UI
    And   I enter the same RO number again
    Then  I "should" see RO already exists warning "RO already exists."
    And   I should see add new job submit button is "Disabled"
    When  I enter a substring of the RO number
    Then  I "should not" see RO already exists warning "RO already exists."
    And   I should see add new job submit button is "Enabled"
    When  I enter a superstring of the RO number
    Then  I "should not" see RO already exists warning "RO already exists."
    And   I should see add new job submit button is "Enabled"

  @deleteWorkOrder
  Scenario: New work order drawer displays additional fields: VIN, Paint Hours, and Delivery Date and able to submit
    Given I visit the mso home page
    When  I click on add new job button in UI 
    Then  I should see VIN, Paint hrs and delivery date field added to the drawer
    When  I enter new job details:
          | ColorCode | RONumber   | Make    |  Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
          | White     | <RONumber> | Hyundai |  Venue | 1995 | Cody Painter |              |  27      | AB12345678 |
    And   I click on add new job submit button
    And   I click on table view toggle button
    Then  I "should" see new work order created with the given RO number for table view

Scenario: Only RO field is mandatory when creating a new work order
    Given I visit the mso home page
    When  I click on add new job button in UI
    Then  I should see add new job submit button is "Disabled"
    And   RO Number field should have the required attribute 
    When  I enter any random RO number "3215628272"
    Then  I should see add new job submit button is "Enabled"

  Scenario Outline: User cannot add new Work Order when Paint Hours contains non-numeric or invalid decimal input
    Given  I visit the mso home page
    When   I click on add new job button in UI
    And    I enter any random RO number "3215628434"
    And    I enter paint hours "<PaintHours>"
    Then   I "<shouldShouldNot>" see the "paint hours" warning message "Valid input: number with up to 2 decimals"
    And    I should see add new job submit button is "<ButtonState>"
  Examples:
           | PaintHours | ButtonState | shouldShouldNot |
           | 3.245      | Disabled    |     should      |
           | 3.0        | Enabled     |   should not    |
           | 3          | Enabled     |   should not    |
           | 3.34       | Enabled     |   should not    |
           | 3.6&       | Disabled    |     should      |
           | 4.7Y       | Disabled    |     should      |

  Scenario Outline: User cannot add new Work Order when delivery date is outside ±12 month of todays date
    Given  I visit the mso home page
    When   I click on add new job button in UI
    And    I enter any random RO number "7665544554"
    And    I enter delivery date "<DeliveryDate>"
    Then   I "<shouldShouldNot>" see the "delivery date" warning message "Valid input: Date must be within ±12 months"
    And    I should see add new job submit button is "<ButtonState>"
  Examples:
           | DeliveryDate| ButtonState | shouldShouldNot |
           |             | Enabled     |   should not    |
           | 11/11/2030  | Disabled    |     should      |
           | 11/11/2017  | Disabled    |     should      |

  Scenario Outline: User cannot add new Work Order when VIN does not contain 10 alphanumeric characters
    Given  I visit the mso home page
    When   I click on add new job button in UI
    And    I enter any random RO number "76654334"
    And    I enter VIN "<VIN>"
    Then   I "<shouldShouldNot>" see the "vin" warning message "Valid input: 10 alphanumeric characters"
    And    I should see add new job submit button is "<ButtonState>"
  Examples:
           | VIN         | ButtonState | shouldShouldNot |
           | 1234567890  | Enabled     |   should not    |
           | 12345YUI90  | Enabled     |   should not    |
           | 1234567&*(  | Disabled    |     should      |
           | 123456789   | Disabled    |     should      |
           | 1234567890T | Disabled    |     should      |

  @createWorkOrder @deleteWorkOrder
  Scenario Outline: User cannot update Work Order when VIN does not contain 10 alphanumeric characters
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button 
    And   I enter VIN "<VIN>"
    Then  I "<shouldShouldNot>" see the "vin" warning message "Valid input: 10 alphanumeric characters"
    And   I should see add new job submit button is "<ButtonState>"
  Examples:
           | VIN         | ButtonState | shouldShouldNot |
           | 1234567890  | Enabled     |   should not    |
           | 12345YUI90  | Enabled     |   should not    |
           | 1234567&*(  | Disabled    |     should      |
           | 123456789   | Disabled    |     should      |
           | 1234567890T | Disabled    |     should      |

  @createWorkOrder @deleteWorkOrder
  Scenario Outline: User cannot update Work Order when Paint Hours contains non-numeric or invalid decimal input
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button 
    And   I enter paint hours "<PaintHours>"
    Then  I "<shouldShouldNot>" see the "paint hours" warning message "Valid input: number with up to 2 decimals"
    And   I should see add new job submit button is "<ButtonState>"
  Examples:
          | PaintHours | ButtonState | shouldShouldNot |
          | 3.245      | Disabled    |     should      |
          | 3.0        | Enabled     |   should not    |
          | 3          | Enabled     |   should not    |
          | 3.34       | Enabled     |   should not    |
          | 3.6&       | Disabled    |     should      |
          | 4.7Y       | Disabled    |     should      |

  @createWorkOrder @deleteWorkOrder
  Scenario Outline: User cannot update Work Order when delivery date is outside ±12 month of todays date
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button 
    And   I enter delivery date "<DeliveryDate>"
    Then  I "<shouldShouldNot>" see the "delivery date" warning message "Valid input: Date must be within ±12 months"
    And   I should see add new job submit button is "<ButtonState>"
  Examples:
          | DeliveryDate| ButtonState | shouldShouldNot |
          |             | Enabled     |   should not    |
          | 11/11/2030  | Disabled    |     should      |
          | 11/11/2017  | Disabled    |     should      |

  @createWorkOrder @deleteWorkOrder
  Scenario Outline: User cannot update Work Order when year contains more or less than 4 digits
    Given I visit the mso home page
    When  I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button 
    And   I enter year "<Year>"
    Then  I "<shouldShouldNot>" see the "year" warning message "Valid input: 4-digit number"
    And   I should see add new job submit button is "<ButtonState>"
  Examples:
          | Year   | ButtonState | shouldShouldNot |
          | 2025   | Enabled     |   should not    |
          | 202    | Disabled    |     should      |
          | 20987  | Disabled    |     should      | 
          | 209&   | Disabled    |     should      | 
          | 209H   | Disabled    |     should      |   

  Scenario: While Add/Edit work order, for make field autocomplete will show multiple options
    Given I visit the mso home page
    When  I click on add new job button in UI 
    And   I enter any random RO number "38889854"
    Then  I start typing "F" alphabet in the Make field and should get dropdown options:
          | Make      |
          | Ford      |
          | Fiat      |
          | Ferrari   |
    When  I click on add new job close button
    And   I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button
    Then  I start typing "For" alphabet in the Make field and should get dropdown options:
          |  Make    |
          |  Ford    |

  Scenario: While Add/Edit work order, for make field autocomplete will narrows down
    Given I visit the mso home page
    When  I click on add new job button in UI 
    And   I enter any random RO number "38889888"
    Then  I start typing "Hy" alphabet in the Make field and should get dropdown options:
          | Make      |
          | Hyundai   |
    When  I click on add new job close button
    And   I click on my jobs button
    And   I click on card view toggle button
    And   I click on edit work order card view button
    Then  I start typing "Toy" alphabet in the Make field and should get dropdown options:
          |  Make    |
          |  Toyota  |

  Scenario: While Add/Edit work order, User can select from dropdown or type in Make and model fields
    Given I visit the mso home page
    When  I click on add new job button in UI 
    And   I enter any random RO number "77363663"
    And   I type "Ford" in the Make field
    Then  I should see "Make" field as "Ford"
    When  I click on add new job close button
    And   I click on add new job button in UI 
    And   I enter any random RO number "77363663"
    And   I type "Hyunda" in the Make field and select from dropdown option
    Then  I should see "Make" field as "Hyundai"

  Scenario: While Add/Edit work order, Changing make field will reset the model field results
    Given I visit the mso home page
    When  I click on add new job button in UI 
    And   I enter any random RO number "773636666"
    And   I type "Aud" in the Make field and select from dropdown option
    And   I select first option in the model field
    And   I type "Toyot" in the Make field and select from dropdown option
    Then  The Model selection should be reset

  Scenario: While Add/Edit work order, Model field gives results based on make field selection
    Given I visit the mso home page
    When  I click on add new job button in UI 
    And   I enter any random RO number "99000123"
    And   I type "Aud" in the Make field and select from dropdown option
    And   I select first option in the model field
    And   I save the selected model value
    And   I type "Austi" in the Make field and select from dropdown option
    Then  The previous model value should not be present in the Model options