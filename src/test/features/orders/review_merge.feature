@mergeorder @desktop @a11y @local @order
Feature: Review & Merge

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11343] Prevent Duplicate RO Assignment Across Multiple Work Orders & Persist Selected WO and Delete Others
    Given I visit the paintiq home page
    When I save the RO number for the first created WO
    And I click on add new job button
    And I enter new job details:
      | ColorCode | RONumber   | Make  | Model | Year | Assignee     |
      | Red       | <RONumber> | Acura | ZDX   | 1990 | Cody Painter |
    And I click on add new job submit button
    And I click on my jobs button
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I enter the following RO number "<merge ro>"
    Then I should see a warning stating "RO exists. Review & merge."
    And I should see a heading level 6 reading "Review & Merge ROs"
    And I should see review & merge detailed text as "Select a master RO to merge jobs. Details can be updated after merging, and batches/readings stay connected"
    When I click on entered RO checkbox
    Then I should see manual deleted job text as "Manual job will be deleted after merge. Confirm jobs are correct."
    When I click on confirm button
    And I click on merge button
    Then I should see "Jobs merged!" message
    And I should see only the master work order exists after merging

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11344] User cancels the merge and should see both the RO in dashboard
    Given I visit the paintiq home page
    When I save the RO number for the first created WO
    And I click on add new job button
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Year | Assignee     |
      | Red       | <RONumber> | Bentley | 1990 | Cody Painter |
    And I click on add new job submit button
    And I click on my jobs button
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I enter the following RO number "<merge ro>"
    And I click on entered RO checkbox
    And I click on confirm button
    And I click on cancel button
    Then I should see job order details screen "Order Details"
    When I click on order details form close button
    Then I should see both the RO number as merge is cancelled
    And I should be able to delete the other RO number

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11345] Merge prompt matches design specifications
    Given I visit the paintiq home page
    When I save the RO number for the first created WO
    And I click on add new job button
    And I enter new job details:
      | ColorCode | RONumber   | Make    | Year | Assignee     |
      | Red       | <RONumber> | Bentley | 1990 | Cody Painter |
    And I click on add new job submit button
    And I click on my jobs button
    And I click on card view toggle button
    And I click on "<RONumber>" card for details
    And I click on edit work order card view button
    And I enter the following RO number "<merge ro>"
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
    When I click on confirm button
    And I click on cancel button
    And I click on order details form close button
    Then I should be able to delete the other RO number
