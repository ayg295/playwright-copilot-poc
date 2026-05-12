@order @desktop @a11y
Feature: Create Work Order

  Scenario: [T11305] RO# and Year text fields will provide individual warnings if the user includes any non-numeric text
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber | Make    | Model    | Year | Assignee     |
      | White     |  675gyyc | Hyundai | Santa Fe | ty67 | Cody Painter |
    Then I should see a warning stating "Valid input: Numeric only"
    And I should see a warning stating "Valid input: 4-digit number"

  Scenario: [T11306] 'ADD NEW JOB' button will be disabled/grayed out until all the work order details filled as expected
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    Then I should see add new job submit button is disabled
    When I enter new job details:
      | ColorCode | RONumber | Make    | Model    | Year | Assignee     |
      | White     |  675gyyc | Hyundai | Santa Fe | 2020 | Cody Painter |
    Then I should see add new job submit button is disabled
    When I enter new job details:
      | ColorCode | RONumber  | Make    | Model    | Year | Assignee     |
      | White     | 453441132 | Hyundai | Santa Fe | 2020 | Cody Painter |
    Then I should see add new job submit button is enabled

  @deleteWorkOrder
  Scenario: [T11307] New work order created will display under my jobs in top for self
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Model    | Year | Assignee     |
      | White     | <RONumber> | Hyundai | Santa Fe | 1995 | Cody Painter |
    And I click on add new job submit button
    Then I should see "Job Created!" message
    When I click the "My Jobs" tab
    And I click on table view toggle button
    Then I should see new work order created within work order list:
      | ColorCode | RONumber   | Make    | Model    | Year |
      | White     | <RONumber> | Hyundai | Santa Fe | 1995 |

  @deleteWorkOrder
  Scenario: [T11308] New work order created for others will not display under my jobs
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Model    | Year | Assignee     |
      | White     | <RONumber> | Hyundai | Santa Fe | 1995 | Test Painter |
    And I click on add new job submit button
    And I click the "My Jobs" tab
    And I click on table view toggle button
    Then I "should not" see new work order created with the given RO number for table view

  @deleteWorkOrder
  Scenario: [T11309] Other work order will display in Other work order tabs
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Model    | Year | Assignee     |
      | White     | <RONumber> | Hyundai | Santa Fe | 1995 | (Unassigned) |
    And I click on add new job submit button
    And I click the "Unassigned Jobs" tab
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11318] Work order created is saved beyond a session
    Given I am on the PaintIQ home page
    When I click on logout button
    Then I should see the login screen
    When I am on the PaintIQ login page
    And I enter the username "CodyUser" and password "CodyPass"
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view

  @deleteWorkOrder
  Scenario: [T11319] RO already exists warning will display when RO already present in the application
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Year | Assignee     |
      | White     | <RONumber> | Hyundai | 1995 | Cody Painter |
    And I click on add new job submit button
    And I click the "New Job" link
    And I enter the following RO number "<added ro>"
    Then I should see a warning stating "RO already exists"
    And I should see add new job submit button is disabled
    When I enter a substring of the RO number
    Then I should not see a warning stating "RO already exists"
    And I should see add new job submit button is enabled
    When I enter a superstring of the RO number
    Then I should not see a warning stating "RO already exists."
    And I should see add new job submit button is enabled

  @deleteWorkOrder
  Scenario: [T11320] New work order drawer displays additional fields: VIN, Paint Hours, and Delivery Date and able to submit
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    Then I should see VIN, Paint hrs and delivery date field added to the drawer
    When I enter new job details:
      | ColorCode | RONumber   | Make    | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
      | White     | <RONumber> | Hyundai | 1995 | Cody Painter |              |       27 | AB12345678 |
    And I click on add new job submit button
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view

  Scenario: [T11321] Only RO field is mandatory when creating a new work order
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    Then I should see add new job submit button is disabled
    And RO Number field should have the required attribute
    When I enter the following RO number "3215628272"
    Then I should see add new job submit button is enabled

  Scenario Outline: [T11322] User cannot add new Work Order when Paint Hours contains non-numeric or invalid decimal input
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter the following RO number "3215628434"
    And I enter paint hours "<PaintHours>"
    Then I should see a warning stating "Valid input: number with up to 2 decimals"
    And I should see add new job submit button is disabled

    Examples:
      | PaintHours |
      |      3.245 |
      |       3.6& |
      |       4.7Y |

  Scenario Outline: [T11323] User cannot add new Work Order when delivery date is outside ±12 month of todays date
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter the following RO number "7665544554"
    And I enter delivery date "<DeliveryDate>"
    Then I should see a warning stating "Valid input: Date must be within ±12 months"
    And I should see add new job submit button is disabled

    Examples:
      | DeliveryDate |
      |   11/11/2030 |
      |   11/11/2017 |

  Scenario Outline: [T11324] User cannot add new Work Order when VIN does not contain 10 alphanumeric characters
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter the following RO number "76654334"
    And I enter VIN "<VIN>"
    Then I should see a warning stating "Valid input: 10 alphanumeric characters"
    And I should see add new job submit button is disabled

    Examples:
      | VIN         |
      |  1234567&*( |
      |   123456789 |
      | 1234567890T |

  Scenario: [T11329] While Add/Edit work order, for make field autocomplete will show multiple options and exact match
    Given I am on the PaintIQ home page
    And I click the "New Job" link
    And I enter the following RO number "38889854"
    When I type "Ch" in the Make field
    Then I should see "Includes Ch" dropdown options
    When I click on add new job close button
    And I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "first" card for details
    And I click on edit work order card view button
    And I type "For" in the Make field
    Then I should see "Ford Only" dropdown options

  Scenario: [T11331] While add work order, user can select from dropdown or type in Make and model fields
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter the following RO number "77363663"
    And I type "Ford" in the Make field
    Then I should see make field as "Ford"
    When I click on add new job close button
    And I click the "New Job" link
    And I enter the following RO number "77363663"
    And I type "Hyundai" in the Make field and select from dropdown option
    Then I should see make field as "Hyundai"

  Scenario: [T11332] While add work order, changing make field will reset the model field results
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter the following RO number "773636666"
    And I type "Audi" in the Make field and select from dropdown option
    And I type "A3" in the Model field and select from dropdown option
    And I type "Toyota" in the Make field and select from dropdown option
    Then The Model selection should be reset

  Scenario: [T11333] While add work order, model field gives results based on make field selection
    Given I am on the PaintIQ home page
    When I click the "New Job" link
    And I enter the following RO number "99000123"
    And I type "Audi" in the Make field and select from dropdown option
    And I type "A3" in the Model field and select from dropdown option
    And I type "Austin" in the Make field and select from dropdown option
    Then I should not see "A3" in model options

  Scenario: [T11410] Work order make dropdown autocomplete is case-insensitive
    Given I am on the PaintIQ home page
    And I click the "New Job" link
    And I enter the following RO number "88990011"
    When I type "ford" in the Make field
    Then I should see "Ford Only" dropdown options
    When I type "FORD" in the Make field
    Then I should see "Ford Only" dropdown options
    When I type "Ford" in the Make field
    Then I should see "Ford Only" dropdown options