@order @desktop @a11y
Feature: Edit Work Order

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11230] User see "Cancel" and "Update" action buttons in Edit Work Order Form and validate Cancel button functionality
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    Then I should see update and cancel button
    When I click the "Cancel" button
    Then I should see job order details screen "Order Details"

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11231] User able to update new RO# successfully into manually created Work Order
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I enter the following RO number "9999994923"
    Then I should see a warning stating "Replacing RO#. Linked work stays."
    And I should see a warning stating "Replacing job with new RO#. Don't worry, batches/readings will remain linked. Replace?"
    When I click the "REPLACE" button
    Then I should see job order details screen "Order Details"
    And I should see "Job Updated!" message
    When I click on order details form close button
    And I click the "My Jobs" tab
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11314] Update jobs with all the fields displayed
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    Then I should see job details auto-populated:
      | ColorCode | Make    | Model | Year | Assignee     |
      | White     | Hyundai | Venue | 1995 | Cody Painter |
    When I update job details:
      | ColorCode | Make  | Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
      | Red       | Acura | ZDX   | 1980 | Cody Painter |              |       27 | 1234567890 |
    And I click the "Update" button
    Then I should see "Job Updated!" message
    When I click on order details form close button
    And I click the "My Jobs" tab
    And I click on table view toggle button
    Then I should see new work order created within work order list:
      | ColorCode | RONumber   | Make  | Model | Year |
      | Red       | <RONumber> | Acura | ZDX   | 1980 |

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11315] Delivery Date is default to current date plus 7 days and does not change when edited
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I update job details:
      | ColorCode | Make    | Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN        |
      | Red       | Bentley |       | 1980 | Cody Painter |              |       27 | 12345678HY |
    And I click the "Update" button
    And I click on order details form close button
    And I click the "My Jobs" tab
    And I click on table view toggle button
    Then I should see delivery date and paint hrs for the new job created

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11316] Update work order will work when only Assgn. Painter field selected
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on table view toggle button
    Then I "should" see new work order created with the given RO number for table view
    When I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I update job details:
      | ColorCode | Make | Model | Year | Assignee     | DeliveryDate | PaintHrs | VIN |
      |           |      |       |      | Cody Painter |              |          |     |
    Then I should see update button is enabled

  @createWorkOrder @deleteWorkOrder
  Scenario Outline: [T11325] User cannot update Work Order when VIN does not contain 10 alphanumeric characters
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I enter VIN "<VIN>"
    Then I should see a warning stating "Valid input: 10 alphanumeric characters"
    And I should see add new job submit button is disabled

    Examples:
      | VIN         |
      |  1234567&*( |
      |   123456789 |
      | 1234567890T |

  @createWorkOrder @deleteWorkOrder
  Scenario Outline: [T11326] User cannot update Work Order when Paint Hours contains non-numeric or invalid decimal input
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I enter paint hours "<PaintHours>"
    Then I should see a warning stating "Valid input: number with up to 2 decimals"
    And I should see add new job submit button is disabled

    Examples:
      | PaintHours |
      |      3.245 |
      |       3.6& |
      |       4.7Y |

  @createWorkOrder @deleteWorkOrder
  Scenario Outline: [T11327] User cannot update Work Order when delivery date is outside ±12 month of todays date
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I enter delivery date "<DeliveryDate>"
    Then I should see a warning stating "Valid input: Date must be within ±12 months"
    And I should see add new job submit button is disabled

    Examples:
      | DeliveryDate |
      |   11/11/2030 |
      |   11/11/2017 |

  @createWorkOrder @deleteWorkOrder
  Scenario Outline: [T11328] User cannot update Work Order when year contains more or less than 4 digits
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I enter year "<Year>"
    Then I should see a warning stating "Valid input: 4-digit number"
    And I should see add new job submit button is disabled

    Examples:
      | Year  |
      |   202 |
      | 20987 |
      |  209& |
      |  209H |