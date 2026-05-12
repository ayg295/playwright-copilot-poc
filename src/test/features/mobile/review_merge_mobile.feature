@mobile @order @a11y
Feature: Review & Merge

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11346] Prevent Duplicate RO Assignment Across Multiple Work Orders & Persist Selected WO and Delete Others
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I save the RO number for the first created WO
    And I click on the back button on orders
    And I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make  | Year | Assignee     |
      | Red       | <RONumber> | Acura | 1990 | Cody Painter |
    And I click on add new job submit button
    And I click the "My Jobs" tab
    And I click on "<RONumber>" card for details
    And I click the "Edit work order" button
    And I enter the following RO number "<merge ro>"
    Then I should see a warning stating "RO exists. Review & merge."
    When I click the "Review" button
    Then I should see a "Review & Merge ROs" heading
    And I should see review & merge detailed text as "Select a master RO to merge jobs. Details can be updated after merging, and batches/readings stay connected"
    When I click on entered RO checkbox
    And I click the "Merge" button
    Then I should see "Jobs merged!" message
    And I should see only the master work order exists after merging

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11347] User cancels the merge and should see both the RO in dashboard
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I save the RO number for the first created WO
    And I click on the back button on orders
    And I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Year | Assignee     |
      | Red       | <RONumber> | Bentley | 1990 | Cody Painter |
    And I click on add new job submit button
    And I click the "My Jobs" tab
    And I click on "<RONumber>" card for details
    And I click the "Edit work order" button
    And I enter the following RO number "<merge ro>"
    And I click the "Review" button
    And I click on entered RO checkbox
    And I click the "Cancel" button
    And I click the "Cancel" button
    Then I should see job order details screen "Order Details"
    When I click on back to dashboard button
    Then I should see both the RO number as merge is cancelled
    And I should be able to delete the other RO number

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11348] Merge prompt matches design specifications
    Given I am on the PaintIQ home page
    When I click the "My Jobs" tab
    And I save the RO number for the first created WO
    And I click on the back button on orders
    And I click the "New Job" link
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Year | Assignee     |
      | Red       | <RONumber> | Bentley | 1990 | Cody Painter |
    And I click on add new job submit button
    And I click the "My Jobs" tab
    And I click on "<RONumber>" card for details
    And I click the "Edit work order" button
    And I enter the following RO number "<merge ro>"
    And I click the "Review" button
    And I click on entered RO checkbox
    Then I should see these row headers for review and merge table
      | Header        |
      | Color Code    |
      | Make          |
      | Model         |
      | Year          |
      | VIN           |
      | Delivery Date |
      | Paint Hours   |
      | Asgn. Painter |
    When I click the "Cancel" button
    And I click the "Close" button
    Then I should be able to delete the other RO number