@desktop @batch @a11y 
Feature: Create Batch Mix
#======== Batch ==================================================================
# Create Batch through formula compare
# Create Batch through formula search
# Shared User Menu Options
#==================================================================================

  Background:
    Given I am on the PaintIQ home page
    And I select the "Search" from the left navigation menu
    When I search for 'Red'

  Scenario: [T11214] Create Batch through formula compare
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    When I compare the formulas "BARCELONA RED MET." and "BARCELONA RED MET.-1"
    Then the compare formula modal should be displayed
    And I select Mix Batch button on first formula
    And I add Total Amount to Mix 100
    And I select UOM as "gal"
    When I click Mix Batch button
    Then I should see a "Completed Mix" heading
    And I save the batch id

  Scenario: [T11215] Create Batch through formula search
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    And I select formula number "101958100" from the result
    When I click on Mix A Batch button
    Then I should see a "Create Batch Amount" heading
    Then I should be seeing the following formula details on Create Batch page
      | details                                             |
      | Formula Name: BARCELONA RED MET.                    |
      | Formula Number: 10492910                            |
      | Product: U9K - Ultra 9K® Waterborne Refinish System |
     # | Formula additives: TBD                              |
    When I make batch of 100 and "gal"
    Then I should see a "Completed Mix" heading
    And I save the batch id

  Scenario: [T11217] Verify Application Booth selection during Create Batch
    Then the formula results should be displayed
      | Formula Number | Color Name         | Color Code | OEM |
      |      101958100 | BARCELONA RED MET. |        3R3 |     |
    And I select Formula Result "Detail View"
    And I select formula number "101958100" from the result
    When I click on Mix A Batch button
    Then I see application booth edit field
    Then the application booth field is blank and editable
    And I select application booth as "A2"
