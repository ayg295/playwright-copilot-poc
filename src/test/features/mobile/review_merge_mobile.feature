@mobile @mergeorder @a11y @local
Feature: Review & Merge Functionality - Chrome Browser

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11346] Prevent Duplicate RO Assignment Across Multiple Work Orders & Persist Selected WO and Delete Others
    Given I visit the paintiq home page
    When  I click on my jobs button
    And   I save the RO number for the first created WO
    And   I click on work order back button
    And   I click on add new job button in mobile 
    And   I enter new job details:
          | ColorCode | RONumber   | Make     |  Year | Assignee     |
          | Red       | <RONumber> | Acura    |  1990 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on edit work order card view button
    And   I enter the saved RO number and select from dropdown option 
    Then  I should see review & merge warning as "RO exists. Review & merge."
    When  I click on review button
    Then  I should see review & merge header as "Review & Merge ROs"
    And   I should see review & merge detailed text as "Select a master RO to merge jobs. Details can be updated after merging, and batches/readings stay connected"
    When  I click on entered RO checkbox
    And   I click on merge button
    Then  I should see "Jobs merged!" message
    And   I should see only the master work order exists for the RO
    And   I should not see the deselected work order in the dashboard page

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11347] User cancels the merge and should see both the RO in dashboard
    Given I visit the paintiq home page
    When  I click on my jobs button
    And   I save the RO number for the first created WO
    And   I click on work order back button
    And   I click on add new job button in mobile
    And   I enter new job details:
          | ColorCode | RONumber   | Make     |  Year | Assignee     |
          | Red       | <RONumber> | Bentley  |  1990 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on edit work order card view button
    And   I enter the saved RO number and select from dropdown option 
    And   I click on review button
    And   I click on entered RO checkbox
    And   I click on merge cancel button
    And   I click on merge cancel button
    Then  I should see job order details screen "Order Details"
    When  I click on back to dashboard button
    Then  I should see both the RO number as merge is cancelled
    And   I should be able to delete the other RO number

  @createWorkOrder @deleteWorkOrder
  Scenario: [T11348] Merge prompt matches design specifications
    Given I visit the paintiq home page
    When  I click on my jobs button
    And   I save the RO number for the first created WO
    And   I click on work order back button
    And   I click on add new job button in mobile
    And   I enter new job details:
          | ColorCode | RONumber   | Make     |  Year | Assignee     |
          | Red       | <RONumber> | Bentley  |  1990 | Cody Painter |
    And   I click on add new job submit button
    And   I click on my jobs button
    And   I click on edit work order card view button
    And   I enter the saved RO number and select from dropdown option 
    And   I click on review button
    And   I click on entered RO checkbox
    Then  I should see these row headers for review and merge table
          | Color Code    |
          | Make          |
          | Model         |
          | Year          |
          | VIN           |
          | Delivery Date |
          | Paint Hours   |
          | Asgn. Painter |
    And   I click on merge cancel button
    And   I click on merge cancel button
    And   I click on back to dashboard button
    Then  I should be able to delete the other RO number
    
   
